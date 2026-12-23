/**
 * PROJECT ECHO — ANIMUS Organization Group Chat View (#/animus/org/:organizationId/chat) — Phase 08
 *
 * Features:
 * - Bounded real-time listener (limit 25) with guaranteed automatic unsubscribe on route exit
 * - Cursor-based "Load Older Messages" history pagination with chronological deduplication
 * - Enter-to-send / Shift+Enter newline composer with 1000-char counter & double-submit lock
 * - Inline Edit (sender only) & Soft Delete (sender or OWNER/ADMIN/MODERATOR) with confirmation modal
 * - Throttled `lastReadAt` unread tracking & in-app Global Notification Center sync
 * - Toggleable Chat Information Panel & multi-organization conversation switcher
 */

import { mountAnimusLayout } from './animus-layout.js';
import { renderAnimusUnlockBanner, bindAnimusUnlockForm } from './animus-session-banner.js';
import { renderOrganizationEmptyState } from './organization-empty-state.js';
import { organizationService } from '../../services/organization-service.js';
import { membershipService } from '../../services/membership-service.js';
import { chatService } from '../../services/chat-service.js';
import { notificationService } from '../../services/notification-service.js';
import { divisionAuthBridge } from '../../services/division-auth-bridge.js';
import {
  CHAT_LIMITS,
  DELETED_MESSAGE_PLACEHOLDER,
  validateMessageContent,
  canEditMessage,
  canDeleteMessage,
  mergeChronologicalMessages,
  isMessageUnread,
  countUnreadMessages,
  shouldGroupWithPrevious
} from '../../models/animus-chat.model.js';
import { ORG_ROLES } from '../../models/animus-membership.model.js';
import { getInitialsFromName } from '../../models/identity.model.js';
import { getState } from '../../core/store.js';
import { renderAvatar, renderBadge } from '../../components/ui-components.js';
import {
  escapeHtml,
  renderLoadingState,
  renderErrorState,
  confirmAction,
  showToast
} from '../../core/ui-feedback.js';

function formatMessageTime(iso) {
  if (!iso) return 'Sending...';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });
}

export function renderOrganizationChatView(outlet, { params, router } = {}) {
  const organizationId = params?.organizationId || '';
  let org = null;
  let animusUser = null;
  let myMemberDoc = null;
  let myMemberships = [];
  let memberCountLabel = 'Members';
  let liveMessages = [];
  let olderMessages = [];
  let oldestCursor = null;
  let hasMoreOlder = false;
  let loadingOlder = false;
  let editingMessageId = null;
  let infoPanelOpen = false;
  let sending = false;
  let streamError = null;
  let disposed = false;

  let layoutCleanup = null;
  let unlockCleanup = null;
  let chatUnsubscribe = null;

  const getActorRole = () => {
    if (!animusUser || !org) return null;
    if (org.ownerUid === animusUser.uid) return ORG_ROLES.OWNER;
    return myMemberDoc?.role || null;
  };

  const getAllMessages = () => mergeChronologicalMessages(olderMessages, liveMessages);

  const renderMessagesIntoStream = ({ scrollToBottom = false } = {}) => {
    const streamEl = outlet.querySelector?.('#chat-messages-area');
    const unreadBtn = outlet.querySelector?.('#chat-mark-read-btn');
    if (!streamEl) return;

    const all = getAllMessages();
    const actorRole = getActorRole();
    const lastReadAt = myMemberDoc?.lastReadAt || null;
    const unreadTotal = countUnreadMessages(all, lastReadAt, animusUser?.uid);

    notificationService.syncLiveAnimusChatUnread({
      organizationId,
      organizationName: org?.name,
      unreadCount: unreadTotal
    });

    if (unreadBtn) {
      unreadBtn.textContent = unreadTotal > 0 ? `Mark Read (${unreadTotal})` : 'Up to Date';
      unreadBtn.disabled = unreadTotal === 0;
    }

    const parts = [];

    if (streamError) {
      parts.push(`<div class="auth-banner auth-banner-error" role="alert">${escapeHtml(streamError)}</div>`);
    }

    if (hasMoreOlder) {
      parts.push(`
        <div class="chat-history-bar">
          <button type="button" class="btn btn-secondary" id="chat-load-older-btn" ${loadingOlder ? 'disabled' : ''}>
            ${loadingOlder ? 'Loading Older Messages...' : 'Load Older Messages'}
          </button>
        </div>
      `);
    }

    if (all.length === 0) {
      parts.push(
        renderOrganizationEmptyState({
          title: 'No Messages Yet',
          description: 'Start the conversation below. Only active members of this organization can read or send messages.'
        })
      );
    } else {
      let unreadDividerInserted = false;

      all.forEach((msg, index) => {
        const prev = index > 0 ? all[index - 1] : null;
        const grouped = shouldGroupWithPrevious(prev, msg);
        const isOwn = Boolean(animusUser && msg.senderUid === animusUser.uid);
        const msgUnread = isMessageUnread(msg, lastReadAt, animusUser?.uid);

        if (msgUnread && !unreadDividerInserted) {
          unreadDividerInserted = true;
          parts.push('<div class="chat-unread-divider" role="separator">Unread Messages</div>');
        }

        const editable = canEditMessage(msg, animusUser?.uid);
        const deletable = canDeleteMessage(msg, animusUser?.uid, actorRole);
        const isEditingThis = editingMessageId === msg.messageId;

        const bubbleHtml = isEditingThis
          ? `
            <form class="chat-inline-edit-form" data-edit-msg-form="${escapeHtml(msg.messageId)}">
              <textarea class="chat-textarea" rows="2" maxlength="${CHAT_LIMITS.MAX_LENGTH}" data-edit-msg-input>${escapeHtml(msg.content)}</textarea>
              <div style="display:flex;gap:8px;">
                <button type="submit" class="btn btn-primary" style="min-height:36px;">Save Edit</button>
                <button type="button" class="btn btn-secondary" style="min-height:36px;" data-cancel-msg-edit>Cancel</button>
              </div>
            </form>
          `
          : msg.deleted
            ? `<div class="chat-bubble is-deleted">${escapeHtml(DELETED_MESSAGE_PLACEHOLDER)}</div>`
            : `<div class="chat-bubble">${escapeHtml(msg.content)}</div>`;

        parts.push(`
          <div class="chat-msg-row ${isOwn ? 'is-own' : ''} ${grouped ? 'is-grouped' : ''}" data-msg-id="${escapeHtml(msg.messageId)}">
            <div class="chat-msg-avatar-slot">
              ${
                grouped
                  ? ''
                  : renderAvatar({
                      displayName: msg.senderDisplayName,
                      avatarURL: msg.senderAvatarURL,
                      size: 'sm'
                    })
              }
            </div>
            <div class="chat-msg-body-col">
              ${
                grouped
                  ? ''
                  : `<div class="chat-msg-meta">
                       <span class="chat-msg-sender">${escapeHtml(msg.senderDisplayName)}</span>
                       <span class="mono" style="color:var(--text-muted);">@${escapeHtml(msg.senderUsername)}</span>
                       <span class="chat-msg-time">${escapeHtml(formatMessageTime(msg.createdAt))}</span>
                     </div>`
              }
              ${bubbleHtml}
              ${
                !isEditingThis && (msg.edited || editable || deletable)
                  ? `<div class="chat-msg-actions">
                       ${msg.edited && !msg.deleted ? '<span class="chat-edited-tag">(edited)</span>' : ''}
                       ${
                         msg.deleted && msg.deletedByRole && msg.deletedByRole !== 'SENDER'
                           ? `<span class="chat-edited-tag">(moderated by ${escapeHtml(msg.deletedByRole)})</span>`
                           : ''
                       }
                       ${editable ? `<button type="button" class="chat-mini-btn" data-edit-msg="${escapeHtml(msg.messageId)}">Edit</button>` : ''}
                       ${deletable ? `<button type="button" class="chat-mini-btn chat-mini-btn-danger" data-delete-msg="${escapeHtml(msg.messageId)}">Delete</button>` : ''}
                     </div>`
                  : ''
              }
            </div>
          </div>
        `);
      });
    }

    streamEl.innerHTML = parts.join('');
    if (scrollToBottom) {
      streamEl.scrollTop = streamEl.scrollHeight;
    }
  };

  const renderChatShell = () => {
    if (disposed || !org) return;
    layoutCleanup?.();

    const actorRole = getActorRole();
    const initials = getInitialsFromName(org.name);
    const emblemHtml = org.logoURL
      ? `<span class="org-emblem" style="padding:0;overflow:hidden;"><img src="${escapeHtml(org.logoURL)}" alt="${escapeHtml(org.name)} logo" style="width:100%;height:100%;object-fit:cover;" /></span>`
      : `<span class="org-emblem" aria-hidden="true">${escapeHtml(initials)}</span>`;

    const switcherHtml =
      myMemberships.length > 1
        ? `<select id="chat-org-switcher" class="chat-switcher-select" aria-label="Switch organization conversation">
             ${myMemberships
               .map(
                 (m) => `
               <option value="${escapeHtml(m.organizationId)}" ${m.organizationId === org.organizationId ? 'selected' : ''}>
                 ${escapeHtml(m.organizationName || m.organizationId)}
               </option>
             `
               )
               .join('')}
           </select>`
        : '';

    const contentHtml = `
      <div class="chat-workspace ${infoPanelOpen ? 'has-info-open' : ''}" id="chat-workspace-grid">
        <section class="chat-surface" aria-label="Organization group chat">
          <!-- A. Chat Header -->
          <div class="chat-header">
            <div class="chat-header-id">
              ${emblemHtml}
              <div>
                <h1 class="chat-header-title">${escapeHtml(org.name)}</h1>
                <div class="chat-header-meta">
                  ${escapeHtml(memberCountLabel)} &middot; ${escapeHtml(org.status || 'active')} &middot; ${escapeHtml(org.visibility)}
                </div>
              </div>
            </div>

            <div class="chat-header-controls">
              ${switcherHtml}
              <button type="button" class="btn btn-secondary" id="chat-mark-read-btn" style="min-height:40px;">Up to Date</button>
              <button
                type="button"
                class="btn btn-secondary"
                id="chat-toggle-info-btn"
                aria-expanded="${String(infoPanelOpen)}"
                style="min-height:40px;"
              >
                Chat Info
              </button>
            </div>
          </div>

          <!-- B. Message Stream -->
          <div class="chat-messages-area" id="chat-messages-area" role="log" aria-live="polite">
            ${renderLoadingState('Connecting Real-Time Channel...', 'Subscribing to latest 25 messages (Zero-Waste bounded listener).')}
          </div>

          <!-- C. Message Composer -->
          <form class="chat-composer" id="chat-composer-form" novalidate>
            <div id="chat-send-error" class="form-error" role="alert"></div>
            <div class="chat-composer-row">
              <textarea
                id="chat-composer-input"
                class="chat-textarea"
                rows="1"
                maxlength="${CHAT_LIMITS.MAX_LENGTH}"
                placeholder="Write a message to ${escapeHtml(org.name)}... (Enter to send, Shift+Enter for new line)"
                aria-label="Message input"
              ></textarea>
              <button type="submit" class="btn btn-primary" id="chat-send-btn">Send</button>
            </div>
            <div class="chat-composer-footer">
              <span>Enter to send &middot; Shift+Enter for new line</span>
              <span id="chat-char-count">0 / ${CHAT_LIMITS.MAX_LENGTH}</span>
            </div>
          </form>
        </section>

        <!-- D. Chat Information Panel -->
        <aside class="chat-info-panel" id="chat-info-panel" aria-label="Chat information" ${infoPanelOpen ? '' : 'hidden'}>
          <div class="card-header">
            <h2 class="card-title">Chat Info</h2>
            ${renderBadge({ label: actorRole || 'MEMBER', variant: 'accent' })}
          </div>
          <p class="card-body">${escapeHtml(org.description)}</p>
          <div class="spec-list">
            <div class="spec-row"><span class="spec-key">Category</span><span class="spec-val">${escapeHtml(org.category)}</span></div>
            <div class="spec-row"><span class="spec-key">Visibility</span><span class="spec-val">${escapeHtml(org.visibility)}</span></div>
            <div class="spec-row"><span class="spec-key">Your Role</span><span class="spec-val">${escapeHtml(actorRole || 'Member')}</span></div>
            <div class="spec-row"><span class="spec-key">Listener Window</span><span class="spec-val">Latest ${CHAT_LIMITS.INITIAL_PAGE_SIZE} msgs</span></div>
          </div>
          <div class="auth-form">
            <a class="btn btn-primary btn-full" href="#/animus/org/${encodeURIComponent(org.organizationId)}?tab=members">
              Member List &rarr;
            </a>
            <a class="btn btn-secondary btn-full" href="#/animus/org/${encodeURIComponent(org.organizationId)}">
              Organization Details
            </a>
            <a class="btn btn-secondary btn-full" href="#/animus/chat">
              All Conversations
            </a>
          </div>
          <p class="form-hint">
            Zero-Waste Notice: Only one active real-time listener runs at a time and disconnects automatically when you leave this page.
          </p>
        </aside>
      </div>
    `;

    layoutCleanup = mountAnimusLayout(outlet, {
      activeRoute: '/animus/chat',
      subtitle: `${org.name} — Group Chat`,
      contentHtml
    });
  };

  const start = async () => {
    chatUnsubscribe?.();
    chatUnsubscribe = null;
    unlockCleanup?.();

    const auth = getState().auth;
    if (!divisionAuthBridge.isDivisionFirebaseConfigured('animus')) {
      layoutCleanup = mountAnimusLayout(outlet, {
        activeRoute: '/animus/chat',
        subtitle: 'Group Chat (Demo Mode)',
        contentHtml: `
          <div class="auth-banner auth-banner-warning" role="status">
            <strong>ANIMUS Firebase Configuration Missing:</strong> Configure
            <span class="mono">js/firebase/configs/animus.config.js</span> to enable real-time organization chat.
          </div>
        `
      });
      return;
    }

    if (!auth?.authenticated || !auth?.firebaseUser) {
      layoutCleanup = mountAnimusLayout(outlet, {
        activeRoute: '/animus/chat',
        subtitle: 'Group Chat — Sign In Required',
        contentHtml: renderOrganizationEmptyState({
          title: 'Sign In to Access Organization Group Chat',
          description: 'Group chats are strictly private to verified organization members. Sign in to continue.',
          actionsHtml: `<a class="btn btn-primary" href="#/login?redirect=${encodeURIComponent(`/animus/org/${organizationId}/chat`)}">Sign In</a>`
        })
      });
      return;
    }

    layoutCleanup = mountAnimusLayout(outlet, {
      activeRoute: '/animus/chat',
      subtitle: 'Opening Group Chat...',
      contentHtml: renderLoadingState('Verifying Membership...', 'Checking organization membership in project-echo-animus.')
    });

    try {
      animusUser = await divisionAuthBridge.resolveDivisionAuthUser('animus');
      if (disposed) return;

      if (!animusUser) {
        layoutCleanup?.();
        layoutCleanup = mountAnimusLayout(outlet, {
          activeRoute: '/animus/chat',
          subtitle: 'Unlock ANIMUS Session',
          contentHtml: renderAnimusUnlockBanner(auth.firebaseUser.email)
        });
        unlockCleanup = bindAnimusUnlockForm(outlet, () => start());
        return;
      }

      org = await organizationService.fetchOrganizationById(organizationId);
      if (disposed) return;

      if (!org) {
        layoutCleanup?.();
        layoutCleanup = mountAnimusLayout(outlet, {
          activeRoute: '/animus/chat',
          subtitle: 'Organization Not Found',
          contentHtml: renderOrganizationEmptyState({
            title: 'Organization Chat Unavailable',
            description: 'This organization does not exist or you are not authorized to access it.',
            actionsHtml: '<a class="btn btn-primary" href="#/animus/chat">Back to Conversations</a>'
          })
        });
        return;
      }

      if (org.ownerUid === animusUser.uid) {
        myMemberDoc = await membershipService.ensureOwnerMembershipBootstrapped(org);
      } else {
        myMemberDoc = await membershipService.fetchMemberRecord(organizationId, animusUser.uid);
      }

      if (disposed) return;

      if (!myMemberDoc && org.ownerUid !== animusUser.uid) {
        layoutCleanup?.();
        layoutCleanup = mountAnimusLayout(outlet, {
          activeRoute: '/animus/chat',
          subtitle: 'Members Only',
          contentHtml: renderErrorState(
            'Members-Only Chat Access Denied',
            'Only active members of this organization may read or send messages in this channel. Enforced server-side by animus.rules.',
            `<div class="btn-group"><a class="btn btn-primary" href="#/animus/org/${encodeURIComponent(organizationId)}">View Organization</a></div>`
          )
        });
        return;
      }

      // Load member count & user memberships in parallel (cached, low reads)
      const [membersRes, myMemsRes] = await Promise.all([
        membershipService.fetchOrganizationMembers(organizationId, { pageSize: 25 }),
        membershipService.fetchUserMemberships({ pageSize: 20 })
      ]);
      if (disposed) return;

      memberCountLabel = `${membersRes.items.length}${membersRes.hasMore ? '+' : ''} Members`;
      myMemberships = myMemsRes.items;

      renderChatShell();

      // Attach ONE bounded real-time listener (limit 25)
      let firstLoad = true;
      chatUnsubscribe = await chatService.subscribeToOrganizationChat(organizationId, {
        pageSize: CHAT_LIMITS.INITIAL_PAGE_SIZE,
        onMessages: ({ messages, oldestCursor: cursor, hasMoreInitial }) => {
          if (disposed) return;
          liveMessages = messages;
          if (!oldestCursor) {
            oldestCursor = cursor;
            hasMoreOlder = hasMoreInitial;
          }
          streamError = null;
          renderMessagesIntoStream({ scrollToBottom: firstLoad });
          firstLoad = false;
        },
        onError: (friendlyMsg) => {
          if (disposed) return;
          streamError = friendlyMsg;
          renderMessagesIntoStream();
        }
      });
    } catch (err) {
      if (disposed) return;
      layoutCleanup?.();
      layoutCleanup = mountAnimusLayout(outlet, {
        activeRoute: '/animus/chat',
        subtitle: 'Chat Error',
        contentHtml: renderErrorState(
          'Unable to Open Group Chat',
          chatService.mapAnimusDbError(err),
          '<div class="btn-group"><a class="btn btn-primary" href="#/animus/chat">All Conversations</a></div>'
        )
      });
    }
  };

  start();

  const submitNewMessage = async () => {
    if (sending) return;
    const input = outlet.querySelector?.('#chat-composer-input');
    const errEl = outlet.querySelector?.('#chat-send-error');
    const sendBtn = outlet.querySelector?.('#chat-send-btn');
    const charCountEl = outlet.querySelector?.('#chat-char-count');
    if (!input) return;

    if (errEl) errEl.textContent = '';
    const check = validateMessageContent(input.value);
    if (!check.valid) {
      if (errEl) errEl.textContent = check.error;
      return;
    }

    sending = true;
    if (sendBtn) {
      sendBtn.disabled = true;
      sendBtn.textContent = 'Sending...';
    }

    try {
      await chatService.sendMessage(organizationId, check.value);
      input.value = '';
      if (charCountEl) charCountEl.textContent = `0 / ${CHAT_LIMITS.MAX_LENGTH}`;
      // Throttled mark read on send
      const readRes = await chatService.markConversationRead(organizationId, { force: false });
      if (readRes.updated && myMemberDoc) {
        myMemberDoc.lastReadAt = readRes.lastReadAt;
      }
      renderMessagesIntoStream({ scrollToBottom: true });
    } catch (err) {
      if (errEl) errEl.textContent = chatService.mapAnimusDbError(err);
    } finally {
      sending = false;
      if (sendBtn) {
        sendBtn.disabled = false;
        sendBtn.textContent = 'Send';
      }
    }
  };

  const onSubmit = async (event) => {
    if (event.target.id === 'chat-composer-form') {
      event.preventDefault();
      await submitNewMessage();
      return;
    }

    const editForm = event.target.closest?.('[data-edit-msg-form]');
    if (editForm) {
      event.preventDefault();
      const msgId = editForm.getAttribute('data-edit-msg-form');
      const msg = getAllMessages().find((m) => m.messageId === msgId);
      const editInput = editForm.querySelector('[data-edit-msg-input]');
      if (!msg || !editInput) return;

      try {
        const res = await chatService.editMessage(organizationId, msg, editInput.value);
        editingMessageId = null;
        if (res.unchanged) {
          showToast('No changes detected — skipped Firestore write.');
        } else {
          showToast('Message updated.');
        }
        renderMessagesIntoStream();
      } catch (err) {
        showToast(chatService.mapAnimusDbError(err));
      }
    }
  };

  const onKeyDown = (event) => {
    if (event.target.id === 'chat-composer-input' && event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      submitNewMessage();
    }
  };

  const onInput = (event) => {
    if (event.target.id === 'chat-composer-input') {
      const countEl = outlet.querySelector?.('#chat-char-count');
      if (countEl) {
        countEl.textContent = `${event.target.value.length} / ${CHAT_LIMITS.MAX_LENGTH}`;
      }
    }
  };

  const onChange = (event) => {
    if (event.target.id === 'chat-org-switcher') {
      const nextOrgId = event.target.value;
      if (nextOrgId && nextOrgId !== organizationId) {
        const dest = `/animus/org/${encodeURIComponent(nextOrgId)}/chat`;
        if (router) router.navigate(dest);
        else window.location.hash = `#${dest}`;
      }
    }
  };

  const onClick = async (event) => {
    if (event.target.closest?.('#chat-toggle-info-btn')) {
      infoPanelOpen = !infoPanelOpen;
      const ws = outlet.querySelector?.('#chat-workspace-grid');
      const panel = outlet.querySelector?.('#chat-info-panel');
      const btn = outlet.querySelector?.('#chat-toggle-info-btn');
      ws?.classList.toggle('has-info-open', infoPanelOpen);
      if (panel) panel.hidden = !infoPanelOpen;
      btn?.setAttribute('aria-expanded', String(infoPanelOpen));
      return;
    }

    if (event.target.closest?.('#chat-mark-read-btn')) {
      try {
        const res = await chatService.markConversationRead(organizationId, { force: true });
        if (res.updated && myMemberDoc) {
          myMemberDoc.lastReadAt = res.lastReadAt;
        }
        showToast('Conversation marked as read.');
        renderMessagesIntoStream();
      } catch (err) {
        showToast(chatService.mapAnimusDbError(err));
      }
      return;
    }

    if (event.target.closest?.('#chat-load-older-btn')) {
      if (loadingOlder || !oldestCursor) return;
      loadingOlder = true;
      renderMessagesIntoStream();
      try {
        const page = await chatService.loadOlderMessages(organizationId, oldestCursor, {
          pageSize: CHAT_LIMITS.OLDER_PAGE_SIZE
        });
        olderMessages = mergeChronologicalMessages(page.messages, olderMessages);
        oldestCursor = page.nextCursor;
        hasMoreOlder = page.hasMore;
      } catch (err) {
        showToast(chatService.mapAnimusDbError(err));
      } finally {
        loadingOlder = false;
        renderMessagesIntoStream();
      }
      return;
    }

    const editBtn = event.target.closest?.('[data-edit-msg]');
    if (editBtn) {
      editingMessageId = editBtn.getAttribute('data-edit-msg');
      renderMessagesIntoStream();
      return;
    }

    if (event.target.closest?.('[data-cancel-msg-edit]')) {
      editingMessageId = null;
      renderMessagesIntoStream();
      return;
    }

    const deleteBtn = event.target.closest?.('[data-delete-msg]');
    if (deleteBtn) {
      const msgId = deleteBtn.getAttribute('data-delete-msg');
      const msg = getAllMessages().find((m) => m.messageId === msgId);
      if (!msg) return;

      const confirmed = await confirmAction({
        title: 'Delete Message?',
        message: 'This message will be replaced with "This message was deleted." and its content will no longer be visible in chat.',
        confirmLabel: 'Delete Message',
        cancelLabel: 'Cancel'
      });
      if (!confirmed) return;

      try {
        await chatService.softDeleteMessage(organizationId, msg, getActorRole());
        showToast('Message deleted.');
      } catch (err) {
        showToast(chatService.mapAnimusDbError(err));
      }
    }
  };

  outlet.addEventListener?.('submit', onSubmit);
  outlet.addEventListener?.('keydown', onKeyDown);
  outlet.addEventListener?.('input', onInput);
  outlet.addEventListener?.('change', onChange);
  outlet.addEventListener?.('click', onClick);

  return () => {
    disposed = true;
    chatUnsubscribe?.();
    chatService.detachActiveListener();
    unlockCleanup?.();
    outlet.removeEventListener?.('submit', onSubmit);
    outlet.removeEventListener?.('keydown', onKeyDown);
    outlet.removeEventListener?.('input', onInput);
    outlet.removeEventListener?.('change', onChange);
    outlet.removeEventListener?.('click', onClick);
    layoutCleanup?.();
  };
}
