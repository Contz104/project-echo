/**
 * PROJECT ECHO — ANIMUS Edit Organization View (#/animus/org/:organizationId/edit) — Phase 06
 * Owner-only editor for permitted fields (name, description, category, visibility, logoURL)
 * with Zero-Waste diff check and safe confirmed organization deletion.
 */

import { mountAnimusLayout } from './animus-layout.js';
import {
  ORGANIZATION_CATEGORIES,
  ORGANIZATION_VISIBILITY,
  buildPermittedOrganizationPatch
} from '../../models/animus.model.js';
import { organizationService } from '../../services/organization-service.js';
import { divisionAuthBridge } from '../../services/division-auth-bridge.js';
import {
  escapeHtml,
  renderLoadingState,
  renderErrorState,
  confirmAction,
  showToast
} from '../../core/ui-feedback.js';

export function renderEditOrganizationView(outlet, { params, router } = {}) {
  const organizationId = params?.organizationId || '';
  let org = null;
  let isBusy = false;
  let disposed = false;
  let layoutCleanup = null;

  const load = async () => {
    layoutCleanup = mountAnimusLayout(outlet, {
      activeRoute: '/animus/organizations',
      subtitle: 'Edit Organization',
      contentHtml: renderLoadingState('Loading Organization...', 'Verifying ownership and retrieving current values.')
    });

    try {
      const animusUser = await divisionAuthBridge.resolveDivisionAuthUser('animus');
      org = await organizationService.fetchOrganizationById(organizationId, { forceRefresh: true });
      if (disposed) return;

      if (!org) {
        layoutCleanup?.();
        layoutCleanup = mountAnimusLayout(outlet, {
          activeRoute: '/animus/organizations',
          subtitle: 'Not Found',
          contentHtml: renderErrorState('Organization Not Found', 'The requested organization does not exist.')
        });
        return;
      }

      if (!animusUser || org.ownerUid !== animusUser.uid) {
        layoutCleanup?.();
        layoutCleanup = mountAnimusLayout(outlet, {
          activeRoute: '/animus/organizations',
          subtitle: 'Owner Access Only',
          contentHtml: renderErrorState(
            'Owner Permission Required',
            'Only the verified owner of this organization may edit or delete it.',
            `<div class="btn-group"><a class="btn btn-primary" href="#/animus/org/${encodeURIComponent(org.organizationId)}">&larr; Back to Details</a></div>`
          )
        });
        return;
      }

      const contentHtml = `
        <section class="animus-welcome-panel">
          <span class="eyebrow">ANIMUS // EDIT ORGANIZATION</span>
          <h1 class="hero-title">Edit: ${escapeHtml(org.name)}</h1>
          <p class="hero-lead">
            Update permitted organization fields. Immutable attributes (Organization ID, Owner UID, Created At) are protected by Firestore Security Rules.
          </p>
        </section>

        <article class="card">
          <div class="card-header">
            <h2 class="card-title">Editable Organization Fields</h2>
            <span class="badge badge-accent">Explicit Save</span>
          </div>

          <div id="org-edit-error" class="auth-banner auth-banner-error" role="alert" hidden></div>

          <form id="org-edit-form" class="auth-form" novalidate>
            <div class="grid grid-2">
              <div class="form-field">
                <label class="form-label" for="edit-org-id">Organization ID (Read-Only)</label>
                <input id="edit-org-id" class="form-input mono" value="${escapeHtml(org.organizationId)}" readonly />
              </div>
              <div class="form-field">
                <label class="form-label" for="edit-org-owner">Owner UID (Immutable)</label>
                <input id="edit-org-owner" class="form-input mono" value="${escapeHtml(org.ownerUid)}" readonly />
              </div>
            </div>

            <div class="form-field">
              <label class="form-label" for="edit-org-name">Organization Name *</label>
              <input id="edit-org-name" type="text" class="form-input" maxlength="60" value="${escapeHtml(org.name)}" required />
              <span class="form-error" id="edit-name-error" aria-live="polite"></span>
            </div>

            <div class="form-field">
              <label class="form-label" for="edit-org-description">Description *</label>
              <textarea id="edit-org-description" class="form-input" rows="4" maxlength="500" required>${escapeHtml(org.description)}</textarea>
              <span class="form-error" id="edit-description-error" aria-live="polite"></span>
            </div>

            <div class="grid grid-2">
              <div class="form-field">
                <label class="form-label" for="edit-org-category">Category *</label>
                <select id="edit-org-category" class="form-input">
                  ${ORGANIZATION_CATEGORIES.map(
                    (cat) => `<option value="${escapeHtml(cat)}" ${org.category === cat ? 'selected' : ''}>${escapeHtml(cat)}</option>`
                  ).join('')}
                </select>
                <span class="form-error" id="edit-category-error" aria-live="polite"></span>
              </div>

              <div class="form-field">
                <label class="form-label" for="edit-org-visibility">Visibility *</label>
                <select id="edit-org-visibility" class="form-input">
                  <option value="${ORGANIZATION_VISIBILITY.PUBLIC}" ${org.visibility === 'PUBLIC' ? 'selected' : ''}>PUBLIC — Visible in Discovery</option>
                  <option value="${ORGANIZATION_VISIBILITY.PRIVATE}" ${org.visibility === 'PRIVATE' ? 'selected' : ''}>PRIVATE — Hidden from Public Discovery</option>
                </select>
                <span class="form-error" id="edit-visibility-error" aria-live="polite"></span>
              </div>
            </div>

            <div class="form-field">
              <label class="form-label" for="edit-org-logoURL">Logo Image URL (Optional)</label>
              <input id="edit-org-logoURL" type="url" class="form-input" maxlength="300" value="${escapeHtml(org.logoURL || '')}" placeholder="https://example.com/logo.png" />
              <span class="form-error" id="edit-logoURL-error" aria-live="polite"></span>
            </div>

            <div class="btn-group">
              <button type="submit" class="btn btn-primary" id="edit-org-save-btn">Save Changes</button>
              <a class="btn btn-secondary" href="#/animus/org/${encodeURIComponent(org.organizationId)}">Cancel</a>
              <button type="button" class="btn btn-secondary" id="edit-org-delete-btn" style="margin-left:auto;border-color:#dc2626;color:#dc2626;">
                Delete Organization
              </button>
            </div>
          </form>
        </article>
      `;

      layoutCleanup?.();
      layoutCleanup = mountAnimusLayout(outlet, {
        activeRoute: '/animus/organizations',
        subtitle: `Edit ${org.name}`,
        contentHtml
      });

      const form = outlet.querySelector?.('#org-edit-form');
      form?.addEventListener('submit', async (event) => {
        event.preventDefault();
        if (isBusy) return;

        const errBox = outlet.querySelector('#org-edit-error');
        const saveBtn = outlet.querySelector('#edit-org-save-btn');
        errBox.hidden = true;
        errBox.textContent = '';

        for (const k of ['name', 'description', 'category', 'visibility', 'logoURL']) {
          const el = outlet.querySelector(`#edit-${k}-error`);
          if (el) el.textContent = '';
        }

        const updates = {
          name: outlet.querySelector('#edit-org-name')?.value,
          description: outlet.querySelector('#edit-org-description')?.value,
          category: outlet.querySelector('#edit-org-category')?.value,
          visibility: outlet.querySelector('#edit-org-visibility')?.value,
          logoURL: outlet.querySelector('#edit-org-logoURL')?.value
        };

        const built = buildPermittedOrganizationPatch(updates);
        if (!built.valid) {
          Object.entries(built.fieldErrors).forEach(([k, msg]) => {
            const el = outlet.querySelector(`#edit-${k}-error`);
            if (el) el.textContent = msg;
          });
          return;
        }

        isBusy = true;
        saveBtn.disabled = true;
        saveBtn.textContent = 'Saving...';

        try {
          const res = await organizationService.updateOrganization(org.organizationId, org, updates);
          if (res.unchanged) {
            showToast('No changes detected — skipped unnecessary Firestore write (Zero-Waste).');
          } else {
            showToast(`Organization "${res.organization.name}" updated.`);
          }
          const dest = `/animus/org/${encodeURIComponent(org.organizationId)}`;
          if (router) router.navigate(dest);
          else window.location.hash = `#${dest}`;
        } catch (err) {
          errBox.textContent = organizationService.mapAnimusDbError(err);
          errBox.hidden = false;
          isBusy = false;
          saveBtn.disabled = false;
          saveBtn.textContent = 'Save Changes';
        }
      });

      outlet.querySelector?.('#edit-org-delete-btn')?.addEventListener('click', async () => {
        if (isBusy) return;
        const confirmed = await confirmAction({
          title: `Delete "${org.name}"?`,
          message: `Permanently delete "${org.name}" (ID: ${org.organizationId})? This cannot be undone.`,
          confirmLabel: 'Permanently Delete',
          cancelLabel: 'Cancel'
        });
        if (!confirmed) return;

        isBusy = true;
        try {
          await organizationService.deleteOrganization(org.organizationId, org);
          showToast(`Organization "${org.name}" deleted.`);
          if (router) router.navigate('/animus');
          else window.location.hash = '#/animus';
        } catch (err) {
          isBusy = false;
          showToast(organizationService.mapAnimusDbError(err));
        }
      });
    } catch (err) {
      if (disposed) return;
      layoutCleanup?.();
      layoutCleanup = mountAnimusLayout(outlet, {
        activeRoute: '/animus/organizations',
        subtitle: 'Edit Error',
        contentHtml: renderErrorState('Unable to Load Organization', organizationService.mapAnimusDbError(err))
      });
    }
  };

  load();

  return () => {
    disposed = true;
    layoutCleanup?.();
  };
}
