/**
 * PROJECT ECHO — Modular Global Notification Center Service (Phase 04)
 *
 * Architecture:
 * - Single reactive source of truth powering BOTH the Global Header Notification Dropdown
 *   and the full Notification Center page (#/notifications).
 * - Prepared for future division event sources: ANIMUS, THE BROTHERHOOD, EAGLE VISION,
 *   INITIATES, and ABSTERGO.
 *
 * Zero-Waste & Transparency Policy:
 * - Uses clearly labelled sample/demo notifications in Phase 04 (0 Firestore reads/polling).
 * - Never presents sample notifications as real user activity.
 */

export const NOTIFICATION_SOURCES = Object.freeze([
  { key: 'all', label: 'All Sources' },
  { key: 'system', label: 'System' },
  { key: 'animus', label: 'ANIMUS' },
  { key: 'brotherhood', label: 'THE BROTHERHOOD' },
  { key: 'eagle-vision', label: 'EAGLE VISION' },
  { key: 'initiates', label: 'INITIATES' },
  { key: 'abstergo', label: 'ABSTERGO' }
]);

const INITIAL_SAMPLE_NOTIFICATIONS = Object.freeze([
  {
    id: 'sample-notif-1',
    source: 'system',
    sourceLabel: 'System · Sample',
    type: 'milestone',
    title: 'Phase 01–03 Foundations Verified',
    description: 'SPA architecture, Main Dashboard, and Central Identity modules are active.',
    timestampLabel: 'Sample · Phase 04',
    read: false,
    route: '/docs',
    isSample: true
  },
  {
    id: 'sample-notif-2',
    source: 'animus',
    sourceLabel: 'ANIMUS · Sample',
    type: 'group_invitation',
    title: 'Sample Group Invitation Format',
    description: 'Preview: Organization invites and role updates from ANIMUS will appear here in Phase 07.',
    timestampLabel: 'Sample · Future Integration',
    read: false,
    route: '/animus',
    isSample: true
  },
  {
    id: 'sample-notif-3',
    source: 'brotherhood',
    sourceLabel: 'THE BROTHERHOOD · Sample',
    type: 'team_assignment',
    title: 'Sample Team Assignment Alert',
    description: 'Preview: Team leadership appointments and task updates will route here in Phase 11.',
    timestampLabel: 'Sample · Future Integration',
    read: false,
    route: '/brotherhood',
    isSample: true
  },
  {
    id: 'sample-notif-4',
    source: 'initiates',
    sourceLabel: 'INITIATES · Sample',
    type: 'archive_review',
    title: 'Sample Codex Submission Status',
    description: 'Preview: Article approval and moderation results from INITIATES will display here in Phase 16.',
    timestampLabel: 'Sample · Future Integration',
    read: true,
    route: '/initiates',
    isSample: true
  },
  {
    id: 'sample-notif-5',
    source: 'abstergo',
    sourceLabel: 'ABSTERGO · Sample',
    type: 'announcement',
    title: 'Global Navigation & Profile System Online',
    description: 'Collapsible sidebar, breadcrumb navigation, and upgraded profile controls are ready.',
    timestampLabel: 'Sample · Phase 04',
    read: true,
    route: '/profile',
    isSample: true
  }
]);

let items = INITIAL_SAMPLE_NOTIFICATIONS.map((item) => ({ ...item }));
let liveItems = [];
const listeners = new Set();

function emit() {
  const snapshot = getNotifications();
  const unreadCount = getUnreadCount();
  for (const listener of listeners) {
    try {
      listener({ items: snapshot, unreadCount, isSampleMode: liveItems.length === 0 });
    } catch (err) {
      console.error('[NotificationService] Listener error:', err);
    }
  }
}

export function getNotifications(sourceFilter = 'all') {
  const merged = [...liveItems, ...items].map((item) => ({ ...item }));
  if (!sourceFilter || sourceFilter === 'all') return merged;
  return merged.filter((item) => item.source === sourceFilter);
}

export function getUnreadCount() {
  return [...liveItems, ...items].filter((item) => !item.read).length;
}

export function markAsRead(id) {
  const target = liveItems.find((item) => item.id === id) || items.find((item) => item.id === id);
  if (!target || target.read) return false;
  target.read = true;
  emit();
  return true;
}

export function toggleRead(id) {
  const target = liveItems.find((item) => item.id === id) || items.find((item) => item.id === id);
  if (!target) return null;
  target.read = !target.read;
  emit();
  return target.read;
}

export function markAllAsRead() {
  let changed = false;
  [...liveItems, ...items].forEach((item) => {
    if (!item.read) {
      item.read = true;
      changed = true;
    }
  });
  if (changed) emit();
  return changed;
}

/**
 * Integrates real PENDING ANIMUS invitations into the Global Notification Center
 * cleanly separated from sample notifications (isSample: false, zero background polling).
 */
export function syncLiveAnimusInvitations(pendingInvitations = []) {
  liveItems = (pendingInvitations || []).map((inv) => ({
    id: `live-animus-inv-${inv.invitationId}`,
    source: 'animus',
    sourceLabel: 'ANIMUS · Live Invite',
    type: 'group_invitation',
    title: `Organization Invite: ${inv.organizationName || 'ANIMUS Organization'}`,
    description: `@${inv.invitedByUsername || 'admin'} invited you to join this organization.`,
    timestampLabel: 'Live · Pending Invitation',
    read: false,
    route: '/animus/invitations',
    isSample: false
  }));
  emit();
}

export function clearLiveNotifications() {
  if (liveItems.length === 0) return;
  liveItems = [];
  emit();
}

export function clearAllNotifications() {
  items = [];
  emit();
}

export function restoreSampleNotifications() {
  items = INITIAL_SAMPLE_NOTIFICATIONS.map((item) => ({ ...item }));
  emit();
}

export function subscribeNotifications(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export const notificationService = Object.freeze({
  NOTIFICATION_SOURCES,
  getNotifications,
  getUnreadCount,
  markAsRead,
  toggleRead,
  markAllAsRead,
  clearAllNotifications,
  restoreSampleNotifications,
  syncLiveAnimusInvitations,
  clearLiveNotifications,
  subscribe: subscribeNotifications
});
