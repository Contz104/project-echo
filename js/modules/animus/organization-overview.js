/**
 * PROJECT ECHO — ANIMUS Organization Overview Component (Phase 06 Connected)
 * Displays Total Organizations, Organizations Owned, Organizations Joined, and Pending Invitations.
 * Shows actual owned Firestore counts when connected; never invents membership/invitation stats.
 */

import { ANIMUS_OVERVIEW_METRICS } from './animus-demo.data.js';
import { escapeHtml } from '../../core/ui-feedback.js';

export function renderOrganizationOverview(liveStats = null) {
  const isLive = Boolean(liveStats?.isLive);
  const metrics = isLive
    ? [
        {
          label: 'Total Organizations',
          value: String(liveStats.ownedCount ?? 0),
          note: 'Owned orgs loaded (joined orgs in Phase 07)'
        },
        {
          label: 'Organizations Owned',
          value: String(liveStats.ownedCount ?? 0),
          note: liveStats.fromCache ? 'Measured · From 2m Zero-Waste Cache' : 'Measured · project-echo-animus'
        },
        {
          label: 'Organizations Joined',
          value: 'Phase 07',
          note: 'Membership roster connects in Phase 07'
        },
        {
          label: 'Pending Invitations',
          value: 'Phase 07',
          note: 'Invitation inbox connects in Phase 07'
        }
      ]
    : ANIMUS_OVERVIEW_METRICS;

  return `
    <section aria-labelledby="animus-overview-heading">
      <div class="section-header">
        <h2 id="animus-overview-heading" class="section-title">Organization Overview</h2>
        <span class="section-meta">
          ${isLive ? 'Live ANIMUS Firestore Data · Paginated & Cached' : 'Demo / Unconnected Counters · 0 Live Firestore Queries'}
        </span>
      </div>
      <div class="animus-kpi-grid">
        ${metrics
          .map(
            (metric) => `
          <article class="animus-kpi-card">
            <span class="animus-kpi-label">${escapeHtml(metric.label)}</span>
            <span class="animus-kpi-value">${escapeHtml(metric.value)}</span>
            <span class="animus-kpi-note">${escapeHtml(metric.note)}</span>
          </article>
        `
          )
          .join('')}
      </div>
    </section>
  `;
}
