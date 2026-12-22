/**
 * PROJECT ECHO — Main SPA Bootstrapper (Phase 01: Project Foundation)
 * Initializes shell chrome, division routes, theme engine, and hash-based SPA router.
 */

import { DIVISIONS } from './core/divisions.js';
import { HashRouter } from './core/router.js';
import { mountNavbar } from './components/navbar.js';
import { mountFooter } from './components/footer.js';
import { renderFoundationHome } from './views/foundation-home.view.js';
import { renderDivisionStub } from './views/division-stub.view.js';
import { renderNotFound } from './views/not-found.view.js';
import { showToast } from './core/ui-feedback.js';

function attachGlobalErrorHandlers() {
  window.addEventListener('error', (event) => {
    console.error('[PROJECT ECHO] Uncaught runtime error:', event.error || event.message);
    showToast('An unexpected runtime error occurred. Check DevTools Console for details.');
  });

  window.addEventListener('unhandledrejection', (event) => {
    console.error('[PROJECT ECHO] Unhandled promise rejection:', event.reason);
    showToast('An asynchronous operation failed cleanly. Please retry.');
  });
}

function bootstrapEchoApp() {
  attachGlobalErrorHandlers();
  const headerEl = document.getElementById('app-header');
  const mainEl = document.getElementById('app-main');
  const footerEl = document.getElementById('app-footer');

  if (!mainEl) {
    console.error('[PROJECT ECHO] Missing #app-main mount point.');
    return;
  }

  const navbar = mountNavbar(headerEl);
  mountFooter(footerEl);

  const routes = [
    {
      path: '/',
      title: 'Foundation Hub',
      theme: 'echo-core',
      divisionId: null,
      render: (outlet) => renderFoundationHome(outlet)
    },
    ...DIVISIONS.map((div) => ({
      path: div.route,
      title: `${div.name} (${div.purpose})`,
      theme: div.theme,
      divisionId: div.id,
      render: (outlet) => renderDivisionStub(outlet, div.id)
    }))
  ];

  const router = new HashRouter({
    outlet: mainEl,
    routes,
    notFoundRoute: {
      path: '/404',
      title: 'Route Not Found',
      theme: 'echo-core',
      divisionId: null,
      render: (outlet, ctx) => renderNotFound(outlet, ctx)
    },
    onRouteChange: ({ path }) => {
      navbar.setActivePath(path);
    }
  });

  router.start();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootstrapEchoApp);
} else {
  bootstrapEchoApp();
}
