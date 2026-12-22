/**
 * PROJECT ECHO — ANIMUS Organization Activity Feed Component (Phase 05)
 * Prepared for Organization Created, New Member Joined, Invitation Received,
 * Member Role Updated, and Organization Updated events using clearly labelled demo entries.
 */

import { ANIMUS_DEMO_ACTIVITY } from './animus-demo.data.js';
import { escapeHtml } from '../../core/ui-feedback.js';

export function renderOrganizationActivity({ limit = 5, showHeader = true } = {}) {
  const records = ANIMUS_DEMO_ACTIVITY.slice(0, limit);

  return `
    <section class="card" aria-labelledby="animus-activity-heading">
      ${
        showHeader
          ? `<div class="card-header">
               <h2 id="animus-activity-heading" class="card-title">Recent Organization Activity</h2>
               <span class="badge badge-accent">Demo Entries</span>
             </div>`
          : ''
      }
      <div class="demo-disclaimer-bar">
        <strong>Demo Activity Feed:</strong>
        <span>Sample event formats for future ANIMUS organization operations &mdash; not real user events.</span>
      </div>
      <ul class="activity-list">
        ${records
          .map(
            (item) => `
          <li class="activity-item">
            <span class="activity-marker" aria-hidden="true"></span>
            <div>
              <span class="activity-type-tag">${escapeHtml(item.type)}</span>
              <div class="activity-title">${escapeHtml(item.title)}</div>
              <div class="activity-meta">${escapeHtml(item.meta)}</div>
            </div>
          </li>
        `
          )
          .join('')}
      </ul>
    </section>
  `;
}
