/**
 * PROJECT ECHO — Phase 04 Global Header & Mobile Navigation
 * Integrates:
 * - PROJECT ECHO branding & tagline
 * - Main & Division navigation links
 * - Shared Global Notification Center dropdown (via notificationService)
 * - Real Phase 03 Auth State User Profile Menu (strictly separates Demo Mode)
 * - Responsive Android-friendly Mobile Navigation Drawer (closes on route selection)
 */

import { DIVISIONS, PLATFORM_INFO } from '../core/divisions.js';
import { getState, subscribe } from '../core/store.js';
import { DEMO_PROFILE } from '../data/dashboard-demo.data.js';
import { getInitialsFromName } from '../models/identity.model.js';
import { authService } from '../services/auth-service.js';
import { notificationService } from '../services/notification-service.js';
import { escapeHtml, showToast, confirmAction } from '../core/ui-feedback.js';

export function mountNavbar(container) {
  if (!container) return { setActivePath() {} };

  const navItems = [
    { label: 'Dashboard', route: '/' },
    ...DIVISIONS.map((div) => ({ label: div.name, route: div.route }))
  ];

  container.innerHTML = `
    <div class="echo-container">
      <div class="header-bar">
        <a href="#/" class="brand-link" aria-label="${escapeHtml(PLATFORM_INFO.name)} — ${escapeHtml(PLATFORM_INFO.tagline)}">
          <img src="./assets/svg/echo-emblem.svg" alt="" class="brand-emblem" width="34" height="34" />
          <span class="brand-text">
            <span class="brand-title">${escapeHtml(PLATFORM_INFO.name)}</span>
            <span class="brand-subtitle">${escapeHtml(PLATFORM_INFO.tagline)}</span>
          </span>
        </a>

        <nav id="echo-desktop-nav" class="nav-menu-wrap" aria-label="Header primary shortcuts">
          <div class="nav-links-list">
            ${navItems
              .map(
                (item) => `
                <a class="nav-link" href="#${escapeHtml(item.route)}" data-route="${escapeHtml(item.route)}">
                  ${escapeHtml(item.label)}
                </a>
              `
              )
              .join('')}
          </div>
        </nav>

        <div class="header-actions">
          <!-- Shared Global Notification Dropdown -->
          <div class="dropdown-anchor">
            <button
              type="button"
              class="icon-btn"
              id="echo-notif-btn"
              aria-expanded="false"
              aria-controls="echo-notif-panel"
              aria-label="Open notifications"
              title="Notifications"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
                <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
              </svg>
              <span class="notif-badge" id="echo-notif-badge">0</span>
            </button>

            <section
              id="echo-notif-panel"
              class="header-popover"
              aria-label="Global notification dropdown"
              hidden
            >
              <div class="popover-header">
                <span class="popover-title">Notifications</span>
                <span class="popover-tag">Sample Feed</span>
              </div>
              <div class="popover-body" id="echo-notif-list"></div>
              <div class="popover-footer">
                <button type="button" class="text-action-btn" id="echo-notif-mark-all">Mark all read</button>
                <a class="text-action-btn" href="#/notifications" data-close-panel>View all &rarr;</a>
                <button type="button" class="text-action-btn" id="echo-notif-toggle-empty">Clear all</button>
              </div>
            </section>
          </div>

          <!-- Auth-Aware Profile / Account Trigger & Dropdown -->
          <div class="dropdown-anchor">
            <button
              type="button"
              class="profile-trigger"
              id="echo-profile-btn"
              aria-expanded="false"
              aria-controls="echo-profile-panel"
              aria-label="Open account menu"
            >
              <span class="avatar-circle" id="echo-header-avatar" aria-hidden="true">${escapeHtml(DEMO_PROFILE.initials)}</span>
              <span class="profile-trigger-text">
                <span class="profile-trigger-name" id="echo-header-name">Guest</span>
                <span class="profile-trigger-mode" id="echo-header-status">Demo Mode</span>
              </span>
            </button>

            <section
              id="echo-profile-panel"
              class="header-popover"
              aria-label="User account menu"
              hidden
            ></section>
          </div>

          <!-- Mobile Navigation Toggle -->
          <button
            type="button"
            class="nav-toggle"
            id="echo-nav-toggle"
            aria-expanded="false"
            aria-controls="echo-mobile-nav"
            aria-label="Toggle mobile navigation menu"
          >
            <span aria-hidden="true">&#9776;</span>
          </button>
        </div>
      </div>

      <!-- Responsive Mobile Navigation Drawer (Android Touch Friendly) -->
      <nav id="echo-mobile-nav" class="nav-menu-wrap" aria-label="Mobile division and account navigation">
        <div class="nav-links-list" id="echo-mobile-nav-list">
          ${navItems
            .map(
              (item) => `
              <a class="nav-link" href="#${escapeHtml(item.route)}" data-route="${escapeHtml(item.route)}">
                ${escapeHtml(item.label)}
              </a>
            `
            )
            .join('')}
          <a class="nav-link" href="#/notifications" data-route="/notifications" id="echo-mobile-notif-link">Notifications</a>
          <a class="nav-link" href="#/settings" data-route="/settings">Settings (Coming Soon)</a>
          <a class="nav-link" href="#/docs" data-route="/docs">Help &amp; Information</a>
          <a class="nav-link" href="#/login" data-route="/login" id="echo-mobile-auth-link">Sign In / Register</a>
        </div>
      </nav>
    </div>
  `;

  const toggleBtn = container.querySelector('#echo-nav-toggle');
  const mobileNav = container.querySelector('#echo-mobile-nav');
  const mobileAuthLink = container.querySelector('#echo-mobile-auth-link');
  const mobileNotifLink = container.querySelector('#echo-mobile-notif-link');
  const notifBtn = container.querySelector('#echo-notif-btn');
  const notifPanel = container.querySelector('#echo-notif-panel');
  const notifBadge = container.querySelector('#echo-notif-badge');
  const notifList = container.querySelector('#echo-notif-list');
  const notifMarkAllBtn = container.querySelector('#echo-notif-mark-all');
  const notifToggleEmptyBtn = container.querySelector('#echo-notif-toggle-empty');

  const profileBtn = container.querySelector('#echo-profile-btn');
  const profilePanel = container.querySelector('#echo-profile-panel');
  const headerAvatar = container.querySelector('#echo-header-avatar');
  const headerName = container.querySelector('#echo-header-name');
  const headerStatus = container.querySelector('#echo-header-status');

  const closeAllPanels = () => {
    mobileNav?.classList.remove('is-open');
    toggleBtn?.setAttribute('aria-expanded', 'false');
    if (notifPanel) notifPanel.hidden = true;
    notifBtn?.setAttribute('aria-expanded', 'false');
    if (profilePanel) profilePanel.hidden = true;
    profileBtn?.setAttribute('aria-expanded', 'false');
  };

  const renderProfileMenu = (auth) => {
    const isAuthenticated = Boolean(auth?.authenticated && auth?.firebaseUser);

    if (isAuthenticated) {
      const displayName = auth.profile?.displayName || auth.firebaseUser.displayName || 'ECHO Member';
      const username = auth.profile?.username ? `@${auth.profile.username}` : auth.firebaseUser.email;
      const accountStatus = auth.profile?.accountStatus || 'active';
      const initials = getInitialsFromName(displayName);

      if (headerAvatar) headerAvatar.textContent = initials;
      if (headerName) headerName.textContent = displayName;
      if (headerStatus) headerStatus.textContent = 'Signed In';

      if (mobileAuthLink) {
        mobileAuthLink.textContent = 'My Profile';
        mobileAuthLink.setAttribute('href', '#/profile');
        mobileAuthLink.setAttribute('data-route', '/profile');
      }

      if (profilePanel) {
        profilePanel.innerHTML = `
          <div class="profile-card-head">
            <span class="avatar-circle" aria-hidden="true">${escapeHtml(initials)}</span>
            <div>
              <div class="profile-trigger-name">${escapeHtml(displayName)}</div>
              <div class="popover-tag">${escapeHtml(username)} &middot; ${escapeHtml(accountStatus)}</div>
            </div>
          </div>
          <div class="profile-menu-list">
            <a class="profile-menu-item" href="#/profile" data-close-panel>
              <span>My Profile</span>
              <span class="badge badge-success">Verified</span>
            </a>
            <a class="profile-menu-item" href="#/notifications" data-close-panel>
              <span>Notifications</span>
              <span class="badge">Center</span>
            </a>
            <a class="profile-menu-item" href="#/settings" data-close-panel>
              <span>Settings</span>
              <span class="badge">Local</span>
            </a>
            <button type="button" class="profile-menu-item profile-menu-item-danger" id="echo-real-logout">
              <span>Log Out</span>
              <span class="badge">Session</span>
            </button>
          </div>
        `;
      }
      return;
    }

    // Strictly separate Demo / Unauthenticated state (never hardcoded as real authenticated user)
    const modeLabel = auth?.firebaseConfigured ? 'Guest · Demo Mode' : 'Demo Mode';
    if (headerAvatar) headerAvatar.textContent = DEMO_PROFILE.initials;
    if (headerName) headerName.textContent = 'Demo Visitor';
    if (headerStatus) headerStatus.textContent = modeLabel;

    if (mobileAuthLink) {
      mobileAuthLink.textContent = 'Sign In / Register';
      mobileAuthLink.setAttribute('href', '#/login');
      mobileAuthLink.setAttribute('data-route', '/login');
    }

    if (profilePanel) {
      profilePanel.innerHTML = `
        <div class="profile-card-head">
          <span class="avatar-circle" aria-hidden="true">${escapeHtml(DEMO_PROFILE.initials)}</span>
          <div>
            <div class="profile-trigger-name">${escapeHtml(DEMO_PROFILE.displayName)} (Demo)</div>
            <div class="popover-tag">Account Status: ${escapeHtml(modeLabel)}</div>
          </div>
        </div>
        <div class="profile-menu-list">
          <a class="profile-menu-item" href="#/login" data-close-panel>
            <span>Sign In</span>
            <span class="badge badge-accent">Auth</span>
          </a>
          <a class="profile-menu-item" href="#/register" data-close-panel>
            <span>Register Account</span>
            <span class="badge">New</span>
          </a>
          <a class="profile-menu-item" href="#/notifications" data-close-panel>
            <span>Notification Center</span>
            <span class="badge">Sample</span>
          </a>
          <a class="profile-menu-item" href="#/settings" data-close-panel>
            <span>Settings</span>
            <span class="badge">Soon</span>
          </a>
          <button type="button" class="profile-menu-item" id="echo-profile-info">
            <span>About Demo Mode</span>
            <span class="badge">Info</span>
          </button>
        </div>
      `;
    }
  };

  const renderNotifications = () => {
    const notifications = notificationService.getNotifications('all');
    const unreadCount = notificationService.getUnreadCount();

    if (notifBadge) {
      notifBadge.textContent = String(unreadCount);
      notifBadge.hidden = unreadCount === 0;
    }

    if (mobileNotifLink) {
      mobileNotifLink.textContent = unreadCount > 0 ? `Notifications (${unreadCount})` : 'Notifications';
    }

    if (notifToggleEmptyBtn) {
      notifToggleEmptyBtn.textContent = notifications.length > 0 ? 'Clear all' : 'Restore';
    }

    if (!notifList) return;

    if (notifications.length === 0) {
      notifList.innerHTML = `
        <div class="popover-empty">
          <strong>No notifications</strong><br />
          All sample alerts cleared. Click <em>Restore</em> to preview sample notifications again.
        </div>
      `;
      return;
    }

    notifList.innerHTML = notifications
      .map(
        (item) => `
        <button
          type="button"
          class="notif-item ${item.read ? '' : 'is-unread'}"
          data-notif-id="${escapeHtml(item.id)}"
        >
          <span class="notif-dot" aria-hidden="true"></span>
          <span>
            <div class="notif-item-title">${escapeHtml(item.title)}</div>
            <div class="notif-item-desc">${escapeHtml(item.description)}</div>
            <div class="notif-item-meta">
              ${escapeHtml(item.sourceLabel)} &middot; ${escapeHtml(item.timestampLabel)} &middot; ${item.read ? 'Read' : 'Unread'}
            </div>
          </span>
        </button>
      `
      )
      .join('');
  };

  renderNotifications();
  renderProfileMenu(getState().auth);

  subscribe((nextState) => {
    renderProfileMenu(nextState.auth);
  });

  notificationService.subscribe(() => {
    renderNotifications();
  });

  toggleBtn?.addEventListener('click', (event) => {
    event.stopPropagation();
    const willOpen = !mobileNav?.classList.contains('is-open');
    closeAllPanels();
    if (willOpen) {
      mobileNav?.classList.add('is-open');
      toggleBtn.setAttribute('aria-expanded', 'true');
    }
  });

  notifBtn?.addEventListener('click', (event) => {
    event.stopPropagation();
    const willOpen = Boolean(notifPanel?.hidden);
    closeAllPanels();
    if (willOpen && notifPanel) {
      notifPanel.hidden = false;
      notifBtn.setAttribute('aria-expanded', 'true');
    }
  });

  profileBtn?.addEventListener('click', (event) => {
    event.stopPropagation();
    const willOpen = Boolean(profilePanel?.hidden);
    closeAllPanels();
    if (willOpen && profilePanel) {
      profilePanel.hidden = false;
      profileBtn.setAttribute('aria-expanded', 'true');
    }
  });

  notifList?.addEventListener('click', (event) => {
    const itemBtn = event.target.closest('[data-notif-id]');
    if (!itemBtn) return;
    const id = itemBtn.getAttribute('data-notif-id');
    const nextRead = notificationService.toggleRead(id);
    if (nextRead !== null) {
      showToast(`Sample notification marked as ${nextRead ? 'read' : 'unread'}.`);
    }
  });

  notifMarkAllBtn?.addEventListener('click', () => {
    notificationService.markAllAsRead();
    showToast('All sample notifications marked as read.');
  });

  notifToggleEmptyBtn?.addEventListener('click', () => {
    if (notificationService.getNotifications('all').length > 0) {
      notificationService.clearAllNotifications();
      showToast('Sample notifications cleared (empty state active).');
    } else {
      notificationService.restoreSampleNotifications();
      showToast('Sample notifications restored.');
    }
  });

  notifPanel?.addEventListener('click', (event) => {
    if (event.target.closest('[data-close-panel]')) {
      closeAllPanels();
    }
  });

  profilePanel?.addEventListener('click', async (event) => {
    if (event.target.closest('[data-close-panel]')) {
      closeAllPanels();
      return;
    }

    if (event.target.closest('#echo-profile-info')) {
      closeAllPanels();
      await confirmAction({
        title: 'Demo Mode vs Authenticated Accounts',
        message:
          'Demo Mode lets you browse the dashboard and division themes safely without signing in. Use Sign In or Register to create a real Firebase Authentication session on project-echo-identity.',
        confirmLabel: 'Got It',
        cancelLabel: 'Close'
      });
      return;
    }

    if (event.target.closest('#echo-real-logout')) {
      closeAllPanels();
      const ok = await confirmAction({
        title: 'Log Out of PROJECT ECHO',
        message: 'Are you sure you want to end your current authenticated session?',
        confirmLabel: 'Log Out',
        cancelLabel: 'Cancel'
      });
      if (!ok) return;
      try {
        await authService.logoutAccount();
        showToast('Signed out successfully.');
        window.location.hash = '#/';
      } catch (err) {
        showToast(authService.mapAuthError(err));
      }
    }
  });

  mobileNav?.addEventListener('click', (event) => {
    if (event.target.closest('a.nav-link')) {
      closeAllPanels();
    }
  });

  document.addEventListener('click', (event) => {
    if (!container.contains(event.target)) {
      closeAllPanels();
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      closeAllPanels();
    }
  });

  return {
    setActivePath(activePath) {
      const links = container.querySelectorAll('.nav-link');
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
      closeAllPanels();
    }
  };
}
