/**
 * PROJECT ECHO — Accessible Breadcrumb Navigation Component (Phase 04)
 *
 * Examples:
 * - Dashboard
 * - Dashboard > ANIMUS
 * - Dashboard > My Profile
 * - Dashboard > Notifications
 */

import { DIVISIONS } from '../core/divisions.js';
import { escapeHtml } from '../core/ui-feedback.js';

const STATIC_ROUTE_LABELS = Object.freeze({
  '/': 'Dashboard',
  '/profile': 'My Profile',
  '/notifications': 'Notifications',
  '/settings': 'Settings',
  '/docs': 'Help & Information',
  '/foundation': 'Foundation Diagnostics',
  '/login': 'Sign In',
  '/register': 'Create Account',
  '/forgot-password': 'Reset Password'
});

const ANIMUS_SUB_LABELS = Object.freeze({
  '/animus/organizations': 'My Organizations',
  '/animus/chat': 'Group Chat',
  '/animus/discover': 'Discover Organizations',
  '/animus/invitations': 'Invitations',
  '/animus/activity': 'Organization Activity',
  '/animus/members': 'Member Directory',
  '/animus/manage': 'Organization Management',
  '/animus/create': 'Create Organization',
  '/animus/settings': 'ANIMUS Settings'
});

/**
 * Pure helper returning an ordered breadcrumb trail for any hash path.
 */
export function buildBreadcrumbTrail(path = '/') {
  const normalized = String(path || '/').replace(/\/+$/, '') || '/';
  const rootCrumb = { label: 'Dashboard', route: '/', current: normalized === '/' };

  if (normalized === '/') {
    return [rootCrumb];
  }

  if (ANIMUS_SUB_LABELS[normalized]) {
    return [
      rootCrumb,
      { label: 'ANIMUS', route: '/animus', current: false },
      { label: ANIMUS_SUB_LABELS[normalized], route: normalized, current: true }
    ];
  }

  if (normalized.startsWith('/animus/org/')) {
    const isEdit = normalized.endsWith('/edit');
    const isChat = normalized.endsWith('/chat');
    return [
      rootCrumb,
      { label: 'ANIMUS', route: '/animus', current: false },
      { label: 'My Organizations', route: '/animus/organizations', current: false },
      {
        label: isEdit ? 'Edit Organization' : isChat ? 'Group Chat' : 'Organization Details',
        route: normalized,
        current: true
      }
    ];
  }

  const division = DIVISIONS.find((div) => div.route === normalized);
  if (division) {
    return [
      rootCrumb,
      { label: division.name, route: division.route, current: true }
    ];
  }

  if (STATIC_ROUTE_LABELS[normalized]) {
    return [
      rootCrumb,
      { label: STATIC_ROUTE_LABELS[normalized], route: normalized, current: true }
    ];
  }

  return [
    rootCrumb,
    { label: 'Not Found', route: normalized, current: true }
  ];
}

export function mountBreadcrumb(container) {
  if (!container) return { update() {} };

  const render = (path) => {
    const trail = buildBreadcrumbTrail(path);
    container.innerHTML = `
      <div class="echo-container">
        <ol class="breadcrumb-list">
          ${trail
            .map((item, idx) => {
              const sep = idx > 0 ? '<span class="breadcrumb-sep" aria-hidden="true">&rsaquo;</span>' : '';
              if (item.current) {
                return `
                  <li class="breadcrumb-item">
                    ${sep}
                    <span class="breadcrumb-current" aria-current="page">${escapeHtml(item.label)}</span>
                  </li>
                `;
              }
              return `
                <li class="breadcrumb-item">
                  ${sep}
                  <a class="breadcrumb-link" href="#${escapeHtml(item.route)}">${escapeHtml(item.label)}</a>
                </li>
              `;
            })
            .join('')}
        </ol>
      </div>
    `;
  };

  render('/');

  return {
    update(path) {
      render(path);
    }
  };
}
