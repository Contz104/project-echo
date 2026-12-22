/**
 * PROJECT ECHO — ANIMUS Member Directory & Role Management Service (Phase 07)
 * Isolated strictly to Firebase Project: `animus` (project-echo-animus)
 *
 * Collections:
 * - animus_profiles/{uid}                         (Public-safe directory; ZERO private emails!)
 * - organizations/{organizationId}/members/{uid}  (Canonical member roster & RBAC role)
 * - user_memberships/{uid}/orgs/{organizationId}  (User's joined/owned org lookup index)
 *
 * Zero-Waste Guarantees:
 * - Paginated reads (default 15, max 25) + 2-minute TTL caching via ZeroWasteCache.
 * - Zero real-time onSnapshot listeners; zero background polling.
 */

import { getFirebaseProject, isProjectConfigured } from '../firebase/firebase-registry.js';
import { appCache } from '../core/cache.js';
import { recordRead, recordCacheHit, recordWrite, recordDelete } from '../core/quota-tracker.js';
import { getState } from '../core/store.js';
import {
  ORG_ROLES,
  MEMBERSHIP_STATUS,
  canChangeMemberRole,
  canRemoveMember
} from '../models/animus-membership.model.js';
import { divisionAuthBridge } from './division-auth-bridge.js';
import { mapAnimusDbError } from './organization-service.js';

const CACHE_PREFIX = 'animus:members:';
const CACHE_TTL_MS = 2 * 60_000;
const MAX_MEMBER_PAGE = 25;

function toIso(val) {
  if (!val) return null;
  if (typeof val?.toDate === 'function') return val.toDate().toISOString();
  return String(val);
}

function normalizeMember(docSnap) {
  const data = docSnap.data();
  return {
    ...data,
    uid: data.uid || docSnap.id,
    joinedAt: toIso(data.joinedAt),
    updatedAt: toIso(data.updatedAt)
  };
}

export function invalidateMemberCaches(organizationId = null) {
  if (organizationId) {
    appCache.invalidatePrefix(`${CACHE_PREFIX}org:${organizationId}:`);
  } else {
    appCache.invalidatePrefix(CACHE_PREFIX);
  }
  appCache.invalidatePrefix(`${CACHE_PREFIX}joined:`);
}

/**
 * Registers or refreshes the signed-in user's public-safe ANIMUS directory profile
 * (`animus_profiles/{animusUid}`) so authorized owners/admins can search and invite them
 * without exposing private email addresses or running unsupported cross-project queries.
 */
export async function syncAnimusDirectoryProfile() {
  if (!isProjectConfigured('animus')) return null;

  const animusUser = await divisionAuthBridge.resolveDivisionAuthUser('animus');
  if (!animusUser) return null;

  const cacheKey = `${CACHE_PREFIX}dir-synced:${animusUser.uid}`;
  if (appCache.get(cacheKey)) {
    return appCache.get(cacheKey);
  }

  const centralAuth = getState().auth;
  const fallbackName = animusUser.email?.split('@')[0] || 'initiate';
  const username = String(centralAuth?.profile?.username || fallbackName)
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_.-]/g, '')
    .slice(0, 24) || 'initiate';
  const displayName = String(
    centralAuth?.profile?.displayName || centralAuth?.firebaseUser?.displayName || username
  ).trim().slice(0, 50);
  const avatarURL = String(centralAuth?.profile?.avatarURL || '').trim().slice(0, 300);

  const { db, firestoreMod } = await getFirebaseProject('animus');
  const ref = firestoreMod.doc(db, 'animus_profiles', animusUser.uid);

  const record = {
    uid: animusUser.uid,
    username,
    displayName,
    avatarURL: avatarURL.startsWith('https://') ? avatarURL : '',
    updatedAt: firestoreMod.serverTimestamp()
  };

  await firestoreMod.setDoc(ref, record, { merge: true });
  recordWrite('animus', 1);

  const safeCopy = { ...record, updatedAt: new Date().toISOString() };
  appCache.set(cacheKey, safeCopy, 10 * 60_000);
  return safeCopy;
}

/**
 * Searches registered ANIMUS directory users by username prefix (`limit(10)`).
 * Returns ONLY public-safe fields (uid, username, displayName, avatarURL) — NEVER emails.
 */
export async function searchRegisteredAnimusUsers(prefix, { excludeUid = null } = {}) {
  const clean = String(prefix || '').trim().toLowerCase().replace(/^@/, '');
  if (clean.length < 2 || !isProjectConfigured('animus')) return [];

  const { db, firestoreMod } = await getFirebaseProject('animus');
  const colRef = firestoreMod.collection(db, 'animus_profiles');
  const q = firestoreMod.query(
    colRef,
    firestoreMod.where('username', '>=', clean),
    firestoreMod.where('username', '<=', `${clean}\uf8ff`),
    firestoreMod.limit(10)
  );

  const snap = await firestoreMod.getDocs(q);
  const results = snap.docs
    .map((d) => {
      const data = d.data();
      return {
        uid: data.uid || d.id,
        username: data.username || '',
        displayName: data.displayName || data.username || 'User',
        avatarURL: data.avatarURL || ''
      };
    })
    .filter((u) => !excludeUid || u.uid !== excludeUid);

  recordRead('animus', Math.max(1, snap.size), snap.size * 160);
  return results;
}

/**
 * Fetches paginated members for an organization (`organizations/{orgId}/members`).
 */
export async function fetchOrganizationMembers(organizationId, { pageSize = 15, cursor = null, forceRefresh = false } = {}) {
  const cleanOrgId = String(organizationId || '').trim();
  if (!cleanOrgId || !isProjectConfigured('animus')) {
    return { items: [], lastVisible: null, hasMore: false, fromCache: false };
  }

  const safeLimit = Math.min(Math.max(1, Number(pageSize) || 15), MAX_MEMBER_PAGE);
  const cacheKey = !cursor ? `${CACHE_PREFIX}org:${cleanOrgId}:p:${safeLimit}` : null;

  if (cacheKey && !forceRefresh) {
    const cached = appCache.get(cacheKey);
    if (cached) {
      recordCacheHit('animus');
      return { ...cached, fromCache: true };
    }
  }

  const { db, firestoreMod } = await getFirebaseProject('animus');
  const colRef = firestoreMod.collection(db, 'organizations', cleanOrgId, 'members');
  const constraints = [firestoreMod.limit(safeLimit)];
  if (cursor) constraints.push(firestoreMod.startAfter(cursor));

  const snap = await firestoreMod.getDocs(firestoreMod.query(colRef, ...constraints));
  const items = snap.docs.map(normalizeMember);
  recordRead('animus', Math.max(1, snap.size), items.length * 256);

  const result = {
    items,
    lastVisible: snap.docs[snap.docs.length - 1] || null,
    hasMore: snap.size === safeLimit,
    fromCache: false
  };

  if (cacheKey) appCache.set(cacheKey, result, CACHE_TTL_MS);
  return result;
}

/**
 * Fetches a single member document (`organizations/{orgId}/members/{uid}`).
 */
export async function fetchMemberRecord(organizationId, uid) {
  if (!organizationId || !uid || !isProjectConfigured('animus')) return null;
  const { db, firestoreMod } = await getFirebaseProject('animus');
  const ref = firestoreMod.doc(db, 'organizations', organizationId, 'members', uid);
  const snap = await firestoreMod.getDoc(ref);
  recordRead('animus', 1, snap.exists() ? 256 : 64);
  return snap.exists() ? normalizeMember(snap) : null;
}

/**
 * Ensures the organization owner has a canonical `OWNER` member doc (useful for
 * Phase 06 organizations created before Phase 07 was enabled).
 */
export async function ensureOwnerMembershipBootstrapped(org) {
  if (!org?.organizationId || !isProjectConfigured('animus')) return null;
  const animusUser = await divisionAuthBridge.resolveDivisionAuthUser('animus');
  if (!animusUser || org.ownerUid !== animusUser.uid) return null;

  const existing = await fetchMemberRecord(org.organizationId, animusUser.uid);
  if (existing) return existing;

  const profile = (await syncAnimusDirectoryProfile()) || {
    uid: animusUser.uid,
    username: org.ownerUsername || 'owner',
    displayName: org.ownerUsername || 'Owner',
    avatarURL: ''
  };

  const { db, firestoreMod } = await getFirebaseProject('animus');
  const batch = firestoreMod.writeBatch(db);
  const memberRef = firestoreMod.doc(db, 'organizations', org.organizationId, 'members', animusUser.uid);
  const userMemRef = firestoreMod.doc(db, 'user_memberships', animusUser.uid, 'orgs', org.organizationId);

  batch.set(memberRef, {
    uid: animusUser.uid,
    username: profile.username,
    displayName: profile.displayName,
    avatarURL: profile.avatarURL || '',
    role: ORG_ROLES.OWNER,
    membershipStatus: MEMBERSHIP_STATUS.ACTIVE,
    joinedAt: firestoreMod.serverTimestamp(),
    updatedAt: firestoreMod.serverTimestamp()
  });

  batch.set(userMemRef, {
    organizationId: org.organizationId,
    organizationName: org.name,
    category: org.category || 'Other',
    visibility: org.visibility || 'PUBLIC',
    role: ORG_ROLES.OWNER,
    joinedAt: firestoreMod.serverTimestamp()
  });

  await batch.commit();
  recordWrite('animus', 2);
  invalidateMemberCaches(org.organizationId);
  return fetchMemberRecord(org.organizationId, animusUser.uid);
}

/**
 * Fetches all organizations joined/owned by the signed-in ANIMUS user via `user_memberships/{uid}/orgs`.
 */
export async function fetchUserMemberships({ pageSize = 20, forceRefresh = false } = {}) {
  if (!isProjectConfigured('animus')) return { items: [], fromCache: false };
  const animusUser = await divisionAuthBridge.resolveDivisionAuthUser('animus');
  if (!animusUser) return { items: [], fromCache: false, requiresDivisionSync: true };

  const cacheKey = `${CACHE_PREFIX}joined:${animusUser.uid}`;
  if (!forceRefresh) {
    const cached = appCache.get(cacheKey);
    if (cached) {
      recordCacheHit('animus');
      return { items: cached, fromCache: true };
    }
  }

  const { db, firestoreMod } = await getFirebaseProject('animus');
  const colRef = firestoreMod.collection(db, 'user_memberships', animusUser.uid, 'orgs');
  const snap = await firestoreMod.getDocs(firestoreMod.query(colRef, firestoreMod.limit(Math.min(pageSize, 25))));
  const items = snap.docs.map((d) => ({
    ...d.data(),
    organizationId: d.data().organizationId || d.id,
    joinedAt: toIso(d.data().joinedAt)
  }));

  recordRead('animus', Math.max(1, snap.size), items.length * 200);
  appCache.set(cacheKey, items, CACHE_TTL_MS);
  return { items, fromCache: false };
}

/**
 * Updates a member's role according to strict RBAC rules (validated client-side & enforced in animus.rules).
 */
export async function updateMemberRole(organizationId, actorRole, targetMember, nextRole) {
  const animusUser = await divisionAuthBridge.resolveDivisionAuthUser('animus');
  if (!animusUser) {
    const err = new Error('Please unlock your ANIMUS session first.');
    err.isUserFacing = true;
    throw err;
  }

  if (!canChangeMemberRole(actorRole, animusUser.uid, targetMember, nextRole)) {
    const err = new Error('You do not have permission to assign that role to this member.');
    err.isUserFacing = true;
    throw err;
  }

  const { db, firestoreMod } = await getFirebaseProject('animus');
  const memberRef = firestoreMod.doc(db, 'organizations', organizationId, 'members', targetMember.uid);
  await firestoreMod.updateDoc(memberRef, {
    role: nextRole,
    updatedAt: firestoreMod.serverTimestamp()
  });

  recordWrite('animus', 1);
  invalidateMemberCaches(organizationId);
  return { ...targetMember, role: nextRole, updatedAt: new Date().toISOString() };
}

/**
 * Removes a member (or lets a non-OWNER voluntarily leave).
 * Never permits removing the organization OWNER.
 */
export async function removeOrganizationMember(organizationId, actorRole, targetMember) {
  const animusUser = await divisionAuthBridge.resolveDivisionAuthUser('animus');
  if (!animusUser) {
    const err = new Error('Please unlock your ANIMUS session first.');
    err.isUserFacing = true;
    throw err;
  }

  if (!canRemoveMember(actorRole, animusUser.uid, targetMember)) {
    const err = new Error('You are not authorized to remove this member (Owners cannot be removed).');
    err.isUserFacing = true;
    throw err;
  }

  const { db, firestoreMod } = await getFirebaseProject('animus');
  const batch = firestoreMod.writeBatch(db);
  const memberRef = firestoreMod.doc(db, 'organizations', organizationId, 'members', targetMember.uid);
  const userMemRef = firestoreMod.doc(db, 'user_memberships', targetMember.uid, 'orgs', organizationId);

  batch.delete(memberRef);
  batch.delete(userMemRef);
  await batch.commit();

  recordDelete('animus', 2);
  invalidateMemberCaches(organizationId);
  return { removed: true, uid: targetMember.uid };
}

export const membershipService = Object.freeze({
  syncAnimusDirectoryProfile,
  searchRegisteredAnimusUsers,
  fetchOrganizationMembers,
  fetchMemberRecord,
  ensureOwnerMembershipBootstrapped,
  fetchUserMemberships,
  updateMemberRole,
  removeOrganizationMember,
  invalidateMemberCaches,
  mapAnimusDbError
});
