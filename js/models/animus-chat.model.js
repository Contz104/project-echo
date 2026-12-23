/**
 * PROJECT ECHO — ANIMUS Group Chat Data Models, Validation & Permission Helpers (Phase 08)
 * Belongs exclusively to Firebase Project: animus (project-echo-animus)
 * Collection: organizations/{organizationId}/messages/{messageId}
 */

import { ORG_ROLES } from './animus-membership.model.js';

export const CHAT_LIMITS = Object.freeze({
  MIN_LENGTH: 1,
  MAX_LENGTH: 1000,
  INITIAL_PAGE_SIZE: 25,
  OLDER_PAGE_SIZE: 25,
  GROUP_WINDOW_MS: 5 * 60_000 // 5 minutes for visual message grouping
});

export const DELETED_MESSAGE_PLACEHOLDER = 'This message was deleted.';

export function validateMessageContent(rawContent) {
  const cleaned = String(rawContent ?? '').trim();
  if (cleaned.length < CHAT_LIMITS.MIN_LENGTH) {
    return { valid: false, value: cleaned, error: 'Message cannot be empty.' };
  }
  if (cleaned.length > CHAT_LIMITS.MAX_LENGTH) {
    return {
      valid: false,
      value: cleaned,
      error: `Message cannot exceed ${CHAT_LIMITS.MAX_LENGTH} characters.`
    };
  }
  return { valid: true, value: cleaned, error: null };
}

/**
 * Only the original sender may edit their own non-deleted message.
 */
export function canEditMessage(message, actorUid) {
  if (!message || !actorUid) return false;
  if (message.deleted) return false;
  return message.senderUid === actorUid;
}

/**
 * Original sender may delete their own message; OWNER, ADMIN, and MODERATOR
 * may soft-delete messages under organization moderation policy.
 */
export function canDeleteMessage(message, actorUid, actorRole) {
  if (!message || !actorUid) return false;
  if (message.deleted) return false;
  if (message.senderUid === actorUid) return true;
  return (
    actorRole === ORG_ROLES.OWNER ||
    actorRole === ORG_ROLES.ADMIN ||
    actorRole === ORG_ROLES.MODERATOR
  );
}

export function resolveDeleteRoleTag(message, actorUid, actorRole) {
  if (message?.senderUid === actorUid) return 'SENDER';
  if (actorRole === ORG_ROLES.OWNER || actorRole === ORG_ROLES.ADMIN || actorRole === ORG_ROLES.MODERATOR) {
    return actorRole;
  }
  return 'SENDER';
}

/**
 * Deduplicates messages across paginated history pages and live listener snapshots,
 * returning them strictly sorted in chronological order (oldest -> newest).
 */
export function mergeChronologicalMessages(olderMessages = [], liveMessages = []) {
  const byId = new Map();
  for (const msg of olderMessages) {
    if (msg?.messageId) byId.set(msg.messageId, msg);
  }
  for (const msg of liveMessages) {
    if (msg?.messageId) byId.set(msg.messageId, msg);
  }

  return Array.from(byId.values()).sort((a, b) => {
    const tA = a.createdAtMs || 0;
    const tB = b.createdAtMs || 0;
    if (tA !== tB) return tA - tB;
    return String(a.messageId).localeCompare(String(b.messageId));
  });
}

/**
 * Determines whether a message is unread compared to the member's `lastReadAt` timestamp.
 */
export function isMessageUnread(message, lastReadAtIso, actorUid) {
  if (!message || message.deleted) return false;
  if (actorUid && message.senderUid === actorUid) return false;
  if (!lastReadAtIso) return true;
  const readMs = new Date(lastReadAtIso).getTime();
  const msgMs = message.createdAtMs || new Date(message.createdAt || 0).getTime();
  if (Number.isNaN(readMs) || Number.isNaN(msgMs)) return false;
  return msgMs > readMs;
}

export function countUnreadMessages(messages = [], lastReadAtIso, actorUid) {
  return messages.filter((m) => isMessageUnread(m, lastReadAtIso, actorUid)).length;
}

/**
 * Determines if consecutive messages from the same sender should visually group together.
 */
export function shouldGroupWithPrevious(prevMsg, currMsg) {
  if (!prevMsg || !currMsg) return false;
  if (prevMsg.senderUid !== currMsg.senderUid) return false;
  const prevMs = prevMsg.createdAtMs || 0;
  const currMs = currMsg.createdAtMs || 0;
  if (!prevMs || !currMs) return false;
  return Math.abs(currMs - prevMs) <= CHAT_LIMITS.GROUP_WINDOW_MS;
}
