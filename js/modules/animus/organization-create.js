/**
 * PROJECT ECHO — ANIMUS Create Organization View (#/animus/create) — Phase 06
 * Validates input, requires verified ANIMUS session, assigns authenticated ownerUid
 * automatically, prevents duplicate submissions, and redirects to Organization Details.
 */

import { mountAnimusLayout } from './animus-layout.js';
import { renderAnimusUnlockBanner, bindAnimusUnlockForm } from './animus-session-banner.js';
import { getState } from '../../core/store.js';
import {
  ORGANIZATION_CATEGORIES,
  ORGANIZATION_VISIBILITY,
  validateOrganizationInput
} from '../../models/animus.model.js';
import { organizationService } from '../../services/organization-service.js';
import { divisionAuthBridge } from '../../services/division-auth-bridge.js';
import { escapeHtml, showToast } from '../../core/ui-feedback.js';

export function renderCreateOrganizationView(outlet, { router } = {}) {
  let layoutCleanup = null;
  let unlockCleanup = null;
  let isSubmitting = false;
  let disposed = false;

  const renderState = async () => {
    layoutCleanup?.();
    unlockCleanup?.();

    const auth = getState().auth;
    const animusConfigured = organizationService.isAnimusConfigured();
    const centralSignedIn = Boolean(auth?.authenticated && auth?.firebaseUser);
    let animusUser = null;

    if (animusConfigured && centralSignedIn) {
      try {
        animusUser = await divisionAuthBridge.resolveDivisionAuthUser('animus');
      } catch {
        animusUser = null;
      }
    }

    if (disposed) return;

    let bodyHtml = '';

    if (!animusConfigured) {
      bodyHtml = `
        <div class="auth-banner auth-banner-warning" role="status">
          <strong>ANIMUS Firebase Configuration Missing:</strong> Populate
          <span class="mono">js/firebase/configs/animus.config.js</span> following
          <span class="mono">docs/FIREBASE_SETUP_GUIDE.md</span> to create organizations.
        </div>
      `;
    } else if (!centralSignedIn) {
      bodyHtml = `
        <div class="state-card">
          <span class="eyebrow">AUTHENTICATION REQUIRED</span>
          <h2 class="state-title">Sign In to Create an Organization</h2>
          <p class="state-desc">
            You are currently browsing in Demo Mode. Sign in with your central PROJECT ECHO account
            so ANIMUS can assign verified ownership (<span class="mono">ownerUid</span>).
          </p>
          <div class="btn-group">
            <a class="btn btn-primary" href="#/login?redirect=%2Fanimus%2Fcreate">Sign In</a>
            <a class="btn btn-secondary" href="#/animus">&larr; Back to ANIMUS Dashboard</a>
          </div>
        </div>
      `;
    } else if (!animusUser) {
      bodyHtml = renderAnimusUnlockBanner(auth.firebaseUser.email);
    } else {
      bodyHtml = `
        <article class="card">
          <div class="card-header">
            <h2 class="card-title">New Organization Blueprint</h2>
            <span class="badge badge-accent">project-echo-animus</span>
          </div>

          <div id="org-create-error" class="auth-banner auth-banner-error" role="alert" hidden></div>

          <form id="org-create-form" class="auth-form" novalidate>
            <div class="form-field">
              <label class="form-label" for="org-name">Organization Name *</label>
              <input
                id="org-name"
                name="name"
                type="text"
                class="form-input"
                maxlength="60"
                placeholder="e.g. The Hidden Ones"
                required
              />
              <span class="form-hint">3–60 characters.</span>
              <span class="form-error" id="org-name-error" aria-live="polite"></span>
            </div>

            <div class="form-field">
              <label class="form-label" for="org-description">Description *</label>
              <textarea
                id="org-description"
                name="description"
                class="form-input"
                rows="4"
                maxlength="500"
                placeholder="Describe your organization's mission, community goals, and activities..."
                required
              ></textarea>
              <span class="form-hint">10–500 characters.</span>
              <span class="form-error" id="org-description-error" aria-live="polite"></span>
            </div>

            <div class="grid grid-2">
              <div class="form-field">
                <label class="form-label" for="org-category">Category *</label>
                <select id="org-category" name="category" class="form-input">
                  ${ORGANIZATION_CATEGORIES.map(
                    (cat) => `<option value="${escapeHtml(cat)}">${escapeHtml(cat)}</option>`
                  ).join('')}
                </select>
                <span class="form-error" id="org-category-error" aria-live="polite"></span>
              </div>

              <div class="form-field">
                <label class="form-label" for="org-visibility">Visibility *</label>
                <select id="org-visibility" name="visibility" class="form-input">
                  <option value="${ORGANIZATION_VISIBILITY.PUBLIC}">PUBLIC — Listed in Organization Discovery</option>
                  <option value="${ORGANIZATION_VISIBILITY.PRIVATE}">PRIVATE — Hidden from Public Discovery</option>
                </select>
                <span class="form-error" id="org-visibility-error" aria-live="polite"></span>
              </div>
            </div>

            <div class="form-field">
              <label class="form-label" for="org-logo-url">Optional Logo Image URL</label>
              <input
                id="org-logo-url"
                name="logoURL"
                type="url"
                class="form-input"
                maxlength="300"
                placeholder="https://example.com/logo.png"
              />
              <span class="form-hint">
                Zero-Waste Policy: Firebase Storage is disabled. Provide an https:// URL or leave blank for a geometric initials emblem.
              </span>
              <span class="form-error" id="org-logoURL-error" aria-live="polite"></span>
            </div>

            <div class="btn-group">
              <button type="submit" class="btn btn-primary" id="org-create-submit">Create Organization</button>
              <a class="btn btn-secondary" href="#/animus">Cancel</a>
            </div>
          </form>
        </article>
      `;
    }

    const contentHtml = `
      <section class="animus-welcome-panel">
        <span class="eyebrow">ANIMUS // CREATE ORGANIZATION</span>
        <h1 class="hero-title">Create Organization</h1>
        <p class="hero-lead">
          Register a new organization in <span class="mono">project-echo-animus</span>.
          Your verified Firebase Authentication UID is assigned automatically as the Owner.
        </p>
      </section>
      ${bodyHtml}
    `;

    layoutCleanup = mountAnimusLayout(outlet, {
      activeRoute: '/animus/create',
      subtitle: 'Create Organization',
      contentHtml
    });

    unlockCleanup = bindAnimusUnlockForm(outlet, () => renderState());

    const form = outlet.querySelector?.('#org-create-form');
    if (form) {
      form.addEventListener('submit', async (event) => {
        event.preventDefault();
        if (isSubmitting) return;

        const errBox = outlet.querySelector('#org-create-error');
        const submitBtn = outlet.querySelector('#org-create-submit');
        errBox.hidden = true;
        errBox.textContent = '';

        const fieldKeys = ['name', 'description', 'category', 'visibility', 'logoURL'];
        fieldKeys.forEach((k) => {
          const el = outlet.querySelector(`#org-${k}-error`);
          if (el) el.textContent = '';
        });

        const payload = {
          name: outlet.querySelector('#org-name')?.value,
          description: outlet.querySelector('#org-description')?.value,
          category: outlet.querySelector('#org-category')?.value,
          visibility: outlet.querySelector('#org-visibility')?.value,
          logoURL: outlet.querySelector('#org-logo-url')?.value
        };

        const check = validateOrganizationInput(payload);
        if (!check.valid) {
          Object.entries(check.fieldErrors).forEach(([k, msg]) => {
            const el = outlet.querySelector(`#org-${k}-error`);
            if (el) el.textContent = msg;
          });
          return;
        }

        isSubmitting = true;
        submitBtn.disabled = true;
        submitBtn.textContent = 'Creating Organization...';

        try {
          const created = await organizationService.createOrganization(payload);
          showToast(`Organization "${created.name}" created successfully!`);
          const target = `/animus/org/${encodeURIComponent(created.organizationId)}`;
          if (router) {
            router.navigate(target);
          } else {
            window.location.hash = `#${target}`;
          }
        } catch (err) {
          errBox.textContent = organizationService.mapAnimusDbError(err);
          errBox.hidden = false;
          isSubmitting = false;
          submitBtn.disabled = false;
          submitBtn.textContent = 'Create Organization';
        }
      });
    }
  };

  renderState();

  return () => {
    disposed = true;
    unlockCleanup?.();
    layoutCleanup?.();
  };
}
