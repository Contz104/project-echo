/**
 * PROJECT ECHO — Phase 01 Foundation Overview View
 *
 * NOTE: The full Main Dashboard with interactive user overview is scheduled for PHASE 02.
 * This Phase 01 view verifies SPA routing, division theme switching, independent Firebase
 * configuration isolation, and Zero-Waste UI/telemetry foundations.
 */

import { DIVISIONS, PLATFORM_INFO, FIREBASE_SPARK_LIMITS } from '../core/divisions.js';
import { getAllProjectConfigStatuses, detectDuplicateProjectIds } from '../firebase/firebase-registry.js';
import { escapeHtml, showToast, confirmAction } from '../core/ui-feedback.js';

export function renderFoundationHome(outlet) {
  const projectStatuses = getAllProjectConfigStatuses();
  const duplicateConflicts = detectDuplicateProjectIds();

  outlet.innerHTML = `
    <div class="echo-container">
      <section class="page-hero">
        <span class="eyebrow">${escapeHtml(PLATFORM_INFO.phase)} &middot; v${escapeHtml(PLATFORM_INFO.version)}</span>
        <h1 class="hero-title">${escapeHtml(PLATFORM_INFO.name)}</h1>
        <p class="hero-lead">
          <em>${escapeHtml(PLATFORM_INFO.tagline)}</em> &mdash; Modular Single-Page Application foundation built by
          <strong>${escapeHtml(PLATFORM_INFO.developer)}</strong> (${escapeHtml(PLATFORM_INFO.studio)}).
          Use the links below to verify hash-based SPA routing, test all five division visual themes,
          and inspect independent Firebase project configuration readiness.
        </p>
        <div class="btn-group">
          <button type="button" class="btn btn-primary" id="btn-test-toast">Test Feedback Toast</button>
          <button type="button" class="btn btn-secondary" id="btn-test-confirm">Test Safe-Delete Dialog</button>
        </div>
      </section>

      <section aria-labelledby="sec-divisions">
        <div class="section-header">
          <h2 id="sec-divisions" class="section-title">Division Theme &amp; Route Foundations</h2>
          <span class="section-meta">5 Independent Divisions &middot; Hash SPA Routing</span>
        </div>

        <div class="grid grid-3">
          ${DIVISIONS.map(
            (div) => `
            <article class="card card-interactive">
              <div class="card-header">
                <h3 class="card-title">${escapeHtml(div.name)}</h3>
                <span class="badge badge-accent">${escapeHtml(div.code)}</span>
              </div>
              <p class="card-body"><strong>${escapeHtml(div.purpose)}</strong> &mdash; ${escapeHtml(div.summary)}</p>
              <div class="spec-list">
                <div class="spec-row">
                  <span class="spec-key">Theme Token</span>
                  <span class="spec-val">${escapeHtml(div.theme)}</span>
                </div>
                <div class="spec-row">
                  <span class="spec-key">Scheduled Build</span>
                  <span class="spec-val">${escapeHtml(div.targetPhases)}</span>
                </div>
              </div>
              <div class="card-footer">
                <span class="mono">#${escapeHtml(div.route)}</span>
                <a class="btn btn-secondary" href="#${escapeHtml(div.route)}">Inspect Theme &rarr;</a>
              </div>
            </article>
          `
          ).join('')}
        </div>
      </section>

      <section class="mt-8" aria-labelledby="sec-firebase">
        <div class="section-header">
          <h2 id="sec-firebase" class="section-title">Independent Firebase Project Registry</h2>
          <span class="section-meta">Zero-Waste Spark Plan (RM0) &middot; Firebase Storage Disabled</span>
        </div>

        ${
          duplicateConflicts.length > 0
            ? `<div class="state-card state-error" role="alert">
                 <h3 class="state-title">Database Isolation Conflict Detected</h3>
                 <p class="state-desc">Duplicate Firebase projectId detected across configurations. Each division must use its own independent Firebase project.</p>
               </div>`
            : ''
        }

        <div class="grid grid-2">
          ${projectStatuses
            .map(
              (proj) => `
              <article class="card">
                <div class="card-header">
                  <h3 class="card-title">${escapeHtml(proj.label)}</h3>
                  <span class="badge ${proj.configured ? 'badge-success' : 'badge-warning'}">
                    ${proj.configured ? 'Configured' : 'Awaiting Setup'}
                  </span>
                </div>
                <div class="spec-list">
                  <div class="spec-row">
                    <span class="spec-key">Isolation Key</span>
                    <span class="spec-val">${escapeHtml(proj.projectKey)}</span>
                  </div>
                  <div class="spec-row">
                    <span class="spec-key">Project ID</span>
                    <span class="spec-val">${escapeHtml(proj.projectIdPreview)}</span>
                  </div>
                  <div class="spec-row">
                    <span class="spec-key">Plan &amp; Storage</span>
                    <span class="spec-val">${escapeHtml(proj.plan)} &middot; Storage: OFF</span>
                  </div>
                </div>
              </article>
            `
            )
            .join('')}
        </div>
      </section>

      <section class="mt-8" aria-labelledby="sec-zerowaste">
        <div class="section-header">
          <h2 id="sec-zerowaste" class="section-title">Spark Plan Free-Tier Guardrails (Per Project)</h2>
          <span class="section-meta">Verified Baseline Quotas &middot; Zero Billing Policy</span>
        </div>
        <div class="card">
          <div class="spec-list">
            <div class="spec-row">
              <span class="spec-key">Cloud Firestore Reads / Day</span>
              <span class="spec-val">${FIREBASE_SPARK_LIMITS.firestoreReadsPerDay.toLocaleString()} max (Hard pagination + client cache enabled)</span>
            </div>
            <div class="spec-row">
              <span class="spec-key">Cloud Firestore Writes / Day</span>
              <span class="spec-val">${FIREBASE_SPARK_LIMITS.firestoreWritesPerDay.toLocaleString()} max (Explicit save &amp; debouncing policy)</span>
            </div>
            <div class="spec-row">
              <span class="spec-key">Cloud Firestore Deletes / Day</span>
              <span class="spec-val">${FIREBASE_SPARK_LIMITS.firestoreDeletesPerDay.toLocaleString()} max (Confirmation dialog required)</span>
            </div>
            <div class="spec-row">
              <span class="spec-key">Stored Data / Network Egress</span>
              <span class="spec-val">${FIREBASE_SPARK_LIMITS.firestoreStoredDataGiB} GiB storage &middot; ${FIREBASE_SPARK_LIMITS.firestoreEgressGiBPerMonth} GiB/month egress</span>
            </div>
            <div class="spec-row">
              <span class="spec-key">Firebase Storage</span>
              <span class="spec-val">STRICTLY DISABLED (Use repo static assets &amp; optimized URLs only)</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  `;

  const onToastClick = () => {
    showToast('PROJECT ECHO Foundation UI Feedback is operational (Zero Firestore reads used).');
  };

  const onConfirmClick = async () => {
    const confirmed = await confirmAction({
      title: 'Verify Safe-Delete Confirmation',
      message: 'This accessible dialog protects Firestore against accidental destructive deletes in Phases 06–17.',
      confirmLabel: 'Confirm Test',
      cancelLabel: 'Cancel'
    });
    showToast(confirmed ? 'Confirmation accepted.' : 'Confirmation cancelled safely.');
  };

  const toastBtn = outlet.querySelector('#btn-test-toast');
  const confirmBtn = outlet.querySelector('#btn-test-confirm');
  toastBtn?.addEventListener('click', onToastClick);
  confirmBtn?.addEventListener('click', onConfirmClick);

  return () => {
    toastBtn?.removeEventListener('click', onToastClick);
    confirmBtn?.removeEventListener('click', onConfirmClick);
  };
}
