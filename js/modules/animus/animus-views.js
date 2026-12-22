/**
 * PROJECT ECHO — ANIMUS Sub-Route Views (Phase 05 Interface Previews Only)
 *
 * Includes:
 * - #/animus/organizations  (My Organizations — Empty State + Sample Card Toggle)
 * - #/animus/discover       (Organization Discovery Preview — Search/Filter UI + Join Placeholder)
 * - #/animus/manage         (Organization Management Preview — Details, Members, Activity, Settings Tabs)
 * - #/animus/invitations    (Invitations Placeholder — Phase 07)
 * - #/animus/activity       (Organization Activity Demo Feed)
 * - #/animus/members        (Member Directory Placeholder — Phase 07)
 * - #/animus/create         (Create Organization Blueprint — Phase 06)
 * - #/animus/settings       (ANIMUS Settings Placeholder — Phase 06)
 *
 * ZERO Firebase queries or writes in Phase 05.
 */

import { mountAnimusLayout } from './animus-layout.js';
import { renderOrganizationCard } from './organization-card.js';
import { renderOrganizationActivity } from './organization-activity.js';
import { renderOrganizationEmptyState } from './organization-empty-state.js';
import {
  ANIMUS_DISCOVERY_CATEGORIES,
  ANIMUS_SAMPLE_ORGANIZATIONS,
  ANIMUS_SAMPLE_MEMBERS
} from './animus-demo.data.js';
import { escapeHtml, showToast } from '../../core/ui-feedback.js';

export function renderAnimusOrganizationsView(outlet) {
  let showSamples = false;
  let cleanup = null;

  const render = () => {
    cleanup?.();
    const contentHtml = `
      <section class="animus-welcome-panel">
        <span class="eyebrow">ANIMUS // MY ORGANIZATIONS</span>
        <h1 class="hero-title">My Organizations</h1>
        <p class="hero-lead">
          Organizations you own or belong to will be listed here once live Firestore integration connects in Phase 06.
        </p>
        <div class="btn-group">
          <a class="btn btn-primary" href="#/animus/create">Create Organization (Phase 06)</a>
          <button type="button" class="btn btn-secondary" id="my-orgs-toggle-sample">
            ${showSamples ? 'Show Empty State' : 'Preview Sample Layout'}
          </button>
        </div>
      </section>
      ${
        showSamples
          ? `<div class="demo-disclaimer-bar"><strong>Sample Preview Only:</strong> Static demonstration cards &mdash; 0 Firestore reads.</div>
             <div class="animus-org-grid">
               ${ANIMUS_SAMPLE_ORGANIZATIONS.slice(0, 2).map((o) => renderOrganizationCard(o, { mode: 'directory' })).join('')}
             </div>`
          : renderOrganizationEmptyState({
              title: 'No Joined or Owned Organizations',
              description: 'Organization records are not stored yet in Phase 05. Check back in Phase 06 to create your first organization.',
              actionsHtml: '<a class="btn btn-secondary" href="#/animus/discover">Explore Discovery Preview</a>'
            })
      }
    `;
    cleanup = mountAnimusLayout(outlet, {
      activeRoute: '/animus/organizations',
      subtitle: 'My Organizations',
      contentHtml
    });
  };

  render();
  const onClick = (event) => {
    if (event.target.closest?.('#my-orgs-toggle-sample')) {
      showSamples = !showSamples;
      render();
    }
  };
  outlet.addEventListener?.('click', onClick);
  return () => {
    outlet.removeEventListener?.('click', onClick);
    cleanup?.();
  };
}

export function renderAnimusDiscoverView(outlet) {
  let queryText = '';
  let selectedCategory = 'All Categories';
  let cleanup = null;

  const getFilteredSamples = () => {
    const q = queryText.trim().toLowerCase();
    return ANIMUS_SAMPLE_ORGANIZATIONS.filter((org) => {
      const catOk = selectedCategory === 'All Categories' || org.category === selectedCategory;
      const textOk =
        !q ||
        org.name.toLowerCase().includes(q) ||
        org.description.toLowerCase().includes(q) ||
        org.category.toLowerCase().includes(q);
      return catOk && textOk;
    });
  };

  const renderCards = () => {
    const grid = outlet.querySelector?.('#animus-discover-results');
    if (!grid) return;
    const filtered = getFilteredSamples();
    if (filtered.length === 0) {
      grid.innerHTML = renderOrganizationEmptyState({
        title: 'No Matching Sample Organizations',
        description: 'Adjust the preview search filter or choose "All Categories".'
      });
      return;
    }
    grid.innerHTML = `<div class="animus-org-grid">${filtered
      .map((org) => renderOrganizationCard(org, { mode: 'discover' }))
      .join('')}</div>`;
  };

  const contentHtml = `
    <section class="animus-welcome-panel">
      <span class="eyebrow">ANIMUS // ORGANIZATION DISCOVERY PREVIEW</span>
      <h1 class="hero-title">Discover Organizations</h1>
      <p class="hero-lead">
        Interactive visual preview of the ANIMUS organization directory, search controls, and join workflow.
        Live directory queries and join requests arrive in Phases 06–07.
      </p>
    </section>

    <div class="demo-disclaimer-bar">
      <strong>UI Preview Only:</strong>
      <span>Filtering operates strictly on 4 local sample cards (0 Firestore queries, no live join requests).</span>
    </div>

    <div class="animus-search-bar" role="search" aria-label="Filter sample organizations">
      <div class="form-field">
        <label class="form-label" for="animus-discover-search">Search Organizations (Preview)</label>
        <input
          id="animus-discover-search"
          type="search"
          class="form-input"
          placeholder="Search sample name or description..."
        />
      </div>
      <div class="form-field">
        <label class="form-label" for="animus-discover-category">Category Filter</label>
        <select id="animus-discover-category" class="form-input">
          ${ANIMUS_DISCOVERY_CATEGORIES.map(
            (cat) => `<option value="${escapeHtml(cat)}">${escapeHtml(cat)}</option>`
          ).join('')}
        </select>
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
    subtitle: 'Discover Organizations Preview',
    contentHtml
  });

  const onInput = (event) => {
    if (event.target.id === 'animus-discover-search') {
      queryText = event.target.value || '';
      renderCards();
    }
  };

  const onChange = (event) => {
    if (event.target.id === 'animus-discover-category') {
      selectedCategory = event.target.value || 'All Categories';
      renderCards();
    }
  };

  const onClick = (event) => {
    const joinBtn = event.target.closest?.('[data-animus-join-preview]');
    if (joinBtn) {
      const orgName = joinBtn.getAttribute('data-animus-join-preview');
      showToast(`Join request preview for "${orgName}" — live invitations & membership arrive in Phase 07.`);
    }
  };

  outlet.addEventListener?.('input', onInput);
  outlet.addEventListener?.('change', onChange);
  outlet.addEventListener?.('click', onClick);

  return () => {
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
            <span class="badge badge-warning">Coming in Phase 06</span>
          </div>
          <p class="card-body">Read-only interface preview of future organization controls (disabled until Phase 06).</p>
          <div class="auth-form">
            <div class="form-field">
              <label class="form-label" for="prev-org-name">Organization Name</label>
              <input id="prev-org-name" class="form-input" value="The Hidden Ones (Sample)" disabled />
            </div>
            <div class="form-field">
              <label class="form-label" for="prev-org-vis">Directory Visibility</label>
              <input id="prev-org-vis" class="form-input" value="Invite-Only / Public Directory (Phase 06)" disabled />
            </div>
          </div>
        </article>
      `;
    }

    // Default: Organization Details tab
    return `
      <article class="card">
        <div class="card-header">
          <h2 class="card-title">Organization Details Preview</h2>
          <span class="badge badge-accent">Blueprint · Phase 06</span>
        </div>
        <p class="card-body">
          Sample organization profile layout showing how metadata, leadership, and linked BROTHERHOOD teams will appear.
        </p>
        <div class="spec-list">
          <div class="spec-row"><span class="spec-key">Sample Name</span><span class="spec-val">The Hidden Ones (Sample)</span></div>
          <div class="spec-row"><span class="spec-key">Category</span><span class="spec-val">Community Hub</span></div>
          <div class="spec-row"><span class="spec-key">Database Target</span><span class="spec-val">project-echo-animus / groups</span></div>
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
        <span class="eyebrow">ANIMUS // ORGANIZATION MANAGEMENT PREVIEW</span>
        <h1 class="hero-title">Organization Management</h1>
        <p class="hero-lead">
          Interface preview covering Details, Members, Activity, and Settings panels. Live CRUD and RBAC arrive in Phases 06–07.
        </p>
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
      subtitle: 'Organization Management Preview',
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
        <a class="btn btn-secondary" href="#/animus/manage">Management Preview</a>
      </div>
    </section>
    ${
      includeActivity
        ? renderOrganizationActivity({ limit: 5, showHeader: true })
        : renderOrganizationEmptyState({
            title: `${title} — Scheduled for ${phase}`,
            description: 'This interface route is prepared in Phase 05 so navigation is complete. Backend Firestore operations will be implemented in the scheduled phase.'
          })
    }
  `;

  return mountAnimusLayout(outlet, {
    activeRoute: route,
    subtitle: title,
    contentHtml
  });
}
