/**
 * PROJECT ECHO — Central Identity Profile Service (Phase 03)
 * Manages users/{uid} records and atomic usernames/{usernameLower} reservations
 * strictly inside the isolated `identity` Firebase project.
 *
 * Zero-Waste Practices:
 * - Caches users/{uid} in ZeroWasteCache (5-minute TTL) to avoid redundant reads.
 * - Uses explicit Save actions + diff check so unchanged edits generate 0 Firestore writes.
 * - Rejects oversized payloads (>16KB) and strictly forbids Firebase Storage uploads.
 */

import { getFirebaseProject, isProjectConfigured } from '../firebase/firebase-registry.js';
import { appCache } from '../core/cache.js';
import { recordRead, recordCacheHit, recordWrite } from '../core/quota-tracker.js';
import {
  createUserIdentityRecord,
  buildPermittedProfilePatch,
  validateUsername
} from '../models/identity.model.js';

const PROFILE_CACHE_PREFIX = 'identity:users:';
const PROFILE_TTL_MS = 5 * 60_000;

export async function createIdentityProfileWithUsername({ uid, username, displayName, email }) {
  const usernameCheck = validateUsername(username);
  if (!usernameCheck.valid) {
    const err = new Error(usernameCheck.error);
    err.isUserFacing = true;
    throw err;
  }

  const { db, firestoreMod } = await getFirebaseProject('identity');
  const profileRecord = createUserIdentityRecord({
    uid,
    username: usernameCheck.value,
    displayName,
    email
  });

  const usernameRef = firestoreMod.doc(db, 'usernames', usernameCheck.value);
  const userRef = firestoreMod.doc(db, 'users', uid);

  await firestoreMod.runTransaction(db, async (tx) => {
    const existingUsername = await tx.get(usernameRef);
    recordRead('identity', 1, 128);

    if (existingUsername.exists()) {
      const dupErr = new Error('That username is already taken. Please choose another username.');
      dupErr.isUserFacing = true;
      dupErr.code = 'echo/username-taken';
      throw dupErr;
    }

    tx.set(usernameRef, {
      uid,
      username: usernameCheck.value,
      createdAt: profileRecord.createdAt
    });
    tx.set(userRef, profileRecord);
  });

  recordWrite('identity', 2);
  appCache.set(`${PROFILE_CACHE_PREFIX}${uid}`, profileRecord, PROFILE_TTL_MS);
  return profileRecord;
}

export async function fetchProfile(uid, { forceRefresh = false } = {}) {
  if (!uid || !isProjectConfigured('identity')) return null;

  const cacheKey = `${PROFILE_CACHE_PREFIX}${uid}`;
  if (!forceRefresh) {
    const cached = appCache.get(cacheKey);
    if (cached) {
      recordCacheHit('identity');
      return cached;
    }
  }

  const { db, firestoreMod } = await getFirebaseProject('identity');
  const userRef = firestoreMod.doc(db, 'users', uid);
  const snap = await firestoreMod.getDoc(userRef);
  recordRead('identity', 1, snap.exists() ? 512 : 64);

  if (!snap.exists()) return null;

  const data = { uid: snap.id, ...snap.data() };
  appCache.set(cacheKey, data, PROFILE_TTL_MS);
  return data;
}

/**
 * Updates ONLY permitted user profile fields (displayName, avatarURL, preferences).
 * Skips Firestore write completely if no fields actually changed (Zero-Waste diff check).
 */
export async function updateOwnProfile(uid, currentProfile, updates) {
  if (!uid) {
    const err = new Error('You must be signed in to update your profile.');
    err.isUserFacing = true;
    throw err;
  }

  const built = buildPermittedProfilePatch(updates);
  if (!built.valid) {
    const err = new Error(Object.values(built.errors)[0]);
    err.isUserFacing = true;
    err.fieldErrors = built.errors;
    throw err;
  }

  // Zero-Waste diff check: avoid writing unchanged data
  if (currentProfile) {
    const unchanged =
      currentProfile.displayName === built.patch.displayName &&
      (currentProfile.avatarURL || '') === built.patch.avatarURL &&
      JSON.stringify(currentProfile.preferences || {}) === JSON.stringify(built.patch.preferences);

    if (unchanged) {
      return { saved: false, unchanged: true, profile: currentProfile };
    }
  }

  const { db, firestoreMod } = await getFirebaseProject('identity');
  const userRef = firestoreMod.doc(db, 'users', uid);
  await firestoreMod.updateDoc(userRef, built.patch);
  recordWrite('identity', 1);

  const updatedProfile = {
    ...(currentProfile || { uid }),
    ...built.patch
  };
  appCache.set(`${PROFILE_CACHE_PREFIX}${uid}`, updatedProfile, PROFILE_TTL_MS);

  return { saved: true, unchanged: false, profile: updatedProfile };
}

export async function touchLastLogin(uid) {
  if (!uid || !isProjectConfigured('identity')) return;
  const { db, firestoreMod } = await getFirebaseProject('identity');
  const userRef = firestoreMod.doc(db, 'users', uid);
  const now = new Date().toISOString();
  await firestoreMod.updateDoc(userRef, { lastLoginAt: now });
  recordWrite('identity', 1);
  appCache.invalidate(`${PROFILE_CACHE_PREFIX}${uid}`);
}

export function clearCachedProfiles() {
  appCache.invalidatePrefix(PROFILE_CACHE_PREFIX);
}

export const identityProfileService = Object.freeze({
  createIdentityProfileWithUsername,
  fetchProfile,
  updateOwnProfile,
  touchLastLogin,
  clearCachedProfiles
});
