/**
 * PROJECT ECHO — Registration Page Module (#/register)
 * Creates a Firebase Auth account and atomic central identity profile (users/{uid} + usernames/{username}).
 */

import { authService } from '../../services/auth-service.js';
import { validateRegistrationInput } from '../../models/identity.model.js';
import { showToast } from '../../core/ui-feedback.js';

export function renderRegisterView(outlet, { router } = {}) {
  const firebaseReady = authService.isIdentityFirebaseReady();

  outlet.innerHTML = `
    <div class="echo-container">
      <div class="auth-shell">
        <section class="auth-card" aria-labelledby="register-heading">
          <div class="auth-header">
            <span class="eyebrow">ECHO IDENTITY &middot; NEW ACCOUNT</span>
            <h1 id="register-heading" class="auth-title">Create PROJECT ECHO Account</h1>
            <p class="auth-subtitle">
              Establish your central user identity across all five PROJECT ECHO divisions.
            </p>
          </div>

          ${
            !firebaseReady
              ? `<div class="auth-banner auth-banner-warning" role="status">
                   <strong>Firebase Configuration Required:</strong> Populate
                   <span class="mono">js/firebase/configs/identity.config.js</span> using
                   <span class="mono">docs/FIREBASE_SETUP_GUIDE.md</span> before registering live accounts.
                 </div>`
              : ''
          }

          <div id="register-alert" class="auth-banner auth-banner-error" role="alert" hidden></div>

          <form id="register-form" class="auth-form" novalidate>
            <div class="form-field">
              <label class="form-label" for="reg-username">Username</label>
              <input
                id="reg-username"
                name="username"
                type="text"
                class="form-input"
                autocomplete="username"
                placeholder="e.g. ezio_auditore"
                required
              />
              <span class="form-hint">3–24 characters (letters, numbers, _, ., -). Must be unique.</span>
              <span class="form-error" id="reg-username-error" aria-live="polite"></span>
            </div>

            <div class="form-field">
              <label class="form-label" for="reg-display-name">Display Name</label>
              <input
                id="reg-display-name"
                name="displayName"
                type="text"
                class="form-input"
                autocomplete="name"
                placeholder="e.g. Ezio Auditore"
                required
              />
              <span class="form-error" id="reg-displayName-error" aria-live="polite"></span>
            </div>

            <div class="form-field">
              <label class="form-label" for="reg-email">Email Address</label>
              <input
                id="reg-email"
                name="email"
                type="email"
                class="form-input"
                autocomplete="email"
                placeholder="initiate@example.com"
                required
              />
              <span class="form-error" id="reg-email-error" aria-live="polite"></span>
            </div>

            <div class="form-field">
              <label class="form-label" for="reg-password">Password</label>
              <div class="password-wrap">
                <input
                  id="reg-password"
                  name="password"
                  type="password"
                  class="form-input"
                  autocomplete="new-password"
                  placeholder="At least 8 characters with letters & numbers"
                  required
                />
                <button
                  type="button"
                  class="password-toggle-btn"
                  data-toggle-target="reg-password"
                  aria-label="Show password"
                  aria-pressed="false"
                >
                  Show
                </button>
              </div>
              <span class="form-error" id="reg-password-error" aria-live="polite"></span>
            </div>

            <div class="form-field">
              <label class="form-label" for="reg-confirm-password">Confirm Password</label>
              <div class="password-wrap">
                <input
                  id="reg-confirm-password"
                  name="confirmPassword"
                  type="password"
                  class="form-input"
                  autocomplete="new-password"
                  placeholder="Re-enter your password"
                  required
                />
                <button
                  type="button"
                  class="password-toggle-btn"
                  data-toggle-target="reg-confirm-password"
                  aria-label="Show confirm password"
                  aria-pressed="false"
                >
                  Show
                </button>
              </div>
              <span class="form-error" id="reg-confirmPassword-error" aria-live="polite"></span>
            </div>

            <button
              type="submit"
              class="btn btn-primary btn-full"
              id="register-submit-btn"
              ${firebaseReady ? '' : 'disabled'}
            >
              Create Account
            </button>
          </form>

          <div class="auth-footer-links">
            <span>Already have an account? <a class="inline-link" href="#/login">Sign In</a></span>
            <a class="inline-link" href="#/">Return to Dashboard</a>
          </div>
        </section>
      </div>
    </div>
  `;

  const form = outlet.querySelector('#register-form');
  const submitBtn = outlet.querySelector('#register-submit-btn');
  const alertBox = outlet.querySelector('#register-alert');
  const toggleButtons = outlet.querySelectorAll('[data-toggle-target]');

  const fields = {
    username: { input: outlet.querySelector('#reg-username'), err: outlet.querySelector('#reg-username-error') },
    displayName: { input: outlet.querySelector('#reg-display-name'), err: outlet.querySelector('#reg-displayName-error') },
    email: { input: outlet.querySelector('#reg-email'), err: outlet.querySelector('#reg-email-error') },
    password: { input: outlet.querySelector('#reg-password'), err: outlet.querySelector('#reg-password-error') },
    confirmPassword: {
      input: outlet.querySelector('#reg-confirm-password'),
      err: outlet.querySelector('#reg-confirmPassword-error')
    }
  };

  const clearErrors = () => {
    alertBox.hidden = true;
    alertBox.textContent = '';
    Object.values(fields).forEach(({ input, err }) => {
      if (err) err.textContent = '';
      input?.removeAttribute('aria-invalid');
    });
  };

  const onToggleClick = (event) => {
    const btn = event.currentTarget;
    const targetId = btn.getAttribute('data-toggle-target');
    const targetInput = outlet.querySelector(`#${targetId}`);
    if (!targetInput) return;

    const isHidden = targetInput.type === 'password';
    targetInput.type = isHidden ? 'text' : 'password';
    btn.textContent = isHidden ? 'Hide' : 'Show';
    btn.setAttribute('aria-pressed', String(isHidden));
  };

  const onSubmit = async (event) => {
    event.preventDefault();
    clearErrors();

    const payload = {
      username: fields.username.input.value,
      displayName: fields.displayName.input.value,
      email: fields.email.input.value,
      password: fields.password.input.value,
      confirmPassword: fields.confirmPassword.input.value
    };

    const validation = validateRegistrationInput(payload);
    if (!validation.valid) {
      Object.entries(validation.fieldErrors).forEach(([key, msg]) => {
        if (fields[key]) {
          fields[key].err.textContent = msg;
          fields[key].input.setAttribute('aria-invalid', 'true');
        }
      });
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = 'Creating Account...';

    try {
      await authService.registerAccount(payload);
      showToast('Account created! Check your inbox for an email verification link.');
      if (router) {
        router.navigate('/profile');
      } else {
        window.location.hash = '#/profile';
      }
    } catch (err) {
      alertBox.textContent = err?.message || 'Registration failed. Please try again.';
      alertBox.hidden = false;
    } finally {
      submitBtn.disabled = !firebaseReady;
      submitBtn.textContent = 'Create Account';
    }
  };

  toggleButtons.forEach((btn) => btn.addEventListener('click', onToggleClick));
  form?.addEventListener('submit', onSubmit);

  return () => {
    toggleButtons.forEach((btn) => btn.removeEventListener('click', onToggleClick));
    form?.removeEventListener('submit', onSubmit);
  };
}
