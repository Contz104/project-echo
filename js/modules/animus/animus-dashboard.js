/**
 * PROJECT ECHO — ANIMUS Dashboard View (#/animus) — Phase 05
 * Sections:
 * A. Welcome Panel (actual auth identity or clearly labelled Demo Mode)
 * B. Organization Overview (4 honest 0-count Phase 05 KPI cards)
 * C. Quick Actions (Create, Discover, Invitations, Manage)
 * D. Recent Activity (demo activity entries)
 * E. Organization List Preview (empty state by default + optional sample card preview)
 */

import { mountAnimusLayout } from './animus-layout.js';
import { getAnimusIdentityViewModel } from './animus-header.js';
import { renderOrganizationOverview } from './organization-overview.js';
import { renderOrganizationActivity } from './organization-activity.js';
import { renderOrganizationEmptyState } from './organization-empty-state.js';
import { renderOrganizationCard } from './organization-card.js';
import { ANIMUS_QUICK_ACTIONS, ANIMUS_SAMPLE_ORGANIZATIONS } from './animus-demo.data.js';
import { escapeHtml } from '../../core/ui-feedback.js';

export function renderAnimusDashboard(outlet) {
  let showSampleCards = false;
  let layoutCleanup = null;

  const render = () => {
    if (typeof layoutCleanup === 'function') {
      layoutCleanup();
      layoutCleanup = null;
    }

    const identity = getAnimusIdentityViewModel();

    const welcomeHtml = `
      <section class="animus-welcome-panel" aria-labelledby="animus-welcome-title">
        <div class="animus-welcome-grid">
          <div>
            <span class="eyebrow">ANIMUS INTERFACE &middot; PHASE 05 FOUNDATION</span>
            <h1 id="animus-welcome-title" class="hero-title">
              Welcome, ${escapeHtml(identity.displayName)}.
            </h1>
            <p class="hero-lead">
              ANIMUS is PROJECT ECHO&rsquo;s organization management division &mdash; designed for creating
              communities, assigning structured roles, coordinating invitations, and hosting member-only channels.
            </p>
            <div class="btn-group">
              <a class="btn btn-primary" href="#/animus/discover">Discover Preview</a>
              <a class="btn btn-secondary" href="#/animus/manage">Management Preview</a>
              ${
                !identity.authenticated
                  ? '<a class="btn btn-secondary" href="#/login?redirect=%2Fanimus">Sign In for Real Identity</a>'
                  : ''
              }
            </div>
          </div>

          <div class="animus-telemetry-box">
            <span class="animus-topbar-code">SESSION IDENTITY STATUS</span>
            <div class="spec-list">
              <div class="spec-row">
                <span class="spec-key">User</span>
                <span class="spec-val">${escapeHtml(identity.username)}</span>
              </div>
              <div class="spec-row">
                <span class="spec-key">Account</span>
                <span class="spec-val">${escapeHtml(identity.accountStatus)}</span>
              </div>
              <div class="spec-row">
                <span class="spec-key">Database</span>
                <span class="spec-val">Standby (Phase 06)</span>
              </div>
            </div>
            <div class="animus-sync-bar" aria-hidden="true">
              <div class="animus-sync-bar-fill"></div>
            </div>
          </div>
        </div>
      </section>
    `;

    const quickActionsHtml = `
      <section aria-labelledby="animus-actions-heading">
        <div class="section-header">
          <h2 id="animus-actions-heading" class="section-title">Quick Actions</h2>
          <span class="section-meta">Navigate to ANIMUS interface previews</span>
        </div>
        <div class="animus-actions-grid">
          ${ANIMUS_QUICK_ACTIONS.map(
            (action) => `
            <a class="animus-action-tile" href="#${escapeHtml(action.route)}">
              <div class="form-row-between">
                <span class="animus-action-title">${escapeHtml(action.title)}</span>
                <span class="badge badge-accent">${escapeHtml(action.tag)}</span>
              </div>
              <span class="animus-action-desc">${escapeHtml(action.desc)}</span>
            </a>
          `
          ).join('')}
        </div>
      </section>
    `;

    const orgListHtml = `
      <section aria-labelledby="animus-org-list-heading">
        <div class="section-header">
          <h2 id="animus-org-list-heading" class="section-title">Organization List Preview</h2>
          <button type="button" class="btn btn-secondary" id="animus-toggle-sample-orgs">
            ${showSampleCards ? 'Show Empty State' : 'Preview Sample Organization Cards'}
          </button>
        </div>
        ${
          showSampleCards
            ? `<div class="demo-disclaimer-bar">
                 <strong>Sample Card Preview:</strong>
                 <span>Visual layout preview only &mdash; real user organizations connect to project-echo-animus in Phase 06.</span>
               </div>
               <div class="animus-org-grid">
                 ${ANIMUS_SAMPLE_ORGANIZATIONS.slice(0, 2)
                   .map((org) => renderOrganizationCard(org, { mode: 'directory' }))
                   .join('')}
               </div>`
            : renderOrganizationEmptyState({
                title: 'No Organizations Yet',
                description:
                  'No live organizations are connected during Phase 05. Organization creation and database sync will be implemented in Phase 06.',
                actionsHtml: `
                  <a class="btn btn-primary" href="#/animus/create">Create Organization (Preview)</a>
                  <a class="btn btn-secondary" href="#/animus/discover">Discover Organizations</a>
                `
              })
        }
      </section>
    `;

    const contentHtml = [
      welcomeHtml,
      renderOrganizationOverview(),
      quickActionsHtml,
      orgListHtml,
      renderOrganizationActivity({ limit: 5 })
    ].join('');

    layoutCleanup = mountAnimusLayout(outlet, {
      activeRoute: '/animus',
      subtitle: 'Organization Management Dashboard',
      contentHtml
    });
  };

  render();

  const onClick = (event) => {
    if (event.target.closest?.('#animus-toggle-sample-orgs')) {
      showSampleCards = !showSampleCards;
      render();
    }
  };

  outlet.addEventListener?.('click', onClick);

  return () => {
    outlet.removeEventListener?.('click', onClick);
    if (typeof layoutCleanup === 'function') layoutCleanup();
  };
}
