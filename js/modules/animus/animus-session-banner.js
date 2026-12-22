/**
 * PROJECT ECHO — Option A ANIMUS Session Unlock Helper (Phase 06)
 * Allows an authenticated central-identity user to synchronize their independent
 * `project-echo-animus` Firebase Auth session once (persisted natively by Firebase SDK,
 * zero plaintext passwords stored in browser storage).
 */

import { divisionAuthBridge } from '../../services/division-auth-bridge.js';
import { escapeHtml, showToast } from '../../core/ui-feedback.js';

export function renderAnimusUnlockBanner(email) {
  return `
    <section class="card" aria-labelledby="animus-unlock-title">
      <div class="card-header">
        <h2 id="animus-unlock-title" class="card-title">Unlock ANIMUS Division Session (Option A)</h2>
        <span class="badge badge-accent">Independent Firebase Project</span>
      </div>
      <p class="card-body">
        Because <strong>ANIMUS</strong> runs on its own isolated Spark database (<span class="mono">project-echo-animus</span>),
        confirm your password once for <span class="mono">${escapeHtml(email)}</span> to enable secure ownership-verified
        organization actions. Your password is never stored in browser storage.
      </p>
      <div id="animus-unlock-error" class="auth-banner auth-banner-error" role="alert" hidden></div>
      <form id="animus-unlock-form" class="animus-search-bar" novalidate>
        <div class="form-field">
          <label class="form-label" for="animus-unlock-password">Confirm Account Password</label>
          <input
            id="animus-unlock-password"
            type="password"
            class="form-input"
            autocomplete="current-password"
            placeholder="Enter your password to sync ANIMUS session"
            required
          />
        </div>
        <div class="form-field" style="justify-content: flex-end;">
          <button type="submit" class="btn btn-primary" id="animus-unlock-btn">
            Unlock ANIMUS Session
          </button>
        </div>
      </form>
    </section>
  `;
}

export function bindAnimusUnlockForm(container, onUnlocked) {
  const form = container.querySelector?.('#animus-unlock-form');
  if (!form) return () => {};

  const passwordInput = container.querySelector('#animus-unlock-password');
  const submitBtn = container.querySelector('#animus-unlock-btn');
  const errBox = container.querySelector('#animus-unlock-error');

  const onSubmit = async (event) => {
    event.preventDefault();
    errBox.hidden = true;
    errBox.textContent = '';

    if (!passwordInput?.value) {
      errBox.textContent = 'Please enter your password to unlock ANIMUS.';
      errBox.hidden = false;
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = 'Synchronizing...';

    try {
      const user = await divisionAuthBridge.syncDivisionSession('animus', passwordInput.value);
      passwordInput.value = '';
      showToast('ANIMUS independent Firebase session unlocked.');
      if (typeof onUnlocked === 'function') onUnlocked(user);
    } catch (err) {
      errBox.textContent = err?.message || 'Could not synchronize ANIMUS session. Please verify your password.';
      errBox.hidden = false;
      submitBtn.disabled = false;
      submitBtn.textContent = 'Unlock ANIMUS Session';
    }
  };

  form.addEventListener('submit', onSubmit);
  return () => form.removeEventListener('submit', onSubmit);
}
