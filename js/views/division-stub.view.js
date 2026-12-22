/**
 * PROJECT ECHO — Phase 02 Division Placeholder View
 *
 * Displays each division's own independent Phase 01 visual theme, identity,
 * current development status, and planned feature roadmap without implementing
 * future phase features or initiating Firebase connections.
 */

import { DIVISIONS, getDivisionById } from '../core/divisions.js';
import { getState } from '../core/store.js';
import { DIVISION_CARD_PROFILES, DIVISION_ICONS } from '../data/dashboard-demo.data.js';
import { escapeHtml } from '../core/ui-feedback.js';

export function renderDivisionStub(outlet, divisionId) {
  const division = getDivisionById(divisionId);
  if (!division) {
    outlet.innerHTML = '';
    return;
  }

  const profile = DIVISION_CARD_PROFILES[division.id];
  const iconSvg = DIVISION_ICONS[division.id] || '';
  const otherDivisions = DIVISIONS.filter((d) => d.id !== division.id);
  const auth = getState().auth;
  const redirectParam = encodeURIComponent(division.route);

  outlet.innerHTML = `
    <div class="echo-container">
      <div class="protected-notice-bar" role="status">
        ${
          auth?.authenticated
            ? `<div>
                 <strong>Authenticated Identity Active</strong> &mdash;
                 Signed in as <span class="mono">${escapeHtml(auth.profile?.displayName || auth.firebaseUser?.email || 'Verified User')}</span>.
                 Division features unlock in ${escapeHtml(division.targetPhases)}.
               </div>
               <a class="btn btn-secondary" href="#/profile">View Identity Profile</a>`
            : `<div>
                 <strong>Protected Division Route (Demo Theme Preview)</strong> &mdash;
                 Sign in will be required for live ${escapeHtml(division.name)} operations in ${escapeHtml(division.targetPhases)}.
               </div>
               <a class="btn btn-primary" href="#/login?redirect=${redirectParam}">Sign In</a>`
        }
      </div>

      <section class="page-hero">
        <div class="division-hero-row">
          <span class="division-hero-icon">${iconSvg}</span>
          <div>
            <span class="eyebrow">${escapeHtml(division.code)} &middot; INDEPENDENT VISUAL THEME ACTIVE</span>
            <h1 class="hero-title">${escapeHtml(division.name)}</h1>
          </div>
        </div>
        <p class="hero-lead">
          <strong>${escapeHtml(profile.shortDesc)}</strong> ${escapeHtml(profile.functionalDesc)}
        </p>
        <div class="btn-group">
          <a class="btn btn-primary" href="#/">&larr; Return to Main Dashboard</a>
          <a class="btn btn-secondary" href="#/docs">View Roadmap &amp; Docs</a>
        </div>
      </section>

      <div class="grid grid-2">
        <article class="card">
          <div class="card-header">
            <h2 class="card-title">Division Status &amp; Identity</h2>
            <span class="badge badge-accent">${escapeHtml(profile.statusLabel)}</span>
          </div>
          <p class="card-body">
            This screen is an intentional Phase 02 division placeholder. No division database
            queries or live Firebase requests are executed here yet.
          </p>
          <div class="spec-list">
            <div class="spec-row">
              <span class="spec-key">Visual Theme</span>
              <span class="spec-val">${escapeHtml(division.visualIdentity)}</span>
            </div>
            <div class="spec-row">
              <span class="spec-key">Active Theme Token</span>
              <span class="spec-val">data-theme="${escapeHtml(division.theme)}"</span>
            </div>
            <div class="spec-row">
              <span class="spec-key">Hash Route</span>
              <span class="spec-val">#${escapeHtml(division.route)}</span>
            </div>
            <div class="spec-row">
              <span class="spec-key">Scheduled Build</span>
              <span class="spec-val">${escapeHtml(division.targetPhases)}</span>
            </div>
          </div>
        </article>

        <article class="card">
          <div class="card-header">
            <h2 class="card-title">Planned Capabilities</h2>
            <span class="badge">Pending Future Phases</span>
          </div>
          <p class="card-body">
            Dedicated independent database collections (<span class="mono">${escapeHtml(division.collections.join(', '))}</span>)
            will power the following capabilities:
          </p>
          <ul class="feature-roadmap-list">
            ${profile.plannedFeatures.map((feat) => `<li>${escapeHtml(feat)}</li>`).join('')}
          </ul>
        </article>
      </div>

      <section class="mt-8" aria-labelledby="switch-division-heading">
        <div class="section-header">
          <h2 id="switch-division-heading" class="section-title">Explore Other Divisions</h2>
          <span class="section-meta">Verify independent theme switching across all 5 divisions</span>
        </div>
        <div class="quick-nav-grid">
          <a class="quick-nav-link" href="#/">
            <span>&larr; Main Dashboard</span>
            <span class="badge">Hub</span>
          </a>
          ${otherDivisions
            .map(
              (other) => `
              <a class="quick-nav-link" href="#${escapeHtml(other.route)}">
                <span>${escapeHtml(other.name)}</span>
                <span class="badge">${escapeHtml(other.code)}</span>
              </a>
            `
            )
            .join('')}
        </div>
      </section>
    </div>
  `;
}
