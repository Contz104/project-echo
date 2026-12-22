/**
 * PROJECT ECHO — Lightweight Reactive Store (Phase 03 Auth-Aware)
 * Zero external dependencies. Holds non-sensitive client UI state only.
 * Never used as a security boundary; authorization is always enforced by Firestore Rules.
 */

const initialState = {
  currentPath: '/',
  activeDivision: null,
  activeTheme: 'echo-core',
  auth: {
    initialized: false,
    firebaseConfigured: false,
    authenticated: false,
    mode: 'demo', // 'authenticated' | 'guest' | 'demo'
    firebaseUser: null, // Minimal safe snapshot { uid, email, emailVerified, displayName }
    profile: null, // Central users/{uid} record
    error: null
  },
  firebaseStatus: {}
};

let state = structuredClone(initialState);
const listeners = new Set();

export function getState() {
  return state;
}

export function setState(updater) {
  const patch = typeof updater === 'function' ? updater(state) : updater;
  if (!patch || typeof patch !== 'object') return state;

  state = {
    ...state,
    ...patch
  };

  for (const listener of listeners) {
    try {
      listener(state);
    } catch (err) {
      console.error('[Store] Listener error:', err);
    }
  }

  return state;
}

export function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
