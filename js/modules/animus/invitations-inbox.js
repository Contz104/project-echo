/**
 * PROJECT ECHO — ANIMUS Invitations Inbox View (#/animus/invitations) — Phase 07
 * Displays Pending, Accepted, Rejected, Cancelled, and Expired invitations for
 * the signed-in ANIMUS user, syncs live pending alerts into Global Notifications,
 * and executes atomic Accept / Reject transitions.
 */

import { mountAnimusLayout } from './animus-layout.js';
import { renderAnimusUnlockBanner, bindAnimusUnlockForm } from './animus-session-banner.js';
import { renderOrganizationEmptyState } from './organization-empty-state.js';
import { INVITATION_STATUS, canRespondToInvitation } from '../../models/animus-membership.model.js';
import { invitationService } from '../../services/invitation-service.js';
import { membershipService } from '../../services/membership-service.js';
import { divisionAuthBridge } from '../../services/division-auth-bridge.js';
import { getState } from '../../core/store.js';
import { renderBadge } from '../../components/ui-components.js';
import { escapeHtml, renderLoadingState, showToast } from '../../core/ui-feedback.js';

function formatDate(val) {
  if (!val) return 'Pending';
  const d = new Date(val);
  if (Number.isNaN(d.getTime())) return String(val);
  return d.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
}

function statusVariant(st) {
  if (st === INVITATION_STATUS.PENDING) return 'accent';
  if (st === INVITATION_STATUS.ACCEPTED) return 'success';
  if (st === INVITATION_STATUS.REJECTED || st === INVITATION_STATUS.EXPIRED) return 'danger';
  return 'default';
}

export function renderInvitationsInboxView(outlet, { router } = {}) {
  let items = [];
  let filterStatus = 'ALL';
  let loading = false;
  let needsUnlock = false;
  let errorMsg = null;
  let animusUser = null;
  let busyId = null;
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
    const filtered = items.filter((i) => filterStatus === 'ALL' || i.effectiveStatus === filterStatus);
    const pendingCount = items.filter((i) => i.effectiveStatus === INVITATION_STATUS.PENDING).length;

    let bodyHtml = '';
    if (!configured) {
      bodyHtml = `
        <div class="auth-banner auth-banner-warning" role="status">
          <strong>ANIMUS Firebase Missing:</strong> Configure <span class="mono">js/firebase/configs/animus.config.js</span> to use live invitations.
        </div>
      `;
    } else if (!centralSignedIn) {
      bodyHtml = renderOrganizationEmptyState({
        title: 'Sign In to View Organization Invitations',
        description: 'You are currently in Demo Mode. Sign in with your central PROJECT ECHO account to receive and respond to real ANIMUS invitations.',
        actionsHtml: '<a class="btn btn-primary" href="#/login?redirect=%2Fanimus%2Finvitations">Sign In</a>'
      });
    } else if (needsUnlock) {
      bodyHtml = renderAnimusUnlockBanner(auth.firebaseUser.email);
    } else if (loading) {
      bodyHtml = renderLoadingState('Loading Invitations...', 'Fetching your ANIMUS invitation inbox (zero polling).');
    } else {
      bodyHtml = `
        ${errorMsg ? `<div class="auth-banner auth-banner-warning" role="status">${escapeHtml(errorMsg)}</div>` : ''}

        <div class="filter-chip-row" role="tablist" aria-label="Filter invitations by status">
          ${['ALL', ...Object.values(INVITATION_STATUS)]
            .map(
              (st) => `
            <button type="button" class="filter-chip ${filterStatus === st ? 'is-active' : ''}" data-inbox-filter="${st}">
              ${st}${st === 'PENDING' ? ` (${pendingCount})` : ''}
            </button>
          `
            )
            .join('')}
        </div>

        ${
          filtered.length === 0
            ? renderOrganizationEmptyState({
                title: items.length === 0 ? 'No Invitations Received Yet' : `No ${filterStatus} Invitations`,
                description:
                  'When an Organization Owner or Administrator invites your @username in ANIMUS, it will appear here and sync into the Global Notification Center.',
                actionsHtml: '<a class="btn btn-secondary" href="#/animus/discover">Discover Public Organizations</a>'
              })
            : `<div class="notif-page-list">
                 ${filtered
                   .map((inv) => {
                     const canAct = canRespondToInvitation(inv, animusUser?.uid);
                     const isBusy = busyId === inv.invitationId;
                     return `
                       <article class="notif-page-card ${inv.effectiveStatus === INVITATION_STATUS.PENDING ? 'is-unread' : ''}">
                         <div class="notif-page-main">
                           <div class="form-row-between">
                             ${renderBadge({ label: inv.effectiveStatus, variant: statusVariant(inv.effectiveStatus) })}
                             <span class="mono section-meta">Expires: ${escapeHtml(formatDate(inv.expiresAt))}</span>
                           </div>
                           <h2 class="card-title">${escapeHtml(inv.organizationName || 'ANIMUS Organization')}</h2>
                           <p class="card-body">
                             Invited by <strong>@${escapeHtml(inv.invitedByUsername || 'admin')}</strong>
                             &middot; Category: ${escapeHtml(inv.organizationCategory || 'Other')}
                             &middot; Sent: ${escapeHtml(formatDate(inv.createdAt))}
                           </p>
                         </div>
                         <div class="notif-page-actions">
                           ${
                             canAct
                               ? `<button type="button" class="btn btn-primary" data-accept-inv="${escapeHtml(inv.invitationId)}" ${isBusy ? 'disabled' : ''}>
                                    ${isBusy ? 'Processing...' : 'Accept'}
                                  </button>
                                  <button type="button" class="btn btn-secondary" data-reject-inv="${escapeHtml(inv.invitationId)}" ${isBusy ? 'disabled' : ''}>
                                    Reject
                                  </button>`
                               : inv.effectiveStatus === INVITATION_STATUS.ACCEPTED
                                 ? `<a class="btn btn-secondary" href="#/animus/org/${encodeURIComponent(inv.organizationId)}">Open Organization &rarr;</a>`
                                 : `<span class="badge">${escapeHtml(inv.effectiveStatus)}</span>`
                           }
                         </div>
                       </article>
                     `;
                   })
                   .join('')}
               </div>`
        }
      `;
    }

    const contentHtml = `
      <section class="animus-welcome-panel">
        <span class="eyebrow">ANIMUS // INVITATION MANAGEMENT INBOX</span>
        <h1 class="hero-title">Organization Invitations</h1>
        <p class="hero-lead">
          Accept or reject incoming organization invitations safely. Accepting an invitation atomically adds you as a
          <strong>MEMBER</strong> and updates your joined organizations list.
        </p>
        <div class="btn-group">
          <a class="btn btn-secondary" href="#/animus">&larr; ANIMUS Dashboard</a>
          ${animusUser ? '<button type="button" class="btn btn-secondary" id="inbox-refresh-btn">Refresh Inbox</button>' : ''}
        </div>
      </section>
      ${bodyHtml}
    `;

    layoutCleanup = mountAnimusLayout(outlet, {
      activeRoute: '/animus/invitations',
      subtitle: 'Organization Invitations',
      contentHtml
    });
    unlockCleanup = bindAnimusUnlockForm(outlet, () => loadInbox({ forceRefresh: true }));
  };

  const loadInbox = async ({ forceRefresh = false } = {}) => {
    const auth = getState().auth;
    if (!auth?.authenticated || !divisionAuthBridge.isDivisionFirebaseConfigured('animus')) {
      render();
      return;
    }

    loading = true;
    errorMsg = null;
    render();

    try {
      animusUser = await divisionAuthBridge.resolveDivisionAuthUser('animus');
      if (disposed) return;

      if (!animusUser) {
        loading = false;
        needsUnlock = true;
        render();
        return;
      }

      needsUnlock = false;
      await membershipService.syncAnimusDirectoryProfile();
      const res = await invitationService.fetchIncomingInvitations({ forceRefresh });
      if (disposed) return;

      items = res.items;
      loading = false;
      render();
    } catch (err) {
      if (disposed) return;
      loading = false;
      errorMsg = invitationService.mapAnimusDbError(err);
      render();
    }
  };

  loadInbox({ forceRefresh: false });

  const onClick = async (event) => {
    const filterBtn = event.target.closest?.('[data-inbox-filter]');
    if (filterBtn) {
      filterStatus = filterBtn.getAttribute('data-inbox-filter') || 'ALL';
      render();
      return;
    }

    if (event.target.closest?.('#inbox-refresh-btn')) {
      loadInbox({ forceRefresh: true });
      return;
    }

    const acceptBtn = event.target.closest?.('[data-accept-inv]');
    if (acceptBtn) {
      const invId = acceptBtn.getAttribute('data-accept-inv');
      const inv = items.find((i) => i.invitationId === invId);
      if (!inv || busyId) return;

      busyId = invId;
      render();
      try {
        await invitationService.acceptInvitation(inv);
        showToast(`Joined "${inv.organizationName}" as MEMBER!`);
        busyId = null;
        await loadInbox({ forceRefresh: true });
        if (router && inv.organizationId) {
          router.navigate(`/animus/org/${encodeURIComponent(inv.organizationId)}`);
        }
      } catch (err) {
        busyId = null;
        showToast(invitationService.mapAnimusDbError(err));
        render();
      }
      return;
    }

    const rejectBtn = event.target.closest?.('[data-reject-inv]');
    if (rejectBtn) {
      const invId = rejectBtn.getAttribute('data-reject-inv');
      const inv = items.find((i) => i.invitationId === invId);
      if (!inv || busyId) return;

      busyId = invId;
      render();
      try {
        await invitationService.rejectInvitation(inv);
        showToast(`Rejected invitation from "${inv.organizationName}".`);
        busyId = null;
        await loadInbox({ forceRefresh: true });
      } catch (err) {
        busyId = null;
        showToast(invitationService.mapAnimusDbError(err));
        render();
      }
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
