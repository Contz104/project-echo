/**
 * PROJECT ECHO — Local Interface Preferences Service (Phase 04)
 *
 * SECURITY & ZERO-WASTE NOTICE:
 * Stores ONLY non-sensitive local UI layout preferences (sidebar collapsed state,
 * compact layout density, interface theme preview preference) in browser storage
 * when available, generating ZERO Firestore reads or writes.
 * NEVER stores authentication state, roles, tokens, or passwords.
 */

const STORAGE_KEY = 'project_echo_ui_prefs_v1';

const DEFAULT_LOCAL_PREFS = Object.freeze({
  sidebarCollapsed: false,
  compactDensity: false,
  themeBehavior: 'division-auto' // 'division-auto' | 'echo-core-only'
});

let memoryPrefs = { ...DEFAULT_LOCAL_PREFS };
const listeners = new Set();

function readFromBrowser() {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null;
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return {
      sidebarCollapsed: Boolean(parsed.sidebarCollapsed),
      compactDensity: Boolean(parsed.compactDensity),
      themeBehavior: parsed.themeBehavior === 'echo-core-only' ? 'echo-core-only' : 'division-auto'
    };
  } catch {
    return null;
  }
}

function writeToBrowser(prefs) {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // Gracefully fall back to in-memory prefs if storage is blocked
  }
}

export function loadLocalUiPreferences() {
  const stored = readFromBrowser();
  if (stored) {
    memoryPrefs = { ...DEFAULT_LOCAL_PREFS, ...stored };
  }
  applyLocalUiClasses(memoryPrefs);
  return { ...memoryPrefs };
}

export function getLocalUiPreferences() {
  return { ...memoryPrefs };
}

export function updateLocalUiPreferences(patch) {
  if (!patch || typeof patch !== 'object') return getLocalUiPreferences();

  memoryPrefs = {
    sidebarCollapsed:
      typeof patch.sidebarCollapsed === 'boolean' ? patch.sidebarCollapsed : memoryPrefs.sidebarCollapsed,
    compactDensity:
      typeof patch.compactDensity === 'boolean' ? patch.compactDensity : memoryPrefs.compactDensity,
    themeBehavior:
      patch.themeBehavior === 'echo-core-only'
        ? 'echo-core-only'
        : patch.themeBehavior === 'division-auto'
          ? 'division-auto'
          : memoryPrefs.themeBehavior
  };

  writeToBrowser(memoryPrefs);
  applyLocalUiClasses(memoryPrefs);

  const snapshot = getLocalUiPreferences();
  for (const listener of listeners) {
    try {
      listener(snapshot);
    } catch (err) {
      console.error('[UiPreferences] Listener error:', err);
    }
  }
  return snapshot;
}

export function applyLocalUiClasses(prefs = memoryPrefs) {
  if (typeof document === 'undefined' || !document.documentElement) return;
  document.documentElement.classList.toggle('echo-compact', Boolean(prefs.compactDensity));
}

export function subscribeLocalUiPreferences(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export const uiPreferencesService = Object.freeze({
  loadLocalUiPreferences,
  getLocalUiPreferences,
  updateLocalUiPreferences,
  applyLocalUiClasses,
  subscribe: subscribeLocalUiPreferences
});
