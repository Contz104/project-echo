/**
 * PROJECT ECHO — Firebase Authentication Service (Phase 03)
 * Isolated strictly to the central identity project (`identity` -> project-echo-identity).
 *
 * Security & RM0 Guarantees:
 * - Never exposes raw Firebase Auth error codes directly to end users.
 * - Never stores plaintext passwords in localStorage, sessionStorage, or Firestore.
 * - Gracefully handles unconfigured Firebase environments so Demo Mode remains usable.
 * - Supports Email/Password Registration, Login (with Remember Session persistence),
 *   Logout, and Password Reset Email (Spark Plan free tier).
 */

import { getFirebaseProject, isProjectConfigured } from '../firebase/firebase-registry.js';
import { validateEmail, validatePassword, validateRegistrationInput } from '../models/identity.model.js';
import { identityProfileService } from './identity-service.js';
import { divisionAuthBridge } from './division-auth-bridge.js';
import { notificationService } from './notification-service.js';
import { chatService } from './chat-service.js';

const FRIENDLY_AUTH_ERRORS = Object.freeze({
  'auth/email-already-in-use': 'An account with this email address already exists. Try signing in instead.',
  'auth/invalid-email': 'Please enter a valid email address.',
  'auth/operation-not-allowed': 'Email/Password sign-in is currently disabled in Firebase Authentication.',
  'auth/weak-password': 'Your password is too weak. Use at least 8 characters with letters and numbers.',
  'auth/user-disabled': 'This account has been restricted or disabled. Contact platform administration.',
  'auth/user-not-found': 'Invalid email or password. Please check your credentials and try again.',
  'auth/wrong-password': 'Invalid email or password. Please check your credentials and try again.',
  'auth/invalid-credential': 'Invalid email or password. Please check your credentials and try again.',
  'auth/too-many-requests': 'Too many attempts detected. Please wait a few minutes before trying again.',
  'auth/network-request-failed': 'Network error while contacting Firebase. Check your internet connection.',
  'auth/unauthorized-domain': 'This website domain is not yet authorized in Firebase Console -> Authentication -> Settings.',
  'auth/requires-recent-login': 'For your security, please sign in again before completing this action.'
});

export function mapAuthError(err) {
  const code = err?.code || '';
  if (FRIENDLY_AUTH_ERRORS[code]) {
    return FRIENDLY_AUTH_ERRORS[code];
  }
  if (err?.isUserFacing && err?.message) {
    return err.message;
  }
  if (String(code).includes('permission-denied') || String(err?.message || '').includes('Missing or insufficient permissions')) {
    return 'Firestore Security Rules blocked profile initialization. Please publish firestore-rules/identity.rules in Firebase Console first.';
  }
  return 'Authentication could not be completed right now. Please try again shortly.';
}

export function isIdentityFirebaseReady() {
  return isProjectConfigured('identity');
}

async function getIdentityAuthBundle() {
  if (!isIdentityFirebaseReady()) {
    const err = new Error(
      'Central Identity Firebase configuration is missing. Follow docs/FIREBASE_SETUP_GUIDE.md to configure js/firebase/configs/identity.config.js.'
    );
    err.isUserFacing = true;
    throw err;
  }
  return getFirebaseProject('identity');
}

/**
 * Registers a new user with Firebase Auth and creates their central users/{uid}
 * identity profile + atomic username reservation in Cloud Firestore.
 */
export async function registerAccount({ username, displayName, email, password, confirmPassword }) {
  const check = validateRegistrationInput({ username, displayName, email, password, confirmPassword });
  if (!check.valid) {
    const firstMsg = Object.values(check.fieldErrors)[0];
    const err = new Error(firstMsg);
    err.isUserFacing = true;
    err.fieldErrors = check.fieldErrors;
    throw err;
  }

  const { auth, authMod } = await getIdentityAuthBundle();

  let createdUser = null;
  try {
    const credential = await authMod.createUserWithEmailAndPassword(
      auth,
      check.data.email,
      check.data.password
    );
    createdUser = credential.user;

    await authMod.updateProfile(createdUser, {
      displayName: check.data.displayName
    });

    const profile = await identityProfileService.createIdentityProfileWithUsername({
      uid: createdUser.uid,
      username: check.data.username,
      displayName: check.data.displayName,
      email: check.data.email
    });

    // Optional email verification (best-effort; Spark allows 1,000 verification emails/day)
    try {
      await authMod.sendEmailVerification(createdUser);
    } catch {
      // Non-fatal if throttled
    }

    return {
      user: createdUser,
      profile
    };
  } catch (err) {
    // Roll back newly created Auth user if username reservation / profile creation failed
    if (createdUser && err?.code !== 'auth/email-already-in-use') {
      try {
        await createdUser.delete();
      } catch {
        // Ignore rollback failure; user will be notified cleanly
      }
    }
    const friendly = new Error(mapAuthError(err));
    friendly.isUserFacing = true;
    friendly.originalCode = err?.code || 'unknown';
    throw friendly;
  }
}

/**
 * Authenticates an existing user using Email & Password.
 * Applies Remember Session preference via Firebase Auth persistence (Local vs Session).
 */
export async function loginAccount({ email, password, rememberSession = true }) {
  const emailCheck = validateEmail(email);
  if (!emailCheck.valid) {
    const err = new Error(emailCheck.error);
    err.isUserFacing = true;
    throw err;
  }

  if (!String(password || '').length) {
    const err = new Error('Please enter your password.');
    err.isUserFacing = true;
    throw err;
  }

  const { auth, authMod } = await getIdentityAuthBundle();

  try {
    const persistence = rememberSession
      ? authMod.browserLocalPersistence
      : authMod.browserSessionPersistence;
    await authMod.setPersistence(auth, persistence);

    const credential = await authMod.signInWithEmailAndPassword(auth, emailCheck.value, String(password));
    const user = credential.user;

    // Best-effort lastLoginAt update (non-blocking if rules are not yet published)
    let profile = null;
    try {
      profile = await identityProfileService.fetchProfile(user.uid, { forceRefresh: true });
      if (profile) {
        await identityProfileService.touchLastLogin(user.uid);
      }
    } catch {
      // Profile read/touch errors are surfaced cleanly on Profile page
    }

    return { user, profile };
  } catch (err) {
    const friendly = new Error(mapAuthError(err));
    friendly.isUserFacing = true;
    friendly.originalCode = err?.code || 'unknown';
    throw friendly;
  }
}

/**
 * Signs out the active Firebase user and clears cached identity profile data.
 */
export async function logoutAccount() {
  chatService.detachActiveListener();
  identityProfileService.clearCachedProfiles();
  notificationService.clearLiveNotifications();
  await divisionAuthBridge.signOutDivision('animus');
  if (!isIdentityFirebaseReady()) {
    return { signedOut: true, mode: 'demo' };
  }

  const { auth, authMod } = await getIdentityAuthBundle();
  await authMod.signOut(auth);
  return { signedOut: true, mode: 'firebase' };
}

/**
 * Sends a Firebase password reset email (Spark free tier: 150 emails/day).
 * Intentionally avoids revealing whether an email is registered to prevent account enumeration.
 */
export async function requestPasswordReset(email) {
  const emailCheck = validateEmail(email);
  if (!emailCheck.valid) {
    const err = new Error(emailCheck.error);
    err.isUserFacing = true;
    throw err;
  }

  const { auth, authMod } = await getIdentityAuthBundle();
  try {
    await authMod.sendPasswordResetEmail(auth, emailCheck.value);
    return {
      sent: true,
      message: 'If an account matches this email address, a password reset link has been sent.'
    };
  } catch (err) {
    if (err?.code === 'auth/user-not-found') {
      return {
        sent: true,
        message: 'If an account matches this email address, a password reset link has been sent.'
      };
    }
    const friendly = new Error(mapAuthError(err));
    friendly.isUserFacing = true;
    throw friendly;
  }
}

export const authService = Object.freeze({
  isIdentityFirebaseReady,
  mapAuthError,
  registerAccount,
  loginAccount,
  logoutAccount,
  requestPasswordReset
});
