/**
 * PROJECT ECHO — ANIMUS Division Header Component (Phase 05)
 * Uses actual Phase 03 authentication identity when signed in, or clearly
 * separated Demo Mode state when unauthenticated (never hardcodes a user).
 */

import { getState } from '../../core/store.js';
import { DIVISION_ICONS } from '../../data/dashboard-demo.data.js';
import { renderAvatar } from '../../components/ui-components.js';
import { escapeHtml } from '../../core/ui-feedback.js';

export function getAnimusIdentityViewModel() {
  const auth = getState().auth;
  if (auth?.authenticated && auth?.firebaseUser) {
    const displayName = auth.profile?.displayName || auth.firebaseUser.displayName || 'Verified User';
    const username = auth.profile?.username ? `@${auth.profile.username}` : auth.firebaseUser.email || '';
    const avatarURL = auth.profile?.avatarURL || '';
    const accountStatus = auth.profile?.accountStatus || 'active';
    return {
      authenticated: true,
      displayName,
      username,
      avatarURL,
      accountStatus: `Authenticated · ${accountStatus}`
    };
  }

  return {
    authenticated: false,
    displayName: 'Demo Visitor',
    username: '@demo_preview',
    avatarURL: '',
    accountStatus: 'Demo Mode (Not Signed In)'
  };
}

export function renderAnimusHeader({ subtitle = 'Organization Management System' } = {}) {
  const identity = getAnimusIdentityViewModel();

  return `
    <header class="animus-topbar" aria-label="ANIMUS division header">
      <div class="animus-topbar-brand">
        <span class="animus-mark" aria-hidden="true">${DIVISION_ICONS.animus}</span>
        <div>
          <div class="animus-topbar-code">SYS // DIV-01 &middot; ${escapeHtml(subtitle)}</div>
          <div class="animus-topbar-title">ANIMUS</div>
        </div>
      </div>

      <div class="animus-topbar-right">
        <div class="animus-user-chip" aria-label="Current ANIMUS session identity">
          ${renderAvatar({ displayName: identity.displayName, avatarURL: identity.avatarURL, size: 'sm' })}
          <div>
            <div class="animus-user-chip-name">${escapeHtml(identity.displayName)}</div>
            <div class="animus-user-chip-status">${escapeHtml(identity.accountStatus)}</div>
          </div>
        </div>

        <button
          type="button"
          class="animus-mobile-nav-btn"
          id="animus-mobile-menu-btn"
          aria-expanded="false"
          aria-controls="animus-internal-sidebar"
        >
          <span>ANIMUS Menu</span>
          <span aria-hidden="true">&#9776;</span>
        </button>
      </div>
    </header>
  `;
}
