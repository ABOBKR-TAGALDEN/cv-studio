import { useCallback, useEffect, useRef, useState } from 'react';
import {
  DEFAULT_MODEL,
  isModelId,
  isReasoningLevel,
  type ChatMessage,
  type HealthResponse,
  type ModelId,
  type ReasoningLevel,
} from '../../../shared/assistantProtocol.ts';
import type { Localized } from '../../../shared/templateCatalog.ts';
import type { CvDocument } from '../../state/useCvStore';
import { STORAGE_KEYS, readJson, removeKey, writeJson } from '../../lib/storage';
import { makeId } from '../../lib/id';
import { AssistantError, fetchHealth, streamChat } from './client';
import { cvForModel, executeToolCall } from './tools';

export type ChatEntry =
  | { id: string; kind: 'user'; text: string }
  | { id: string; kind: 'assistant'; text: string; reasoning: string; status: 'streaming' | 'done' | 'stopped' }
  | { id: string; kind: 'changes'; turnId: string; items: Localized[]; revertible: boolean; reverted: boolean }
  | { id: string; kind: 'error'; code: string; message: string };

export type HealthState = { status: 'checking' } | { status: 'ready'; health: HealthResponse } | { status: 'unreachable' };

export interface AssistantPrefs {
  model: ModelId;
  reasoning: ReasoningLevel;
}

/** Upper bound on model round-trips per user message (tool call → result → next call). */
const MAX_ROUNDS = 8;
/** Wire history kept for context; trimmed at a user message so tool call/result pairs stay intact. */
const MAX_WIRE_MESSAGES = 80;

interface Persisted {
  entries: ChatEntry[];
  wire: ChatMessage[];
}

function loadConversation(): Persisted {
  const raw = readJson(STORAGE_KEYS.chat) as Partial<Persisted> | undefined;
  if (!raw || !Array.isArray(raw.entries) || !Array.isArray(raw.wire)) return { entries: [], wire: [] };
  // Snapshots for "revert" live in memory only, so restored change entries cannot be reverted.
  const entries = raw.entries.map((e): ChatEntry => {
    if (e.kind === 'changes') return { ...e, revertible: false };
    if (e.kind === 'assistant' && e.status === 'streaming') return { ...e, status: 'stopped' };
    return e;
  });
  return { entries, wire: raw.wire };
}

function loadPrefs(): AssistantPrefs {
  const raw = readJson(STORAGE_KEYS.assistantPrefs) as Partial<AssistantPrefs> | undefined;
  return {
    model: isModelId(raw?.model) ? raw.model : DEFAULT_MODEL,
    reasoning: isReasoningLevel(raw?.reasoning) ? raw.reasoning : 'off',
  };
}

function trimWire(wire: ChatMessage[]): ChatMessage[] {
  if (wire.length <= MAX_WIRE_MESSAGES) return wire;
  const start = wire.findIndex((m, i) => i >= wire.length - MAX_WIRE_MESSAGES && m.role === 'user');
  return start === -1 ? [] : wire.slice(start);
}

interface Options {
  getDocument: () => CvDocument;
  applyDocument: (doc: CvDocument) => void;
  uiLanguage: 'ar' | 'en';
}

export function useAssistant({ getDocument, applyDocument, uiLanguage }: Options) {
  const [initial] = useState(loadConversation);
  const [entries, setEntries] = useState<ChatEntry[]>(initial.entries);
  const wireRef = useRef<ChatMessage[]>(initial.wire);
  const [busy, setBusy] = useState(false);
  const [prefs, setPrefsState] = useState<AssistantPrefs>(loadPrefs);
  const [health, setHealth] = useState<HealthState>({ status: 'checking' });
  /** Composer text lives here so drafts survive switching panels and other views can prefill it. */
  const [input, setInput] = useState('');
  const [focusRequest, setFocusRequest] = useState(0);
  const abortRef = useRef<AbortController | null>(null);
  const snapshots = useRef(new Map<string, CvDocument>());

  const refreshHealth = useCallback(async () => {
    setHealth({ status: 'checking' });
    const result = await fetchHealth();
    setHealth(result ? { status: 'ready', health: result } : { status: 'unreachable' });
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void fetchHealth(controller.signal).then((result) => {
      if (!controller.signal.aborted) setHealth(result ? { status: 'ready', health: result } : { status: 'unreachable' });
    });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (busy) return;
    writeJson(STORAGE_KEYS.chat, { entries: entries.slice(-200), wire: wireRef.current } satisfies Persisted);
  }, [entries, busy]);

  const setPrefs = useCallback((patch: Partial<AssistantPrefs>) => {
    setPrefsState((current) => {
      const next = { ...current, ...patch };
      writeJson(STORAGE_KEYS.assistantPrefs, next);
      return next;
    });
  }, []);

  const patchEntry = useCallback((id: string, patch: Partial<ChatEntry>) => {
    setEntries((all) => all.map((e) => (e.id === id ? ({ ...e, ...patch } as ChatEntry) : e)));
  }, []);

  const send = useCallback(
    async (text: string) => {
      const content = text.trim();
      if (!content || abortRef.current) return;

      const controller = new AbortController();
      abortRef.current = controller;
      setBusy(true);

      const turnId = makeId('turn');
      const changesId = makeId('changes');
      const changes: Localized[] = [];
      let doc = getDocument();
      snapshots.current.set(turnId, doc);

      wireRef.current = [...trimWire(wireRef.current), { role: 'user', content }];
      setEntries((all) => [...all, { id: makeId('user'), kind: 'user', text: content }]);

      try {
        for (let round = 0; round < MAX_ROUNDS; round++) {
          const entryId = makeId('assistant');
          let replyText = '';
          let reasoning = '';
          setEntries((all) => [...all, { id: entryId, kind: 'assistant', text: '', reasoning: '', status: 'streaming' }]);

          const message = await streamChat(
            {
              messages: wireRef.current,
              context: { cv: cvForModel(doc.cv), design: doc.design, uiLanguage },
              model: prefs.model,
              reasoning: prefs.reasoning,
            },
            {
              onContent: (delta) => {
                replyText += delta;
                patchEntry(entryId, { text: replyText });
              },
              onReasoning: (delta) => {
                reasoning += delta;
                patchEntry(entryId, { reasoning });
              },
            },
            controller.signal,
          );

          wireRef.current = [...wireRef.current, message];
          if (replyText || reasoning) patchEntry(entryId, { status: 'done' });
          else setEntries((all) => all.filter((e) => e.id !== entryId));

          if (!message.tool_calls?.length) break;

          const toolResults: ChatMessage[] = message.tool_calls.map((call) => {
            const outcome = executeToolCall(call.function.name, call.function.arguments, doc);
            doc = outcome.doc;
            if (outcome.change) changes.push(outcome.change);
            return { role: 'tool', tool_call_id: call.id, content: JSON.stringify(outcome.result) };
          });
          wireRef.current = [...wireRef.current, ...toolResults];

          if (changes.length > 0) {
            applyDocument(doc);
            const entry: ChatEntry = { id: changesId, kind: 'changes', turnId, items: [...changes], revertible: true, reverted: false };
            setEntries((all) => (all.some((e) => e.id === changesId) ? all.map((e) => (e.id === changesId ? entry : e)) : [...all, entry]));
          }
        }
      } catch (err) {
        const error = err instanceof AssistantError ? err : new AssistantError('upstream_error', String(err));
        setEntries((all) => {
          const settled = all.map((e) =>
            e.kind === 'assistant' && e.status === 'streaming'
              ? { ...e, status: error.code === 'aborted' ? ('stopped' as const) : ('done' as const) }
              : e,
          );
          const cleaned = settled.filter((e) => !(e.kind === 'assistant' && !e.text && !e.reasoning));
          return error.code === 'aborted'
            ? cleaned
            : [...cleaned, { id: makeId('error'), kind: 'error', code: error.code, message: error.message }];
        });
        if (error.code === 'missing_api_key') void refreshHealth();
      } finally {
        abortRef.current = null;
        setBusy(false);
      }
    },
    [applyDocument, getDocument, patchEntry, prefs, refreshHealth, uiLanguage],
  );

  const stop = useCallback(() => abortRef.current?.abort(), []);

  const revert = useCallback(
    (entryId: string, turnId: string) => {
      const snapshot = snapshots.current.get(turnId);
      if (!snapshot) return;
      applyDocument(snapshot);
      patchEntry(entryId, { reverted: true, revertible: false });
    },
    [applyDocument, patchEntry],
  );

  const reset = useCallback(() => {
    abortRef.current?.abort();
    wireRef.current = [];
    snapshots.current.clear();
    setEntries([]);
    removeKey(STORAGE_KEYS.chat);
  }, []);

  /** Replaces the composer text and asks the panel to focus it. */
  const prefill = useCallback((text: string) => {
    setInput(text);
    setFocusRequest((n) => n + 1);
  }, []);

  return { entries, busy, prefs, setPrefs, health, refreshHealth, send, stop, revert, reset, input, setInput, prefill, focusRequest };
}

export type AssistantController = ReturnType<typeof useAssistant>;
