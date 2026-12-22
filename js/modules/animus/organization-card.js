/**
 * PROJECT ECHO — ANIMUS Reusable Organization Card Component (Phase 06 Upgraded)
 * Renders both real Firestore organizations (organizations/{id}) and clearly labelled
 * Phase 05 sample cards without ever blurring Demo Mode and live database records.
 */

import { getInitialsFromName } from '../../models/identity.model.js';
import { escapeHtml } from '../../core/ui-feedback.js';

export function renderOrganizationCard(org, { mode = 'directory', currentAnimusUid = null } = {}) {
  const isSample = Boolean(org.isSample);
  const orgId = org.organizationId || org.id || '';
  const initials = org.initials || getInitialsFromName(org.name);
  const visibility = org.visibility || (isSample ? 'SAMPLE' : 'PUBLIC');
  const isOwner = Boolean(!isSample && currentAnimusUid && org.ownerUid === currentAnimusUid);

  const emblemHtml = org.logoURL
    ? `<span class="org-emblem" style="padding:0;overflow:hidden;"><img src="${escapeHtml(org.logoURL)}" alt="${escapeHtml(org.name)} logo" style="width:100%;height:100%;object-fit:cover;" /></span>`
    : `<span class="org-emblem" aria-hidden="true">${escapeHtml(initials)}</span>`;

  let actionHtml = '';
  if (isSample) {
    actionHtml =
      mode === 'discover'
        ? `<button type="button" class="btn btn-primary" data-animus-join-preview="${escapeHtml(org.name)}">
             Join Request (Phase 07)
           </button>`
        : `<a class="btn btn-secondary" href="#/animus/manage">Preview Management &rarr;</a>`;
  } else {
    actionHtml = `
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        <a class="btn btn-primary" href="#/animus/org/${encodeURIComponent(orgId)}">View Details &rarr;</a>
        ${
          isOwner
            ? `<a class="btn btn-secondary" href="#/animus/org/${encodeURIComponent(orgId)}/edit">Edit</a>`
            : ''
        }
      </div>
    `;
  }

  return `
    <article class="org-card">
      <div class="org-card-top">
        <div class="animus-topbar-brand">
          ${emblemHtml}
          <div>
            <h3 class="card-title">${escapeHtml(org.name)}</h3>
            <span class="animus-topbar-code">${escapeHtml(org.category || 'Other')}</span>
          </div>
        </div>
        <span class="badge ${visibility === 'PRIVATE' ? 'badge-warning' : 'badge-accent'}">
          ${escapeHtml(isSample ? org.status || 'Sample Preview' : visibility)}
        </span>
      </div>

      <p class="card-body">${escapeHtml(org.description)}</p>

      <div class="org-meta-row">
        ${
          isSample
            ? `<span>Members: <strong>${escapeHtml(org.memberCount)}</strong> (Sample)</span>
               <span>&middot;</span>
               <span>Role: <strong>${escapeHtml(org.userRole)}</strong></span>`
            : `<span>Owner: <strong>@${escapeHtml(org.ownerUsername || 'unknown')}</strong></span>
               <span>&middot;</span>
               <span>${isOwner ? 'Role: <strong>Owner</strong>' : `Status: <strong>${escapeHtml(org.status || 'active')}</strong>`}</span>`
        }
      </div>

      <div class="card-footer">
        <span class="mono">${isSample ? 'SAMPLE_RECORD' : `ID:${escapeHtml(orgId.slice(0, 10))}`}</span>
        ${actionHtml}
      </div>
    </article>
  `;
}
