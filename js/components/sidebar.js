/**
 * PROJECT ECHO — Collapsible Desktop & Tablet Sidebar Navigation (Phase 04)
 *
 * Includes: Dashboard, All 5 Divisions (with icons & short descriptions),
 * My Profile, Notifications (live unread count), Settings placeholder, Help & Information.
 * Mounts ONCE in the persistent shell — never reloads on route transitions.
 */

import { DIVISIONS } from '../core/divisions.js';
import { DIVISION_ICONS } from '../data/dashboard-demo.data.js';
import { notificationService } from '../services/notification-service.js';
import { uiPreferencesService } from '../services/ui-preferences.service.js';
import { escapeHtml } from '../core/ui-feedback.js';

const SIDEBAR_ICONS = Object.freeze({
  dashboard: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>`,
  profile: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>`,
  notifications: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>`,
  settings: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.08a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.08a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>`,
  help: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`,
  collapse: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>`,
  expand: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>`
});

export function mountSidebar(container) {
  if (!container) return { setActivePath() {}, setCollapsed() {} };

  const initialPrefs = uiPreferencesService.getLocalUiPreferences();
  let isCollapsed = Boolean(initialPrefs.sidebarCollapsed);

  container.innerHTML = `
    <div class="sidebar-top">
      <span class="sidebar-heading">ECHO NAVIGATION</span>
      <button
        type="button"
        class="sidebar-collapse-btn"
        id="echo-sidebar-toggle"
        aria-expanded="${String(!isCollapsed)}"
        aria-label="${isCollapsed ? 'Expand sidebar navigation' : 'Collapse sidebar navigation'}"
        title="${isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}"
      >
        <span id="echo-sidebar-toggle-icon" aria-hidden="true">${isCollapsed ? SIDEBAR_ICONS.expand : SIDEBAR_ICONS.collapse}</span>
      </button>
    </div>

    <nav class="sidebar-nav" aria-label="Sidebar primary navigation">
      <div class="sidebar-group">
        <span class="sidebar-group-title">Overview</span>
        <a class="sidebar-nav-item" href="#/" data-route="/" title="Main Dashboard">
          <span class="sidebar-nav-icon" aria-hidden="true">${SIDEBAR_ICONS.dashboard}</span>
          <span class="sidebar-nav-text">
            <span class="sidebar-nav-label">Dashboard</span>
            <span class="sidebar-nav-sub">Ecosystem Gateway</span>
          </span>
        </a>
      </div>

      <div class="sidebar-group">
        <span class="sidebar-group-title">All Divisions</span>
        ${DIVISIONS.map(
          (div) => `
          <a
            class="sidebar-nav-item"
            href="#${escapeHtml(div.route)}"
            data-route="${escapeHtml(div.route)}"
            title="${escapeHtml(`${div.name} — ${div.purpose}`)}"
          >
            <span class="sidebar-nav-icon" aria-hidden="true">${DIVISION_ICONS[div.id] || ''}</span>
            <span class="sidebar-nav-text">
              <span class="sidebar-nav-label">${escapeHtml(div.name)}</span>
              <span class="sidebar-nav-sub">${escapeHtml(div.purpose)}</span>
            </span>
          </a>
        `
        ).join('')}
      </div>

      <div class="sidebar-group">
        <span class="sidebar-group-title">Account &amp; Workspace</span>
        <a class="sidebar-nav-item" href="#/profile" data-route="/profile" title="My Profile">
          <span class="sidebar-nav-icon" aria-hidden="true">${SIDEBAR_ICONS.profile}</span>
          <span class="sidebar-nav-text">
            <span class="sidebar-nav-label">My Profile</span>
            <span class="sidebar-nav-sub">Identity &amp; Preferences</span>
          </span>
        </a>

        <a class="sidebar-nav-item" href="#/notifications" data-route="/notifications" title="Notifications">
          <span class="sidebar-nav-icon" aria-hidden="true">${SIDEBAR_ICONS.notifications}</span>
          <span class="sidebar-nav-text">
            <span class="sidebar-nav-label">Notifications</span>
            <span class="sidebar-nav-sub">Global Alert Center</span>
          </span>
          <span class="sidebar-nav-pill" id="echo-sidebar-notif-pill" hidden>0</span>
        </a>

        <a class="sidebar-nav-item" href="#/settings" data-route="/settings" title="Settings (Coming Soon)">
          <span class="sidebar-nav-icon" aria-hidden="true">${SIDEBAR_ICONS.settings}</span>
          <span class="sidebar-nav-text">
            <span class="sidebar-nav-label">Settings</span>
            <span class="sidebar-nav-sub">Coming Soon · Local Prefs</span>
          </span>
          <span class="sidebar-nav-pill is-muted">Soon</span>
        </a>

        <a class="sidebar-nav-item" href="#/docs" data-route="/docs" title="Help & Information">
          <span class="sidebar-nav-icon" aria-hidden="true">${SIDEBAR_ICONS.help}</span>
          <span class="sidebar-nav-text">
            <span class="sidebar-nav-label">Help &amp; Info</span>
            <span class="sidebar-nav-sub">Docs &amp; Roadmap</span>
          </span>
        </a>
      </div>
    </nav>
  `;

  const toggleBtn = container.querySelector('#echo-sidebar-toggle');
  const toggleIcon = container.querySelector('#echo-sidebar-toggle-icon');
  const notifPill = container.querySelector('#echo-sidebar-notif-pill');

  const applyCollapsedState = (collapsed, persist = false) => {
    isCollapsed = Boolean(collapsed);
    container.classList.toggle('is-collapsed', isCollapsed);
    toggleBtn?.setAttribute('aria-expanded', String(!isCollapsed));
    toggleBtn?.setAttribute('aria-label', isCollapsed ? 'Expand sidebar navigation' : 'Collapse sidebar navigation');
    toggleBtn?.setAttribute('title', isCollapsed ? 'Expand sidebar' : 'Collapse sidebar');
    if (toggleIcon) {
      toggleIcon.innerHTML = isCollapsed ? SIDEBAR_ICONS.expand : SIDEBAR_ICONS.collapse;
    }
    if (persist) {
      uiPreferencesService.updateLocalUiPreferences({ sidebarCollapsed: isCollapsed });
    }
  };

  const updateNotifPill = (unreadCount) => {
    if (!notifPill) return;
    notifPill.textContent = String(unreadCount);
    notifPill.hidden = unreadCount <= 0;
  };

  applyCollapsedState(isCollapsed, false);
  updateNotifPill(notificationService.getUnreadCount());

  toggleBtn?.addEventListener('click', () => {
    applyCollapsedState(!isCollapsed, true);
  });

  notificationService.subscribe(({ unreadCount }) => {
    updateNotifPill(unreadCount);
  });

  uiPreferencesService.subscribe((prefs) => {
    if (prefs.sidebarCollapsed !== isCollapsed) {
      applyCollapsedState(prefs.sidebarCollapsed, false);
    }
  });

  return {
    setActivePath(activePath) {
      const links = container.querySelectorAll('.sidebar-nav-item');
      links.forEach((link) => {
        const route = link.getAttribute('data-route');
        const isActive = route === activePath || (route && route !== '/' && activePath.startsWith(`${route}/`));
        link.classList.toggle('is-active', isActive);
        if (isActive) {
          link.setAttribute('aria-current', 'page');
        } else {
          link.removeAttribute('aria-current');
        }
      });
    },
    setCollapsed(nextCollapsed) {
      applyCollapsedState(nextCollapsed, true);
    }
  };
}
