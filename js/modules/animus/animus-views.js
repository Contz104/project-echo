/**
 * PROJECT ECHO — ANIMUS Sub-Route Views (Phase 06 Connected)
 *
 * - #/animus/organizations : Real paginated Owned Organizations (with Option A unlock & Demo fallback)
 * - #/animus/discover      : Real paginated Public Organization Discovery (debounced search, category & visibility filters)
 * - #/animus/manage        : Organization Management Preview (Phase 05 preview preserved)
 * - #/animus/invitations, #/animus/activity, #/animus/members, #/animus/settings : Placeholders for Phases 07–08
 */

import { mountAnimusLayout } from './animus-layout.js';
import { renderAnimusUnlockBanner, bindAnimusUnlockForm } from './animus-session-banner.js';
import { renderOrganizationCard } from './organization-card.js';
import { renderOrganizationActivity } from './organization-activity.js';
import { renderOrganizationEmptyState } from './organization-empty-state.js';
import {
  ANIMUS_SAMPLE_ORGANIZATIONS,
  ANIMUS_SAMPLE_MEMBERS
} from './animus-demo.data.js';
import { ORGANIZATION_CATEGORIES } from '../../models/animus.model.js';
import { organizationService } from '../../services/organization-service.js';
import { divisionAuthBridge } from '../../services/division-auth-bridge.js';
import { getState } from '../../core/store.js';
import { escapeHtml, renderLoadingState, showToast } from '../../core/ui-feedback.js';

export function renderAnimusOrganizationsView(outlet) {
  let showSamples = false;
  let items = [];
  let lastVisible = null;
  let hasMore = false;
  let isLive = false;
  let loading = false;
  let needsUnlock = false;
  let errorMsg = null;
  let currentAnimusUid = null;
  let disposed = false;
  let cleanup = null;
  let unlockCleanup = null;

  const render = () => {
    if (disposed) return;
    cleanup?.();
    unlockCleanup?.();

    const auth = getState().auth;
    const bodyParts = [];

    if (needsUnlock && auth?.firebaseUser?.email) {
      bodyParts.push(renderAnimusUnlockBanner(auth.firebaseUser.email));
    }

    if (errorMsg) {
      bodyParts.push(`<div class="auth-banner auth-banner-warning" role="status">${escapeHtml(errorMsg)}</div>`);
    }

    if (loading) {
      bodyParts.push(renderLoadingState('Loading Your Organizations...', 'Querying project-echo-animus (paginated).'));
    } else if (isLive) {
      if (items.length === 0) {
        bodyParts.push(
          renderOrganizationEmptyState({
            title: 'No Owned Organizations Yet',
            description: 'Create your first organization to start building your community in ANIMUS.',
            actionsHtml: '<a class="btn btn-primary" href="#/animus/create">Create Organization</a>'
          })
        );
      } else {
        bodyParts.push(`
          <div class="animus-org-grid">
            ${items.map((org) => renderOrganizationCard(org, { mode: 'directory', currentAnimusUid })).join('')}
          </div>
          ${
            hasMore
              ? '<div class="btn-group"><button type="button" class="btn btn-secondary" id="my-orgs-load-more">Load More Organizations</button></div>'
              : ''
          }
        `);
      }
    } else if (showSamples) {
      bodyParts.push(`
        <div class="demo-disclaimer-bar"><strong>Demo Sample Preview:</strong> Static cards &mdash; sign in to view your real organizations.</div>
        <div class="animus-org-grid">
          ${ANIMUS_SAMPLE_ORGANIZATIONS.slice(0, 2).map((o) => renderOrganizationCard(o, { mode: 'directory' })).join('')}
        </div>
      `);
    } else {
      bodyParts.push(
        renderOrganizationEmptyState({
          title: 'Sign In to View Your Organizations',
          description: auth?.authenticated
            ? 'Unlock your ANIMUS division session above to load your owned organizations.'
            : 'Demo Mode does not connect to your personal organization database. Sign in to manage real organizations.',
          actionsHtml: auth?.authenticated
            ? ''
            : '<a class="btn btn-primary" href="#/login?redirect=%2Fanimus%2Forganizations">Sign In</a>'
        })
      );
    }

    const contentHtml = `
      <section class="animus-welcome-panel">
        <span class="eyebrow">ANIMUS // MY ORGANIZATIONS</span>
        <h1 class="hero-title">My Organizations</h1>
        <p class="hero-lead">
          Manage organizations you own in <span class="mono">project-echo-animus</span>. Joined organizations via invitations will appear in Phase 07.
        </p>
        <div class="btn-group">
          <a class="btn btn-primary" href="#/animus/create">Create Organization</a>
          ${
            !isLive
              ? `<button type="button" class="btn btn-secondary" id="my-orgs-toggle-sample">
                   ${showSamples ? 'Show Empty State' : 'Preview Sample Layout'}
                 </button>`
              : '<button type="button" class="btn btn-secondary" id="my-orgs-refresh">Refresh List</button>'
          }
        </div>
      </section>
      ${bodyParts.join('')}
    `;

    cleanup = mountAnimusLayout(outlet, {
      activeRoute: '/animus/organizations',
      subtitle: 'My Organizations',
      contentHtml
    });
    unlockCleanup = bindAnimusUnlockForm(outlet, () => loadOwned({ reset: true }));
  };

  const loadOwned = async ({ reset = true } = {}) => {
    const auth = getState().auth;
    if (!auth?.authenticated || !organizationService.isAnimusConfigured()) return;

    loading = reset;
    errorMsg = null;
    if (reset) render();

    try {
      const animusUser = await divisionAuthBridge.resolveDivisionAuthUser('animus');
      if (disposed) return;

      if (!animusUser) {
        loading = false;
        needsUnlock = true;
        isLive = false;
        render();
        return;
      }

      needsUnlock = false;
      currentAnimusUid = animusUser.uid;
      const res = await organizationService.fetchOwnedOrganizations({
        pageSize: 12,
        cursor: reset ? null : lastVisible,
        forceRefresh: reset && isLive
      });
      if (disposed) return;

      items = reset ? res.items : [...items, ...res.items];
      lastVisible = res.lastVisible;
      hasMore = res.hasMore;
      isLive = true;
      loading = false;
      render();
    } catch (err) {
      if (disposed) return;
      loading = false;
      errorMsg = organizationService.mapAnimusDbError(err);
      render();
    }
  };

  render();
  loadOwned({ reset: true });

  const onClick = (event) => {
    if (event.target.closest?.('#my-orgs-toggle-sample')) {
      showSamples = !showSamples;
      render();
    } else if (event.target.closest?.('#my-orgs-load-more')) {
      loadOwned({ reset: false });
    } else if (event.target.closest?.('#my-orgs-refresh')) {
      loadOwned({ reset: true });
    }
  };

  outlet.addEventListener?.('click', onClick);
  return () => {
    disposed = true;
    outlet.removeEventListener?.('click', onClick);
    unlockCleanup?.();
    cleanup?.();
  };
}

export function renderAnimusDiscoverView(outlet) {
  let queryText = '';
  let selectedCategory = 'ALL';
  let visibilityScope = 'PUBLIC'; // 'PUBLIC' | 'OWNED_ALL'
  let liveItems = [];
  let lastVisible = null;
  let hasMore = false;
  let liveMode = false;
  let liveWarning = null;
  let currentAnimusUid = null;
  let debounceTimer = null;
  let disposed = false;
  let cleanup = null;

  const getSampleFallback = () => {
    const q = queryText.trim().toLowerCase();
    return ANIMUS_SAMPLE_ORGANIZATIONS.filter((org) => {
      const catOk = selectedCategory === 'ALL' || org.category === selectedCategory;
      const textOk = !q || org.name.toLowerCase().includes(q) || org.description.toLowerCase().includes(q);
      return catOk && textOk;
    });
  };

  const renderResultsContainer = () => {
    const resultsEl = outlet.querySelector?.('#animus-discover-results');
    if (!resultsEl) return;

    const statusBanner = liveWarning
      ? `<div class="auth-banner auth-banner-warning" role="status">${escapeHtml(liveWarning)}</div>`
      : !liveMode
        ? `<div class="demo-disclaimer-bar"><strong>Sample Directory Fallback:</strong> Showing static sample cards. Publish <span class="mono">firestore-rules/animus.rules</span> to load live PUBLIC organizations.</div>`
        : `<div class="demo-disclaimer-bar"><strong>Live Public Discovery:</strong> Showing paginated <span class="mono">visibility == PUBLIC</span> organizations (private organizations are never exposed).</div>`;

    const activeList = liveMode ? liveItems : getSampleFallback();

    if (activeList.length === 0) {
      resultsEl.innerHTML =
        statusBanner +
        renderOrganizationEmptyState({
          title: 'No Matching Organizations Found',
          description: liveMode
            ? 'No public organizations match your current search/category filters yet. Create the first public organization!'
            : 'Adjust your search keyword or select All Categories.',
          actionsHtml: '<a class="btn btn-primary" href="#/animus/create">Create Public Organization</a>'
        });
      return;
    }

    resultsEl.innerHTML = `
      ${statusBanner}
      <div class="animus-org-grid">
        ${activeList
          .map((org) => renderOrganizationCard(org, { mode: 'discover', currentAnimusUid }))
          .join('')}
      </div>
      ${
        liveMode && hasMore
          ? '<div class="btn-group"><button type="button" class="btn btn-secondary" id="discover-load-more">Load More Public Organizations</button></div>'
          : ''
      }
    `;
  };

  const loadDiscovery = async ({ reset = true } = {}) => {
    if (!organizationService.isAnimusConfigured()) {
      liveMode = false;
      renderResultsContainer();
      return;
    }

    try {
      const animusUser = await divisionAuthBridge.resolveDivisionAuthUser('animus');
      if (disposed) return;
      currentAnimusUid = animusUser?.uid || null;

      if (visibilityScope === 'OWNED_PRIVATE' && animusUser) {
        const res = await organizationService.fetchOwnedOrganizations({
          pageSize: 12,
          cursor: reset ? null : lastVisible
        });
        if (disposed) return;
        const q = queryText.trim().toLowerCase();
        const filtered = res.items.filter((o) => {
          const visOk = o.visibility === 'PRIVATE';
          const catOk = selectedCategory === 'ALL' || o.category === selectedCategory;
          const txtOk = !q || o.name.toLowerCase().includes(q) || o.description.toLowerCase().includes(q);
          return visOk && catOk && txtOk;
        });
        liveItems = reset ? filtered : [...liveItems, ...filtered];
        lastVisible = res.lastVisible;
        hasMore = res.hasMore;
        liveMode = true;
        liveWarning = null;
        renderResultsContainer();
        return;
      }

      const res = await organizationService.discoverPublicOrganizations({
        search: queryText,
        category: selectedCategory,
        pageSize: 12,
        cursor: reset ? null : lastVisible
      });
      if (disposed) return;

      liveItems = reset ? res.items : [...liveItems, ...res.items];
      lastVisible = res.lastVisible;
      hasMore = res.hasMore;
      liveMode = true;
      liveWarning = null;
      renderResultsContainer();
    } catch (err) {
      if (disposed) return;
      liveMode = false;
      liveWarning = organizationService.mapAnimusDbError(err);
      renderResultsContainer();
    }
  };

  const contentHtml = `
    <section class="animus-welcome-panel">
      <span class="eyebrow">ANIMUS // PUBLIC ORGANIZATION DISCOVERY</span>
      <h1 class="hero-title">Discover Organizations</h1>
      <p class="hero-lead">
        Search public organizations by name, category, and visibility scope using paginated Zero-Waste Firestore queries.
        Private organizations are strictly protected by <span class="mono">animus.rules</span>.
      </p>
      <div class="btn-group">
        <a class="btn btn-primary" href="#/animus/create">Create Organization</a>
      </div>
    </section>

    <div class="animus-search-bar" role="search" aria-label="Search and filter organizations">
      <div class="form-field">
        <label class="form-label" for="animus-discover-search">Search by Organization Name</label>
        <input
          id="animus-discover-search"
          type="search"
          class="form-input"
          placeholder="Type organization name or keyword..."
        />
      </div>
      <div class="grid grid-2">
        <div class="form-field">
          <label class="form-label" for="animus-discover-category">Category</label>
          <select id="animus-discover-category" class="form-input">
            <option value="ALL">All Categories</option>
            ${ORGANIZATION_CATEGORIES.map(
              (cat) => `<option value="${escapeHtml(cat)}">${escapeHtml(cat)}</option>`
            ).join('')}
          </select>
        </div>
        <div class="form-field">
          <label class="form-label" for="animus-discover-visibility">Visibility Filter</label>
          <select id="animus-discover-visibility" class="form-input">
            <option value="PUBLIC">PUBLIC Directory</option>
            <option value="OWNED_PRIVATE">My PRIVATE Orgs (Owner Only)</option>
          </select>
        </div>
      </div>
    </div>

    <div id="animus-discover-results">
      <div class="animus-org-grid">
        ${ANIMUS_SAMPLE_ORGANIZATIONS.map((org) => renderOrganizationCard(org, { mode: 'discover' })).join('')}
      </div>
    </div>
  `;

  cleanup = mountAnimusLayout(outlet, {
    activeRoute: '/animus/discover',
    subtitle: 'Discover Organizations',
    contentHtml
  });

  loadDiscovery({ reset: true });

  const onInput = (event) => {
    if (event.target.id === 'animus-discover-search') {
      queryText = event.target.value || '';
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(() => loadDiscovery({ reset: true }), 280);
    }
  };

  const onChange = (event) => {
    if (event.target.id === 'animus-discover-category') {
      selectedCategory = event.target.value || 'ALL';
      loadDiscovery({ reset: true });
    } else if (event.target.id === 'animus-discover-visibility') {
      visibilityScope = event.target.value || 'PUBLIC';
      loadDiscovery({ reset: true });
    }
  };

  const onClick = (event) => {
    const joinBtn = event.target.closest?.('[data-animus-join-preview]');
    if (joinBtn) {
      const orgName = joinBtn.getAttribute('data-animus-join-preview');
      showToast(`Join request preview for "${orgName}" — live invitations & membership arrive in Phase 07.`);
      return;
    }
    if (event.target.closest?.('#discover-load-more')) {
      loadDiscovery({ reset: false });
    }
  };

  outlet.addEventListener?.('input', onInput);
  outlet.addEventListener?.('change', onChange);
  outlet.addEventListener?.('click', onClick);

  return () => {
    disposed = true;
    clearTimeout(debounceTimer);
    outlet.removeEventListener?.('input', onInput);
    outlet.removeEventListener?.('change', onChange);
    outlet.removeEventListener?.('click', onClick);
    cleanup?.();
  };
}

export function renderAnimusManageView(outlet) {
  let activeTab = 'details';
  let cleanup = null;

  const renderTabContent = () => {
    if (activeTab === 'members') {
      return `
        <article class="card">
          <div class="card-header">
            <h2 class="card-title">Organization Members Preview</h2>
            <span class="badge badge-accent">RBAC Blueprint · Phase 07</span>
          </div>
          <p class="card-body">Future member directory supporting Owner, Administrator, Moderator, and Member permissions.</p>
          <div class="spec-list">
            ${ANIMUS_SAMPLE_MEMBERS.map(
              (m) => `
              <div class="spec-row">
                <span class="spec-key"><strong>${escapeHtml(m.name)}</strong> (${escapeHtml(m.username)})</span>
                <span class="spec-val">${escapeHtml(m.role)} &middot; ${escapeHtml(m.status)}</span>
              </div>
            `
            ).join('')}
          </div>
        </article>
      `;
    }

    if (activeTab === 'activity') {
      return renderOrganizationActivity({ limit: 5, showHeader: true });
    }

    if (activeTab === 'settings') {
      return `
        <article class="card">
          <div class="card-header">
            <h2 class="card-title">Organization Settings Preview</h2>
            <span class="badge badge-success">Live Per-Org Editing Active</span>
          </div>
          <p class="card-body">
            To edit or delete a real organization you own, open <a class="inline-link" href="#/animus/organizations">My Organizations</a>,
            select your organization, and click <strong>Edit Organization</strong>.
          </p>
        </article>
      `;
    }

    return `
      <article class="card">
        <div class="card-header">
          <h2 class="card-title">Organization Details Preview</h2>
          <span class="badge badge-accent">Live Creation Active</span>
        </div>
        <p class="card-body">
          Create a real organization via <a class="inline-link" href="#/animus/create">Create Organization</a> to open its live dedicated Details &amp; Settings page.
        </p>
        <div class="spec-list">
          <div class="spec-row"><span class="spec-key">Collection</span><span class="spec-val">project-echo-animus / organizations</span></div>
          <div class="spec-row"><span class="spec-key">Security Rules</span><span class="spec-val">firestore-rules/animus.rules</span></div>
          <div class="spec-row"><span class="spec-key">Private Group Chat</span><span class="spec-val">Scheduled for Phase 08</span></div>
        </div>
      </article>
    `;
  };

  const render = () => {
    cleanup?.();
    const tabs = [
      { id: 'details', label: 'Organization Details' },
      { id: 'members', label: 'Organization Members' },
      { id: 'activity', label: 'Organization Activity' },
      { id: 'settings', label: 'Organization Settings' }
    ];

    const contentHtml = `
      <section class="animus-welcome-panel">
        <span class="eyebrow">ANIMUS // ORGANIZATION MANAGEMENT</span>
        <h1 class="hero-title">Organization Management</h1>
        <p class="hero-lead">
          Blueprint overview for Details, Members, Activity, and Settings. Live Create/Edit/Delete is active in Phase 06 under My Organizations.
        </p>
        <div class="btn-group">
          <a class="btn btn-primary" href="#/animus/organizations">Open My Organizations</a>
          <a class="btn btn-secondary" href="#/animus/create">Create Organization</a>
        </div>
      </section>

      <div class="animus-tab-bar" role="tablist" aria-label="Organization management preview sections">
        ${tabs
          .map(
            (t) => `
          <button
            type="button"
            class="animus-tab-btn ${activeTab === t.id ? 'is-active' : ''}"
            data-animus-tab="${escapeHtml(t.id)}"
            aria-selected="${String(activeTab === t.id)}"
          >
            ${escapeHtml(t.label)}
          </button>
        `
          )
          .join('')}
      </div>

      ${renderTabContent()}
    `;

    cleanup = mountAnimusLayout(outlet, {
      activeRoute: '/animus/manage',
      subtitle: 'Organization Management',
      contentHtml
    });
  };

  render();
  const onClick = (event) => {
    const tabBtn = event.target.closest?.('[data-animus-tab]');
    if (tabBtn) {
      activeTab = tabBtn.getAttribute('data-animus-tab') || 'details';
      render();
    }
  };
  outlet.addEventListener?.('click', onClick);
  return () => {
    outlet.removeEventListener?.('click', onClick);
    cleanup?.();
  };
}

export function renderAnimusPlaceholderRoute(outlet, { route, title, phase, description, includeActivity = false }) {
  const contentHtml = `
    <section class="animus-welcome-panel">
      <span class="eyebrow">ANIMUS // ${escapeHtml(phase)} PLACEHOLDER</span>
      <h1 class="hero-title">${escapeHtml(title)}</h1>
      <p class="hero-lead">${escapeHtml(description)}</p>
      <div class="btn-group">
        <a class="btn btn-primary" href="#/animus">&larr; ANIMUS Dashboard</a>
        <a class="btn btn-secondary" href="#/animus/organizations">My Organizations</a>
      </div>
    </section>
    ${
      includeActivity
        ? renderOrganizationActivity({ limit: 5, showHeader: true })
        : renderOrganizationEmptyState({
            title: `${title} — Scheduled for ${phase}`,
            description: 'This route is intentionally reserved for the scheduled phase so navigation remains complete without premature backend features.'
          })
    }
  `;

  return mountAnimusLayout(outlet, {
    activeRoute: route,
    subtitle: title,
    contentHtml
  });
}
