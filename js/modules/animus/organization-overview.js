/**
 * PROJECT ECHO — ANIMUS Organization Overview Component (Phase 06 Connected)
 * Displays Total Organizations, Organizations Owned, Organizations Joined, and Pending Invitations.
 * Shows actual owned Firestore counts when connected; never invents membership/invitation stats.
 */

import { ANIMUS_OVERVIEW_METRICS } from './animus-demo.data.js';
import { escapeHtml } from '../../core/ui-feedback.js';

export function renderOrganizationOverview(liveStats = null) {
  const isLive = Boolean(liveStats?.isLive);
  const owned = Number(liveStats?.ownedCount ?? 0);
  const joined = Number(liveStats?.joinedCount ?? 0);
  const pendingInv = Number(liveStats?.pendingInvitationsCount ?? 0);
  const total = owned + joined;

  const metrics = isLive
    ? [
        {
          label: 'Total Organizations',
          value: String(total),
          note: 'Owned + Joined in project-echo-animus'
        },
        {
          label: 'Organizations Owned',
          value: String(owned),
          note: liveStats.fromCache ? 'Measured · 2m Zero-Waste Cache' : 'Measured · project-echo-animus'
        },
        {
          label: 'Organizations Joined',
          value: String(joined),
          note: 'Accepted invitations (Member/Mod/Admin)'
        },
        {
          label: 'Pending Invitations',
          value: String(pendingInv),
          note: 'Synced with Global Notification Center'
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
