/**
 * PROJECT ECHO — Persistent Footer & Fan-Project Disclaimer
 */

import { PLATFORM_INFO } from '../core/divisions.js';
import { escapeHtml } from '../core/ui-feedback.js';

export function mountFooter(container) {
  if (!container) return;

  container.innerHTML = `
    <div class="echo-container footer-inner">
      <p class="footer-disclaimer">
        <strong>Fan-Made Non-Commercial Disclaimer:</strong> ${escapeHtml(PLATFORM_INFO.name)} is an independent,
        non-commercial fan project created by ${escapeHtml(PLATFORM_INFO.developer)} (${escapeHtml(PLATFORM_INFO.studio)}).
        It is not affiliated with, endorsed by, or an official product of Ubisoft Entertainment. All interface assets
        and branding on this platform are original creations.
      </p>
      <div class="footer-meta">
        <span>${escapeHtml(PLATFORM_INFO.name)} &mdash; "${escapeHtml(PLATFORM_INFO.tagline)}"</span>
        <span>${escapeHtml(PLATFORM_INFO.phase)} &middot; ${escapeHtml(PLATFORM_INFO.budgetPolicy)}</span>
      </div>
    </div>
  `;
}
