/**
 * PROJECT ECHO — Phase 01 Division Route & Theme Verification Shell
 *
 * Clearly communicates that division features belong to Phases 05–17 while
 * verifying that each division loads its own distinct visual identity,
 * isolated Firebase config slot, and planned Firestore collection boundaries.
 */

import { getDivisionById } from '../core/divisions.js';
import { getProjectConfigStatus } from '../firebase/firebase-registry.js';
import { escapeHtml } from '../core/ui-feedback.js';

export function renderDivisionStub(outlet, divisionId) {
  const division = getDivisionById(divisionId);
  if (!division) {
    outlet.innerHTML = '';
    return;
  }

  const fbStatus = getProjectConfigStatus(division.firebaseProjectKey);

  outlet.innerHTML = `
    <div class="echo-container">
      <section class="page-hero">
        <span class="eyebrow">${escapeHtml(division.code)} &middot; THEME FOUNDATION ACTIVE</span>
        <h1 class="hero-title">${escapeHtml(division.name)}</h1>
        <p class="hero-lead">
          <strong>${escapeHtml(division.purpose)}</strong> &mdash; ${escapeHtml(division.summary)}
        </p>
        <div class="btn-group">
          <a class="btn btn-primary" href="#/">Back to Foundation Hub</a>
        </div>
      </section>

      <div class="grid grid-2">
        <article class="card">
          <div class="card-header">
            <h2 class="card-title">Visual Identity Foundation</h2>
            <span class="badge badge-accent">data-theme="${escapeHtml(division.theme)}"</span>
          </div>
          <p class="card-body">${escapeHtml(division.visualIdentity)}</p>
          <div class="spec-list">
            <div class="spec-row">
              <span class="spec-key">Route Path</span>
              <span class="spec-val">#${escapeHtml(division.route)}</span>
            </div>
            <div class="spec-row">
              <span class="spec-key">Target Implementation</span>
              <span class="spec-val">${escapeHtml(division.targetPhases)}</span>
            </div>
            <div class="spec-row">
              <span class="spec-key">Current Status</span>
              <span class="spec-val">Phase 01 Theme &amp; Route Shell Only</span>
            </div>
          </div>
        </article>

        <article class="card">
          <div class="card-header">
            <h2 class="card-title">Isolated Firebase Database</h2>
            <span class="badge ${fbStatus.configured ? 'badge-success' : 'badge-warning'}">
              ${fbStatus.configured ? 'Configured' : 'Awaiting Manual Setup'}
            </span>
          </div>
          <p class="card-body">
            This division connects exclusively to its own independent Firebase project
            (<span class="mono">js/firebase/configs/${escapeHtml(division.firebaseProjectKey)}.config.js</span>).
          </p>
          <div class="spec-list">
            <div class="spec-row">
              <span class="spec-key">Allowed Collections</span>
              <span class="spec-val">${escapeHtml(division.collections.join(', '))}</span>
            </div>
            <div class="spec-row">
              <span class="spec-key">Firebase Storage</span>
              <span class="spec-val">Disabled (RM0 Zero-Waste Policy)</span>
            </div>
            <div class="spec-row">
              <span class="spec-key">Security Rules File</span>
              <span class="spec-val">firestore-rules/${escapeHtml(division.firebaseProjectKey)}.rules</span>
            </div>
          </div>
        </article>
      </div>
    </div>
  `;
}
