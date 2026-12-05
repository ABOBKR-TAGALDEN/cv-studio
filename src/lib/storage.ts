/**
 * localStorage access that never throws (private mode, quota exceeded, disabled
 * storage). Values are JSON; callers validate what they read back.
 */

export const STORAGE_KEYS = {
  // Keys kept from the previous version so existing users keep their CV.
  cv: 'cv_builder_pro_data_v1',
  design: 'cv_builder_pro_design_v1',
  uiLang: 'cvstudio.ui-lang',
  theme: 'cvstudio.theme',
  chat: 'cvstudio.chat.v1',
  assistantPrefs: 'cvstudio.assistant-prefs',
} as const;

export function readJson(key: string): unknown {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : undefined;
  } catch {
    return undefined;
  }
}

export function writeJson(key: string, value: unknown): boolean {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (err) {
    console.warn(`[storage] could not write "${key}"`, err);
    return false;
  }
}

export function removeKey(key: string): void {
  try {
    localStorage.removeItem(key);
  } catch {
    // ignore
  }
}
