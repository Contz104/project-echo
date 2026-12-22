/**
 * PROJECT ECHO — Phase 02 Main Dashboard View
 * Central gateway to all five divisions, system configuration overview,
 * development activity examples, and working quick navigation shortcuts.
 *
 * ZERO-WASTE RULE: Zero Firebase SDK calls or live database reads in Phase 02.
 */

import { DIVISIONS, PLATFORM_INFO } from '../core/divisions.js';
import {
  DIVISION_CARD_PROFILES,
  DIVISION_ICONS,
  SYSTEM_OVERVIEW_METRICS,
  DEMO_RECENT_ACTIVITIES,
  QUICK_NAV_SHORTCUTS
} from '../data/dashboard-demo.data.js';
import { escapeHtml } from '../core/ui-feedback.js';

export function renderDashboardView(outlet) {
  outlet.innerHTML = `
    <div class="echo-container">
      <!-- B. Welcome Section with Subtle Digital Memory Synchronization Visual -->
      <section class="welcome-hero" aria-labelledby="welcome-heading">
        <div>
          <span class="eyebrow">${escapeHtml(PLATFORM_INFO.phase)} &middot; CENTRAL ECOSYSTEM GATEWAY</span>
          <h1 id="welcome-heading" class="hero-title">Welcome to PROJECT ECHO.</h1>
          <p class="welcome-tagline">${escapeHtml(PLATFORM_INFO.tagline)}</p>
          <p class="hero-lead">
            Explore memories, connect with organizations, discover historical locations and access
            the knowledge of the Assassin&rsquo;s Creed universe.
          </p>
          <div class="btn-group">
            <a class="btn btn-primary" href="#/animus">Enter ANIMUS</a>
            <a class="btn btn-secondary" href="#/docs">Project Documentation</a>
          </div>
        </div>

        <div class="sync-visual" aria-label="Digital memory synchronization indicator">
          <div class="sync-ring-wrap">
            <svg class="sync-ring-svg" viewBox="0 0 128 128" fill="none" aria-hidden="true">
              <circle class="sync-ring-outer" cx="64" cy="64" r="56" stroke="#C9A227" stroke-opacity="0.4" stroke-width="1.5" stroke-dasharray="14 8" />
              <circle class="sync-ring-inner" cx="64" cy="64" r="42" stroke="#9B1C31" stroke-opacity="0.7" stroke-width="2" stroke-dasharray="22 10" />
              <polygon points="64,22 98,64 64,106 30,64" stroke="#C9A227" stroke-opacity="0.55" stroke-width="1.5" />
              <polygon class="sync-core-pulse" points="64,38 82,74 64,65 46,74" fill="#C9A227" />
              <circle cx="64" cy="64" r="4" fill="#F5F5F5" />
            </svg>
          </div>
          <div class="sync-readout">MEMORY SYNC: STANDBY &middot; DEMO SHELL</div>
        </div>
      </section>

      <!-- C. Five Distinctive Division Cards -->
      <section aria-labelledby="divisions-heading">
        <div class="section-header">
          <h2 id="divisions-heading" class="section-title">Five Main Divisions</h2>
          <span class="section-meta">Select a division to preview its independent visual identity</span>
        </div>

        <div class="division-grid">
          ${DIVISIONS.map((div) => {
            const profile = DIVISION_CARD_PROFILES[div.id];
            const iconSvg = DIVISION_ICONS[div.id] || '';
            return `
              <a
                href="#${escapeHtml(div.route)}"
                class="division-card division-card--${escapeHtml(div.id)}"
                aria-label="Enter ${escapeHtml(div.name)} — ${escapeHtml(profile.shortDesc)}"
              >
                <div class="division-card-top">
                  <span class="division-icon-box">${iconSvg}</span>
                  <span class="division-status-pill">${escapeHtml(profile.statusLabel)}</span>
                </div>
                <div>
                  <h3 class="division-card-title">${escapeHtml(div.name)}</h3>
                  <p class="division-card-purpose">${escapeHtml(profile.shortDesc)}</p>
                </div>
                <p class="division-card-desc">${escapeHtml(profile.functionalDesc)}</p>
                <div class="division-card-footer">
                  <span class="division-route-tag">#${escapeHtml(div.route)}</span>
                  <span class="division-enter-cta">Enter Division &rarr;</span>
                </div>
              </a>
            `;
          }).join('')}
        </div>
      </section>

      <!-- D. System Overview -->
      <section class="mt-8" aria-labelledby="overview-heading">
        <div class="section-header">
          <h2 id="overview-heading" class="section-title">System Overview</h2>
          <span class="section-meta">Project Configuration Info &middot; Not Live Firebase Measurements</span>
        </div>

        <div class="metrics-grid">
          ${SYSTEM_OVERVIEW_METRICS.map(
            (metric) => `
            <article class="metric-card">
              <span class="metric-label">${escapeHtml(metric.label)}</span>
              <span class="metric-value">${escapeHtml(metric.value)}</span>
              <span class="metric-note">${escapeHtml(metric.note)}</span>
            </article>
          `
          ).join('')}
        </div>
      </section>

      <!-- E. Recent Activity & F. Quick Navigation -->
      <section class="mt-8 dashboard-lower-grid" aria-label="Activity examples and quick navigation">
        <div class="card">
          <div class="card-header">
            <h2 class="card-title">Recent Activity</h2>
            <span class="badge badge-accent">Development Examples</span>
          </div>
          <div class="demo-disclaimer-bar">
            <span>Sample / Demo Feed:</span>
            <span>Static development milestones only &mdash; no live user activity or Firestore reads.</span>
          </div>
          <ul class="activity-list">
            ${DEMO_RECENT_ACTIVITIES.map(
              (item) => `
              <li class="activity-item">
                <span class="activity-marker" aria-hidden="true"></span>
                <div>
                  <div class="activity-title">${escapeHtml(item.title)}</div>
                  <div class="activity-meta">${escapeHtml(item.meta)}</div>
                </div>
              </li>
            `
            ).join('')}
          </ul>
        </div>

        <div class="card">
          <div class="card-header">
            <h2 class="card-title">Quick Navigation</h2>
            <span class="badge">7 Shortcuts</span>
          </div>
          <p class="card-body">
            Jump directly to any division placeholder route or inspect PROJECT ECHO documentation.
          </p>
          <div class="quick-nav-grid">
            ${QUICK_NAV_SHORTCUTS.map(
              (shortcut) => `
              <a class="quick-nav-link" href="#${escapeHtml(shortcut.route)}">
                <span>${escapeHtml(shortcut.label)}</span>
                <span class="badge">${escapeHtml(shortcut.tag)}</span>
              </a>
            `
            ).join('')}
          </div>
        </div>
      </section>
    </div>
  `;
}
