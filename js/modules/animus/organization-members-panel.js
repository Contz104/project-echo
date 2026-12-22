/**
 * PROJECT ECHO — ANIMUS Organization Member Directory, Role Manager & Invite Modal (Phase 07)
 *
 * Features:
 * - Member Directory (Avatar, Display Name, Username, Role, Join Date, Status)
 * - Search, Role Filter, and Sort (Role, Name, Join Date)
 * - Member Detail Panel
 * - Role Management (RBAC-enforced: OWNER / ADMIN / MODERATOR / MEMBER)
 * - Safe Member Removal & Voluntary Leave (OWNER protected)
 * - Invite Member Modal (searches public-safe `animus_profiles`, zero private emails)
 * - Organization Sent Invitations list (Pending, Accepted, Rejected, Cancelled, Expired + Cancel button)
 */

import {
  ORG_ROLES,
  INVITATION_STATUS,
  canInviteMembers,
  canCancelInvitation,
  getAssignableRoles,
  canRemoveMember,
  sortMembersList
} from '../../models/animus-membership.model.js';
import { membershipService } from '../../services/membership-service.js';
import { invitationService } from '../../services/invitation-service.js';
import { renderAvatar, renderBadge } from '../../components/ui-components.js';
import { renderOrganizationEmptyState } from './organization-empty-state.js';
import {
  escapeHtml,
  renderLoadingState,
  confirmAction,
  showToast
} from '../../core/ui-feedback.js';

function formatShortDate(val) {
  if (!val) return 'Pending';
  const d = new Date(val);
  if (Number.isNaN(d.getTime())) return String(val);
  return d.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
}

function roleBadgeVariant(role) {
  if (role === ORG_ROLES.OWNER) return 'danger';
  if (role === ORG_ROLES.ADMIN) return 'accent';
  if (role === ORG_ROLES.MODERATOR) return 'warning';
  return 'default';
}

function invBadgeVariant(status) {
  if (status === INVITATION_STATUS.PENDING) return 'accent';
  if (status === INVITATION_STATUS.ACCEPTED) return 'success';
  if (status === INVITATION_STATUS.REJECTED || status === INVITATION_STATUS.EXPIRED) return 'danger';
  return 'default';
}

/**
 * Opens an accessible Invite Member Modal using #echo-modal-root.
 * Searches public-safe `animus_profiles` by username prefix (never exposes emails).
 */
export function openInviteMemberModal({ organization, actorRole, actorUid, onInviteSent }) {
  const root = document.getElementById('echo-modal-root');
  if (!root) return;

  let searchResults = [];
  let selectedUser = null;
  let searchTimer = null;
  let busy = false;

  const renderModal = (statusMsg = '', isError = false) => {
    root.hidden = false;
    root.innerHTML = `
      <div class="modal-dialog" role="dialog" aria-modal="true" aria-labelledby="invite-modal-title" style="max-width:520px;">
        <div class="card-header" style="margin-bottom:var(--space-3);">
          <h2 id="invite-modal-title" class="card-title">Invite Member to ${escapeHtml(organization.name)}</h2>
          <span class="badge badge-accent">ANIMUS Directory</span>
        </div>
        <p class="card-body">
          Search registered PROJECT ECHO users who have unlocked their ANIMUS session by username.
          Private email addresses are never displayed.
        </p>

        ${
          statusMsg
            ? `<div class="auth-banner ${isError ? 'auth-banner-error' : 'auth-banner-info'}" role="status" style="margin-top:var(--space-3);margin-bottom:var(--space-3);">${escapeHtml(statusMsg)}</div>`
            : ''
        }

        <div class="form-field mt-6">
          <label class="form-label" for="invite-user-search">Search Username (min 2 chars)</label>
          <input
            id="invite-user-search"
            type="search"
            class="form-input"
            placeholder="e.g. ezio"
            autocomplete="off"
          />
        </div>

        <div id="invite-search-results" class="mt-6" style="max-height:200px;overflow-y:auto;display:flex;flex-direction:column;gap:8px;">
          ${renderSearchResultsHtml()}
        </div>

        <div class="modal-actions">
          <button type="button" class="btn btn-secondary" id="invite-modal-close">Close</button>
          <button type="button" class="btn btn-primary" id="invite-modal-send" ${selectedUser && !busy ? '' : 'disabled'}>
            ${busy ? 'Sending...' : selectedUser ? `Send Invite to @${escapeHtml(selectedUser.username)}` : 'Select User First'}
          </button>
        </div>
      </div>
    `;

    const input = root.querySelector('#invite-user-search');
    const resultsBox = root.querySelector('#invite-search-results');
    const sendBtn = root.querySelector('#invite-modal-send');
    const closeBtn = root.querySelector('#invite-modal-close');

    closeBtn?.addEventListener('click', close);

    input?.addEventListener('input', () => {
      const q = input.value.trim();
      clearTimeout(searchTimer);
      if (q.length < 2) {
        searchResults = [];
        selectedUser = null;
        if (resultsBox) resultsBox.innerHTML = renderSearchResultsHtml();
        if (sendBtn) {
          sendBtn.disabled = true;
          sendBtn.textContent = 'Select User First';
        }
        return;
      }

      searchTimer = setTimeout(async () => {
        try {
          searchResults = await membershipService.searchRegisteredAnimusUsers(q, { excludeUid: actorUid });
          if (resultsBox) resultsBox.innerHTML = renderSearchResultsHtml();
        } catch (err) {
          if (resultsBox) {
            resultsBox.innerHTML = `<p class="form-error">${escapeHtml(membershipService.mapAnimusDbError(err))}</p>`;
          }
        }
      }, 280);
    });

    resultsBox?.addEventListener('click', (event) => {
      const btn = event.target.closest('[data-select-invite-uid]');
      if (!btn) return;
      const uid = btn.getAttribute('data-select-invite-uid');
      selectedUser = searchResults.find((u) => u.uid === uid) || null;
      resultsBox.innerHTML = renderSearchResultsHtml();
      if (sendBtn) {
        sendBtn.disabled = !selectedUser;
        sendBtn.textContent = selectedUser ? `Send Invite to @${selectedUser.username}` : 'Select User First';
      }
    });

    sendBtn?.addEventListener('click', async () => {
      if (!selectedUser || busy) return;
      busy = true;
      sendBtn.disabled = true;
      sendBtn.textContent = 'Sending...';

      try {
        const created = await invitationService.sendOrganizationInvitation({
          organization,
          actorRole,
          targetUser: selectedUser
        });
        showToast(`Invitation sent to @${selectedUser.username}.`);
        close();
        if (typeof onInviteSent === 'function') onInviteSent(created);
      } catch (err) {
        busy = false;
        renderModal(invitationService.mapAnimusDbError(err), true);
      }
    });

    input?.focus();
  };

  const renderSearchResultsHtml = () => {
    if (searchResults.length === 0) {
      return '<p class="form-hint">Type at least 2 characters to search registered ANIMUS users.</p>';
    }
    return searchResults
      .map((u) => {
        const isSelected = selectedUser?.uid === u.uid;
        return `
          <button
            type="button"
            class="quick-nav-link"
            data-select-invite-uid="${escapeHtml(u.uid)}"
            style="${isSelected ? 'border-color:var(--accent-primary);background:var(--accent-soft);' : ''}"
          >
            <span style="display:flex;align-items:center;gap:10px;">
              ${renderAvatar({ displayName: u.displayName, avatarURL: u.avatarURL, size: 'sm' })}
              <span>
                <strong>${escapeHtml(u.displayName)}</strong>
                <span class="mono" style="display:block;font-size:0.72rem;color:var(--text-muted);">@${escapeHtml(u.username)}</span>
              </span>
            </span>
            <span class="badge ${isSelected ? 'badge-accent' : ''}">${isSelected ? 'Selected' : 'Choose'}</span>
          </button>
        `;
      })
      .join('');
  };

  const onKeyDown = (event) => {
    if (event.key === 'Escape') close();
  };

  const close = () => {
    clearTimeout(searchTimer);
    document.removeEventListener('keydown', onKeyDown);
    root.hidden = true;
    root.innerHTML = '';
  };

  document.addEventListener('keydown', onKeyDown);
  renderModal();
}

/**
 * Mounts the full Member Directory, Detail Panel, Role Controls & Org Invitations list inside `container`.
 */
export function mountOrganizationMembersPanel(container, { organization, animusUser, onRefreshOrg }) {
  if (!container || !organization) return () => {};

  let members = [];
  let invitations = [];
  let lastVisible = null;
  let hasMore = false;
  let loading = true;
  let errorMsg = null;
  let searchText = '';
  let roleFilter = 'ALL';
  let sortBy = 'role';
  let invFilter = 'ALL';
  let selectedMemberUid = null;
  let disposed = false;

  const getActorRole = () => {
    if (!animusUser) return null;
    if (organization.ownerUid === animusUser.uid) return ORG_ROLES.OWNER;
    const found = members.find((m) => m.uid === animusUser.uid);
    return found?.role || null;
  };

  const render = () => {
    if (disposed) return;

    if (loading) {
      container.innerHTML = renderLoadingState(
        'Loading Member Directory...',
        'Fetching paginated organization roster from project-echo-animus.'
      );
      return;
    }

    const actorRole = getActorRole();
    const canInvite = canInviteMembers(actorRole);
    const canCancel = canCancelInvitation(actorRole);

    const q = searchText.trim().toLowerCase();
    const filteredMembers = sortMembersList(
      members.filter((m) => {
        const roleOk = roleFilter === 'ALL' || m.role === roleFilter;
        const textOk =
          !q ||
          String(m.displayName || '').toLowerCase().includes(q) ||
          String(m.username || '').toLowerCase().includes(q);
        return roleOk && textOk;
      }),
      sortBy
    );

    const selectedMember = members.find((m) => m.uid === selectedMemberUid) || null;
    const filteredInvites = invitations.filter(
      (inv) => invFilter === 'ALL' || inv.effectiveStatus === invFilter
    );

    container.innerHTML = `
      <div class="animus-main-panel">
        ${errorMsg ? `<div class="auth-banner auth-banner-warning" role="status">${escapeHtml(errorMsg)}</div>` : ''}

        <!-- Member Directory Controls -->
        <article class="card">
          <div class="card-header">
            <div>
              <h2 class="card-title">Member Directory (${members.length})</h2>
              <span class="section-meta">Your Role: <strong>${escapeHtml(actorRole || 'Visitor (Read-Only)')}</strong></span>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              ${
                canInvite
                  ? '<button type="button" class="btn btn-primary" id="org-open-invite-modal">+ Invite Member</button>'
                  : ''
              }
              <button type="button" class="btn btn-secondary" id="org-members-refresh">Refresh</button>
            </div>
          </div>

          <div class="animus-search-bar" style="padding:var(--space-3);">
            <div class="form-field">
              <label class="form-label" for="member-search-input">Search Members</label>
              <input id="member-search-input" type="search" class="form-input" value="${escapeHtml(searchText)}" placeholder="Search display name or @username..." />
            </div>
            <div class="grid grid-2">
              <div class="form-field">
                <label class="form-label" for="member-role-filter">Role Filter</label>
                <select id="member-role-filter" class="form-input">
                  <option value="ALL" ${roleFilter === 'ALL' ? 'selected' : ''}>All Roles</option>
                  ${Object.values(ORG_ROLES)
                    .map((r) => `<option value="${r}" ${roleFilter === r ? 'selected' : ''}>${r}</option>`)
                    .join('')}
                </select>
              </div>
              <div class="form-field">
                <label class="form-label" for="member-sort-select">Sort By</label>
                <select id="member-sort-select" class="form-input">
                  <option value="role" ${sortBy === 'role' ? 'selected' : ''}>Highest Role</option>
                  <option value="name" ${sortBy === 'name' ? 'selected' : ''}>Name (A–Z)</option>
                  <option value="joined" ${sortBy === 'joined' ? 'selected' : ''}>Newest Joined</option>
                </select>
              </div>
            </div>
          </div>

          ${
            filteredMembers.length === 0
              ? renderOrganizationEmptyState({
                  title: 'No Matching Members Found',
                  description: members.length === 0
                    ? 'No member records have been bootstrapped yet.'
                    : 'Adjust your search keyword or role filter.'
                })
              : `<div class="notif-page-list">
                   ${filteredMembers
                     .map((m) => {
                       const assignable = getAssignableRoles(actorRole, animusUser?.uid, m);
                       const removable = canRemoveMember(actorRole, animusUser?.uid, m);
                       const isSelf = animusUser?.uid === m.uid;
                       return `
                         <div class="notif-page-card">
                           <div style="display:flex;align-items:center;gap:12px;min-width:220px;flex:1;">
                             ${renderAvatar({ displayName: m.displayName, avatarURL: m.avatarURL, size: 'sm' })}
                             <div>
                               <div class="card-title" style="font-size:1rem;">
                                 ${escapeHtml(m.displayName)} ${isSelf ? '<span class="badge">You</span>' : ''}
                               </div>
                               <div class="org-meta-row">
                                 <span>@${escapeHtml(m.username)}</span>
                                 <span>&middot;</span>
                                 <span>Joined: ${escapeHtml(formatShortDate(m.joinedAt))}</span>
                                 <span>&middot;</span>
                                 <span>Status: ${escapeHtml(m.membershipStatus || 'active')}</span>
                               </div>
                             </div>
                           </div>

                           <div class="notif-page-actions">
                             ${renderBadge({ label: m.role, variant: roleBadgeVariant(m.role) })}
                             <button type="button" class="btn btn-secondary" data-view-member="${escapeHtml(m.uid)}">Details</button>
                             ${
                               assignable.length > 0
                                 ? `<select class="form-input" style="min-height:40px;width:auto;padding:4px 10px;" data-change-role-uid="${escapeHtml(m.uid)}" aria-label="Change role for ${escapeHtml(m.username)}">
                                      ${assignable
                                        .map(
                                          (r) => `<option value="${r}" ${m.role === r ? 'selected' : ''}>${r}</option>`
                                        )
                                        .join('')}
                                    </select>`
                                 : ''
                             }
                             ${
                               removable
                                 ? `<button type="button" class="btn btn-secondary" data-remove-member="${escapeHtml(m.uid)}" style="border-color:#dc2626;color:#dc2626;">
                                      ${isSelf ? 'Leave Org' : 'Remove'}
                                    </button>`
                                 : ''
                             }
                           </div>
                         </div>
                       `;
                     })
                     .join('')}
                 </div>`
          }

          ${
            hasMore
              ? '<div class="btn-group"><button type="button" class="btn btn-secondary" id="org-members-load-more">Load More Members</button></div>'
              : ''
          }
        </article>

        <!-- Member Detail Panel -->
        ${
          selectedMember
            ? `<article class="card" aria-label="Selected member detail panel">
                 <div class="card-header">
                   <h3 class="card-title">Member Detail: ${escapeHtml(selectedMember.displayName)}</h3>
                   <button type="button" class="btn btn-secondary" id="close-member-detail">Close</button>
                 </div>
                 <div class="spec-list">
                   <div class="spec-row"><span class="spec-key">Username</span><span class="spec-val">@${escapeHtml(selectedMember.username)}</span></div>
                   <div class="spec-row"><span class="spec-key">Assigned Role</span><span class="spec-val">${escapeHtml(selectedMember.role)}</span></div>
                   <div class="spec-row"><span class="spec-key">Membership Status</span><span class="spec-val">${escapeHtml(selectedMember.membershipStatus || 'active')}</span></div>
                   <div class="spec-row"><span class="spec-key">Joined Date</span><span class="spec-val">${escapeHtml(formatShortDate(selectedMember.joinedAt))}</span></div>
                   <div class="spec-row"><span class="spec-key">ANIMUS UID</span><span class="spec-val">${escapeHtml(selectedMember.uid)}</span></div>
                 </div>
               </article>`
            : ''
        }

        <!-- Organization Sent Invitations Management (Owner / Admin Only) -->
        ${
          canInvite
            ? `<article class="card">
                 <div class="card-header">
                   <h2 class="card-title">Organization Invitations (${invitations.length})</h2>
                   <span class="badge badge-accent">Owner &amp; Admin Controls</span>
                 </div>

                 <div class="filter-chip-row">
                   ${['ALL', ...Object.values(INVITATION_STATUS)]
                     .map(
                       (st) => `
                     <button type="button" class="filter-chip ${invFilter === st ? 'is-active' : ''}" data-org-inv-filter="${st}">
                       ${st}
                     </button>
                   `
                     )
                     .join('')}
                 </div>

                 ${
                   filteredInvites.length === 0
                     ? '<p class="card-body">No invitations match this status filter yet.</p>'
                     : `<div class="notif-page-list">
                          ${filteredInvites
                            .map(
                              (inv) => `
                            <div class="notif-page-card">
                              <div class="notif-page-main">
                                <div class="card-title" style="font-size:0.98rem;">@${escapeHtml(inv.invitedUsername)}</div>
                                <div class="org-meta-row">
                                  <span>Invited by @${escapeHtml(inv.invitedByUsername)}</span>
                                  <span>&middot;</span>
                                  <span>Sent: ${escapeHtml(formatShortDate(inv.createdAt))}</span>
                                  <span>&middot;</span>
                                  <span>Expires: ${escapeHtml(formatShortDate(inv.expiresAt))}</span>
                                </div>
                              </div>
                              <div class="notif-page-actions">
                                ${renderBadge({ label: inv.effectiveStatus, variant: invBadgeVariant(inv.effectiveStatus) })}
                                ${
                                  canCancel && inv.effectiveStatus === INVITATION_STATUS.PENDING
                                    ? `<button type="button" class="btn btn-secondary" data-cancel-inv="${escapeHtml(inv.invitationId)}">Cancel Invite</button>`
                                    : ''
                                }
                              </div>
                            </div>
                          `
                            )
                            .join('')}
                        </div>`
                 }
               </article>`
            : ''
        }
      </div>
    `;
  };

  const loadData = async ({ reset = true } = {}) => {
    loading = reset;
    errorMsg = null;
    if (reset) render();

    try {
      if (animusUser) {
        await membershipService.syncAnimusDirectoryProfile();
        if (organization.ownerUid === animusUser.uid) {
          await membershipService.ensureOwnerMembershipBootstrapped(organization);
        }
      }

      const res = await membershipService.fetchOrganizationMembers(organization.organizationId, {
        pageSize: 15,
        cursor: reset ? null : lastVisible,
        forceRefresh: reset && members.length > 0
      });
      if (disposed) return;

      members = reset ? res.items : [...members, ...res.items];
      lastVisible = res.lastVisible;
      hasMore = res.hasMore;

      const actorRole = getActorRole();
      if (canInviteMembers(actorRole)) {
        const invRes = await invitationService.fetchOrganizationInvitations(organization.organizationId, {
          forceRefresh: reset
        });
        if (!disposed) invitations = invRes.items;
      }

      loading = false;
      render();
    } catch (err) {
      if (disposed) return;
      loading = false;
      errorMsg = membershipService.mapAnimusDbError(err);
      render();
    }
  };

  loadData({ reset: true });

  const onInput = (event) => {
    if (event.target.id === 'member-search-input') {
      searchText = event.target.value || '';
      render();
    }
  };

  const onChange = async (event) => {
    const target = event.target;
    if (target.id === 'member-role-filter') {
      roleFilter = target.value;
      render();
      return;
    }
    if (target.id === 'member-sort-select') {
      sortBy = target.value;
      render();
      return;
    }

    const uid = target.getAttribute?.('data-change-role-uid');
    if (uid) {
      const nextRole = target.value;
      const member = members.find((m) => m.uid === uid);
      if (!member || member.role === nextRole) return;

      const ok = await confirmAction({
        title: `Update Role for @${member.username}?`,
        message: `Change @${member.username}'s role from ${member.role} to ${nextRole}?`,
        confirmLabel: 'Update Role',
        cancelLabel: 'Cancel'
      });
      if (!ok) {
        render();
        return;
      }

      try {
        await membershipService.updateMemberRole(organization.organizationId, getActorRole(), member, nextRole);
        showToast(`Updated @${member.username} to ${nextRole}.`);
        await loadData({ reset: true });
      } catch (err) {
        showToast(membershipService.mapAnimusDbError(err));
        render();
      }
    }
  };

  const onClick = async (event) => {
    if (event.target.closest?.('#org-open-invite-modal')) {
      openInviteMemberModal({
        organization,
        actorRole: getActorRole(),
        actorUid: animusUser?.uid,
        onInviteSent: () => loadData({ reset: true })
      });
      return;
    }

    if (event.target.closest?.('#org-members-refresh')) {
      loadData({ reset: true });
      return;
    }

    if (event.target.closest?.('#org-members-load-more')) {
      loadData({ reset: false });
      return;
    }

    const viewBtn = event.target.closest?.('[data-view-member]');
    if (viewBtn) {
      selectedMemberUid = viewBtn.getAttribute('data-view-member');
      render();
      return;
    }

    if (event.target.closest?.('#close-member-detail')) {
      selectedMemberUid = null;
      render();
      return;
    }

    const invFilterBtn = event.target.closest?.('[data-org-inv-filter]');
    if (invFilterBtn) {
      invFilter = invFilterBtn.getAttribute('data-org-inv-filter') || 'ALL';
      render();
      return;
    }

    const cancelBtn = event.target.closest?.('[data-cancel-inv]');
    if (cancelBtn) {
      const invId = cancelBtn.getAttribute('data-cancel-inv');
      const inv = invitations.find((i) => i.invitationId === invId);
      if (!inv) return;

      const ok = await confirmAction({
        title: `Cancel Invitation to @${inv.invitedUsername}?`,
        message: 'The invited user will no longer be able to accept this invitation.',
        confirmLabel: 'Cancel Invitation',
        cancelLabel: 'Keep Pending'
      });
      if (!ok) return;

      try {
        await invitationService.cancelInvitation(inv, getActorRole());
        showToast(`Cancelled invitation for @${inv.invitedUsername}.`);
        await loadData({ reset: true });
      } catch (err) {
        showToast(invitationService.mapAnimusDbError(err));
      }
      return;
    }

    const removeBtn = event.target.closest?.('[data-remove-member]');
    if (removeBtn) {
      const uid = removeBtn.getAttribute('data-remove-member');
      const member = members.find((m) => m.uid === uid);
      if (!member) return;
      const isSelf = animusUser?.uid === member.uid;

      const ok = await confirmAction({
        title: isSelf ? `Leave ${organization.name}?` : `Remove @${member.username}?`,
        message: isSelf
          ? `Are you sure you want to leave "${organization.name}"? You will need a new invitation to rejoin if the organization is private.`
          : `Remove @${member.username} (${member.role}) from "${organization.name}"? Invitation history is preserved.`,
        confirmLabel: isSelf ? 'Leave Organization' : 'Remove Member',
        cancelLabel: 'Cancel'
      });
      if (!ok) return;

      try {
        await membershipService.removeOrganizationMember(organization.organizationId, getActorRole(), member);
        showToast(isSelf ? `Left "${organization.name}".` : `Removed @${member.username}.`);
        selectedMemberUid = null;
        await loadData({ reset: true });
        if (typeof onRefreshOrg === 'function') onRefreshOrg();
      } catch (err) {
        showToast(membershipService.mapAnimusDbError(err));
      }
    }
  };

  container.addEventListener('input', onInput);
  container.addEventListener('change', onChange);
  container.addEventListener('click', onClick);

  return () => {
    disposed = true;
    container.removeEventListener('input', onInput);
    container.removeEventListener('change', onChange);
    container.removeEventListener('click', onClick);
  };
}
