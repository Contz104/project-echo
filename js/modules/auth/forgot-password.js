/**
 * PROJECT ECHO — Forgot Password Module (#/forgot-password)
 * Triggers Firebase Password Reset Email (Spark free tier: 150 emails/day).
 */

import { authService } from '../../services/auth-service.js';
import { validateEmail } from '../../models/identity.model.js';

export function renderForgotPasswordView(outlet) {
  const firebaseReady = authService.isIdentityFirebaseReady();

  outlet.innerHTML = `
    <div class="echo-container">
      <div class="auth-shell">
        <section class="auth-card" aria-labelledby="forgot-heading">
          <div class="auth-header">
            <span class="eyebrow">ECHO IDENTITY &middot; ACCOUNT RECOVERY</span>
            <h1 id="forgot-heading" class="auth-title">Reset Your Password</h1>
            <p class="auth-subtitle">
              Enter the email address linked to your PROJECT ECHO account and we will send a secure password reset link.
            </p>
          </div>

          ${
            !firebaseReady
              ? `<div class="auth-banner auth-banner-warning" role="status">
                   <strong>Firebase Configuration Required:</strong> Configure
                   <span class="mono">js/firebase/configs/identity.config.js</span> to send password reset emails.
                 </div>`
              : ''
          }

          <div id="forgot-error" class="auth-banner auth-banner-error" role="alert" hidden></div>
          <div id="forgot-success" class="auth-banner auth-banner-success" role="status" hidden></div>

          <form id="forgot-form" class="auth-form" novalidate>
            <div class="form-field">
              <label class="form-label" for="forgot-email">Email Address</label>
              <input
                id="forgot-email"
                name="email"
                type="email"
                class="form-input"
                autocomplete="email"
                placeholder="initiate@example.com"
                required
              />
              <span class="form-hint">Spark Plan free tier supports up to 150 password reset emails/day.</span>
              <span class="form-error" id="forgot-email-error" aria-live="polite"></span>
            </div>

            <button
              type="submit"
              class="btn btn-primary btn-full"
              id="forgot-submit-btn"
              ${firebaseReady ? '' : 'disabled'}
            >
              Send Password Reset Email
            </button>
          </form>

          <div class="auth-footer-links">
            <a class="inline-link" href="#/login">&larr; Back to Sign In</a>
            <a class="inline-link" href="#/register">Create New Account</a>
          </div>
        </section>
      </div>
    </div>
  `;

  const form = outlet.querySelector('#forgot-form');
  const emailInput = outlet.querySelector('#forgot-email');
  const emailErr = outlet.querySelector('#forgot-email-error');
  const errorBox = outlet.querySelector('#forgot-error');
  const successBox = outlet.querySelector('#forgot-success');
  const submitBtn = outlet.querySelector('#forgot-submit-btn');

  const onSubmit = async (event) => {
    event.preventDefault();
    emailErr.textContent = '';
    emailInput.removeAttribute('aria-invalid');
    errorBox.hidden = true;
    successBox.hidden = true;

    const check = validateEmail(emailInput.value);
    if (!check.valid) {
      emailErr.textContent = check.error;
      emailInput.setAttribute('aria-invalid', 'true');
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = 'Sending Reset Link...';

    try {
      const result = await authService.requestPasswordReset(check.value);
      successBox.textContent = result.message;
      successBox.hidden = false;
      form.reset();
    } catch (err) {
      errorBox.textContent = err?.message || 'Unable to send password reset email.';
      errorBox.hidden = false;
    } finally {
      submitBtn.disabled = !firebaseReady;
      submitBtn.textContent = 'Send Password Reset Email';
    }
  };

  form?.addEventListener('submit', onSubmit);

  return () => {
    form?.removeEventListener('submit', onSubmit);
  };
}
