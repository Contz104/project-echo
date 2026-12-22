/**
 * PROJECT ECHO — Settings Placeholder & Local UI Preferences View (#/settings)
 *
 * Clearly distinguishes local-only browser interface preferences (0 Firestore reads/writes)
 * from future cloud-synced Account & Security Settings (Coming Soon).
 */

import { uiPreferencesService } from '../services/ui-preferences.service.js';
import { showToast } from '../core/ui-feedback.js';

export function renderSettingsPlaceholderView(outlet) {
  const render = () => {
    const prefs = uiPreferencesService.getLocalUiPreferences();

    outlet.innerHTML = `
      <div class="echo-container">
        <section class="page-hero">
          <span class="eyebrow">WORKSPACE SETTINGS &middot; PLACEHOLDER &amp; LOCAL PREFERENCES</span>
          <h1 class="hero-title">Settings</h1>
          <p class="hero-lead">
            Adjust local browser interface preferences immediately with zero Firebase reads or writes.
            Advanced account security, password changes, and division settings are scheduled for upcoming phases.
          </p>
          <div class="btn-group">
            <a class="btn btn-primary" href="#/profile">Open My Profile</a>
            <a class="btn btn-secondary" href="#/">&larr; Return to Dashboard</a>
          </div>
        </section>

        <div class="grid grid-2">
          <article class="card">
            <div class="card-header">
              <h2 class="card-title">Local Interface Preferences</h2>
              <span class="badge badge-success">0 Firestore Writes</span>
            </div>
            <p class="card-body">
              Stored locally in your browser only (never sent to Firebase). Changes apply immediately across this device.
            </p>
            <div class="auth-form">
              <label class="checkbox-label">
                <input type="checkbox" id="set-sidebar-collapsed" ${prefs.sidebarCollapsed ? 'checked' : ''} />
                <span>Start with desktop sidebar collapsed (icon rail)</span>
              </label>

              <label class="checkbox-label">
                <input type="checkbox" id="set-compact-density" ${prefs.compactDensity ? 'checked' : ''} />
                <span>Enable compact interface spacing</span>
              </label>

              <div class="form-field">
                <label class="form-label" for="set-theme-behavior">Division Theme Switching</label>
                <select id="set-theme-behavior" class="form-input">
                  <option value="division-auto" ${prefs.themeBehavior === 'division-auto' ? 'selected' : ''}>
                    Auto-Switch Per Division (Recommended — Preserves All 5 Themes)
                  </option>
                  <option value="echo-core-only" ${prefs.themeBehavior === 'echo-core-only' ? 'selected' : ''}>
                    Keep Core Dark &amp; Gold Theme Everywhere
                  </option>
                </select>
              </div>
            </div>
          </article>

          <article class="card">
            <div class="card-header">
              <h2 class="card-title">Account &amp; Security Settings</h2>
              <span class="badge badge-warning">Coming Soon</span>
            </div>
            <p class="card-body">
              The following features are intentionally placeholders in Phase 04 and are not active yet:
            </p>
            <ul class="feature-roadmap-list">
              <li>Password &amp; email update management (Future Auth enhancement)</li>
              <li>Cross-division Option A lazy session management (Phases 05–17)</li>
              <li>Per-division notification delivery toggles (Phases 08–17)</li>
              <li>Privacy &amp; data export tools (Future Release Phase)</li>
            </ul>
          </article>
        </div>
      </div>
    `;
  };

  render();

  const onChange = (event) => {
    const target = event.target;
    if (target.id === 'set-sidebar-collapsed') {
      uiPreferencesService.updateLocalUiPreferences({ sidebarCollapsed: target.checked });
      showToast(`Sidebar ${target.checked ? 'collapsed' : 'expanded'} (saved locally).`);
    } else if (target.id === 'set-compact-density') {
      uiPreferencesService.updateLocalUiPreferences({ compactDensity: target.checked });
      showToast(`Compact spacing ${target.checked ? 'enabled' : 'disabled'} (saved locally).`);
    } else if (target.id === 'set-theme-behavior') {
      uiPreferencesService.updateLocalUiPreferences({ themeBehavior: target.value });
      showToast('Theme preference saved locally (0 Firestore writes).');
    }
  };

  outlet.addEventListener('change', onChange);

  return () => {
    outlet.removeEventListener('change', onChange);
  };
}
