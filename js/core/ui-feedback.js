/**
 * PROJECT ECHO — Accessible UI Feedback, Sanitization & Confirmation Utilities
 * Provides consistent Loading, Empty, Error states, Toast notifications,
 * safe HTML escaping (XSS defense), and destructive-action confirmation dialogs.
 */

export function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function renderLoadingState(title = 'Loading...', description = 'Retrieving requested records.') {
  return `
    <div class="state-card state-loading" role="status">
      <div class="spinner" aria-hidden="true"></div>
      <h2 class="state-title">${escapeHtml(title)}</h2>
      <p class="state-desc">${escapeHtml(description)}</p>
    </div>
  `;
}

export function renderEmptyState(title = 'No Records Found', description = 'There is nothing to display here yet.', actionHtml = '') {
  return `
    <div class="state-card state-empty">
      <h2 class="state-title">${escapeHtml(title)}</h2>
      <p class="state-desc">${escapeHtml(description)}</p>
      ${actionHtml}
    </div>
  `;
}

export function renderErrorState(title = 'Operation Failed', description = 'An unexpected error occurred.', actionHtml = '') {
  return `
    <div class="state-card state-error" role="alert">
      <h2 class="state-title">${escapeHtml(title)}</h2>
      <p class="state-desc">${escapeHtml(description)}</p>
      ${actionHtml}
    </div>
  `;
}

export function showToast(message, durationMs = 3500) {
  const region = document.getElementById('echo-toast-region');
  if (!region) return;

  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.setAttribute('role', 'status');
  toast.textContent = String(message);
  region.appendChild(toast);

  window.setTimeout(() => {
    toast.remove();
  }, durationMs);
}

/**
 * Accessible confirmation dialog for destructive actions (Zero-Waste safe deletion policy).
 * Returns Promise<boolean>.
 */
export function confirmAction({
  title = 'Confirm Action',
  message = 'Are you sure you want to proceed?',
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel'
} = {}) {
  const root = document.getElementById('echo-modal-root');
  if (!root) {
    return Promise.resolve(false);
  }

  return new Promise((resolve) => {
    root.hidden = false;
    root.innerHTML = `
      <div class="modal-dialog" role="dialog" aria-modal="true" aria-labelledby="echo-modal-title">
        <h2 id="echo-modal-title" class="card-title">${escapeHtml(title)}</h2>
        <p class="card-body mt-6">${escapeHtml(message)}</p>
        <div class="modal-actions">
          <button type="button" class="btn btn-secondary" data-modal-cancel>${escapeHtml(cancelLabel)}</button>
          <button type="button" class="btn btn-primary" data-modal-confirm>${escapeHtml(confirmLabel)}</button>
        </div>
      </div>
    `;

    const cleanup = (result) => {
      root.hidden = true;
      root.innerHTML = '';
      document.removeEventListener('keydown', onKeyDown);
      resolve(result);
    };

    const onKeyDown = (event) => {
      if (event.key === 'Escape') cleanup(false);
    };

    document.addEventListener('keydown', onKeyDown);
    root.querySelector('[data-modal-cancel]')?.addEventListener('click', () => cleanup(false));
    root.querySelector('[data-modal-confirm]')?.addEventListener('click', () => cleanup(true));
    root.querySelector('[data-modal-cancel]')?.focus();
  });
}
