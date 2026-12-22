/**
 * PROJECT ECHO — Login Page Module (#/login)
 * Supports Email/Password login, Remember Session, password visibility toggle,
 * friendly error display, missing Firebase config guidance, and safe post-login redirect.
 */

import { authService } from '../../services/auth-service.js';
import { getSafeRedirectTarget } from '../../services/auth-guard.js';
import { validateEmail } from '../../models/identity.model.js';
import { escapeHtml, showToast } from '../../core/ui-feedback.js';

export function renderLoginView(outlet, { query, router } = {}) {
  const firebaseReady = authService.isIdentityFirebaseReady();
  const redirectTarget = getSafeRedirectTarget(query?.get('redirect'), '/profile');

  outlet.innerHTML = `
    <div class="echo-container">
      <div class="auth-shell">
        <section class="auth-card" aria-labelledby="login-heading">
          <div class="auth-header">
            <span class="eyebrow">ECHO IDENTITY &middot; SIGN IN</span>
            <h1 id="login-heading" class="auth-title">Sign In to PROJECT ECHO</h1>
            <p class="auth-subtitle">
              Authenticate with your central PROJECT ECHO account to access your profile and protected ecosystem features.
            </p>
          </div>

          ${
            !firebaseReady
              ? `<div class="auth-banner auth-banner-warning" role="status">
                   <strong>Firebase Configuration Required:</strong> Central Identity Firebase config is not populated yet.
                   Follow <span class="mono">docs/FIREBASE_SETUP_GUIDE.md</span> to configure
                   <span class="mono">js/firebase/configs/identity.config.js</span>. You may continue exploring in
                   <strong>Demo Mode</strong> from the Main Dashboard.
                 </div>`
              : ''
          }

          ${
            query?.get('redirect')
              ? `<div class="auth-banner auth-banner-info" role="status">
                   Sign in to continue to <span class="mono">#${escapeHtml(redirectTarget)}</span>.
                 </div>`
              : ''
          }

          <div id="login-alert" class="auth-banner auth-banner-error" role="alert" hidden></div>

          <form id="login-form" class="auth-form" novalidate>
            <div class="form-field">
              <label class="form-label" for="login-email">Email Address</label>
              <input
                id="login-email"
                name="email"
                type="email"
                class="form-input"
                autocomplete="email"
                placeholder="initiate@example.com"
                required
              />
              <span class="form-error" id="login-email-error" aria-live="polite"></span>
            </div>

            <div class="form-field">
              <label class="form-label" for="login-password">Password</label>
              <div class="password-wrap">
                <input
                  id="login-password"
                  name="password"
                  type="password"
                  class="form-input"
                  autocomplete="current-password"
                  placeholder="Enter your password"
                  required
                />
                <button
                  type="button"
                  class="password-toggle-btn"
                  id="login-toggle-password"
                  aria-label="Show password"
                  aria-pressed="false"
                >
                  Show
                </button>
              </div>
              <span class="form-error" id="login-password-error" aria-live="polite"></span>
            </div>

            <div class="form-row-between">
              <label class="checkbox-label">
                <input type="checkbox" id="login-remember" name="remember" checked />
                <span>Remember Session on this device</span>
              </label>
              <a class="inline-link" href="#/forgot-password">Forgot Password?</a>
            </div>

            <button
              type="submit"
              class="btn btn-primary btn-full"
              id="login-submit-btn"
              ${firebaseReady ? '' : 'disabled'}
            >
              Sign In
            </button>
          </form>

          <div class="auth-footer-links">
            <span>New to PROJECT ECHO? <a class="inline-link" href="#/register">Register Account</a></span>
            <a class="inline-link" href="#/">Return to Dashboard (Demo Mode)</a>
          </div>
        </section>
      </div>
    </div>
  `;

  const form = outlet.querySelector('#login-form');
  const emailInput = outlet.querySelector('#login-email');
  const passwordInput = outlet.querySelector('#login-password');
  const rememberInput = outlet.querySelector('#login-remember');
  const toggleBtn = outlet.querySelector('#login-toggle-password');
  const submitBtn = outlet.querySelector('#login-submit-btn');
  const alertBox = outlet.querySelector('#login-alert');
  const emailErr = outlet.querySelector('#login-email-error');
  const passwordErr = outlet.querySelector('#login-password-error');

  const showError = (msg) => {
    if (!alertBox) return;
    alertBox.textContent = msg;
    alertBox.hidden = !msg;
  };

  const onTogglePassword = () => {
    const isHidden = passwordInput.type === 'password';
    passwordInput.type = isHidden ? 'text' : 'password';
    toggleBtn.textContent = isHidden ? 'Hide' : 'Show';
    toggleBtn.setAttribute('aria-pressed', String(isHidden));
    toggleBtn.setAttribute('aria-label', isHidden ? 'Hide password' : 'Show password');
  };

  const onSubmit = async (event) => {
    event.preventDefault();
    showError('');
    emailErr.textContent = '';
    passwordErr.textContent = '';
    emailInput.removeAttribute('aria-invalid');
    passwordInput.removeAttribute('aria-invalid');

    const emailCheck = validateEmail(emailInput.value);
    let hasError = false;

    if (!emailCheck.valid) {
      emailErr.textContent = emailCheck.error;
      emailInput.setAttribute('aria-invalid', 'true');
      hasError = true;
    }

    if (!passwordInput.value) {
      passwordErr.textContent = 'Please enter your password.';
      passwordInput.setAttribute('aria-invalid', 'true');
      hasError = true;
    }

    if (hasError) return;

    submitBtn.disabled = true;
    submitBtn.textContent = 'Signing In...';

    try {
      await authService.loginAccount({
        email: emailCheck.value,
        password: passwordInput.value,
        rememberSession: Boolean(rememberInput?.checked)
      });
      showToast('Signed in successfully.');
      if (router) {
        router.navigate(redirectTarget);
      } else {
        window.location.hash = `#${redirectTarget}`;
      }
    } catch (err) {
      showError(err?.message || 'Unable to sign in right now.');
    } finally {
      submitBtn.disabled = !firebaseReady;
      submitBtn.textContent = 'Sign In';
    }
  };

  toggleBtn?.addEventListener('click', onTogglePassword);
  form?.addEventListener('submit', onSubmit);

  return () => {
    toggleBtn?.removeEventListener('click', onTogglePassword);
    form?.removeEventListener('submit', onSubmit);
  };
}
