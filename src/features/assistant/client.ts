import type {
  ApiErrorBody,
  ApiErrorCode,
  ChatMessage,
  ChatRequestBody,
  HealthResponse,
  ToolCall,
} from '../../../shared/assistantProtocol.ts';
import { createSseParser } from './sse';

export type AssistantErrorCode = ApiErrorCode | 'aborted';

export class AssistantError extends Error {
  readonly code: AssistantErrorCode;
  constructor(code: AssistantErrorCode, message: string) {
    super(message);
    this.name = 'AssistantError';
    this.code = code;
  }
}

export type AssistantMessage = Extract<ChatMessage, { role: 'assistant' }>;

export interface StreamHandlers {
  onContent: (delta: string) => void;
  onReasoning: (delta: string) => void;
}

interface StreamChunk {
  choices?: Array<{
    delta?: {
      content?: string | null;
      reasoning_content?: string | null;
      tool_calls?: Array<{ index?: number; id?: string; function?: { name?: string; arguments?: string } }>;
    };
  }>;
  error?: { message?: string };
}

export async function fetchHealth(signal?: AbortSignal): Promise<HealthResponse | null> {
  try {
    const res = await fetch('/api/health', { signal });
    if (!res.ok) return null;
    return (await res.json()) as HealthResponse;
  } catch {
    return null;
  }
}

/** Streams one assistant turn from /api/chat and returns the assembled message. */
export async function streamChat(
  body: ChatRequestBody,
  handlers: StreamHandlers,
  signal: AbortSignal,
): Promise<AssistantMessage> {
  let res: Response;
  try {
    res = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal,
    });
  } catch {
    if (signal.aborted) throw new AssistantError('aborted', 'Stopped.');
    throw new AssistantError('network_error', 'Could not reach the server.');
  }

  if (!res.ok || !res.body) {
    const payload = (await res.json().catch(() => null)) as ApiErrorBody | null;
    throw new AssistantError(payload?.error.code ?? 'upstream_error', payload?.error.message ?? `HTTP ${res.status}`);
  }

  let content = '';
  let reasoning = '';
  const calls: Array<{ id: string; name: string; args: string }> = [];
  let streamError: AssistantError | null = null;

  const parser = createSseParser(({ event, data }) => {
    if (event === 'error') {
      const payload = safeParse<ApiErrorBody>(data);
      streamError = new AssistantError(payload?.error.code ?? 'upstream_error', payload?.error.message ?? 'Stream error.');
      return;
    }
    if (data === '[DONE]') return;
    const chunk = safeParse<StreamChunk>(data);
    if (!chunk) return;
    if (chunk.error) {
      streamError = new AssistantError('upstream_error', chunk.error.message ?? 'Upstream error.');
      return;
    }
    const delta = chunk.choices?.[0]?.delta;
    if (!delta) return;
    if (delta.reasoning_content) {
      reasoning += delta.reasoning_content;
      handlers.onReasoning(delta.reasoning_content);
    }
    if (delta.content) {
      content += delta.content;
      handlers.onContent(delta.content);
    }
    for (const tc of delta.tool_calls ?? []) {
      const slot = (calls[tc.index ?? 0] ??= { id: '', name: '', args: '' });
      if (tc.id) slot.id = tc.id;
      if (tc.function?.name) slot.name += tc.function.name;
      if (tc.function?.arguments) slot.args += tc.function.arguments;
    }
  });

  const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      parser.push(value);
    }
    parser.end();
  } catch {
    if (signal.aborted) throw new AssistantError('aborted', 'Stopped.');
    throw new AssistantError('network_error', 'The connection was interrupted.');
  }

  if (streamError) throw streamError;

  const toolCalls: ToolCall[] = calls
    .filter((c) => c && c.name)
    .map((c, i) => ({ id: c.id || `call_${i}`, type: 'function', function: { name: c.name, arguments: c.args } }));

  return {
    role: 'assistant',
    content: content || null,
    ...(reasoning ? { reasoning_content: reasoning } : {}),
    ...(toolCalls.length ? { tool_calls: toolCalls } : {}),
  };
}

function safeParse<T>(text: string): T | null {
  try {
    return JSON.parse(text) as T;
  } catch {
    return null;
  }
}
