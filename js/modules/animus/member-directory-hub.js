/**
 * PROJECT ECHO — ANIMUS Member Directory Hub (#/animus/members) — Phase 07
 * Lists organizations the signed-in ANIMUS user belongs to (owned + joined)
 * so they can open any organization's Member Directory directly, and confirms
 * their public-safe `animus_profiles` discoverability status.
 */

import { mountAnimusLayout } from './animus-layout.js';
import { renderAnimusUnlockBanner, bindAnimusUnlockForm } from './animus-session-banner.js';
import { renderOrganizationEmptyState } from './organization-empty-state.js';
import { membershipService } from '../../services/membership-service.js';
import { divisionAuthBridge } from '../../services/division-auth-bridge.js';
import { getState } from '../../core/store.js';
import { renderBadge } from '../../components/ui-components.js';
import { escapeHtml, renderLoadingState } from '../../core/ui-feedback.js';

export function renderAnimusMembersHubView(outlet) {
  let memberships = [];
  let dirProfile = null;
  let loading = false;
  let needsUnlock = false;
  let errorMsg = null;
  let disposed = false;
  let layoutCleanup = null;
  let unlockCleanup = null;

  const render = () => {
    if (disposed) return;
    layoutCleanup?.();
    unlockCleanup?.();

    const auth = getState().auth;
    const centralSignedIn = Boolean(auth?.authenticated && auth?.firebaseUser);

    let bodyHtml = '';
    if (!centralSignedIn) {
      bodyHtml = renderOrganizationEmptyState({
        title: 'Sign In to Manage Organization Members',
        description: 'Demo Mode does not expose real organization rosters. Sign in to view members, manage roles, and send invitations.',
        actionsHtml: '<a class="btn btn-primary" href="#/login?redirect=%2Fanimus%2Fmembers">Sign In</a>'
      });
    } else if (needsUnlock) {
      bodyHtml = renderAnimusUnlockBanner(auth.firebaseUser.email);
    } else if (loading) {
      bodyHtml = renderLoadingState('Loading Organization Rosters...', 'Fetching your joined and owned organizations.');
    } else {
      bodyHtml = `
        ${errorMsg ? `<div class="auth-banner auth-banner-warning" role="status">${escapeHtml(errorMsg)}</div>` : ''}

        ${
          dirProfile
            ? `<div class="demo-disclaimer-bar">
                 <strong>ANIMUS Invitation Directory Active:</strong>
                 <span>Other Organization Owners/Admins can invite you via <span class="mono">@${escapeHtml(dirProfile.username)}</span> (private email is never exposed).</span>
               </div>`
            : ''
        }

        ${
          memberships.length === 0
            ? renderOrganizationEmptyState({
                title: 'No Organization Memberships Yet',
                description: 'Create an organization or accept an invitation to access its Member Directory.',
                actionsHtml: `
                  <a class="btn btn-primary" href="#/animus/create">Create Organization</a>
                  <a class="btn btn-secondary" href="#/animus/invitations">Check Invitations</a>
                `
              })
            : `<div class="animus-org-grid">
                 ${memberships
                   .map(
                     (m) => `
                   <article class="org-card">
                     <div class="org-card-top">
                       <div>
                         <h3 class="card-title">${escapeHtml(m.organizationName || 'Organization')}</h3>
                         <span class="animus-topbar-code">${escapeHtml(m.category || 'Other')} &middot; ${escapeHtml(m.visibility || 'PUBLIC')}</span>
                       </div>
                       ${renderBadge({ label: m.role || 'MEMBER', variant: m.role === 'OWNER' ? 'danger' : 'accent' })}
                     </div>
                     <div class="card-footer">
                       <span class="mono">ID:${escapeHtml(String(m.organizationId || '').slice(0, 10))}</span>
                       <a class="btn btn-primary" href="#/animus/org/${encodeURIComponent(m.organizationId)}?tab=members">
                         Open Member Directory &rarr;
                       </a>
                     </div>
                   </article>
                 `
                   )
                   .join('')}
               </div>`
        }
      `;
    }

    const contentHtml = `
      <section class="animus-welcome-panel">
        <span class="eyebrow">ANIMUS // MEMBER DIRECTORY HUB</span>
        <h1 class="hero-title">Member Directory</h1>
        <p class="hero-lead">
          Select any organization you own or belong to in order to view members, manage RBAC roles, and send invitations.
        </p>
      </section>
      ${bodyHtml}
    `;

    layoutCleanup = mountAnimusLayout(outlet, {
      activeRoute: '/animus/members',
      subtitle: 'Member Directory',
      contentHtml
    });
    unlockCleanup = bindAnimusUnlockForm(outlet, () => load());
  };

  const load = async () => {
    const auth = getState().auth;
    if (!auth?.authenticated || !divisionAuthBridge.isDivisionFirebaseConfigured('animus')) {
      render();
      return;
    }

    loading = true;
    errorMsg = null;
    render();

    try {
      const animusUser = await divisionAuthBridge.resolveDivisionAuthUser('animus');
      if (disposed) return;

      if (!animusUser) {
        loading = false;
        needsUnlock = true;
        render();
        return;
      }

      needsUnlock = false;
      dirProfile = await membershipService.syncAnimusDirectoryProfile();
      const res = await membershipService.fetchUserMemberships({ forceRefresh: false });
      if (disposed) return;

      memberships = res.items;
      loading = false;
      render();
    } catch (err) {
      if (disposed) return;
      loading = false;
      errorMsg = membershipService.mapAnimusDbError(err);
      render();
    }
  };

  load();

  return () => {
    disposed = true;
    unlockCleanup?.();
    layoutCleanup?.();
  };
}
