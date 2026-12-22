/**
 * PROJECT ECHO — Hash-Based Single-Page Application (SPA) Router
 *
 * Why Hash-Based Routing?
 * GitHub Pages is a static file host. Deep links like /animus/groups return 404
 * on refresh unless hash routing (#/animus/groups) is used. Hash routes work
 * reliably on GitHub Pages, local file servers, and mobile web browsers at RM0 cost.
 *
 * Zero-Waste Lifecycle:
 * Every route can return an unmount/cleanup function. When navigating away, the
 * router invokes the cleanup function to detach event listeners and future
 * Firestore real-time listeners so no background reads leak.
 */

import { applyTheme } from './theme-manager.js';
import { setState } from './store.js';

export class HashRouter {
  constructor({ outlet, routes = [], notFoundRoute = null, onRouteChange = null, beforeNavigate = null }) {
    this.outlet = outlet;
    this.routes = routes;
    this.notFoundRoute = notFoundRoute;
    this.onRouteChange = onRouteChange;
    this.beforeNavigate = beforeNavigate;
    this.currentCleanup = null;
    this.handleHashChange = this.handleHashChange.bind(this);
  }

  start() {
    window.addEventListener('hashchange', this.handleHashChange);
    if (!window.location.hash) {
      window.location.hash = '#/';
    } else {
      this.handleHashChange();
    }
  }

  stop() {
    window.removeEventListener('hashchange', this.handleHashChange);
    this.runCleanup();
  }

  navigate(path) {
    const raw = String(path || '/').replace(/^#/, '');
    const [pathPart, queryPart] = raw.split('?');
    const normalized = this.normalizePath(pathPart);
    const targetHash = queryPart ? `#${normalized}?${queryPart}` : `#${normalized}`;
    if (window.location.hash === targetHash) {
      this.handleHashChange();
      return;
    }
    window.location.hash = targetHash;
  }

  normalizePath(raw) {
    const cleaned = String(raw || '/')
      .replace(/^#/, '')
      .split('?')[0]
      .replace(/\/+$/, '');
    if (!cleaned || cleaned === '') return '/';
    return cleaned.startsWith('/') ? cleaned : `/${cleaned}`;
  }

  parseQuery(hash) {
    const queryIndex = hash.indexOf('?');
    if (queryIndex === -1) return new URLSearchParams();
    return new URLSearchParams(hash.slice(queryIndex + 1));
  }

  matchRoute(path) {
    for (const route of this.routes) {
      const params = this.extractParams(route.path, path);
      if (params !== null) {
        return { route, params };
      }
    }
    return { route: this.notFoundRoute, params: {} };
  }

  extractParams(pattern, actualPath) {
    if (pattern === actualPath) return {};

    const patternParts = pattern.split('/').filter(Boolean);
    const actualParts = actualPath.split('/').filter(Boolean);

    if (patternParts.length !== actualParts.length) return null;

    const params = {};
    for (let i = 0; i < patternParts.length; i += 1) {
      const p = patternParts[i];
      const a = actualParts[i];
      if (p.startsWith(':')) {
        params[p.slice(1)] = decodeURIComponent(a);
      } else if (p !== a) {
        return null;
      }
    }

    return params;
  }

  runCleanup() {
    if (typeof this.currentCleanup === 'function') {
      try {
        this.currentCleanup();
      } catch (err) {
        console.error('[Router] Route cleanup failed:', err);
      }
    }
    this.currentCleanup = null;
  }

  async handleHashChange() {
    const rawHash = window.location.hash || '#/';
    const path = this.normalizePath(rawHash);
    const query = this.parseQuery(rawHash);

    this.runCleanup();

    const { route, params } = this.matchRoute(path);
    if (!route) return;

    if (typeof this.beforeNavigate === 'function') {
      const guardDecision = await this.beforeNavigate({ path, route, params, query, router: this });
      if (guardDecision && guardDecision.redirect) {
        this.navigate(guardDecision.redirect);
        return;
      }
    }

    const activeTheme = applyTheme(route.theme || 'echo-core');
    document.title = route.title ? `${route.title} — PROJECT ECHO` : 'PROJECT ECHO';

    setState({
      currentPath: path,
      activeDivision: route.divisionId || null,
      activeTheme
    });

    if (typeof this.onRouteChange === 'function') {
      this.onRouteChange({ path, route, params, query });
    }

    try {
      const cleanup = await route.render(this.outlet, {
        path,
        params,
        query,
        router: this
      });
      if (typeof cleanup === 'function') {
        this.currentCleanup = cleanup;
      }
    } catch (err) {
      console.error('[Router] Render failure:', err);
      this.outlet.innerHTML = `
        <div class="echo-container">
          <div class="state-card state-error" role="alert">
            <h2 class="state-title">Route Rendering Error</h2>
            <p class="state-desc">Unable to render this view cleanly. Return to the PROJECT ECHO foundation home.</p>
            <div class="btn-group">
              <a class="btn btn-primary" href="#/">Return Home</a>
            </div>
          </div>
        </div>
      `;
    }

    window.scrollTo({ top: 0, behavior: 'auto' });
  }
}
