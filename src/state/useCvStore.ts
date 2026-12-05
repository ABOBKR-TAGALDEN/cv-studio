import { useCallback, useEffect, useReducer, useRef, useState } from 'react';
import type { CVData, CVDesign } from '../types/cv';
import { defaultArabicCV } from '../data/initialData';
import { normalizeCV, normalizeDesign } from '../lib/normalize';
import { STORAGE_KEYS, readJson, writeJson } from '../lib/storage';

export interface CvDocument {
  cv: CVData;
  design: CVDesign;
}

interface HistoryState {
  present: CvDocument;
  past: CvDocument[];
  future: CvDocument[];
  /** Timestamp of the last committed edit, used to coalesce rapid typing into one undo step. */
  lastEditAt: number;
}

type Action =
  | { type: 'update'; recipe: (doc: CvDocument) => CvDocument; coalesce: boolean }
  | { type: 'undo' }
  | { type: 'redo' };

const HISTORY_LIMIT = 100;
const COALESCE_MS = 1000;

function reducer(state: HistoryState, action: Action): HistoryState {
  switch (action.type) {
    case 'update': {
      const next = action.recipe(state.present);
      if (next === state.present) return state;
      const now = Date.now();
      const merge = action.coalesce && now - state.lastEditAt < COALESCE_MS && state.past.length > 0;
      return {
        present: next,
        past: merge ? state.past : [...state.past, state.present].slice(-HISTORY_LIMIT),
        future: [],
        lastEditAt: now,
      };
    }
    case 'undo': {
      const previous = state.past.at(-1);
      if (!previous) return state;
      return { present: previous, past: state.past.slice(0, -1), future: [state.present, ...state.future], lastEditAt: 0 };
    }
    case 'redo': {
      const [next, ...rest] = state.future;
      if (!next) return state;
      return { present: next, past: [...state.past, state.present], future: rest, lastEditAt: 0 };
    }
  }
}

function loadInitial(): HistoryState {
  const cv = normalizeCV(readJson(STORAGE_KEYS.cv)) ?? defaultArabicCV;
  const design = normalizeDesign(readJson(STORAGE_KEYS.design));
  return { present: { cv, design }, past: [], future: [], lastEditAt: 0 };
}

export type SaveState = 'saved' | 'pending' | 'error';

export function useCvStore() {
  const [state, dispatch] = useReducer(reducer, undefined, loadInitial);
  const [persisted, setPersisted] = useState<{ doc: CvDocument; ok: boolean }>(() => ({ doc: state.present, ok: true }));
  const latest = useRef(state.present);
  useEffect(() => {
    latest.current = state.present;
  }, [state.present]);

  // Debounced persistence so typing does not serialise the document on every keystroke.
  useEffect(() => {
    const doc = state.present;
    const timer = window.setTimeout(() => {
      const ok = writeJson(STORAGE_KEYS.cv, doc.cv) && writeJson(STORAGE_KEYS.design, doc.design);
      setPersisted({ doc, ok });
    }, 300);
    return () => window.clearTimeout(timer);
  }, [state.present]);

  const saveState: SaveState = !persisted.ok ? 'error' : persisted.doc === state.present ? 'saved' : 'pending';

  const setCv = useCallback((recipe: (cv: CVData) => CVData, coalesce = true) => {
    dispatch({ type: 'update', coalesce, recipe: (doc) => ({ ...doc, cv: recipe(doc.cv) }) });
  }, []);

  const setDesign = useCallback((patch: Partial<CVDesign>) => {
    dispatch({ type: 'update', coalesce: false, recipe: (doc) => ({ ...doc, design: { ...doc.design, ...patch } }) });
  }, []);

  const replaceDocument = useCallback((doc: CvDocument) => {
    dispatch({ type: 'update', coalesce: false, recipe: () => doc });
  }, []);

  const undo = useCallback(() => dispatch({ type: 'undo' }), []);
  const redo = useCallback(() => dispatch({ type: 'redo' }), []);
  const getDocument = useCallback(() => latest.current, []);

  return {
    cv: state.present.cv,
    design: state.present.design,
    canUndo: state.past.length > 0,
    canRedo: state.future.length > 0,
    saveState,
    setCv,
    setDesign,
    replaceDocument,
    getDocument,
    undo,
    redo,
  };
}

export type CvStore = ReturnType<typeof useCvStore>;

