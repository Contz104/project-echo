/**
 * PROJECT ECHO — Global Notification Center View (#/notifications)
 * Prepared for future alerts across ANIMUS, THE BROTHERHOOD, EAGLE VISION,
 * INITIATES, and ABSTERGO. Currently displays clearly labelled sample notifications
 * with zero Firestore polling or repeated database reads.
 */

import { notificationService, NOTIFICATION_SOURCES } from '../../services/notification-service.js';
import { escapeHtml, renderEmptyState, showToast } from '../../core/ui-feedback.js';

export function renderNotificationsView(outlet) {
  let activeSource = 'all';

  const render = () => {
    const filtered = notificationService.getNotifications(activeSource);
    const totalAll = notificationService.getNotifications('all').length;
    const unreadCount = notificationService.getUnreadCount();

    outlet.innerHTML = `
      <div class="echo-container">
        <section class="page-hero">
          <span class="eyebrow">GLOBAL NOTIFICATION CENTER &middot; SAMPLE MODE</span>
          <h1 class="hero-title">Notifications</h1>
          <p class="hero-lead">
            Unified alert stream architected for ANIMUS, THE BROTHERHOOD, EAGLE VISION, INITIATES,
            and ABSTERGO. Currently showing clearly labelled sample notifications &mdash; zero Firestore polling.
          </p>
          <div class="btn-group">
            <button type="button" class="btn btn-primary" id="notif-page-mark-all" ${unreadCount === 0 ? 'disabled' : ''}>
              Mark All as Read (${unreadCount})
            </button>
            <button type="button" class="btn btn-secondary" id="notif-page-clear-restore">
              ${totalAll > 0 ? 'Clear All (Test Empty State)' : 'Restore Sample Notifications'}
            </button>
          </div>
        </section>

        <div class="demo-disclaimer-bar" role="status">
          <strong>Sample Notification Feed:</strong>
          <span>These alerts are static Phase 04 examples demonstrating division routing and read/unread states &mdash; not real user activity.</span>
        </div>

        <div class="filter-chip-row" role="tablist" aria-label="Filter notifications by division source">
          ${NOTIFICATION_SOURCES.map(
            (src) => `
            <button
              type="button"
              class="filter-chip ${activeSource === src.key ? 'is-active' : ''}"
              data-source-filter="${escapeHtml(src.key)}"
              aria-pressed="${String(activeSource === src.key)}"
            >
              ${escapeHtml(src.label)}
            </button>
          `
          ).join('')}
        </div>

        <div class="notif-page-list" id="notif-page-items">
          ${
            filtered.length === 0
              ? renderEmptyState(
                  'No Notifications in This View',
                  totalAll === 0
                    ? 'All sample notifications have been cleared. Click "Restore Sample Notifications" above to preview the feed again.'
                    : 'No sample notifications match the selected division filter yet.',
                  totalAll === 0
                    ? '<div class="btn-group"><button type="button" class="btn btn-primary" id="notif-empty-restore">Restore Sample Notifications</button></div>'
                    : ''
                )
              : filtered
                  .map(
                    (item) => `
                <article class="notif-page-card ${item.read ? '' : 'is-unread'}">
                  <div class="notif-page-main">
                    <div class="form-row-between">
                      <span class="badge ${item.read ? '' : 'badge-accent'}">${escapeHtml(item.sourceLabel)}</span>
                      <span class="mono section-meta">${escapeHtml(item.timestampLabel)} &middot; ${item.read ? 'Read' : 'Unread'}</span>
                    </div>
                    <h2 class="card-title">${escapeHtml(item.title)}</h2>
                    <p class="card-body">${escapeHtml(item.description)}</p>
                  </div>
                  <div class="notif-page-actions">
                    <button
                      type="button"
                      class="btn btn-secondary"
                      data-toggle-notif-read="${escapeHtml(item.id)}"
                    >
                      ${item.read ? 'Mark Unread' : 'Mark Read'}
                    </button>
                    ${
                      item.route
                        ? `<a class="btn btn-primary" href="#${escapeHtml(item.route)}">Open &rarr;</a>`
                        : ''
                    }
                  </div>
                </article>
              `
                  )
                  .join('')
          }
        </div>
      </div>
    `;
  };

  render();

  const onClick = (event) => {
    const filterBtn = event.target.closest('[data-source-filter]');
    if (filterBtn) {
      activeSource = filterBtn.getAttribute('data-source-filter') || 'all';
      render();
      return;
    }

    const toggleBtn = event.target.closest('[data-toggle-notif-read]');
    if (toggleBtn) {
      const id = toggleBtn.getAttribute('data-toggle-notif-read');
      const nextRead = notificationService.toggleRead(id);
      if (nextRead !== null) {
        showToast(`Notification marked as ${nextRead ? 'read' : 'unread'}.`);
      }
      return;
    }

    if (event.target.closest('#notif-page-mark-all')) {
      notificationService.markAllAsRead();
      showToast('All sample notifications marked as read.');
      return;
    }

    if (event.target.closest('#notif-page-clear-restore') || event.target.closest('#notif-empty-restore')) {
      if (notificationService.getNotifications('all').length > 0) {
        notificationService.clearAllNotifications();
        showToast('Cleared sample notifications (empty state active).');
      } else {
        notificationService.restoreSampleNotifications();
        showToast('Sample notifications restored.');
      }
    }
  };

  outlet.addEventListener('click', onClick);
  const unsub = notificationService.subscribe(() => render());

  return () => {
    outlet.removeEventListener('click', onClick);
    unsub();
  };
}
