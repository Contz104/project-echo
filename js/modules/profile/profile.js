/**
 * PROJECT ECHO — User Profile Module (#/profile)
 * Displays verified central user identity (users/{uid}), allows editing ONLY permitted fields
 * (displayName, external https:// avatarURL, preferences), and provides secure Logout.
 *
 * Security & Zero-Waste Policy:
 * - Read-only fields: UID, Username, Email, Account Status, Account Creation Date.
 * - No Firebase Storage avatar uploads (validated external https:// URL or initials avatar only).
 * - Explicit Save action with Zero-Waste diff check.
 */

import { authService } from '../../services/auth-service.js';
import { identityProfileService } from '../../services/identity-service.js';
import { sessionService } from '../../services/session-service.js';
import {
  ACCOUNT_STATUS,
  DEFAULT_USER_PREFERENCES,
  buildPermittedProfilePatch,
  getInitialsFromName
} from '../../models/identity.model.js';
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
  const authState = sessionService.getAuthState();
  const fbUser = authState.firebaseUser;
  const profile = authState.profile;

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
  const preferences = { ...DEFAULT_USER_PREFERENCES, ...(profile?.preferences || {}) };
  const initials = getInitialsFromName(displayName);

  outlet.innerHTML = `
    <div class="echo-container">
      <section class="page-hero">
        <span class="eyebrow">ECHO IDENTITY &middot; VERIFIED ACCOUNT PROFILE</span>
        <div class="profile-identity-head">
          <div class="profile-avatar-lg" id="profile-avatar-preview">
            ${
              avatarURL
                ? `<img src="${escapeHtml(avatarURL)}" alt="${escapeHtml(displayName)} avatar" />`
                : escapeHtml(initials)
            }
          </div>
          <div>
            <h1 class="hero-title">${escapeHtml(displayName)}</h1>
            <p class="hero-lead">
              <span class="mono">@${escapeHtml(username)}</span> &middot;
              <span class="badge badge-success">Status: ${escapeHtml(accountStatus)}</span>
              ${
                fbUser.emailVerified
                  ? '<span class="badge badge-accent">Email Verified</span>'
                  : '<span class="badge badge-warning">Email Unverified</span>'
              }
            </p>
          </div>
        </div>
        <div class="btn-group">
          <a class="btn btn-secondary" href="#/">&larr; Main Dashboard</a>
          <button type="button" class="btn btn-primary" id="profile-logout-btn">Log Out</button>
        </div>
      </section>

      ${
        authState.error
          ? `<div class="auth-banner auth-banner-warning" role="status">${escapeHtml(authState.error)}</div>`
          : ''
      }

      <div class="profile-grid">
        <!-- Read-Only Verified Identity Metadata -->
        <article class="card">
          <div class="card-header">
            <h2 class="card-title">Central Identity Record</h2>
            <span class="badge">Protected Fields</span>
          </div>
          <p class="card-body">
            These core identity attributes are managed by Firebase Authentication and protected by Firestore Security Rules. They cannot be altered through client forms.
          </p>
          <div class="spec-list">
            <div class="spec-row">
              <span class="spec-key">Firebase UID</span>
              <span class="spec-val">${escapeHtml(fbUser.uid)}</span>
            </div>
            <div class="spec-row">
              <span class="spec-key">Username</span>
              <span class="spec-val">@${escapeHtml(username)}</span>
            </div>
            <div class="spec-row">
              <span class="spec-key">Email Address</span>
              <span class="spec-val">${escapeHtml(email)}</span>
            </div>
            <div class="spec-row">
              <span class="spec-key">Account Status</span>
              <span class="spec-val">${escapeHtml(accountStatus)}</span>
            </div>
            <div class="spec-row">
              <span class="spec-key">Account Created</span>
              <span class="spec-val">${escapeHtml(formatReadableDate(createdAt))}</span>
            </div>
            <div class="spec-row">
              <span class="spec-key">Last Login</span>
              <span class="spec-val">${escapeHtml(formatReadableDate(lastLoginAt))}</span>
            </div>
          </div>
        </article>

        <!-- Editable Permitted Profile Fields -->
        <article class="card">
          <div class="card-header">
            <h2 class="card-title">Edit Profile</h2>
            <span class="badge badge-accent">Explicit Save</span>
          </div>

          <div id="profile-save-error" class="auth-banner auth-banner-error" role="alert" hidden></div>
          <div id="profile-save-success" class="auth-banner auth-banner-success" role="status" hidden></div>

          <form id="profile-edit-form" class="auth-form" novalidate>
            <div class="form-field">
              <label class="form-label" for="prof-display-name">Display Name</label>
              <input
                id="prof-display-name"
                name="displayName"
                type="text"
                class="form-input"
                value="${escapeHtml(displayName)}"
                required
              />
              <span class="form-error" id="prof-displayName-error" aria-live="polite"></span>
            </div>

            <div class="form-field">
              <label class="form-label" for="prof-avatar-url">External Avatar Image URL (Optional)</label>
              <input
                id="prof-avatar-url"
                name="avatarURL"
                type="url"
                class="form-input"
                value="${escapeHtml(avatarURL)}"
                placeholder="https://example.com/avatar.png"
              />
              <span class="form-hint">
                Zero-Waste Policy: Firebase Storage uploads are disabled. Provide a clean https:// URL or leave blank for your initials emblem.
              </span>
              <span class="form-error" id="prof-avatarURL-error" aria-live="polite"></span>
            </div>

            <div class="form-field">
              <span class="form-label">Profile Preferences</span>
              <label class="checkbox-label">
                <input
                  type="checkbox"
                  id="prof-pref-emails"
                  ${preferences.emailNotifications ? 'checked' : ''}
                />
                <span>Receive platform announcement updates (Preference)</span>
              </label>
              <label class="checkbox-label">
                <input
                  type="checkbox"
                  id="prof-pref-compact"
                  ${preferences.compactMode ? 'checked' : ''}
                />
                <span>Compact dashboard spacing preference</span>
              </label>
            </div>

            <button
              type="submit"
              class="btn btn-primary"
              id="profile-save-btn"
              ${profile ? '' : 'disabled'}
            >
              Save Profile Changes
            </button>
          </form>
        </article>
      </div>
    </div>
  `;

  const editForm = outlet.querySelector('#profile-edit-form');
  const displayNameInput = outlet.querySelector('#prof-display-name');
  const avatarUrlInput = outlet.querySelector('#prof-avatar-url');
  const prefEmailsInput = outlet.querySelector('#prof-pref-emails');
  const prefCompactInput = outlet.querySelector('#prof-pref-compact');
  const saveBtn = outlet.querySelector('#profile-save-btn');
  const logoutBtn = outlet.querySelector('#profile-logout-btn');
  const saveErrorBox = outlet.querySelector('#profile-save-error');
  const saveSuccessBox = outlet.querySelector('#profile-save-success');
  const displayNameErr = outlet.querySelector('#prof-displayName-error');
  const avatarUrlErr = outlet.querySelector('#prof-avatarURL-error');

  const onSave = async (event) => {
    event.preventDefault();
    saveErrorBox.hidden = true;
    saveSuccessBox.hidden = true;
    displayNameErr.textContent = '';
    avatarUrlErr.textContent = '';

    const candidate = {
      displayName: displayNameInput.value,
      avatarURL: avatarUrlInput.value,
      preferences: {
        themeMode: preferences.themeMode,
        emailNotifications: Boolean(prefEmailsInput?.checked),
        compactMode: Boolean(prefCompactInput?.checked)
      }
    };

    const validated = buildPermittedProfilePatch(candidate);
    if (!validated.valid) {
      if (validated.errors.displayName) displayNameErr.textContent = validated.errors.displayName;
      if (validated.errors.avatarURL) avatarUrlErr.textContent = validated.errors.avatarURL;
      return;
    }

    saveBtn.disabled = true;
    saveBtn.textContent = 'Saving...';

    try {
      const result = await identityProfileService.updateOwnProfile(fbUser.uid, profile, candidate);
      if (result.unchanged) {
        saveSuccessBox.textContent = 'No changes detected — skipped unnecessary Firestore write (Zero-Waste).';
        saveSuccessBox.hidden = false;
      } else {
        sessionService.setLocalProfileSnapshot(result.profile);
        saveSuccessBox.textContent = 'Profile updated successfully.';
        saveSuccessBox.hidden = false;
        showToast('Profile saved.');
        renderProfileView(outlet, { router });
      }
    } catch (err) {
      saveErrorBox.textContent = authService.mapAuthError(err);
      saveErrorBox.hidden = false;
    } finally {
      if (saveBtn) {
        saveBtn.disabled = !profile;
        saveBtn.textContent = 'Save Profile Changes';
      }
    }
  };

  const onLogout = async () => {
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
  };

  editForm?.addEventListener('submit', onSave);
  logoutBtn?.addEventListener('click', onLogout);

  return () => {
    editForm?.removeEventListener('submit', onSave);
    logoutBtn?.removeEventListener('click', onLogout);
  };
}
