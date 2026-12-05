import { afterEach, describe, it, expect, vi } from 'vitest';
import { createSseParser, type SseEvent } from '../features/assistant/sse';
import { AssistantError, streamChat } from '../features/assistant/client';
import type { ChatRequestBody } from '../../shared/assistantProtocol.ts';

describe('createSseParser', () => {
  it('reassembles events split across arbitrary chunk boundaries', () => {
    const events: SseEvent[] = [];
    const parser = createSseParser((e) => events.push(e));
    const stream = 'data: {"a":1}\n\n: keep-alive\n\nevent: error\ndata: line1\ndata: line2\n\ndata: [DONE]\n\n';
    for (let i = 0; i < stream.length; i += 3) parser.push(stream.slice(i, i + 3));
    parser.end();
    expect(events).toEqual([
      { event: undefined, data: '{"a":1}' },
      { event: 'error', data: 'line1\nline2' },
      { event: undefined, data: '[DONE]' },
    ]);
  });

  it('flushes a final event without a trailing blank line', () => {
    const events: SseEvent[] = [];
    const parser = createSseParser((e) => events.push(e));
    parser.push('data: tail');
    parser.end();
    expect(events).toEqual([{ event: undefined, data: 'tail' }]);
  });
});

const body: ChatRequestBody = {
  messages: [{ role: 'user', content: 'hi' }],
  context: { cv: {}, design: {}, uiLanguage: 'en' },
  model: 'deepseek-v4-pro',
  reasoning: 'off',
};

function sseResponse(chunks: string[]): Response {
  const encoder = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      for (const c of chunks) controller.enqueue(encoder.encode(c));
      controller.close();
    },
  });
  return new Response(stream, { status: 200, headers: { 'Content-Type': 'text/event-stream' } });
}

const chunk = (delta: object) => `data: ${JSON.stringify({ choices: [{ delta }] })}\n\n`;

describe('streamChat', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('streams text and assembles tool calls from partial argument deltas', async () => {
    const payload = [
      chunk({ reasoning_content: 'Think' }),
      chunk({ content: 'Updating ' }),
      chunk({ content: 'your CV.' }),
      chunk({ tool_calls: [{ index: 0, id: 'call_1', function: { name: 'set_skills', arguments: '{"items":[{"na' } }] }),
      chunk({ tool_calls: [{ index: 0, function: { arguments: 'me":"SQL"}]}' } }] }),
      chunk({ tool_calls: [{ index: 1, id: 'call_2', function: { name: 'get_ats_report', arguments: '{}' } }] }),
      'data: [DONE]\n\n',
    ].join('');
    // Split mid-event to exercise buffering.
    vi.stubGlobal('fetch', vi.fn(async () => sseResponse([payload.slice(0, 57), payload.slice(57, 300), payload.slice(300)])));

    const content: string[] = [];
    const message = await streamChat(body, { onContent: (d) => content.push(d), onReasoning: () => {} }, new AbortController().signal);

    expect(content.join('')).toBe('Updating your CV.');
    expect(message.content).toBe('Updating your CV.');
    expect(message.reasoning_content).toBe('Think');
    expect(message.tool_calls).toEqual([
      { id: 'call_1', type: 'function', function: { name: 'set_skills', arguments: '{"items":[{"name":"SQL"}]}' } },
      { id: 'call_2', type: 'function', function: { name: 'get_ats_report', arguments: '{}' } },
    ]);
  });

  it('surfaces API errors with their code', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => Response.json({ error: { code: 'missing_api_key', message: 'not set' } }, { status: 503 })),
    );
    await expect(streamChat(body, { onContent: () => {}, onReasoning: () => {} }, new AbortController().signal)).rejects.toMatchObject({
      code: 'missing_api_key',
    });
  });

  it('reports an abort as "aborted"', async () => {
    const controller = new AbortController();
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => {
        controller.abort();
        throw new DOMException('aborted', 'AbortError');
      }),
    );
    const err = await streamChat(body, { onContent: () => {}, onReasoning: () => {} }, controller.signal).catch((e) => e);
    expect(err).toBeInstanceOf(AssistantError);
    expect(err.code).toBe('aborted');
  });
});
