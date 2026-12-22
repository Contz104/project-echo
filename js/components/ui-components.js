/**
 * PROJECT ECHO — Shared Theme-Aware UI Component Library (Phase 04)
 *
 * Reusable vanilla HTML/JS component helpers built strictly on existing CSS design tokens.
 * Compatible with echo-core and all five independent division themes.
 */

import {
  escapeHtml,
  renderLoadingState,
  renderEmptyState,
  renderErrorState,
  showToast,
  confirmAction
} from '../core/ui-feedback.js';
import { getInitialsFromName } from '../models/identity.model.js';

export function renderAvatar({ displayName = 'ECHO', avatarURL = '', size = 'sm', id = '' } = {}) {
  const initials = getInitialsFromName(displayName);
  const sizeClass = size === 'lg' ? 'profile-avatar-lg' : 'avatar-circle';
  const idAttr = id ? ` id="${escapeHtml(id)}"` : '';
  const inner = avatarURL
    ? `<img src="${escapeHtml(avatarURL)}" alt="${escapeHtml(displayName)} avatar" />`
    : escapeHtml(initials);

  return `<span class="${sizeClass}"${idAttr} aria-hidden="${avatarURL ? 'false' : 'true'}">${inner}</span>`;
}

export function renderBadge({ label = '', variant = 'default' } = {}) {
  const map = {
    default: 'badge',
    accent: 'badge badge-accent',
    success: 'badge badge-success',
    warning: 'badge badge-warning',
    danger: 'badge badge-danger'
  };
  const cls = map[variant] || map.default;
  return `<span class="${cls}">${escapeHtml(label)}</span>`;
}

export function renderNotificationBadge(count = 0, id = '') {
  const numeric = Math.max(0, Number(count) || 0);
  const idAttr = id ? ` id="${escapeHtml(id)}"` : '';
  return `<span class="notif-badge"${idAttr}${numeric === 0 ? ' hidden' : ''}>${numeric}</span>`;
}

export function renderButton({
  label,
  variant = 'primary',
  href = null,
  id = '',
  type = 'button',
  disabled = false,
  fullWidth = false
} = {}) {
  const cls = `btn btn-${variant === 'secondary' ? 'secondary' : 'primary'}${fullWidth ? ' btn-full' : ''}`;
  const idAttr = id ? ` id="${escapeHtml(id)}"` : '';
  if (href) {
    return `<a class="${cls}"${idAttr} href="${escapeHtml(href)}">${escapeHtml(label)}</a>`;
  }
  return `<button type="${escapeHtml(type)}" class="${cls}"${idAttr}${disabled ? ' disabled' : ''}>${escapeHtml(label)}</button>`;
}

export function renderCard({ title = '', badgeHtml = '', bodyHtml = '', footerHtml = '', interactive = false } = {}) {
  return `
    <article class="card${interactive ? ' card-interactive' : ''}">
      ${
        title || badgeHtml
          ? `<div class="card-header">
               ${title ? `<h2 class="card-title">${escapeHtml(title)}</h2>` : ''}
               ${badgeHtml}
             </div>`
          : ''
      }
      ${bodyHtml}
      ${footerHtml ? `<div class="card-footer">${footerHtml}</div>` : ''}
    </article>
  `;
}

export function renderNavItem({ route, label, subtitle = '', iconSvg = '', badgeText = '', active = false } = {}) {
  return `
    <a
      class="sidebar-nav-item${active ? ' is-active' : ''}"
      href="#${escapeHtml(route)}"
      data-route="${escapeHtml(route)}"
      title="${escapeHtml(subtitle ? `${label} — ${subtitle}` : label)}"
      ${active ? 'aria-current="page"' : ''}
    >
      <span class="sidebar-nav-icon" aria-hidden="true">${iconSvg}</span>
      <span class="sidebar-nav-text">
        <span class="sidebar-nav-label">${escapeHtml(label)}</span>
        ${subtitle ? `<span class="sidebar-nav-sub">${escapeHtml(subtitle)}</span>` : ''}
      </span>
      ${badgeText ? `<span class="sidebar-nav-pill">${escapeHtml(badgeText)}</span>` : ''}
    </a>
  `;
}

export function renderFormField({
  id,
  name,
  label,
  type = 'text',
  value = '',
  placeholder = '',
  hint = '',
  error = '',
  readonly = false,
  disabled = false
} = {}) {
  return `
    <div class="form-field">
      <label class="form-label" for="${escapeHtml(id)}">${escapeHtml(label)}</label>
      <input
        id="${escapeHtml(id)}"
        name="${escapeHtml(name || id)}"
        type="${escapeHtml(type)}"
        class="form-input"
        value="${escapeHtml(value)}"
        placeholder="${escapeHtml(placeholder)}"
        ${readonly ? 'readonly' : ''}
        ${disabled ? 'disabled' : ''}
      />
      ${hint ? `<span class="form-hint">${escapeHtml(hint)}</span>` : ''}
      <span class="form-error" id="${escapeHtml(id)}-error" aria-live="polite">${escapeHtml(error)}</span>
    </div>
  `;
}

export {
  escapeHtml,
  renderLoadingState,
  renderEmptyState,
  renderErrorState,
  showToast,
  confirmAction
};
