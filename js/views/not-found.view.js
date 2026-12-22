/**
 * PROJECT ECHO — 404 Not Found Route View
 */

import { escapeHtml } from '../core/ui-feedback.js';

export function renderNotFound(outlet, { path }) {
  outlet.innerHTML = `
    <div class="echo-container">
      <div class="state-card">
        <span class="eyebrow">SYNCHRONIZATION ERROR 404</span>
        <h1 class="state-title">Memory Fragment Not Found</h1>
        <p class="state-desc">
          The requested route <span class="mono">#${escapeHtml(path)}</span> does not exist in PROJECT ECHO.
        </p>
        <div class="btn-group">
          <a class="btn btn-primary" href="#/">Return to Main Dashboard</a>
        </div>
      </div>
    </div>
  `;
}
