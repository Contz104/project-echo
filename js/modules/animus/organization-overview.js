/**
 * PROJECT ECHO — ANIMUS Organization Overview Component (Phase 05)
 * Displays Total Organizations, Owned, Joined, and Pending Invitations.
 * Shows honest 0 counts with clear Phase 06/07 notices (never fakes live stats).
 */

import { ANIMUS_OVERVIEW_METRICS } from './animus-demo.data.js';
import { escapeHtml } from '../../core/ui-feedback.js';

export function renderOrganizationOverview() {
  return `
    <section aria-labelledby="animus-overview-heading">
      <div class="section-header">
        <h2 id="animus-overview-heading" class="section-title">Organization Overview</h2>
        <span class="section-meta">Phase 05 Interface Counters &middot; 0 Live Firestore Queries</span>
      </div>
      <div class="animus-kpi-grid">
        ${ANIMUS_OVERVIEW_METRICS.map(
          (metric) => `
          <article class="animus-kpi-card">
            <span class="animus-kpi-label">${escapeHtml(metric.label)}</span>
            <span class="animus-kpi-value">${escapeHtml(metric.value)}</span>
            <span class="animus-kpi-note">${escapeHtml(metric.note)}</span>
          </article>
        `
        ).join('')}
      </div>
    </section>
  `;
}
