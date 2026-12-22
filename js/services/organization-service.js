/**
 * PROJECT ECHO — ANIMUS Organization CRUD & Discovery Service (Phase 06)
 * Isolated strictly to Firebase Project: `animus` (project-echo-animus)
 * Collection: organizations/{organizationId}
 *
 * Zero-Waste Guarantees (RM0 Spark Plan):
 * - Hard query pagination limits (default 12, max 20 docs per request) — never loads entire collection.
 * - Client-side TTL cache (2 min) + request deduplication via ZeroWasteCache.
 * - Zero real-time listeners (onSnapshot) for directory/profile browsing.
 * - Diff-check before updates so unchanged edits incur 0 Firestore writes.
 * - 16 KB document payload size cap & strict No-Firebase-Storage enforcement.
 */

import { getFirebaseProject, isProjectConfigured } from '../firebase/firebase-registry.js';
import { appCache } from '../core/cache.js';
import { recordRead, recordCacheHit, recordWrite, recordDelete } from '../core/quota-tracker.js';
import { getState } from '../core/store.js';
import {
  ORGANIZATION_STATUS,
  ORGANIZATION_VISIBILITY,
  validateOrganizationInput,
  buildPermittedOrganizationPatch
} from '../models/animus.model.js';
import { divisionAuthBridge } from './division-auth-bridge.js';

const ORG_COLLECTION = 'organizations';
const CACHE_PREFIX = 'animus:organizations:';
const CACHE_TTL_MS = 2 * 60_000;
const MAX_PAGE_SIZE = 20;
const DEFAULT_PAGE_SIZE = 12;
const MAX_PAYLOAD_BYTES = 16 * 1024;

function clampPageSize(size) {
  const n = Number(size) || DEFAULT_PAGE_SIZE;
  return Math.min(Math.max(1, Math.floor(n)), MAX_PAGE_SIZE);
}

function assertPayloadUnderCap(payload) {
  const bytes = new TextEncoder().encode(JSON.stringify(payload || {})).length;
  if (bytes > MAX_PAYLOAD_BYTES) {
    const err = new Error('Organization payload exceeds Zero-Waste 16 KB document size limit.');
    err.isUserFacing = true;
    throw err;
  }
}

export function mapAnimusDbError(err) {
  const code = String(err?.code || '');
  const msg = String(err?.message || '');
  if (err?.isUserFacing && msg) return msg;
  if (code.includes('permission-denied') || msg.includes('Missing or insufficient permissions')) {
    return 'ANIMUS Firestore Security Rules blocked this request. Please publish firestore-rules/animus.rules in Firebase Console (Project Echo Animus) and ensure your ANIMUS session is unlocked.';
  }
  if (code.includes('failed-precondition') || msg.includes('index')) {
    return 'Firestore requires a composite index for this filtered query. Try browsing without combining extra filters or create the suggested index in Firebase Console.';
  }
  if (code.includes('resource-exhausted')) {
    return 'Spark Plan daily quota reached for Project Echo Animus. Operations will resume automatically after the daily reset (RM0 — no charges).';
  }
  return 'Unable to complete this ANIMUS organization request right now. Please try again.';
}

export function isAnimusConfigured() {
  return isProjectConfigured('animus');
}

function normalizeDoc(docSnap) {
  const data = docSnap.data();
  const toIso = (val) => {
    if (!val) return null;
    if (typeof val?.toDate === 'function') return val.toDate().toISOString();
    return String(val);
  };
  return {
    ...data,
    organizationId: data.organizationId || docSnap.id,
    createdAt: toIso(data.createdAt),
    updatedAt: toIso(data.updatedAt)
  };
}

export function invalidateOrganizationCaches() {
  appCache.invalidatePrefix(CACHE_PREFIX);
}

/**
 * Creates a new organization document with server timestamps and verified ANIMUS ownerUid.
 * Never accepts a client-supplied ownerUid.
 */
export async function createOrganization(input) {
  const check = validateOrganizationInput(input);
  if (!check.valid) {
    const err = new Error(check.errors[0]);
    err.isUserFacing = true;
    err.fieldErrors = check.fieldErrors;
    throw err;
  }

  const animusUser = await divisionAuthBridge.resolveDivisionAuthUser('animus');
  if (!animusUser) {
    const err = new Error('Please unlock your ANIMUS division session before creating an organization.');
    err.isUserFacing = true;
    err.code = 'animus/session-required';
    throw err;
  }

  const centralAuth = getState().auth;
  const ownerUsername =
    centralAuth?.profile?.username ||
    centralAuth?.firebaseUser?.displayName ||
    animusUser.email?.split('@')[0] ||
    'initiate';

  const { db, firestoreMod } = await getFirebaseProject('animus');
  const colRef = firestoreMod.collection(db, ORG_COLLECTION);
  const newDocRef = firestoreMod.doc(colRef);

  const baseRecord = {
    organizationId: newDocRef.id,
    name: check.data.name,
    nameLower: check.data.nameLower,
    description: check.data.description,
    category: check.data.category,
    visibility: check.data.visibility,
    ownerUid: animusUser.uid,
    ownerUsername: String(ownerUsername).slice(0, 40),
    logoURL: check.data.logoURL,
    status: ORGANIZATION_STATUS.ACTIVE
  };

  assertPayloadUnderCap(baseRecord);

  const displayName = String(
    centralAuth?.profile?.displayName || centralAuth?.firebaseUser?.displayName || ownerUsername
  ).trim().slice(0, 50);
  const avatarURL = String(centralAuth?.profile?.avatarURL || '').trim().slice(0, 300);

  const ownerMemberRef = firestoreMod.doc(db, ORG_COLLECTION, newDocRef.id, 'members', animusUser.uid);
  const userMemRef = firestoreMod.doc(db, 'user_memberships', animusUser.uid, 'orgs', newDocRef.id);

  const batch = firestoreMod.writeBatch(db);
  batch.set(newDocRef, {
    ...baseRecord,
    createdAt: firestoreMod.serverTimestamp(),
    updatedAt: firestoreMod.serverTimestamp()
  });
  batch.set(ownerMemberRef, {
    uid: animusUser.uid,
    username: String(ownerUsername).toLowerCase().slice(0, 24),
    displayName,
    avatarURL: avatarURL.startsWith('https://') ? avatarURL : '',
    role: 'OWNER',
    membershipStatus: 'active',
    joinedAt: firestoreMod.serverTimestamp(),
    updatedAt: firestoreMod.serverTimestamp()
  });
  batch.set(userMemRef, {
    organizationId: newDocRef.id,
    organizationName: check.data.name,
    category: check.data.category,
    visibility: check.data.visibility,
    role: 'OWNER',
    joinedAt: firestoreMod.serverTimestamp()
  });

  await batch.commit();

  recordWrite('animus', 3);
  invalidateOrganizationCaches();

  const nowIso = new Date().toISOString();
  return {
    ...baseRecord,
    createdAt: nowIso,
    updatedAt: nowIso
  };
}

/**
 * Fetches paginated organizations owned by the active ANIMUS user.
 */
export async function fetchOwnedOrganizations({ pageSize = DEFAULT_PAGE_SIZE, cursor = null, forceRefresh = false } = {}) {
  if (!isAnimusConfigured()) return { items: [], lastVisible: null, hasMore: false, fromCache: false };

  const animusUser = await divisionAuthBridge.resolveDivisionAuthUser('animus');
  if (!animusUser) return { items: [], lastVisible: null, hasMore: false, fromCache: false, requiresDivisionSync: true };

  const safeLimit = clampPageSize(pageSize);
  const cacheKey = !cursor ? `${CACHE_PREFIX}owned:${animusUser.uid}:${safeLimit}` : null;

  if (cacheKey && !forceRefresh) {
    const cached = appCache.get(cacheKey);
    if (cached) {
      recordCacheHit('animus');
      return { ...cached, fromCache: true };
    }
  }

  const { db, firestoreMod } = await getFirebaseProject('animus');
  const colRef = firestoreMod.collection(db, ORG_COLLECTION);
  const constraints = [
    firestoreMod.where('ownerUid', '==', animusUser.uid),
    firestoreMod.limit(safeLimit)
  ];
  if (cursor) {
    constraints.push(firestoreMod.startAfter(cursor));
  }

  const snap = await firestoreMod.getDocs(firestoreMod.query(colRef, ...constraints));
  const items = snap.docs.map(normalizeDoc);
  const bytes = new TextEncoder().encode(JSON.stringify(items)).length;
  recordRead('animus', Math.max(1, snap.size), bytes);

  const result = {
    items,
    lastVisible: snap.docs[snap.docs.length - 1] || null,
    hasMore: snap.size === safeLimit,
    fromCache: false
  };

  if (cacheKey) {
    appCache.set(cacheKey, result, CACHE_TTL_MS);
  }
  return result;
}

/**
 * Discovers PUBLIC organizations only (never exposes PRIVATE organizations to unauthorized users).
 * Uses strict pagination limit and caches base discovery pages to conserve Spark reads.
 */
export async function discoverPublicOrganizations({
  search = '',
  category = 'ALL',
  pageSize = DEFAULT_PAGE_SIZE,
  cursor = null,
  forceRefresh = false
} = {}) {
  if (!isAnimusConfigured()) return { items: [], lastVisible: null, hasMore: false, fromCache: false };

  const safeLimit = clampPageSize(pageSize);
  const cleanSearch = String(search || '').trim().toLowerCase();
  const cleanCat = String(category || 'ALL').trim();
  const cacheKey = !cursor ? `${CACHE_PREFIX}public:${cleanCat}:${safeLimit}` : null;

  const loadPage = async () => {
    const { db, firestoreMod } = await getFirebaseProject('animus');
    const colRef = firestoreMod.collection(db, ORG_COLLECTION);
    const constraints = [
      firestoreMod.where('visibility', '==', ORGANIZATION_VISIBILITY.PUBLIC),
      firestoreMod.limit(safeLimit)
    ];
    if (cleanCat && cleanCat !== 'ALL' && cleanCat !== 'All Categories') {
      constraints.splice(1, 0, firestoreMod.where('category', '==', cleanCat));
    }
    if (cursor) {
      constraints.push(firestoreMod.startAfter(cursor));
    }

    const snap = await firestoreMod.getDocs(firestoreMod.query(colRef, ...constraints));
    const items = snap.docs.map(normalizeDoc);
    const bytes = new TextEncoder().encode(JSON.stringify(items)).length;
    recordRead('animus', Math.max(1, snap.size), bytes);

    return {
      items,
      lastVisible: snap.docs[snap.docs.length - 1] || null,
      hasMore: snap.size === safeLimit
    };
  };

  let rawResult;
  let fromCache = false;

  if (cacheKey && !forceRefresh) {
    const cached = appCache.get(cacheKey);
    if (cached) {
      recordCacheHit('animus');
      rawResult = cached;
      fromCache = true;
    }
  }

  if (!rawResult) {
    rawResult = await loadPage();
    if (cacheKey) {
      appCache.set(cacheKey, rawResult, CACHE_TTL_MS);
    }
  }

  const filteredItems = cleanSearch
    ? rawResult.items.filter(
        (org) =>
          org.name.toLowerCase().includes(cleanSearch) ||
          org.description.toLowerCase().includes(cleanSearch)
      )
    : rawResult.items;

  return {
    items: filteredItems,
    lastVisible: rawResult.lastVisible,
    hasMore: rawResult.hasMore,
    fromCache
  };
}

/**
 * Fetches a single organization document by ID (cached for 2 minutes).
 */
export async function fetchOrganizationById(organizationId, { forceRefresh = false } = {}) {
  const cleanId = String(organizationId || '').trim();
  if (!cleanId || !isAnimusConfigured()) return null;

  const cacheKey = `${CACHE_PREFIX}doc:${cleanId}`;
  if (!forceRefresh) {
    const cached = appCache.get(cacheKey);
    if (cached) {
      recordCacheHit('animus');
      return cached;
    }
  }

  const { db, firestoreMod } = await getFirebaseProject('animus');
  const ref = firestoreMod.doc(db, ORG_COLLECTION, cleanId);
  const snap = await firestoreMod.getDoc(ref);
  recordRead('animus', 1, snap.exists() ? 512 : 64);

  if (!snap.exists()) return null;

  const normalized = normalizeDoc(snap);
  appCache.set(cacheKey, normalized, CACHE_TTL_MS);
  return normalized;
}

/**
 * Updates ONLY permitted fields of an organization owned by the active ANIMUS user.
 * Skips Firestore write completely if nothing changed (Zero-Waste diff check).
 */
export async function updateOrganization(organizationId, currentOrg, updates) {
  const cleanId = String(organizationId || '').trim();
  const animusUser = await divisionAuthBridge.resolveDivisionAuthUser('animus');
  if (!animusUser) {
    const err = new Error('Please unlock your ANIMUS session to edit this organization.');
    err.isUserFacing = true;
    throw err;
  }

  if (currentOrg && currentOrg.ownerUid !== animusUser.uid) {
    const err = new Error('Only the organization owner may edit this organization.');
    err.isUserFacing = true;
    throw err;
  }

  const built = buildPermittedOrganizationPatch(updates);
  if (!built.valid) {
    const err = new Error(Object.values(built.fieldErrors)[0]);
    err.isUserFacing = true;
    err.fieldErrors = built.fieldErrors;
    throw err;
  }

  if (currentOrg) {
    const unchanged =
      currentOrg.name === built.patch.name &&
      currentOrg.description === built.patch.description &&
      currentOrg.category === built.patch.category &&
      currentOrg.visibility === built.patch.visibility &&
      (currentOrg.logoURL || '') === built.patch.logoURL;

    if (unchanged) {
      return { saved: false, unchanged: true, organization: currentOrg };
    }
  }

  assertPayloadUnderCap(built.patch);

  const { db, firestoreMod } = await getFirebaseProject('animus');
  const ref = firestoreMod.doc(db, ORG_COLLECTION, cleanId);
  await firestoreMod.updateDoc(ref, {
    ...built.patch,
    updatedAt: firestoreMod.serverTimestamp()
  });

  recordWrite('animus', 1);
  invalidateOrganizationCaches();

  return {
    saved: true,
    unchanged: false,
    organization: {
      ...(currentOrg || { organizationId: cleanId }),
      ...built.patch,
      updatedAt: new Date().toISOString()
    }
  };
}

/**
 * Safely deletes ONLY the organizations/{organizationId} document owned by the current ANIMUS user.
 * Callers MUST present a confirmation modal naming the exact organization first.
 */
export async function deleteOrganization(organizationId, currentOrg) {
  const cleanId = String(organizationId || '').trim();
  const animusUser = await divisionAuthBridge.resolveDivisionAuthUser('animus');
  if (!animusUser) {
    const err = new Error('Please unlock your ANIMUS session to delete this organization.');
    err.isUserFacing = true;
    throw err;
  }

  if (currentOrg && currentOrg.ownerUid !== animusUser.uid) {
    const err = new Error('Only the organization owner may delete this organization.');
    err.isUserFacing = true;
    throw err;
  }

  const { db, firestoreMod } = await getFirebaseProject('animus');
  const ref = firestoreMod.doc(db, ORG_COLLECTION, cleanId);
  await firestoreMod.deleteDoc(ref);

  recordDelete('animus', 1);
  invalidateOrganizationCaches();

  return { deleted: true, organizationId: cleanId };
}

export const organizationService = Object.freeze({
  isAnimusConfigured,
  mapAnimusDbError,
  createOrganization,
  fetchOwnedOrganizations,
  discoverPublicOrganizations,
  fetchOrganizationById,
  updateOrganization,
  deleteOrganization,
  invalidateOrganizationCaches
});
