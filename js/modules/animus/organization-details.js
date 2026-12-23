/**
 * PROJECT ECHO — ANIMUS Organization Details View (#/animus/org/:organizationId) — Phase 06
 * Displays Organization Name, Description, Category, Visibility, Owner, Creation Date,
 * Last Updated, Organization ID, and navigation tabs: Overview, Members (Phase 07),
 * Activity (Phase 07), and Settings (Owner Edit & Safe Delete).
 */

import { mountAnimusLayout } from './animus-layout.js';
import { renderOrganizationEmptyState } from './organization-empty-state.js';
import { mountOrganizationMembersPanel } from './organization-members-panel.js';
import { organizationService } from '../../services/organization-service.js';
import { divisionAuthBridge } from '../../services/division-auth-bridge.js';
import { getInitialsFromName } from '../../models/identity.model.js';
import {
  escapeHtml,
  renderLoadingState,
  renderErrorState,
  confirmAction,
  showToast
} from '../../core/ui-feedback.js';

function formatDate(val) {
  if (!val) return 'Pending server timestamp';
  const d = new Date(val);
  if (Number.isNaN(d.getTime())) return String(val);
  return d.toLocaleString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

export function renderOrganizationDetailsView(outlet, { params, query, router } = {}) {
  const organizationId = params?.organizationId || '';
  const initialTab = query?.get('tab');
  let activeTab = ['overview', 'members', 'activity', 'settings'].includes(initialTab) ? initialTab : 'overview';
  let org = null;
  let animusUser = null;
  let isDeleting = false;
  let disposed = false;
  let layoutCleanup = null;
  let membersPanelCleanup = null;

  const renderLoaded = () => {
    if (disposed || !org) return;
    membersPanelCleanup?.();
    membersPanelCleanup = null;
    layoutCleanup?.();

    const isOwner = Boolean(animusUser && org.ownerUid === animusUser.uid);
    const initials = getInitialsFromName(org.name);
    const tabs = [
      { id: 'overview', label: 'Overview' },
      { id: 'members', label: 'Members & Invitations' },
      { id: 'activity', label: 'Activity (Phase 08)' },
      { id: 'settings', label: 'Settings' }
    ];

    let tabBody = '';
    if (activeTab === 'members') {
      tabBody = '<div id="org-members-panel-host"></div>';
    } else if (activeTab === 'activity') {
      tabBody = renderOrganizationEmptyState({
        title: 'Organization Activity — Scheduled for Phase 07',
        description:
          'Live organization activity logs will be recorded in group_activity starting in Phase 07.'
      });
    } else if (activeTab === 'settings') {
      tabBody = isOwner
        ? `
          <article class="card">
            <div class="card-header">
              <h2 class="card-title">Owner Management Controls</h2>
              <span class="badge badge-success">Verified Owner</span>
            </div>
            <p class="card-body">
              As the verified owner of <strong>${escapeHtml(org.name)}</strong>, you can edit permitted organization
              details or permanently delete this organization record.
            </p>
            <div class="btn-group">
              <a class="btn btn-primary" href="#/animus/org/${encodeURIComponent(org.organizationId)}/edit">
                Edit Organization Details
              </a>
              <button type="button" class="btn btn-secondary" id="org-delete-btn" style="border-color:#dc2626;color:#dc2626;">
                Delete Organization
              </button>
            </div>
            <p class="form-hint mt-6">
              Phase 06 Safe Deletion Scope: Deletes only <span class="mono">organizations/${escapeHtml(org.organizationId)}</span>.
              Future member, invitation, team, and chat cleanup strategies are documented in <span class="mono">docs/PHASE_06_ORGANIZATION_MANAGEMENT.md</span>.
            </p>
          </article>
        `
        : `
          <article class="card">
            <div class="card-header">
              <h2 class="card-title">Organization Settings</h2>
              <span class="badge">Owner Only</span>
            </div>
            <p class="card-body">
              Only the verified organization owner (<span class="mono">@${escapeHtml(org.ownerUsername)}</span>) may edit or delete this organization.
              Enforced server-side by <span class="mono">firestore-rules/animus.rules</span>.
            </p>
          </article>
        `;
    } else {
      tabBody = `
        <div class="grid grid-2">
          <article class="card">
            <div class="card-header">
              <h2 class="card-title">Organization Profile</h2>
              <span class="badge ${org.visibility === 'PRIVATE' ? 'badge-warning' : 'badge-accent'}">${escapeHtml(org.visibility)}</span>
            </div>
            <p class="card-body">${escapeHtml(org.description)}</p>
            <div class="spec-list">
              <div class="spec-row"><span class="spec-key">Category</span><span class="spec-val">${escapeHtml(org.category)}</span></div>
              <div class="spec-row"><span class="spec-key">Visibility</span><span class="spec-val">${escapeHtml(org.visibility)}</span></div>
              <div class="spec-row"><span class="spec-key">Status</span><span class="spec-val">${escapeHtml(org.status || 'active')}</span></div>
            </div>
          </article>

          <article class="card">
            <div class="card-header">
              <h2 class="card-title">Ownership &amp; Metadata</h2>
              <span class="badge">${isOwner ? 'You Own This' : 'Read-Only'}</span>
            </div>
            <div class="spec-list">
              <div class="spec-row"><span class="spec-key">Organization ID</span><span class="spec-val">${escapeHtml(org.organizationId)}</span></div>
              <div class="spec-row"><span class="spec-key">Owner</span><span class="spec-val">@${escapeHtml(org.ownerUsername)}</span></div>
              <div class="spec-row"><span class="spec-key">Created At</span><span class="spec-val">${escapeHtml(formatDate(org.createdAt))}</span></div>
              <div class="spec-row"><span class="spec-key">Last Updated</span><span class="spec-val">${escapeHtml(formatDate(org.updatedAt))}</span></div>
            </div>
          </article>
        </div>
      `;
    }

    const emblemHtml = org.logoURL
      ? `<span class="org-emblem" style="width:54px;height:54px;padding:0;overflow:hidden;"><img src="${escapeHtml(org.logoURL)}" alt="${escapeHtml(org.name)} logo" style="width:100%;height:100%;object-fit:cover;" /></span>`
      : `<span class="org-emblem" style="width:54px;height:54px;font-size:1.25rem;" aria-hidden="true">${escapeHtml(initials)}</span>`;

    const contentHtml = `
      <section class="animus-welcome-panel">
        <div class="animus-topbar-brand" style="margin-bottom:var(--space-3);">
          ${emblemHtml}
          <div>
            <span class="eyebrow">ANIMUS // ORGANIZATION DETAILS</span>
            <h1 class="hero-title">${escapeHtml(org.name)}</h1>
          </div>
        </div>
        <p class="hero-lead">${escapeHtml(org.description)}</p>
        <div class="btn-group">
          <a class="btn btn-primary" href="#/animus/org/${encodeURIComponent(org.organizationId)}/chat">Open Group Chat &rarr;</a>
          <a class="btn btn-secondary" href="#/animus/organizations">&larr; My Organizations</a>
          <a class="btn btn-secondary" href="#/animus/discover">Discover Directory</a>
          ${
            isOwner
              ? `<a class="btn btn-secondary" href="#/animus/org/${encodeURIComponent(org.organizationId)}/edit">Edit Organization</a>`
              : ''
          }
        </div>
      </section>

      <div class="animus-tab-bar" role="tablist" aria-label="Organization detail sections">
        ${tabs
          .map(
            (t) => `
          <button
            type="button"
            class="animus-tab-btn ${activeTab === t.id ? 'is-active' : ''}"
            data-org-detail-tab="${escapeHtml(t.id)}"
            aria-selected="${String(activeTab === t.id)}"
          >
            ${escapeHtml(t.label)}
          </button>
        `
          )
          .join('')}
      </div>

      ${tabBody}
    `;

    layoutCleanup = mountAnimusLayout(outlet, {
      activeRoute: '/animus/organizations',
      subtitle: org.name,
      contentHtml
    });

    if (activeTab === 'members') {
      const host = outlet.querySelector?.('#org-members-panel-host');
      if (host) {
        membersPanelCleanup = mountOrganizationMembersPanel(host, {
          organization: org,
          animusUser,
          onRefreshOrg: () => {}
        });
      }
    }
  };

  const load = async () => {
    layoutCleanup = mountAnimusLayout(outlet, {
      activeRoute: '/animus/organizations',
      subtitle: 'Loading Organization...',
      contentHtml: renderLoadingState('Loading Organization...', 'Fetching record from project-echo-animus.')
    });

    if (!organizationId) {
      layoutCleanup?.();
      layoutCleanup = mountAnimusLayout(outlet, {
        activeRoute: '/animus/organizations',
        subtitle: 'Organization Not Found',
        contentHtml: renderErrorState('Missing Organization ID', 'No organization identifier was provided.')
      });
      return;
    }

    try {
      animusUser = await divisionAuthBridge.resolveDivisionAuthUser('animus');
      org = await organizationService.fetchOrganizationById(organizationId);
      if (disposed) return;

      if (!org) {
        layoutCleanup?.();
        layoutCleanup = mountAnimusLayout(outlet, {
          activeRoute: '/animus/organizations',
          subtitle: 'Organization Not Found',
          contentHtml: renderOrganizationEmptyState({
            title: 'Organization Not Found',
            description: 'This organization does not exist, was deleted, or is private to its owner.',
            actionsHtml: '<a class="btn btn-primary" href="#/animus">&larr; Return to ANIMUS</a>'
          })
        });
        return;
      }

      renderLoaded();
    } catch (err) {
      if (disposed) return;
      layoutCleanup?.();
      layoutCleanup = mountAnimusLayout(outlet, {
        activeRoute: '/animus/organizations',
        subtitle: 'Access Restricted',
        contentHtml: renderErrorState(
          'Unable to Load Organization',
          organizationService.mapAnimusDbError(err),
          '<div class="btn-group"><a class="btn btn-primary" href="#/animus">&larr; Return to ANIMUS</a></div>'
        )
      });
    }
  };

  load();

  const onClick = async (event) => {
    const tabBtn = event.target.closest?.('[data-org-detail-tab]');
    if (tabBtn) {
      activeTab = tabBtn.getAttribute('data-org-detail-tab') || 'overview';
      renderLoaded();
      return;
    }

    if (event.target.closest?.('#org-delete-btn')) {
      if (isDeleting || !org) return;
      const confirmed = await confirmAction({
        title: `Delete "${org.name}"?`,
        message: `You are about to permanently delete the organization "${org.name}" (ID: ${org.organizationId}). This action cannot be undone.`,
        confirmLabel: 'Permanently Delete',
        cancelLabel: 'Cancel'
      });
      if (!confirmed) return;

      isDeleting = true;
      const btn = outlet.querySelector?.('#org-delete-btn');
      if (btn) {
        btn.disabled = true;
        btn.textContent = 'Deleting...';
      }

      try {
        await organizationService.deleteOrganization(org.organizationId, org);
        showToast(`Organization "${org.name}" deleted.`);
        if (router) {
          router.navigate('/animus');
        } else {
          window.location.hash = '#/animus';
        }
      } catch (err) {
        isDeleting = false;
        showToast(organizationService.mapAnimusDbError(err));
        if (btn) {
          btn.disabled = false;
          btn.textContent = 'Delete Organization';
        }
      }
    }
  };

  outlet.addEventListener?.('click', onClick);

  return () => {
    disposed = true;
    outlet.removeEventListener?.('click', onClick);
    membersPanelCleanup?.();
    layoutCleanup?.();
  };
}
