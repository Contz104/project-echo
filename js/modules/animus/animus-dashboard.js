/**
 * PROJECT ECHO — ANIMUS Dashboard View (#/animus) — Phase 06 Connected
 * Connects live owned organizations from `project-echo-animus` when authenticated & synced,
 * while keeping Demo Mode strictly separate and zero-waste cached.
 */

import { mountAnimusLayout } from './animus-layout.js';
import { getAnimusIdentityViewModel } from './animus-header.js';
import { renderAnimusUnlockBanner, bindAnimusUnlockForm } from './animus-session-banner.js';
import { renderOrganizationOverview } from './organization-overview.js';
import { renderOrganizationActivity } from './organization-activity.js';
import { renderOrganizationEmptyState } from './organization-empty-state.js';
import { renderOrganizationCard } from './organization-card.js';
import { ANIMUS_QUICK_ACTIONS, ANIMUS_SAMPLE_ORGANIZATIONS } from './animus-demo.data.js';
import { organizationService } from '../../services/organization-service.js';
import { membershipService } from '../../services/membership-service.js';
import { invitationService } from '../../services/invitation-service.js';
import { divisionAuthBridge } from '../../services/division-auth-bridge.js';
import { INVITATION_STATUS, ORG_ROLES } from '../../models/animus-membership.model.js';
import { getState } from '../../core/store.js';
import { escapeHtml } from '../../core/ui-feedback.js';

export function renderAnimusDashboard(outlet) {
  let showSampleCards = false;
  let liveOwned = null;
  let liveJoinedCount = 0;
  let livePendingInvCount = 0;
  let liveError = null;
  let needsAnimusUnlock = false;
  let currentAnimusUid = null;
  let fromCache = false;
  let disposed = false;
  let layoutCleanup = null;
  let unlockCleanup = null;

  const render = () => {
    if (disposed) return;
    layoutCleanup?.();
    unlockCleanup?.();

    const identity = getAnimusIdentityViewModel();
    const centralAuth = getState().auth;
    const isLiveConnected = Array.isArray(liveOwned);

    const welcomeHtml = `
      <section class="animus-welcome-panel" aria-labelledby="animus-welcome-title">
        <div class="animus-welcome-grid">
          <div>
            <span class="eyebrow">ANIMUS // PHASE 06 ORGANIZATION MANAGEMENT</span>
            <h1 id="animus-welcome-title" class="hero-title">
              Welcome, ${escapeHtml(identity.displayName)}.
            </h1>
            <p class="hero-lead">
              Create, manage, and discover communities inside PROJECT ECHO&rsquo;s isolated ANIMUS database
              (<span class="mono">project-echo-animus</span>).
            </p>
            <div class="btn-group">
              <a class="btn btn-primary" href="#/animus/create">Create Organization</a>
              <a class="btn btn-secondary" href="#/animus/discover">Discover Organizations</a>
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
                <span class="spec-val">${
                  isLiveConnected
                    ? 'Connected (Spark RM0)'
                    : needsAnimusUnlock
                      ? 'Sync Required (Option A)'
                      : 'Demo Mode (0 Reads)'
                }</span>
              </div>
            </div>
            <div class="animus-sync-bar" aria-hidden="true">
              <div class="animus-sync-bar-fill"></div>
            </div>
          </div>
        </div>
      </section>
    `;

    const unlockHtml =
      needsAnimusUnlock && centralAuth?.firebaseUser?.email
        ? renderAnimusUnlockBanner(centralAuth.firebaseUser.email)
        : '';

    const errorHtml = liveError
      ? `<div class="auth-banner auth-banner-warning" role="status">${escapeHtml(liveError)}</div>`
      : '';

    const quickActionsHtml = `
      <section aria-labelledby="animus-actions-heading">
        <div class="section-header">
          <h2 id="animus-actions-heading" class="section-title">Quick Actions</h2>
          <span class="section-meta">Manage organizations or explore public communities</span>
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

    let orgSectionBody = '';
    if (isLiveConnected) {
      orgSectionBody =
        liveOwned.length > 0
          ? `<div class="animus-org-grid">
               ${liveOwned
                 .slice(0, 4)
                 .map((org) => renderOrganizationCard(org, { mode: 'directory', currentAnimusUid }))
                 .join('')}
             </div>`
          : renderOrganizationEmptyState({
              title: 'You Do Not Own Any Organizations Yet',
              description: 'Create your first organization in project-echo-animus or explore public organizations in Discovery.',
              actionsHtml: `
                <a class="btn btn-primary" href="#/animus/create">Create Organization</a>
                <a class="btn btn-secondary" href="#/animus/discover">Discover Public Organizations</a>
              `
            });
    } else if (showSampleCards) {
      orgSectionBody = `
        <div class="demo-disclaimer-bar">
          <strong>Sample Card Preview:</strong>
          <span>Demo Mode visual preview only &mdash; sign in to manage real Firestore organizations.</span>
        </div>
        <div class="animus-org-grid">
          ${ANIMUS_SAMPLE_ORGANIZATIONS.slice(0, 2)
            .map((org) => renderOrganizationCard(org, { mode: 'directory' }))
            .join('')}
        </div>
      `;
    } else {
      orgSectionBody = renderOrganizationEmptyState({
        title: 'No Organizations Yet',
        description: identity.authenticated
          ? 'Unlock your ANIMUS division session above to load your owned organizations from project-echo-animus.'
          : 'You are in Demo Mode. Sign in to create and manage live organizations, or preview sample cards.',
        actionsHtml: `
          <a class="btn btn-primary" href="#/animus/create">Create Organization</a>
          <a class="btn btn-secondary" href="#/animus/discover">Discover Organizations</a>
        `
      });
    }

    const orgListHtml = `
      <section aria-labelledby="animus-org-list-heading">
        <div class="section-header">
          <h2 id="animus-org-list-heading" class="section-title">
            ${isLiveConnected ? 'Your Organizations' : 'Organization List Preview'}
          </h2>
          ${
            isLiveConnected
              ? '<a class="btn btn-secondary" href="#/animus/organizations">View All Owned &rarr;</a>'
              : `<button type="button" class="btn btn-secondary" id="animus-toggle-sample-orgs">
                   ${showSampleCards ? 'Show Empty State' : 'Preview Sample Organization Cards'}
                 </button>`
          }
        </div>
        ${orgSectionBody}
      </section>
    `;

    const contentHtml = [
      welcomeHtml,
      unlockHtml,
      errorHtml,
      renderOrganizationOverview(
        isLiveConnected
          ? {
              isLive: true,
              ownedCount: liveOwned.length,
              joinedCount: liveJoinedCount,
              pendingInvitationsCount: livePendingInvCount,
              fromCache
            }
          : null
      ),
      quickActionsHtml,
      orgListHtml,
      renderOrganizationActivity({ limit: 5 })
    ].join('');

    layoutCleanup = mountAnimusLayout(outlet, {
      activeRoute: '/animus',
      subtitle: 'Organization Management Dashboard',
      contentHtml
    });

    unlockCleanup = bindAnimusUnlockForm(outlet, () => hydrateLiveOwned());
  };

  const hydrateLiveOwned = async () => {
    const auth = getState().auth;
    if (!auth?.authenticated || !organizationService.isAnimusConfigured()) return;

    try {
      const animusUser = await divisionAuthBridge.resolveDivisionAuthUser('animus');
      if (disposed) return;

      if (!animusUser) {
        needsAnimusUnlock = true;
        liveOwned = null;
        render();
        return;
      }

      needsAnimusUnlock = false;
      currentAnimusUid = animusUser.uid;
      await membershipService.syncAnimusDirectoryProfile();
      const [ownedRes, memRes, invRes] = await Promise.all([
        organizationService.fetchOwnedOrganizations({ pageSize: 12 }),
        membershipService.fetchUserMemberships({ pageSize: 20 }),
        invitationService.fetchIncomingInvitations({ pageSize: 20 })
      ]);
      if (disposed) return;

      liveOwned = ownedRes.items;
      liveJoinedCount = memRes.items.filter((m) => m.role !== ORG_ROLES.OWNER).length;
      livePendingInvCount = invRes.items.filter((i) => i.effectiveStatus === INVITATION_STATUS.PENDING).length;
      fromCache = ownedRes.fromCache;
      liveError = null;
      render();
    } catch (err) {
      if (disposed) return;
      liveError = organizationService.mapAnimusDbError(err);
      render();
    }
  };

  render();
  hydrateLiveOwned();

  const onClick = (event) => {
    if (event.target.closest?.('#animus-toggle-sample-orgs')) {
      showSampleCards = !showSampleCards;
      render();
    }
  };

  outlet.addEventListener?.('click', onClick);

  return () => {
    disposed = true;
    outlet.removeEventListener?.('click', onClick);
    unlockCleanup?.();
    layoutCleanup?.();
  };
}
