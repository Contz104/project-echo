/**
 * PROJECT ECHO — Upgraded User Profile Management Module (#/profile) — Phase 04
 *
 * Sections:
 * 1. Account Information (Read-only Firebase-verified fields: Username, Display Name, Email, UID, Created, Status)
 * 2. Profile Preferences (Clearly separates Firebase-Stored fields vs Local Browser Interface Preferences)
 * 3. Account Actions (Edit Profile, Save Changes, Cancel Changes, Logout)
 *
 * Security & Zero-Waste Policy:
 * - Never allows editing UID, administrative privileges, or account security status.
 * - Zero Firebase Storage uploads; validated https:// avatarURL or initials emblem only.
 * - Zero Firestore writes for local UI preferences; diff-check skips unchanged cloud saves.
 */

import { authService } from '../../services/auth-service.js';
import { identityProfileService } from '../../services/identity-service.js';
import { sessionService } from '../../services/session-service.js';
import { uiPreferencesService } from '../../services/ui-preferences.service.js';
import {
  ACCOUNT_STATUS,
  DEFAULT_USER_PREFERENCES,
  buildPermittedProfilePatch
} from '../../models/identity.model.js';
import { renderAvatar, renderBadge } from '../../components/ui-components.js';
import { escapeHtml, showToast, confirmAction } from '../../core/ui-feedback.js';

function formatReadableDate(isoOrDate) {
  if (!isoOrDate) return 'Not available';
  const parsed = new Date(isoOrDate);
  if (Number.isNaN(parsed.getTime())) return String(isoOrDate);
  return parsed.toLocaleString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

export function renderProfileView(outlet, { router } = {}) {
  let isEditing = false;

  const render = () => {
    const authState = sessionService.getAuthState();
    const fbUser = authState.firebaseUser;
    const profile = authState.profile;
    const localPrefs = uiPreferencesService.getLocalUiPreferences();

    if (!authState.authenticated || !fbUser) {
      outlet.innerHTML = `
        <div class="echo-container">
          <div class="state-card">
            <span class="eyebrow">PROTECTED ROUTE</span>
            <h1 class="state-title">Sign In Required</h1>
            <p class="state-desc">Please sign in with your PROJECT ECHO account to view your identity profile.</p>
            <div class="btn-group">
              <a class="btn btn-primary" href="#/login?redirect=%2Fprofile">Sign In</a>
              <a class="btn btn-secondary" href="#/">Return to Main Dashboard</a>
            </div>
          </div>
        </div>
      `;
      return;
    }

    const displayName = profile?.displayName || fbUser.displayName || 'PROJECT ECHO User';
    const username = profile?.username || '(pending Firestore profile)';
    const email = profile?.email || fbUser.email || '';
    const avatarURL = profile?.avatarURL || '';
    const accountStatus = profile?.accountStatus || ACCOUNT_STATUS.ACTIVE;
    const createdAt = profile?.createdAt || fbUser.createdAt;
    const lastLoginAt = profile?.lastLoginAt || fbUser.lastSignInTime;
    const cloudPrefs = { ...DEFAULT_USER_PREFERENCES, ...(profile?.preferences || {}) };

    outlet.innerHTML = `
      <div class="echo-container">
        <section class="page-hero">
          <span class="eyebrow">ECHO IDENTITY &middot; VERIFIED ACCOUNT PROFILE</span>
          <div class="profile-identity-head">
            ${renderAvatar({ displayName, avatarURL, size: 'lg', id: 'profile-avatar-preview' })}
            <div>
              <h1 class="hero-title">${escapeHtml(displayName)}</h1>
              <p class="hero-lead">
                <span class="mono">@${escapeHtml(username)}</span> &middot;
                ${renderBadge({ label: `Status: ${accountStatus}`, variant: 'success' })}
                ${
                  fbUser.emailVerified
                    ? renderBadge({ label: 'Email Verified', variant: 'accent' })
                    : renderBadge({ label: 'Email Unverified', variant: 'warning' })
                }
              </p>
            </div>
          </div>
          <div class="btn-group">
            ${
              !isEditing
                ? `<button type="button" class="btn btn-primary" id="profile-enter-edit" ${profile ? '' : 'disabled'}>Edit Profile</button>`
                : ''
            }
            <a class="btn btn-secondary" href="#/">&larr; Main Dashboard</a>
            <button type="button" class="btn btn-secondary" id="profile-logout-btn">Log Out</button>
          </div>
        </section>

        ${
          authState.error
            ? `<div class="auth-banner auth-banner-warning" role="status">${escapeHtml(authState.error)}</div>`
            : ''
        }

        <div class="profile-grid">
          <!-- Section 1: Account Information (Firebase Read-Only / Protected) -->
          <article class="card">
            <div class="card-header">
              <h2 class="card-title">Account Information</h2>
              ${renderBadge({ label: 'Firebase · Protected', variant: 'default' })}
            </div>
            <p class="card-body">
              Core identity attributes stored in Firebase Authentication &amp; Cloud Firestore (<span class="mono">users/{uid}</span>).
              UID, administrative permissions, and security status cannot be modified from client code.
            </p>
            <div class="spec-list">
              <div class="spec-row">
                <span class="spec-key">Username</span>
                <span class="spec-val">@${escapeHtml(username)}</span>
              </div>
              <div class="spec-row">
                <span class="spec-key">Display Name</span>
                <span class="spec-val">${escapeHtml(displayName)}</span>
              </div>
              <div class="spec-row">
                <span class="spec-key">Email Address</span>
                <span class="spec-val">${escapeHtml(email)}</span>
              </div>
              <div class="spec-row">
                <span class="spec-key">Unique User ID (UID)</span>
                <span class="spec-val">${escapeHtml(fbUser.uid)}</span>
              </div>
              <div class="spec-row">
                <span class="spec-key">Account Creation Date</span>
                <span class="spec-val">${escapeHtml(formatReadableDate(createdAt))}</span>
              </div>
              <div class="spec-row">
                <span class="spec-key">Account Status</span>
                <span class="spec-val">${escapeHtml(accountStatus)}</span>
              </div>
              <div class="spec-row">
                <span class="spec-key">Last Sign-In</span>
                <span class="spec-val">${escapeHtml(formatReadableDate(lastLoginAt))}</span>
              </div>
            </div>
          </article>

          <!-- Section 2 & 3: Profile Preferences & Account Actions -->
          <div class="grid">
            <article class="card">
              <div class="card-header">
                <h2 class="card-title">Firebase Profile Settings</h2>
                ${renderBadge({ label: isEditing ? 'Editing Mode' : 'Stored in Firebase', variant: 'accent' })}
              </div>

              <div id="profile-save-error" class="auth-banner auth-banner-error" role="alert" hidden></div>
              <div id="profile-save-success" class="auth-banner auth-banner-success" role="status" hidden></div>

              <form id="profile-edit-form" class="auth-form" novalidate>
                <div class="form-field">
                  <label class="form-label" for="prof-display-name">Preferred Display Name</label>
                  <input
                    id="prof-display-name"
                    name="displayName"
                    type="text"
                    class="form-input"
                    value="${escapeHtml(displayName)}"
                    ${isEditing ? '' : 'disabled'}
                    required
                  />
                  <span class="form-error" id="prof-displayName-error" aria-live="polite"></span>
                </div>

                <div class="form-field">
                  <label class="form-label" for="prof-avatar-url">External Avatar URL (Optional)</label>
                  <input
                    id="prof-avatar-url"
                    name="avatarURL"
                    type="url"
                    class="form-input"
                    value="${escapeHtml(avatarURL)}"
                    placeholder="https://example.com/avatar.png"
                    ${isEditing ? '' : 'disabled'}
                  />
                  <span class="form-hint">
                    Firebase Storage uploads are disabled (RM0 Zero-Waste). Use an https:// URL or leave blank for initials.
                  </span>
                  <span class="form-error" id="prof-avatarURL-error" aria-live="polite"></span>
                </div>

                <div class="form-field">
                  <span class="form-label">Firebase Notification Preference</span>
                  <label class="checkbox-label">
                    <input
                      type="checkbox"
                      id="prof-pref-emails"
                      ${cloudPrefs.emailNotifications ? 'checked' : ''}
                      ${isEditing ? '' : 'disabled'}
                    />
                    <span>Allow future platform announcement notifications</span>
                  </label>
                </div>

                <div class="btn-group">
                  ${
                    isEditing
                      ? `<button type="submit" class="btn btn-primary" id="profile-save-btn">Save Changes</button>
                         <button type="button" class="btn btn-secondary" id="profile-cancel-edit">Cancel Changes</button>`
                      : `<button type="button" class="btn btn-primary" id="profile-inline-edit" ${profile ? '' : 'disabled'}>Edit Profile</button>`
                  }
                </div>
              </form>
            </article>

            <!-- Clearly Separated Local Interface Preferences (0 Firestore Reads/Writes) -->
            <article class="card">
              <div class="card-header">
                <h2 class="card-title">Local Interface Preferences</h2>
                ${renderBadge({ label: 'Browser Local · 0 Firestore Writes', variant: 'success' })}
              </div>
              <p class="card-body">
                These UI preferences stay strictly on this browser and never consume Cloud Firestore quota.
              </p>
              <div class="auth-form">
                <div class="form-field">
                  <label class="form-label" for="prof-local-theme">Interface Theme Preference</label>
                  <select id="prof-local-theme" class="form-input">
                    <option value="division-auto" ${localPrefs.themeBehavior === 'division-auto' ? 'selected' : ''}>
                      Auto-Switch Division Themes (Recommended)
                    </option>
                    <option value="echo-core-only" ${localPrefs.themeBehavior === 'echo-core-only' ? 'selected' : ''}>
                      Keep Core Black &amp; Gold Everywhere
                    </option>
                  </select>
                </div>
                <label class="checkbox-label">
                  <input type="checkbox" id="prof-local-compact" ${localPrefs.compactDensity ? 'checked' : ''} />
                  <span>Compact layout spacing (local device only)</span>
                </label>
              </div>
            </article>
          </div>
        </div>
      </div>
    `;
  };

  render();

  const onClick = async (event) => {
    if (event.target.closest('#profile-enter-edit') || event.target.closest('#profile-inline-edit')) {
      isEditing = true;
      render();
      outlet.querySelector('#prof-display-name')?.focus();
      return;
    }

    if (event.target.closest('#profile-cancel-edit')) {
      isEditing = false;
      render();
      showToast('Profile edits cancelled.');
      return;
    }

    if (event.target.closest('#profile-logout-btn')) {
      const confirmed = await confirmAction({
        title: 'Log Out of PROJECT ECHO',
        message: 'Are you sure you want to sign out of your current session?',
        confirmLabel: 'Log Out',
        cancelLabel: 'Cancel'
      });
      if (!confirmed) return;

      try {
        await authService.logoutAccount();
        showToast('You have been logged out.');
        if (router) {
          router.navigate('/');
        } else {
          window.location.hash = '#/';
        }
      } catch (err) {
        showToast(authService.mapAuthError(err));
      }
    }
  };

  const onChange = (event) => {
    const target = event.target;
    if (target.id === 'prof-local-theme') {
      uiPreferencesService.updateLocalUiPreferences({ themeBehavior: target.value });
      showToast('Interface theme preference saved locally (0 Firestore writes).');
    } else if (target.id === 'prof-local-compact') {
      uiPreferencesService.updateLocalUiPreferences({ compactDensity: target.checked });
      showToast(`Compact spacing ${target.checked ? 'enabled' : 'disabled'} locally.`);
    }
  };

  const onSubmit = async (event) => {
    if (event.target.id !== 'profile-edit-form') return;
    event.preventDefault();

    const authState = sessionService.getAuthState();
    const fbUser = authState.firebaseUser;
    const profile = authState.profile;
    if (!fbUser) return;

    const displayNameInput = outlet.querySelector('#prof-display-name');
    const avatarUrlInput = outlet.querySelector('#prof-avatar-url');
    const prefEmailsInput = outlet.querySelector('#prof-pref-emails');
    const saveBtn = outlet.querySelector('#profile-save-btn');
    const saveErrorBox = outlet.querySelector('#profile-save-error');
    const saveSuccessBox = outlet.querySelector('#profile-save-success');
    const displayNameErr = outlet.querySelector('#prof-displayName-error');
    const avatarUrlErr = outlet.querySelector('#prof-avatarURL-error');

    saveErrorBox.hidden = true;
    saveSuccessBox.hidden = true;
    displayNameErr.textContent = '';
    avatarUrlErr.textContent = '';

    const candidate = {
      displayName: displayNameInput.value,
      avatarURL: avatarUrlInput.value,
      preferences: {
        themeMode: uiPreferencesService.getLocalUiPreferences().themeBehavior,
        emailNotifications: Boolean(prefEmailsInput?.checked),
        compactMode: uiPreferencesService.getLocalUiPreferences().compactDensity
      }
    };

    const validated = buildPermittedProfilePatch(candidate);
    if (!validated.valid) {
      if (validated.errors.displayName) displayNameErr.textContent = validated.errors.displayName;
      if (validated.errors.avatarURL) avatarUrlErr.textContent = validated.errors.avatarURL;
      return;
    }

    if (saveBtn) {
      saveBtn.disabled = true;
      saveBtn.textContent = 'Saving...';
    }

    try {
      const result = await identityProfileService.updateOwnProfile(fbUser.uid, profile, candidate);
      if (result.unchanged) {
        isEditing = false;
        render();
        showToast('No changes detected — skipped unnecessary Firestore write (Zero-Waste).');
      } else {
        sessionService.setLocalProfileSnapshot(result.profile);
        isEditing = false;
        render();
        showToast('Profile saved to Firebase successfully.');
      }
    } catch (err) {
      if (saveErrorBox) {
        saveErrorBox.textContent = authService.mapAuthError(err);
        saveErrorBox.hidden = false;
      }
      if (saveBtn) {
        saveBtn.disabled = false;
        saveBtn.textContent = 'Save Changes';
      }
    }
  };

  outlet.addEventListener?.('click', onClick);
  outlet.addEventListener?.('change', onChange);
  outlet.addEventListener?.('submit', onSubmit);

  return () => {
    outlet.removeEventListener?.('click', onClick);
    outlet.removeEventListener?.('change', onChange);
    outlet.removeEventListener?.('submit', onSubmit);
  };
}
