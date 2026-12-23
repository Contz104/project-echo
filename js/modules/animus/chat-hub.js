/**
 * PROJECT ECHO — ANIMUS Group Chat Conversation Hub (#/animus/chat) — Phase 08
 * Lists all organizations the user owns/belongs to so they can open or switch
 * between organization chat channels cleanly (0 real-time listeners on hub page!).
 */

import { mountAnimusLayout } from './animus-layout.js';
import { renderAnimusUnlockBanner, bindAnimusUnlockForm } from './animus-session-banner.js';
import { renderOrganizationEmptyState } from './organization-empty-state.js';
import { membershipService } from '../../services/membership-service.js';
import { divisionAuthBridge } from '../../services/division-auth-bridge.js';
import { getState } from '../../core/store.js';
import { renderBadge } from '../../components/ui-components.js';
import { escapeHtml, renderLoadingState } from '../../core/ui-feedback.js';

export function renderAnimusChatHubView(outlet) {
  let memberships = [];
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
    const configured = divisionAuthBridge.isDivisionFirebaseConfigured('animus');
    const centralSignedIn = Boolean(auth?.authenticated && auth?.firebaseUser);

    let bodyHtml = '';
    if (!configured) {
      bodyHtml = `
        <div class="auth-banner auth-banner-warning" role="status">
          <strong>ANIMUS Firebase Configuration Missing:</strong> Configure
          <span class="mono">js/firebase/configs/animus.config.js</span> to access live organization chats.
        </div>
      `;
    } else if (!centralSignedIn) {
      bodyHtml = renderOrganizationEmptyState({
        title: 'Sign In to Access Organization Chats',
        description:
          'You are in Demo Mode. Organization group chats are strictly private to verified members. Sign in to view your conversations.',
        actionsHtml: '<a class="btn btn-primary" href="#/login?redirect=%2Fanimus%2Fchat">Sign In</a>'
      });
    } else if (needsUnlock) {
      bodyHtml = renderAnimusUnlockBanner(auth.firebaseUser.email);
    } else if (loading) {
      bodyHtml = renderLoadingState('Loading Conversations...', 'Fetching your joined and owned organization channels.');
    } else {
      bodyHtml = `
        ${errorMsg ? `<div class="auth-banner auth-banner-warning" role="status">${escapeHtml(errorMsg)}</div>` : ''}
        <div class="demo-disclaimer-bar">
          <strong>Zero-Waste Real-Time Policy:</strong>
          <span>No real-time listeners run on this hub page. A single bounded listener (latest 25 messages) opens only when you enter a chat room and detaches automatically when you leave.</span>
        </div>
        ${
          memberships.length === 0
            ? renderOrganizationEmptyState({
                title: 'No Organization Conversations Yet',
                description: 'Create an organization or accept an invitation to unlock private member-only group chat.',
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
                       <span class="mono">PRIVATE_CHANNEL</span>
                       <a class="btn btn-primary" href="#/animus/org/${encodeURIComponent(m.organizationId)}/chat">
                         Open Group Chat &rarr;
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
        <span class="eyebrow">ANIMUS // ORGANIZATION GROUP CHAT</span>
        <h1 class="hero-title">Group Conversations</h1>
        <p class="hero-lead">
          Select an organization below to open its private member-only real-time chat channel.
        </p>
      </section>
      ${bodyHtml}
    `;

    layoutCleanup = mountAnimusLayout(outlet, {
      activeRoute: '/animus/chat',
      subtitle: 'Group Chat Hub',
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
