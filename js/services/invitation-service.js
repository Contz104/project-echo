/**
 * PROJECT ECHO — ANIMUS Invitation Workflow Service (Phase 07)
 * Isolated strictly to Firebase Project: `animus` (project-echo-animus)
 *
 * Collections:
 * - organizations/{organizationId}/invitations/{invitationId}  (Canonical org invitation log)
 * - user_invitations/{invitedUid}/items/{invitationId}         (Recipient inbox mirror; 0 composite index needed)
 *
 * Security & Zero-Waste Guarantees:
 * - Prevents inviting existing members & duplicate PENDING invitations.
 * - Enforces safe status transitions (PENDING -> ACCEPTED | REJECTED | CANCELLED) & expiration checks.
 * - Syncs real PENDING invitations into Global Notification Center without polling.
 */

import { getFirebaseProject, isProjectConfigured } from '../firebase/firebase-registry.js';
import { appCache } from '../core/cache.js';
import { recordRead, recordCacheHit, recordWrite } from '../core/quota-tracker.js';
import {
  ORG_ROLES,
  MEMBERSHIP_STATUS,
  INVITATION_STATUS,
  DEFAULT_INVITATION_TTL_DAYS,
  canInviteMembers,
  canCancelInvitation,
  canRespondToInvitation,
  getEffectiveInvitationStatus
} from '../models/animus-membership.model.js';
import { divisionAuthBridge } from './division-auth-bridge.js';
import { membershipService } from './membership-service.js';
import { notificationService } from './notification-service.js';
import { mapAnimusDbError } from './organization-service.js';

const CACHE_PREFIX = 'animus:invitations:';
const CACHE_TTL_MS = 90_000;

function toIso(val) {
  if (!val) return null;
  if (typeof val?.toDate === 'function') return val.toDate().toISOString();
  return String(val);
}

function normalizeInvitation(docSnap) {
  const data = docSnap.data();
  const base = {
    ...data,
    invitationId: data.invitationId || docSnap.id,
    createdAt: toIso(data.createdAt),
    expiresAt: toIso(data.expiresAt),
    respondedAt: toIso(data.respondedAt)
  };
  return {
    ...base,
    effectiveStatus: getEffectiveInvitationStatus(base)
  };
}

export function invalidateInvitationCaches(organizationId = null) {
  if (organizationId) {
    appCache.invalidatePrefix(`${CACHE_PREFIX}org:${organizationId}:`);
  } else {
    appCache.invalidatePrefix(CACHE_PREFIX);
  }
  appCache.invalidatePrefix(`${CACHE_PREFIX}inbox:`);
}

/**
 * Creates a new PENDING invitation for a verified registered ANIMUS user.
 * Prevents self-invites, inviting existing members, and duplicate active PENDING invitations.
 */
export async function sendOrganizationInvitation({ organization, actorRole, targetUser, ttlDays = DEFAULT_INVITATION_TTL_DAYS }) {
  const animusUser = await divisionAuthBridge.resolveDivisionAuthUser('animus');
  if (!animusUser) {
    const err = new Error('Please unlock your ANIMUS session first.');
    err.isUserFacing = true;
    throw err;
  }

  if (!canInviteMembers(actorRole)) {
    const err = new Error('Only Organization Owners and Administrators may invite members.');
    err.isUserFacing = true;
    throw err;
  }

  if (!targetUser?.uid || !targetUser?.username) {
    const err = new Error('Please select a valid registered ANIMUS user to invite.');
    err.isUserFacing = true;
    throw err;
  }

  if (targetUser.uid === animusUser.uid) {
    const err = new Error('You cannot invite yourself to this organization.');
    err.isUserFacing = true;
    throw err;
  }

  // Verify recipient is not already an active member
  const existingMember = await membershipService.fetchMemberRecord(organization.organizationId, targetUser.uid);
  if (existingMember) {
    const err = new Error(`@${targetUser.username} is already a member of this organization.`);
    err.isUserFacing = true;
    throw err;
  }

  // Prevent duplicate active PENDING invitations for the same user & organization
  const existingInvites = await fetchOrganizationInvitations(organization.organizationId, { forceRefresh: true });
  const hasActivePending = existingInvites.items.some(
    (inv) => inv.invitedUid === targetUser.uid && inv.effectiveStatus === INVITATION_STATUS.PENDING
  );
  if (hasActivePending) {
    const err = new Error(`A pending invitation already exists for @${targetUser.username}.`);
    err.isUserFacing = true;
    throw err;
  }

  const actorProfile = (await membershipService.syncAnimusDirectoryProfile()) || {
    username: animusUser.email?.split('@')[0] || 'admin'
  };

  const { db, firestoreMod } = await getFirebaseProject('animus');
  const orgInvCol = firestoreMod.collection(db, 'organizations', organization.organizationId, 'invitations');
  const newInvRef = firestoreMod.doc(orgInvCol);
  const inboxRef = firestoreMod.doc(db, 'user_invitations', targetUser.uid, 'items', newInvRef.id);

  const expiresDate = new Date(Date.now() + Math.max(1, Math.min(30, ttlDays)) * 24 * 60 * 60 * 1000);
  const expiresTimestamp = firestoreMod.Timestamp.fromDate(expiresDate);

  const payload = {
    invitationId: newInvRef.id,
    organizationId: organization.organizationId,
    organizationName: organization.name,
    organizationCategory: organization.category || 'Other',
    organizationVisibility: organization.visibility || 'PUBLIC',
    invitedUid: targetUser.uid,
    invitedUsername: targetUser.username,
    invitedByUid: animusUser.uid,
    invitedByUsername: actorProfile.username,
    status: INVITATION_STATUS.PENDING,
    createdAt: firestoreMod.serverTimestamp(),
    expiresAt: expiresTimestamp
  };

  const batch = firestoreMod.writeBatch(db);
  batch.set(newInvRef, payload);
  batch.set(inboxRef, payload);
  await batch.commit();

  recordWrite('animus', 2);
  invalidateInvitationCaches(organization.organizationId);

  return {
    ...payload,
    createdAt: new Date().toISOString(),
    expiresAt: expiresDate.toISOString(),
    effectiveStatus: INVITATION_STATUS.PENDING
  };
}

/**
 * Fetches paginated invitations for a specific organization (Owner/Admin view).
 */
export async function fetchOrganizationInvitations(organizationId, { pageSize = 20, forceRefresh = false } = {}) {
  if (!organizationId || !isProjectConfigured('animus')) {
    return { items: [], fromCache: false };
  }

  const safeLimit = Math.min(Math.max(1, Number(pageSize) || 20), 25);
  const cacheKey = `${CACHE_PREFIX}org:${organizationId}:p:${safeLimit}`;

  if (!forceRefresh) {
    const cached = appCache.get(cacheKey);
    if (cached) {
      recordCacheHit('animus');
      return { items: cached, fromCache: true };
    }
  }

  const { db, firestoreMod } = await getFirebaseProject('animus');
  const colRef = firestoreMod.collection(db, 'organizations', organizationId, 'invitations');
  const snap = await firestoreMod.getDocs(firestoreMod.query(colRef, firestoreMod.limit(safeLimit)));
  const items = snap.docs.map(normalizeInvitation);
  recordRead('animus', Math.max(1, snap.size), items.length * 256);

  appCache.set(cacheKey, items, CACHE_TTL_MS);
  return { items, fromCache: false };
}

/**
 * Fetches incoming invitations for the signed-in ANIMUS user (`user_invitations/{uid}/items`)
 * and synchronizes live PENDING invitations into the Global Notification Center (0 polling).
 */
export async function fetchIncomingInvitations({ pageSize = 20, forceRefresh = false } = {}) {
  if (!isProjectConfigured('animus')) return { items: [], fromCache: false };

  const animusUser = await divisionAuthBridge.resolveDivisionAuthUser('animus');
  if (!animusUser) return { items: [], fromCache: false, requiresDivisionSync: true };

  const safeLimit = Math.min(Math.max(1, Number(pageSize) || 20), 25);
  const cacheKey = `${CACHE_PREFIX}inbox:${animusUser.uid}`;

  if (!forceRefresh) {
    const cached = appCache.get(cacheKey);
    if (cached) {
      recordCacheHit('animus');
      notificationService.syncLiveAnimusInvitations(
        cached.filter((inv) => inv.effectiveStatus === INVITATION_STATUS.PENDING)
      );
      return { items: cached, fromCache: true };
    }
  }

  const { db, firestoreMod } = await getFirebaseProject('animus');
  const colRef = firestoreMod.collection(db, 'user_invitations', animusUser.uid, 'items');
  const snap = await firestoreMod.getDocs(firestoreMod.query(colRef, firestoreMod.limit(safeLimit)));
  const items = snap.docs.map(normalizeInvitation);
  recordRead('animus', Math.max(1, snap.size), items.length * 256);

  appCache.set(cacheKey, items, CACHE_TTL_MS);
  notificationService.syncLiveAnimusInvitations(
    items.filter((inv) => inv.effectiveStatus === INVITATION_STATUS.PENDING)
  );
  return { items, fromCache: false };
}

/**
 * Accepts a PENDING, non-expired invitation atomically:
 * updates both invitation records to ACCEPTED + creates MEMBER doc + user_memberships index.
 */
export async function acceptInvitation(invitation) {
  const animusUser = await divisionAuthBridge.resolveDivisionAuthUser('animus');
  if (!animusUser) {
    const err = new Error('Please unlock your ANIMUS session first.');
    err.isUserFacing = true;
    throw err;
  }

  if (!canRespondToInvitation(invitation, animusUser.uid)) {
    const err = new Error('This invitation is no longer pending or has already expired.');
    err.isUserFacing = true;
    throw err;
  }

  const profile = (await membershipService.syncAnimusDirectoryProfile()) || {
    uid: animusUser.uid,
    username: invitation.invitedUsername || 'member',
    displayName: invitation.invitedUsername || 'Member',
    avatarURL: ''
  };

  const { db, firestoreMod } = await getFirebaseProject('animus');
  const orgInvRef = firestoreMod.doc(
    db,
    'organizations',
    invitation.organizationId,
    'invitations',
    invitation.invitationId
  );
  const inboxRef = firestoreMod.doc(db, 'user_invitations', animusUser.uid, 'items', invitation.invitationId);
  const memberRef = firestoreMod.doc(db, 'organizations', invitation.organizationId, 'members', animusUser.uid);
  const userMemRef = firestoreMod.doc(db, 'user_memberships', animusUser.uid, 'orgs', invitation.organizationId);

  const batch = firestoreMod.writeBatch(db);
  batch.update(orgInvRef, {
    status: INVITATION_STATUS.ACCEPTED,
    respondedAt: firestoreMod.serverTimestamp()
  });
  batch.update(inboxRef, {
    status: INVITATION_STATUS.ACCEPTED,
    respondedAt: firestoreMod.serverTimestamp()
  });
  batch.set(memberRef, {
    uid: animusUser.uid,
    username: profile.username,
    displayName: profile.displayName,
    avatarURL: profile.avatarURL || '',
    role: ORG_ROLES.MEMBER,
    membershipStatus: MEMBERSHIP_STATUS.ACTIVE,
    joinedAt: firestoreMod.serverTimestamp(),
    updatedAt: firestoreMod.serverTimestamp(),
    acceptedInvitationId: invitation.invitationId
  });
  batch.set(userMemRef, {
    organizationId: invitation.organizationId,
    organizationName: invitation.organizationName || 'Organization',
    category: invitation.organizationCategory || 'Other',
    visibility: invitation.organizationVisibility || 'PUBLIC',
    role: ORG_ROLES.MEMBER,
    joinedAt: firestoreMod.serverTimestamp()
  });

  await batch.commit();
  recordWrite('animus', 4);
  invalidateInvitationCaches(invitation.organizationId);
  membershipService.invalidateMemberCaches(invitation.organizationId);
  return { accepted: true, organizationId: invitation.organizationId };
}

/**
 * Rejects a PENDING invitation safely.
 */
export async function rejectInvitation(invitation) {
  const animusUser = await divisionAuthBridge.resolveDivisionAuthUser('animus');
  if (!animusUser || !canRespondToInvitation(invitation, animusUser.uid)) {
    const err = new Error('This invitation cannot be rejected (already processed or expired).');
    err.isUserFacing = true;
    throw err;
  }

  const { db, firestoreMod } = await getFirebaseProject('animus');
  const orgInvRef = firestoreMod.doc(
    db,
    'organizations',
    invitation.organizationId,
    'invitations',
    invitation.invitationId
  );
  const inboxRef = firestoreMod.doc(db, 'user_invitations', animusUser.uid, 'items', invitation.invitationId);

  const batch = firestoreMod.writeBatch(db);
  batch.update(orgInvRef, {
    status: INVITATION_STATUS.REJECTED,
    respondedAt: firestoreMod.serverTimestamp()
  });
  batch.update(inboxRef, {
    status: INVITATION_STATUS.REJECTED,
    respondedAt: firestoreMod.serverTimestamp()
  });
  await batch.commit();

  recordWrite('animus', 2);
  invalidateInvitationCaches(invitation.organizationId);
  return { rejected: true };
}

/**
 * Cancels a PENDING invitation (Owner/Admin only).
 */
export async function cancelInvitation(invitation, actorRole) {
  const animusUser = await divisionAuthBridge.resolveDivisionAuthUser('animus');
  if (!animusUser || !canCancelInvitation(actorRole)) {
    const err = new Error('Only Owners and Administrators may cancel pending invitations.');
    err.isUserFacing = true;
    throw err;
  }

  if (invitation.effectiveStatus !== INVITATION_STATUS.PENDING) {
    const err = new Error('Only pending invitations can be cancelled.');
    err.isUserFacing = true;
    throw err;
  }

  const { db, firestoreMod } = await getFirebaseProject('animus');
  const orgInvRef = firestoreMod.doc(
    db,
    'organizations',
    invitation.organizationId,
    'invitations',
    invitation.invitationId
  );
  const inboxRef = firestoreMod.doc(db, 'user_invitations', invitation.invitedUid, 'items', invitation.invitationId);

  const batch = firestoreMod.writeBatch(db);
  batch.update(orgInvRef, {
    status: INVITATION_STATUS.CANCELLED,
    respondedAt: firestoreMod.serverTimestamp()
  });
  batch.update(inboxRef, {
    status: INVITATION_STATUS.CANCELLED,
    respondedAt: firestoreMod.serverTimestamp()
  });
  await batch.commit();

  recordWrite('animus', 2);
  invalidateInvitationCaches(invitation.organizationId);
  return { cancelled: true };
}

export const invitationService = Object.freeze({
  sendOrganizationInvitation,
  fetchOrganizationInvitations,
  fetchIncomingInvitations,
  acceptInvitation,
  rejectInvitation,
  cancelInvitation,
  invalidateInvitationCaches,
  mapAnimusDbError
});
