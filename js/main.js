/**
 * PROJECT ECHO — Main SPA Bootstrapper (Phase 04: Global Navigation & User Profile)
 *
 * Mounts persistent Global Header, Collapsible Sidebar, Breadcrumbs, and Footer ONCE
 * so navigating between routes updates only the Main Content Area and active indicators.
 * Preserves all Phase 01, Phase 02, and Phase 03 routes and security guards.
 */

import { DIVISIONS } from './core/divisions.js';
import { HashRouter } from './core/router.js';
import { applyTheme } from './core/theme-manager.js';
import { mountNavbar } from './components/navbar.js';
import { mountSidebar } from './components/sidebar.js';
import { mountBreadcrumb } from './components/breadcrumb.js';
import { mountFooter } from './components/footer.js';
import { renderDashboardView } from './views/dashboard.view.js';
import { renderFoundationHome } from './views/foundation-home.view.js';
import { renderDivisionStub } from './views/division-stub.view.js';
import { renderDocsHubView } from './views/docs-hub.view.js';
import { renderSettingsPlaceholderView } from './views/settings-placeholder.view.js';
import { renderNotFound } from './views/not-found.view.js';
import { renderLoginView } from './modules/auth/login.js';
import { renderRegisterView } from './modules/auth/register.js';
import { renderForgotPasswordView } from './modules/auth/forgot-password.js';
import { renderProfileView } from './modules/profile/profile.js';
import { renderNotificationsView } from './modules/notifications/notifications.js';
import { sessionService } from './services/session-service.js';
import { authGuard } from './services/auth-guard.js';
import { uiPreferencesService } from './services/ui-preferences.service.js';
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
  uiPreferencesService.loadLocalUiPreferences();

  const headerEl = document.getElementById('app-header');
  const sidebarEl = document.getElementById('app-sidebar');
  const breadcrumbEl = document.getElementById('app-breadcrumb');
  const mainEl = document.getElementById('app-main');
  const footerEl = document.getElementById('app-footer');

  if (!mainEl) {
    console.error('[PROJECT ECHO] Missing #app-main mount point.');
    return;
  }

  // Persistent Global Application Shell (mounted once; never reloads on hash change)
  const navbar = mountNavbar(headerEl);
  const sidebar = mountSidebar(sidebarEl);
  const breadcrumb = mountBreadcrumb(breadcrumbEl);
  mountFooter(footerEl);

  const routes = [
    {
      path: '/',
      title: 'Main Dashboard',
      theme: 'echo-core',
      access: 'public',
      divisionId: null,
      render: (outlet) => renderDashboardView(outlet)
    },
    {
      path: '/login',
      title: 'Sign In',
      theme: 'echo-core',
      access: 'guest-only',
      divisionId: null,
      render: (outlet, ctx) => renderLoginView(outlet, ctx)
    },
    {
      path: '/register',
      title: 'Create Account',
      theme: 'echo-core',
      access: 'guest-only',
      divisionId: null,
      render: (outlet, ctx) => renderRegisterView(outlet, ctx)
    },
    {
      path: '/forgot-password',
      title: 'Reset Password',
      theme: 'echo-core',
      access: 'guest-only',
      divisionId: null,
      render: (outlet, ctx) => renderForgotPasswordView(outlet, ctx)
    },
    {
      path: '/profile',
      title: 'My Profile',
      theme: 'echo-core',
      access: 'auth-required',
      divisionId: null,
      render: (outlet, ctx) => renderProfileView(outlet, ctx)
    },
    {
      path: '/notifications',
      title: 'Notifications',
      theme: 'echo-core',
      access: 'public',
      divisionId: null,
      render: (outlet) => renderNotificationsView(outlet)
    },
    {
      path: '/settings',
      title: 'Settings',
      theme: 'echo-core',
      access: 'public',
      divisionId: null,
      render: (outlet) => renderSettingsPlaceholderView(outlet)
    },
    {
      path: '/docs',
      title: 'Help & Information',
      theme: 'echo-core',
      access: 'public',
      divisionId: null,
      render: (outlet) => renderDocsHubView(outlet)
    },
    {
      path: '/foundation',
      title: 'Phase 01 Foundation Diagnostics',
      theme: 'echo-core',
      access: 'public',
      divisionId: null,
      render: (outlet) => renderFoundationHome(outlet)
    },
    ...DIVISIONS.map((div) => ({
      path: div.route,
      title: `${div.name} (${div.purpose})`,
      theme: div.theme,
      access: 'division-protected',
      divisionId: div.id,
      render: (outlet) => renderDivisionStub(outlet, div.id)
    }))
  ];

  // Start central Firebase Auth observer (non-blocking if offline or unconfigured)
  const sessionReady = sessionService.initSessionObserver({
    onAuthChange: () => {
      if (router) {
        const currentPath = router.normalizePath(window.location.hash || '#/');
        const { route } = router.matchRoute(currentPath);
        const evaluation = authGuard.evaluateRouteAccess(route, sessionService.getAuthState(), currentPath);
        if (evaluation.redirect) {
          router.navigate(evaluation.redirect);
        } else if (route?.path === '/profile' || route?.access === 'division-protected') {
          router.handleHashChange();
        }
      }
    }
  });

  const router = new HashRouter({
    outlet: mainEl,
    routes,
    notFoundRoute: {
      path: '/404',
      title: 'Route Not Found',
      theme: 'echo-core',
      access: 'public',
      divisionId: null,
      render: (outlet, ctx) => renderNotFound(outlet, ctx)
    },
    beforeNavigate: async ({ path, route }) => {
      if (route?.access === 'auth-required' || route?.access === 'guest-only') {
        await sessionReady;
      }
      return authGuard.evaluateRouteAccess(route, sessionService.getAuthState(), path);
    },
    onRouteChange: ({ path, route }) => {
      const localPrefs = uiPreferencesService.getLocalUiPreferences();
      if (localPrefs.themeBehavior === 'echo-core-only') {
        applyTheme('echo-core');
      } else {
        applyTheme(route?.theme || 'echo-core');
      }
      navbar.setActivePath(path);
      sidebar.setActivePath(path);
      breadcrumb.update(path);
    }
  });

  uiPreferencesService.subscribe((prefs) => {
    const currentPath = router.normalizePath(window.location.hash || '#/');
    const { route } = router.matchRoute(currentPath);
    applyTheme(prefs.themeBehavior === 'echo-core-only' ? 'echo-core' : route?.theme || 'echo-core');
  });

  router.start();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootstrapEchoApp);
} else {
  bootstrapEchoApp();
}
