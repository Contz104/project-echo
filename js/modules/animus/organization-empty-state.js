/**
 * PROJECT ECHO — ANIMUS Organization Empty State Component (Phase 05)
 * Clean geometric empty state shown when no live organization records exist yet.
 */

import { escapeHtml } from '../../core/ui-feedback.js';

export function renderOrganizationEmptyState({
  title = 'No Organizations Connected Yet',
  description = 'Your ANIMUS organizations will appear here once Group Creation & Firestore integration are implemented in Phase 06.',
  actionsHtml = ''
} = {}) {
  return `
    <div class="animus-empty-box" role="status">
      <span class="animus-empty-icon" aria-hidden="true">
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
          <polygon points="12 2 21 7 21 17 12 22 3 17 3 7 12 2"/>
          <polyline points="3.27 6.96 12 12.01 20.73 6.96"/>
          <line x1="12" y1="22.08" x2="12" y2="12"/>
        </svg>
      </span>
      <h3 class="state-title">${escapeHtml(title)}</h3>
      <p class="state-desc">${escapeHtml(description)}</p>
      ${actionsHtml ? `<div class="btn-group">${actionsHtml}</div>` : ''}
    </div>
  `;
}
