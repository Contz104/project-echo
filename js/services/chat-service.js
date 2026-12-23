/**
 * PROJECT ECHO — ANIMUS Zero-Waste Real-Time Group Chat Service (Phase 08)
 * Isolated strictly to Firebase Project: `animus` (project-echo-animus)
 * Collection: organizations/{organizationId}/messages/{messageId}
 *
 * Strict RM0 Spark Plan Guardrails:
 * 1. Bounded real-time listener: `orderBy('createdAt', 'desc'), limit(25)` ONLY.
 * 2. Single active listener globally: automatically detaches any prior listener before subscribing.
 * 3. Cursor-based pagination (`startAfter`) using one-time `getDocs` for older history.
 * 4. Throttled `lastReadAt` updates on `members/{uid}` (never per message/scroll, zero fan-out writes).
 * 5. Zero Firebase Storage usage; all content validated (1–1000 chars) & server timestamps used.
 */

import { getFirebaseProject, isProjectConfigured } from '../firebase/firebase-registry.js';
import { recordRead, recordWrite } from '../core/quota-tracker.js';
import {
  CHAT_LIMITS,
  validateMessageContent,
  canEditMessage,
  canDeleteMessage,
  resolveDeleteRoleTag
} from '../models/animus-chat.model.js';
import { divisionAuthBridge } from './division-auth-bridge.js';
import { membershipService } from './membership-service.js';
import { mapAnimusDbError } from './organization-service.js';

let activeUnsubscribe = null;
let activeChatOrgId = null;
const lastReadWriteTimestamps = new Map(); // Throttles markConversationRead writes (min 30s)

function normalizeMessage(docSnap) {
  const data = docSnap.data();
  const toIsoAndMs = (val) => {
    if (!val) return { iso: null, ms: Date.now() };
    if (typeof val?.toDate === 'function') {
      const d = val.toDate();
      return { iso: d.toISOString(), ms: d.getTime() };
    }
    const d = new Date(val);
    return {
      iso: Number.isNaN(d.getTime()) ? null : d.toISOString(),
      ms: Number.isNaN(d.getTime()) ? Date.now() : d.getTime()
    };
  };

  const created = toIsoAndMs(data.createdAt);
  const updated = toIsoAndMs(data.updatedAt);

  return {
    messageId: data.messageId || docSnap.id,
    senderUid: data.senderUid || '',
    senderUsername: data.senderUsername || 'member',
    senderDisplayName: data.senderDisplayName || data.senderUsername || 'Member',
    senderAvatarURL: data.senderAvatarURL || '',
    content: data.deleted ? '' : String(data.content || ''),
    createdAt: created.iso,
    createdAtMs: created.ms,
    updatedAt: updated.iso,
    edited: Boolean(data.edited),
    deleted: Boolean(data.deleted),
    deletedByRole: data.deletedByRole || null
  };
}

/**
 * Detaches any currently active real-time chat listener to prevent background read leaks.
 */
export function detachActiveListener() {
  if (typeof activeUnsubscribe === 'function') {
    try {
      activeUnsubscribe();
    } catch (err) {
      console.error('[ChatService] Unsubscribe warning:', err);
    }
  }
  activeUnsubscribe = null;
  activeChatOrgId = null;
}

export function getActiveChatOrgId() {
  return activeChatOrgId;
}

/**
 * Subscribes to the latest bounded window (limit 25) of messages for ONE organization.
 * Automatically unsubscribes any previous conversation listener first.
 */
export async function subscribeToOrganizationChat(organizationId, { onMessages, onError, pageSize = CHAT_LIMITS.INITIAL_PAGE_SIZE } = {}) {
  const cleanOrgId = String(organizationId || '').trim();
  if (!cleanOrgId || !isProjectConfigured('animus')) {
    return () => {};
  }

  detachActiveListener();

  const safeLimit = Math.min(Math.max(1, Number(pageSize) || CHAT_LIMITS.INITIAL_PAGE_SIZE), 30);
  const { db, firestoreMod } = await getFirebaseProject('animus');
  const colRef = firestoreMod.collection(db, 'organizations', cleanOrgId, 'messages');
  const q = firestoreMod.query(
    colRef,
    firestoreMod.orderBy('createdAt', 'desc'),
    firestoreMod.limit(safeLimit)
  );

  let isFirstSnapshot = true;
  activeChatOrgId = cleanOrgId;

  const unsubscribe = firestoreMod.onSnapshot(
    q,
    (snapshot) => {
      const docsDesc = snapshot.docs;
      const messages = docsDesc.map(normalizeMessage).reverse(); // Chronological oldest -> newest
      const oldestCursor = docsDesc[docsDesc.length - 1] || null;

      // Honest read telemetry: first snapshot reads all returned docs; subsequent snapshots read docChanges
      const readCount = isFirstSnapshot
        ? Math.max(1, docsDesc.length)
        : Math.max(1, snapshot.docChanges().length);
      isFirstSnapshot = false;
      recordRead('animus', readCount, readCount * 320);

      if (typeof onMessages === 'function') {
        onMessages({
          messages,
          oldestCursor,
          hasMoreInitial: docsDesc.length === safeLimit
        });
      }
    },
    (err) => {
      if (typeof onError === 'function') {
        onError(mapAnimusDbError(err), err);
      }
    }
  );

  activeUnsubscribe = unsubscribe;
  return () => {
    if (activeUnsubscribe === unsubscribe) {
      detachActiveListener();
    } else {
      unsubscribe();
    }
  };
}

/**
 * Loads one older page of messages using cursor-based pagination (one-time getDocs, NOT a listener).
 */
export async function loadOlderMessages(organizationId, oldestCursor, { pageSize = CHAT_LIMITS.OLDER_PAGE_SIZE } = {}) {
  const cleanOrgId = String(organizationId || '').trim();
  if (!cleanOrgId || !oldestCursor || !isProjectConfigured('animus')) {
    return { messages: [], nextCursor: null, hasMore: false };
  }

  const safeLimit = Math.min(Math.max(1, Number(pageSize) || CHAT_LIMITS.OLDER_PAGE_SIZE), 30);
  const { db, firestoreMod } = await getFirebaseProject('animus');
  const colRef = firestoreMod.collection(db, 'organizations', cleanOrgId, 'messages');
  const q = firestoreMod.query(
    colRef,
    firestoreMod.orderBy('createdAt', 'desc'),
    firestoreMod.startAfter(oldestCursor),
    firestoreMod.limit(safeLimit)
  );

  const snap = await firestoreMod.getDocs(q);
  const docsDesc = snap.docs;
  const messages = docsDesc.map(normalizeMessage).reverse();
  recordRead('animus', Math.max(1, docsDesc.length), docsDesc.length * 320);

  return {
    messages,
    nextCursor: docsDesc[docsDesc.length - 1] || null,
    hasMore: docsDesc.length === safeLimit
  };
}

/**
 * Sends a new message as the authenticated ANIMUS member.
 * Derives senderUid exclusively from verified Firebase Auth (never trusts client-supplied senderUid).
 */
export async function sendMessage(organizationId, rawContent) {
  const check = validateMessageContent(rawContent);
  if (!check.valid) {
    const err = new Error(check.error);
    err.isUserFacing = true;
    throw err;
  }

  const animusUser = await divisionAuthBridge.resolveDivisionAuthUser('animus');
  if (!animusUser) {
    const err = new Error('Please unlock your ANIMUS session before sending messages.');
    err.isUserFacing = true;
    throw err;
  }

  const profile = (await membershipService.syncAnimusDirectoryProfile()) || {
    uid: animusUser.uid,
    username: animusUser.email?.split('@')[0] || 'member',
    displayName: animusUser.email?.split('@')[0] || 'Member',
    avatarURL: ''
  };

  const { db, firestoreMod } = await getFirebaseProject('animus');
  const colRef = firestoreMod.collection(db, 'organizations', organizationId, 'messages');
  const newMsgRef = firestoreMod.doc(colRef);

  const payload = {
    messageId: newMsgRef.id,
    senderUid: animusUser.uid,
    senderUsername: String(profile.username || 'member').slice(0, 24),
    senderDisplayName: String(profile.displayName || profile.username || 'Member').slice(0, 50),
    senderAvatarURL: String(profile.avatarURL || '').startsWith('https://') ? String(profile.avatarURL).slice(0, 300) : '',
    content: check.value,
    createdAt: firestoreMod.serverTimestamp(),
    updatedAt: firestoreMod.serverTimestamp(),
    edited: false,
    deleted: false
  };

  await firestoreMod.setDoc(newMsgRef, payload);
  recordWrite('animus', 1);
  return { messageId: newMsgRef.id, sent: true };
}

/**
 * Edits an existing message (original sender only; skips write if unchanged).
 */
export async function editMessage(organizationId, message, newRawContent) {
  const animusUser = await divisionAuthBridge.resolveDivisionAuthUser('animus');
  if (!animusUser || !canEditMessage(message, animusUser.uid)) {
    const err = new Error('Only the original sender can edit this message.');
    err.isUserFacing = true;
    throw err;
  }

  const check = validateMessageContent(newRawContent);
  if (!check.valid) {
    const err = new Error(check.error);
    err.isUserFacing = true;
    throw err;
  }

  if (check.value === message.content) {
    return { saved: false, unchanged: true };
  }

  const { db, firestoreMod } = await getFirebaseProject('animus');
  const ref = firestoreMod.doc(db, 'organizations', organizationId, 'messages', message.messageId);
  await firestoreMod.updateDoc(ref, {
    content: check.value,
    edited: true,
    updatedAt: firestoreMod.serverTimestamp()
  });

  recordWrite('animus', 1);
  return { saved: true, unchanged: false };
}

/**
 * Soft-deletes a message (clears content and sets deleted: true so deleted text is never exposed).
 */
export async function softDeleteMessage(organizationId, message, actorRole) {
  const animusUser = await divisionAuthBridge.resolveDivisionAuthUser('animus');
  if (!animusUser || !canDeleteMessage(message, animusUser.uid, actorRole)) {
    const err = new Error('You do not have permission to delete this message.');
    err.isUserFacing = true;
    throw err;
  }

  const deletedByRole = resolveDeleteRoleTag(message, animusUser.uid, actorRole);
  const { db, firestoreMod } = await getFirebaseProject('animus');
  const ref = firestoreMod.doc(db, 'organizations', organizationId, 'messages', message.messageId);

  await firestoreMod.updateDoc(ref, {
    content: '',
    deleted: true,
    deletedByRole,
    updatedAt: firestoreMod.serverTimestamp()
  });

  recordWrite('animus', 1);
  return { deleted: true, deletedByRole };
}

/**
 * Updates `lastReadAt` on `organizations/{orgId}/members/{uid}` (throttled to avoid wasteful writes).
 */
export async function markConversationRead(organizationId, { force = false } = {}) {
  if (!organizationId || !isProjectConfigured('animus')) return { updated: false };

  const animusUser = await divisionAuthBridge.resolveDivisionAuthUser('animus');
  if (!animusUser) return { updated: false };

  const throttleKey = `${organizationId}:${animusUser.uid}`;
  const lastWriteMs = lastReadWriteTimestamps.get(throttleKey) || 0;
  if (!force && Date.now() - lastWriteMs < 30_000) {
    return { updated: false, throttled: true };
  }

  const { db, firestoreMod } = await getFirebaseProject('animus');
  const memberRef = firestoreMod.doc(db, 'organizations', organizationId, 'members', animusUser.uid);
  await firestoreMod.updateDoc(memberRef, {
    lastReadAt: firestoreMod.serverTimestamp()
  });

  lastReadWriteTimestamps.set(throttleKey, Date.now());
  recordWrite('animus', 1);
  return { updated: true, lastReadAt: new Date().toISOString() };
}

export const chatService = Object.freeze({
  detachActiveListener,
  getActiveChatOrgId,
  subscribeToOrganizationChat,
  loadOlderMessages,
  sendMessage,
  editMessage,
  softDeleteMessage,
  markConversationRead,
  mapAnimusDbError
});
