/**
 * PROJECT ECHO — ANIMUS Membership & Invitation Data Models + RBAC Matrix (Phase 07)
 * Belongs exclusively to Firebase Project: animus (project-echo-animus)
 *
 * SECURITY NOTICE:
 * These permission helpers drive UI controls and client validation ONLY.
 * Identical rules are enforced server-side in `firestore-rules/animus.rules`.
 */

export const ORG_ROLES = Object.freeze({
  OWNER: 'OWNER',
  ADMIN: 'ADMIN',
  MODERATOR: 'MODERATOR',
  MEMBER: 'MEMBER'
});

export const ORG_ROLE_ORDER = Object.freeze({
  OWNER: 4,
  ADMIN: 3,
  MODERATOR: 2,
  MEMBER: 1
});

export const MEMBERSHIP_STATUS = Object.freeze({
  ACTIVE: 'active',
  REMOVED: 'removed'
});

export const INVITATION_STATUS = Object.freeze({
  PENDING: 'PENDING',
  ACCEPTED: 'ACCEPTED',
  REJECTED: 'REJECTED',
  CANCELLED: 'CANCELLED',
  EXPIRED: 'EXPIRED'
});

export const DEFAULT_INVITATION_TTL_DAYS = 7;

export function isValidOrgRole(role) {
  return Object.values(ORG_ROLES).includes(String(role || '').toUpperCase());
}

/**
 * Only OWNER and ADMIN may create or cancel organization invitations.
 */
export function canInviteMembers(actorRole) {
  return actorRole === ORG_ROLES.OWNER || actorRole === ORG_ROLES.ADMIN;
}

export function canCancelInvitation(actorRole) {
  return actorRole === ORG_ROLES.OWNER || actorRole === ORG_ROLES.ADMIN;
}

/**
 * Returns the list of roles `actorRole` is allowed to assign to `targetMember`.
 * Rules:
 * - No user may modify their own role.
 * - No user may modify the OWNER or promote anyone to OWNER via ordinary role edit.
 * - OWNER may assign ADMIN, MODERATOR, MEMBER to any non-OWNER.
 * - ADMIN may assign MODERATOR, MEMBER to MODERATOR/MEMBER targets only.
 * - MODERATOR and MEMBER cannot assign roles.
 */
export function getAssignableRoles(actorRole, actorUid, targetMember) {
  if (!targetMember || !actorUid || actorUid === targetMember.uid) return [];
  if (targetMember.role === ORG_ROLES.OWNER) return [];

  if (actorRole === ORG_ROLES.OWNER) {
    return [ORG_ROLES.ADMIN, ORG_ROLES.MODERATOR, ORG_ROLES.MEMBER];
  }

  if (actorRole === ORG_ROLES.ADMIN) {
    if (targetMember.role === ORG_ROLES.ADMIN) return [];
    return [ORG_ROLES.MODERATOR, ORG_ROLES.MEMBER];
  }

  return [];
}

export function canChangeMemberRole(actorRole, actorUid, targetMember, nextRole) {
  const allowed = getAssignableRoles(actorRole, actorUid, targetMember);
  return allowed.includes(nextRole) && nextRole !== targetMember?.role;
}

/**
 * Determines whether `actorRole` may remove `targetMember`.
 * Rules:
 * - OWNER can NEVER be removed via ordinary member removal.
 * - Non-OWNER members may voluntarily leave (self-removal).
 * - OWNER may remove ADMIN, MODERATOR, MEMBER.
 * - ADMIN may remove MODERATOR, MEMBER.
 * - MODERATOR may remove MEMBER only.
 */
export function canRemoveMember(actorRole, actorUid, targetMember) {
  if (!targetMember || !actorUid) return false;
  if (targetMember.role === ORG_ROLES.OWNER) return false;

  // Voluntary leave by non-owner
  if (actorUid === targetMember.uid) return true;

  if (actorRole === ORG_ROLES.OWNER) return true;
  if (actorRole === ORG_ROLES.ADMIN) {
    return targetMember.role === ORG_ROLES.MODERATOR || targetMember.role === ORG_ROLES.MEMBER;
  }
  if (actorRole === ORG_ROLES.MODERATOR) {
    return targetMember.role === ORG_ROLES.MEMBER;
  }
  return false;
}

/**
 * Checks whether a PENDING invitation has passed its expiresAt timestamp.
 */
export function isInvitationExpired(invitation, nowMs = Date.now()) {
  if (!invitation?.expiresAt) return false;
  const expMs = new Date(invitation.expiresAt).getTime();
  if (Number.isNaN(expMs)) return false;
  return nowMs >= expMs;
}

/**
 * Computes effective display status (auto-classifies stale PENDING invites as EXPIRED).
 */
export function getEffectiveInvitationStatus(invitation, nowMs = Date.now()) {
  const raw = String(invitation?.status || INVITATION_STATUS.PENDING).toUpperCase();
  if (raw === INVITATION_STATUS.PENDING && isInvitationExpired(invitation, nowMs)) {
    return INVITATION_STATUS.EXPIRED;
  }
  return raw;
}

export function canRespondToInvitation(invitation, actorUid, nowMs = Date.now()) {
  if (!invitation || !actorUid) return false;
  if (invitation.invitedUid !== actorUid) return false;
  return getEffectiveInvitationStatus(invitation, nowMs) === INVITATION_STATUS.PENDING;
}

export function sortMembersList(members = [], sortBy = 'role') {
  const copy = [...members];
  if (sortBy === 'name') {
    return copy.sort((a, b) => String(a.displayName || '').localeCompare(String(b.displayName || '')));
  }
  if (sortBy === 'joined') {
    return copy.sort((a, b) => String(b.joinedAt || '').localeCompare(String(a.joinedAt || '')));
  }
  // Default: highest role first, then alphabetical
  return copy.sort((a, b) => {
    const diff = (ORG_ROLE_ORDER[b.role] || 0) - (ORG_ROLE_ORDER[a.role] || 0);
    if (diff !== 0) return diff;
    return String(a.displayName || '').localeCompare(String(b.displayName || ''));
  });
}
