/**
 * PROJECT ECHO — Project Documentation Hub View (#/docs)
 * Supports the Quick Navigation "Project Documentation" shortcut cleanly inside the SPA.
 * Zero Firebase reads; links directly to repository Markdown documentation.
 */

import { PROJECT_DOCS_LIST } from '../data/dashboard-demo.data.js';
import { escapeHtml } from '../core/ui-feedback.js';

const GITHUB_DOCS_BASE = 'https://github.com/Contz104/project-echo/blob/main/';

export function renderDocsHubView(outlet) {
  outlet.innerHTML = `
    <div class="echo-container">
      <section class="page-hero">
        <span class="eyebrow">DOCUMENTATION HUB &middot; RM0 ZERO-WASTE ARCHITECTURE</span>
        <h1 class="hero-title">PROJECT ECHO Documentation</h1>
        <p class="hero-lead">
          Browse architecture specifications, the 20-phase development roadmap, security rules,
          resource optimization guidelines, and the 20-step Bahasa Melayu Firebase setup guide.
        </p>
        <div class="btn-group">
          <a class="btn btn-primary" href="#/">&larr; Return to Main Dashboard</a>
          <a class="btn btn-secondary" href="#/foundation">Phase 01 Foundation Diagnostics</a>
        </div>
      </section>

      <div class="grid grid-2">
        ${PROJECT_DOCS_LIST.map(
          (doc) => `
          <article class="card card-interactive">
            <div class="card-header">
              <h2 class="card-title">${escapeHtml(doc.title)}</h2>
              <span class="badge badge-accent">Markdown</span>
            </div>
            <p class="card-body">${escapeHtml(doc.desc)}</p>
            <div class="card-footer">
              <span class="mono">${escapeHtml(doc.file)}</span>
              <a
                class="btn btn-secondary"
                href="${escapeHtml(GITHUB_DOCS_BASE + doc.file)}"
                target="_blank"
                rel="noopener noreferrer"
              >
                Open on GitHub &rarr;
              </a>
            </div>
          </article>
        `
        ).join('')}
      </div>
    </div>
  `;
}
