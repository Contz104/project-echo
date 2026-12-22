/**
 * PROJECT ECHO — ANIMUS Reusable Organization Card Component (Phase 05)
 * Renders Organization Name, Description, Member Count, User Role, Status & Action.
 */

import { escapeHtml } from '../../core/ui-feedback.js';

export function renderOrganizationCard(org, { mode = 'directory' } = {}) {
  const actionHtml =
    mode === 'discover'
      ? `<button type="button" class="btn btn-primary" data-animus-join-preview="${escapeHtml(org.name)}">
           Join Request (Phase 07)
         </button>`
      : `<a class="btn btn-secondary" href="#/animus/manage">Preview Management &rarr;</a>`;

  return `
    <article class="org-card">
      <div class="org-card-top">
        <div class="animus-topbar-brand">
          <span class="org-emblem" aria-hidden="true">${escapeHtml(org.initials || 'OR')}</span>
          <div>
            <h3 class="card-title">${escapeHtml(org.name)}</h3>
            <span class="animus-topbar-code">${escapeHtml(org.category || 'Organization')}</span>
          </div>
        </div>
        <span class="badge badge-accent">${escapeHtml(org.status || 'Preview')}</span>
      </div>

      <p class="card-body">${escapeHtml(org.description)}</p>

      <div class="org-meta-row">
        <span>Members: <strong>${escapeHtml(org.memberCount)}</strong> (Sample)</span>
        <span>&middot;</span>
        <span>Role: <strong>${escapeHtml(org.userRole)}</strong></span>
      </div>

      <div class="card-footer">
        <span class="mono">${org.isSample ? 'SAMPLE_RECORD' : 'LIVE_RECORD'}</span>
        ${actionHtml}
      </div>
    </article>
  `;
}
