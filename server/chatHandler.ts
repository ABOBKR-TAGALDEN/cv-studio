import type { IncomingMessage, ServerResponse } from 'node:http';
import {
  DEFAULT_MODEL,
  LIMITS,
  TOOLS,
  buildSystemPrompt,
  isModelId,
  isReasoningLevel,
  type ApiErrorBody,
  type ApiErrorCode,
  type ChatMessage,
  type ChatRequestBody,
  type HealthResponse,
  type ModelId,
} from '../shared/assistantProtocol.ts';

export interface ApiConfig {
  apiKey: string | undefined;
  baseUrl: string;
  defaultModel: ModelId;
  /** Requests per minute per client IP. 0 disables the limiter. */
  rateLimitPerMinute: number;
}

export function configFromEnv(env: Record<string, string | undefined>): ApiConfig {
  const model = env.DEEPSEEK_MODEL;
  return {
    apiKey: env.DEEPSEEK_API_KEY?.trim() || undefined,
    baseUrl: (env.DEEPSEEK_BASE_URL?.trim() || 'https://api.deepseek.com').replace(/\/+$/, ''),
    defaultModel: isModelId(model) ? model : DEFAULT_MODEL,
    rateLimitPerMinute: Number(env.API_RATE_LIMIT_PER_MINUTE ?? 0) || 0,
  };
}

type Next = (err?: unknown) => void;

class HttpError extends Error {
  readonly status: number;
  readonly code: ApiErrorCode;
  constructor(status: number, code: ApiErrorCode, message: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

function sendJson(res: ServerResponse, status: number, body: unknown) {
  const payload = JSON.stringify(body);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(payload),
    'Cache-Control': 'no-store',
  });
  res.end(payload);
}

function sendError(res: ServerResponse, status: number, code: ApiErrorCode, message: string) {
  if (res.headersSent) {
    res.end();
    return;
  }
  sendJson(res, status, { error: { code, message } } satisfies ApiErrorBody);
}

async function readJsonBody(req: IncomingMessage, maxBytes: number): Promise<unknown> {
  const chunks: Buffer[] = [];
  let size = 0;
  for await (const chunk of req) {
    const buf = typeof chunk === 'string' ? Buffer.from(chunk) : (chunk as Buffer);
    size += buf.length;
    if (size > maxBytes) throw new HttpError(413, 'payload_too_large', 'Request body is too large.');
    chunks.push(buf);
  }
  try {
    return JSON.parse(Buffer.concat(chunks).toString('utf8'));
  } catch {
    throw new HttpError(400, 'bad_request', 'Body must be valid JSON.');
  }
}

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const isString = (v: unknown): v is string => typeof v === 'string';

/** Rebuilds each message from an allowlist of fields so clients cannot inject system prompts. */
function sanitizeMessages(raw: unknown): ChatMessage[] {
  if (!Array.isArray(raw) || raw.length === 0) throw new HttpError(400, 'bad_request', 'messages must be a non-empty array.');
  if (raw.length > LIMITS.maxMessages) throw new HttpError(413, 'payload_too_large', 'Conversation is too long.');

  const tooLong = (s: string) => s.length > LIMITS.maxMessageChars;

  return raw.map((m, i): ChatMessage => {
    if (!isObject(m)) throw new HttpError(400, 'bad_request', `messages[${i}] is invalid.`);
    switch (m.role) {
      case 'user':
        if (!isString(m.content) || !m.content.trim() || tooLong(m.content)) {
          throw new HttpError(400, 'bad_request', `messages[${i}].content is invalid.`);
        }
        return { role: 'user', content: m.content };
      case 'assistant': {
        const content = isString(m.content) ? m.content : null;
        const out: ChatMessage = { role: 'assistant', content };
        if (isString(m.reasoning_content)) out.reasoning_content = m.reasoning_content;
        if (Array.isArray(m.tool_calls)) {
          out.tool_calls = m.tool_calls.filter(isObject).map((tc) => {
            const fn = isObject(tc.function) ? tc.function : {};
            return {
              id: String(tc.id ?? ''),
              type: 'function' as const,
              function: { name: String(fn.name ?? ''), arguments: String(fn.arguments ?? '') },
            };
          });
        }
        return out;
      }
      case 'tool':
        if (!isString(m.tool_call_id) || !isString(m.content) || tooLong(m.content)) {
          throw new HttpError(400, 'bad_request', `messages[${i}] is an invalid tool result.`);
        }
        return { role: 'tool', tool_call_id: m.tool_call_id, content: m.content };
      default:
        throw new HttpError(400, 'bad_request', `messages[${i}].role is not allowed.`);
    }
  });
}

function parseChatRequest(raw: unknown, config: ApiConfig): ChatRequestBody {
  if (!isObject(raw)) throw new HttpError(400, 'bad_request', 'Body must be an object.');
  const context = isObject(raw.context) ? raw.context : {};
  return {
    messages: sanitizeMessages(raw.messages),
    context: {
      cv: context.cv ?? null,
      design: context.design ?? null,
      uiLanguage: context.uiLanguage === 'en' ? 'en' : 'ar',
    },
    model: isModelId(raw.model) ? raw.model : config.defaultModel,
    reasoning: isReasoningLevel(raw.reasoning) ? raw.reasoning : 'off',
  };
}

function upstreamErrorCode(status: number): ApiErrorCode {
  if (status === 401) return 'invalid_api_key';
  if (status === 402) return 'insufficient_balance';
  if (status === 429) return 'rate_limited';
  if (status === 400 || status === 422) return 'bad_request';
  return 'upstream_error';
}

function createRateLimiter(perMinute: number) {
  const hits = new Map<string, { count: number; windowStart: number }>();
  return (key: string): boolean => {
    if (perMinute <= 0) return true;
    const now = Date.now();
    const entry = hits.get(key);
    if (!entry || now - entry.windowStart > 60_000) {
      hits.set(key, { count: 1, windowStart: now });
      if (hits.size > 10_000) hits.clear();
      return true;
    }
    entry.count += 1;
    return entry.count <= perMinute;
  };
}

async function handleChat(req: IncomingMessage, res: ServerResponse, config: ApiConfig) {
  if (!config.apiKey) {
    throw new HttpError(503, 'missing_api_key', 'DEEPSEEK_API_KEY is not set on the server.');
  }

  const body = parseChatRequest(await readJsonBody(req, LIMITS.maxBodyBytes), config);

  const upstreamBody = {
    model: body.model,
    stream: true,
    messages: [{ role: 'system', content: buildSystemPrompt(body.context) }, ...body.messages],
    tools: TOOLS,
    tool_choice: 'auto',
    ...(body.reasoning === 'off'
      ? { thinking: { type: 'disabled' } }
      : { thinking: { type: 'enabled' }, reasoning_effort: body.reasoning }),
  };

  // Abort the upstream request if the browser disconnects (Stop button, tab closed).
  const abort = new AbortController();
  res.on('close', () => {
    if (!res.writableFinished) abort.abort();
  });

  let upstream: Response;
  try {
    upstream = await fetch(`${config.baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'text/event-stream',
        Authorization: `Bearer ${config.apiKey}`,
      },
      body: JSON.stringify(upstreamBody),
      signal: abort.signal,
    });
  } catch (err) {
    if (abort.signal.aborted) return;
    throw new HttpError(502, 'network_error', `Could not reach DeepSeek: ${(err as Error).message}`);
  }

  if (!upstream.ok || !upstream.body) {
    const detail = await upstream.text().catch(() => '');
    let message = `DeepSeek returned HTTP ${upstream.status}.`;
    try {
      const parsed = JSON.parse(detail) as { error?: { message?: string } };
      if (parsed.error?.message) message = parsed.error.message;
    } catch {
      // Non-JSON error body; keep the generic message.
    }
    throw new HttpError(upstream.status >= 500 ? 502 : upstream.status, upstreamErrorCode(upstream.status), message);
  }

  res.writeHead(200, {
    'Content-Type': 'text/event-stream; charset=utf-8',
    'Cache-Control': 'no-cache, no-transform',
    Connection: 'keep-alive',
    'X-Accel-Buffering': 'no',
  });

  const reader = upstream.body.getReader();
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      res.write(value);
    }
  } catch (err) {
    if (!abort.signal.aborted) {
      const payload: ApiErrorBody = { error: { code: 'network_error', message: (err as Error).message } };
      res.write(`event: error\ndata: ${JSON.stringify(payload)}\n\n`);
    }
  } finally {
    res.end();
  }
}

/**
 * Connect-style middleware serving /api/health and /api/chat. Used by the Vite
 * dev server plugin and by the standalone production server.
 */
export function createApiHandler(config: ApiConfig) {
  const allow = createRateLimiter(config.rateLimitPerMinute);

  return async function apiHandler(req: IncomingMessage, res: ServerResponse, next?: Next) {
    const { pathname } = new URL(req.url ?? '/', 'http://localhost');
    if (!pathname.startsWith('/api/')) {
      if (next) next();
      else sendError(res, 404, 'bad_request', 'Not found.');
      return;
    }

    try {
      if (pathname === '/api/health' && req.method === 'GET') {
        sendJson(res, 200, { configured: Boolean(config.apiKey), defaultModel: config.defaultModel } satisfies HealthResponse);
        return;
      }

      if (pathname === '/api/chat' && req.method === 'POST') {
        if (!allow(req.socket.remoteAddress ?? 'unknown')) {
          throw new HttpError(429, 'rate_limited', 'Too many requests. Try again in a minute.');
        }
        await handleChat(req, res, config);
        return;
      }

      sendError(res, 404, 'bad_request', 'Not found.');
    } catch (err) {
      if (err instanceof HttpError) {
        sendError(res, err.status, err.code, err.message);
      } else {
        console.error('[api] unexpected error', err);
        sendError(res, 500, 'upstream_error', 'Unexpected server error.');
      }
    }
  };
}
