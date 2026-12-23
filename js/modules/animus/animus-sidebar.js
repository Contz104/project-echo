/**
 * PROJECT ECHO — ANIMUS Internal Sidebar Component (Phase 05)
 * Structure: OVERVIEW, ORGANIZATION, MANAGEMENT, ACCOUNT.
 * Supports desktop collapse/expand and mobile drawer toggle.
 */

import { ANIMUS_NAV_SECTIONS } from './animus-demo.data.js';
import { escapeHtml } from '../../core/ui-feedback.js';

const ANIMUS_SIDEBAR_ICONS = Object.freeze({
  dashboard: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>`,
  org: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><polygon points="12 2 21 7 21 17 12 22 3 17 3 7 12 2"/><line x1="12" y1="12" x2="12" y2="22"/></svg>`,
  chat: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>`,
  discover: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>`,
  invite: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 4h16v16H4z"/><polyline points="22,6 12,13 2,6"/></svg>`,
  activity: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>`,
  members: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`,
  manage: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/></svg>`,
  profile: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>`,
  settings: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>`
});

export function renderAnimusSidebar(activeRoute = '/animus') {
  return `
    <aside id="animus-internal-sidebar" class="animus-sidebar" aria-label="ANIMUS division navigation">
      <div class="animus-sidebar-head">
        <span class="animus-sidebar-label">ANIMUS MODULES</span>
        <button
          type="button"
          class="animus-collapse-btn"
          id="animus-sidebar-collapse"
          aria-expanded="true"
          aria-label="Collapse ANIMUS sidebar"
          title="Collapse / expand ANIMUS sidebar"
        >
          <span aria-hidden="true">&#8644;</span>
        </button>
      </div>

      ${ANIMUS_NAV_SECTIONS.map(
        (section) => `
        <div class="animus-nav-group">
          <span class="animus-nav-group-title">${escapeHtml(section.title)}</span>
          ${section.items
            .map((item) => {
              const isActive = item.route === activeRoute;
              return `
                <a
                  class="animus-nav-link ${isActive ? 'is-active' : ''}"
                  href="#${escapeHtml(item.route)}"
                  title="${escapeHtml(item.label)}"
                  ${isActive ? 'aria-current="page"' : ''}
                >
                  <span class="animus-nav-icon" aria-hidden="true">${ANIMUS_SIDEBAR_ICONS[item.icon] || ''}</span>
                  <span class="animus-nav-text">${escapeHtml(item.label)}</span>
                  ${item.badge ? `<span class="animus-nav-badge">${escapeHtml(item.badge)}</span>` : ''}
                </a>
              `;
            })
            .join('')}
        </div>
      `
      ).join('')}
    </aside>
  `;
}
