/**
 * PROJECT ECHO — Option A Cross-Project Division Auth Bridge (Phase 06)
 *
 * Implements CONTZ104's selected RM0 strategy: Pure-Firebase Federated Lazy Auth.
 * Because `project-echo-animus` is an independent Spark Firebase project, its Firestore
 * Security Rules validate `request.auth.uid` against `project-echo-animus`'s own Auth.
 *
 * Security Guarantees:
 * - Zero plaintext passwords stored in localStorage, sessionStorage, or Firestore.
 * - Lazily initializes division Auth only when needed.
 * - Firebase Auth SDK persists the division token natively in browser IndexedDB once synced.
 */

import { getFirebaseProject, isProjectConfigured } from '../firebase/firebase-registry.js';
import { getState } from '../core/store.js';

const syncedDivisionUsers = new Map();

export function isDivisionFirebaseConfigured(divisionKey) {
  return isProjectConfigured(divisionKey);
}

/**
 * Checks if the division's independent Firebase Auth already has a persisted signed-in user.
 */
export async function resolveDivisionAuthUser(divisionKey) {
  if (!isProjectConfigured(divisionKey)) return null;

  const { auth, authMod } = await getFirebaseProject(divisionKey);
  if (auth.currentUser) {
    syncedDivisionUsers.set(divisionKey, auth.currentUser);
    return auth.currentUser;
  }

  return new Promise((resolve) => {
    let settled = false;
    const timeoutId = setTimeout(() => {
      if (!settled) {
        settled = true;
        resolve(auth.currentUser || null);
      }
    }, 2500);

    const unsub = authMod.onAuthStateChanged(auth, (user) => {
      if (!settled) {
        settled = true;
        clearTimeout(timeoutId);
        unsub();
        if (user) syncedDivisionUsers.set(divisionKey, user);
        resolve(user || null);
      }
    });
  });
}

/**
 * Synchronizes the currently authenticated central identity user into a division's
 * independent Firebase Auth project using their verified email and confirmed password.
 * Creates the division Auth shadow account automatically on first entry if needed.
 */
export async function syncDivisionSession(divisionKey, password) {
  const centralAuth = getState().auth;
  if (!centralAuth?.authenticated || !centralAuth?.firebaseUser?.email) {
    const err = new Error('Please sign in to your central PROJECT ECHO account first.');
    err.isUserFacing = true;
    throw err;
  }

  if (!String(password || '').length) {
    const err = new Error('Please confirm your password to unlock this division session.');
    err.isUserFacing = true;
    throw err;
  }

  const email = centralAuth.firebaseUser.email;
  const { auth, authMod } = await getFirebaseProject(divisionKey);

  try {
    await authMod.setPersistence(auth, authMod.browserLocalPersistence);
    const cred = await authMod.signInWithEmailAndPassword(auth, email, String(password));
    syncedDivisionUsers.set(divisionKey, cred.user);
    return cred.user;
  } catch (err) {
    if (err?.code === 'auth/user-not-found' || err?.code === 'auth/invalid-credential') {
      try {
        const created = await authMod.createUserWithEmailAndPassword(auth, email, String(password));
        syncedDivisionUsers.set(divisionKey, created.user);
        return created.user;
      } catch (createErr) {
        if (createErr?.code === 'auth/email-already-in-use') {
          const mismatch = new Error('Incorrect password for this division session. Please check your password and retry.');
          mismatch.isUserFacing = true;
          throw mismatch;
        }
        throw createErr;
      }
    }
    throw err;
  }
}

export async function signOutDivision(divisionKey) {
  syncedDivisionUsers.delete(divisionKey);
  if (!isProjectConfigured(divisionKey)) return;
  try {
    const { auth, authMod } = await getFirebaseProject(divisionKey);
    if (auth.currentUser) {
      await authMod.signOut(auth);
    }
  } catch {
    // Non-fatal during logout
  }
}

export const divisionAuthBridge = Object.freeze({
  isDivisionFirebaseConfigured,
  resolveDivisionAuthUser,
  syncDivisionSession,
  signOutDivision
});
