/**
 * PROJECT ECHO — Central Authentication State & Session Service (Phase 03)
 *
 * Security Guarantees:
 * - Session state is determined exclusively by Firebase Auth's verified observer
 *   (`onAuthStateChanged`), NEVER by an easily manipulated localStorage flag.
 * - Demo Mode is strictly separated from authenticated Firebase accounts.
 * - If Firebase config is missing or offline, the app falls back gracefully to Demo Mode.
 */

import { getFirebaseProject, isProjectConfigured } from '../firebase/firebase-registry.js';
import { getState, setState } from '../core/store.js';
import { identityProfileService } from './identity-service.js';

let authUnsubscribe = null;
let initPromise = null;

function createSafeUserSnapshot(fbUser) {
  if (!fbUser) return null;
  return {
    uid: fbUser.uid,
    email: fbUser.email || '',
    emailVerified: Boolean(fbUser.emailVerified),
    displayName: fbUser.displayName || '',
    createdAt: fbUser.metadata?.creationTime || null,
    lastSignInTime: fbUser.metadata?.lastSignInTime || null
  };
}

function updateAuthSlice(partial) {
  const prev = getState().auth;
  setState({
    auth: {
      ...prev,
      ...partial
    }
  });
}

/**
 * Starts the central Firebase Auth observer once.
 * Resolves as soon as the initial authentication state has been determined.
 */
export function initSessionObserver({ onAuthChange = null } = {}) {
  if (initPromise) return initPromise;

  const configured = isProjectConfigured('identity');
  if (!configured) {
    updateAuthSlice({
      initialized: true,
      firebaseConfigured: false,
      authenticated: false,
      mode: 'demo',
      firebaseUser: null,
      profile: null,
      error: null
    });
    initPromise = Promise.resolve(getState().auth);
    return initPromise;
  }

  initPromise = new Promise((resolve) => {
    let resolvedInitial = false;

    getFirebaseProject('identity')
      .then(({ auth, authMod }) => {
        authUnsubscribe = authMod.onAuthStateChanged(
          auth,
          async (fbUser) => {
            if (!fbUser) {
              identityProfileService.clearCachedProfiles();
              updateAuthSlice({
                initialized: true,
                firebaseConfigured: true,
                authenticated: false,
                mode: 'guest',
                firebaseUser: null,
                profile: null,
                error: null
              });
            } else {
              const snapshot = createSafeUserSnapshot(fbUser);
              let profile = null;
              let profileError = null;

              try {
                profile = await identityProfileService.fetchProfile(fbUser.uid);
              } catch (err) {
                profileError =
                  'Authenticated with Firebase, but Firestore identity profile could not be loaded yet (verify identity.rules are published).';
              }

              updateAuthSlice({
                initialized: true,
                firebaseConfigured: true,
                authenticated: true,
                mode: 'authenticated',
                firebaseUser: snapshot,
                profile,
                error: profileError
              });
            }

            const latest = getState().auth;
            if (!resolvedInitial) {
              resolvedInitial = true;
              resolve(latest);
            }
            if (typeof onAuthChange === 'function') {
              onAuthChange(latest);
            }
          },
          (err) => {
            console.error('[SessionService] Auth observer error:', err);
            updateAuthSlice({
              initialized: true,
              firebaseConfigured: true,
              authenticated: false,
              mode: 'guest',
              firebaseUser: null,
              profile: null,
              error: 'Session verification failed. Please sign in again.'
            });
            if (!resolvedInitial) {
              resolvedInitial = true;
              resolve(getState().auth);
            }
          }
        );
      })
      .catch((err) => {
        console.warn('[SessionService] Falling back to Demo Mode (Firebase unreachable):', err?.message);
        updateAuthSlice({
          initialized: true,
          firebaseConfigured: configured,
          authenticated: false,
          mode: 'demo',
          firebaseUser: null,
          profile: null,
          error: 'Could not reach Firebase Auth SDK (offline or blocked). Running in Demo Mode.'
        });
        if (!resolvedInitial) {
          resolvedInitial = true;
          resolve(getState().auth);
        }
      });
  });

  return initPromise;
}

export function getAuthState() {
  return getState().auth;
}

export function setLocalProfileSnapshot(profile) {
  updateAuthSlice({ profile, error: null });
}

export function stopSessionObserver() {
  if (typeof authUnsubscribe === 'function') {
    authUnsubscribe();
    authUnsubscribe = null;
  }
  initPromise = null;
}

export const sessionService = Object.freeze({
  initSessionObserver,
  getAuthState,
  setLocalProfileSnapshot,
  stopSessionObserver
});
