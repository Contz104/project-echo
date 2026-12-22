/**
 * PROJECT ECHO — Route Authentication Guard Infrastructure (Phase 03)
 *
 * Protects authenticated routes (#/profile, and future division routes #/animus..#/abstergo)
 * and prevents already-authenticated users from unnecessarily seeing login/register screens.
 *
 * SECURITY NOTICE:
 * Frontend route guards improve UX only and are NEVER a security boundary.
 * All sensitive data access MUST be enforced server-side via Firestore Security Rules.
 */

export const GUARD_DECISION = Object.freeze({
  ALLOW: 'allow',
  REDIRECT: 'redirect',
  DEMO_PREVIEW: 'demo_preview'
});

export const PROTECTED_ROUTE_PATHS = Object.freeze([
  '/profile',
  '/animus',
  '/brotherhood',
  '/eagle-vision',
  '/initiates',
  '/abstergo'
]);

/**
 * Evaluates whether navigation to `route` is permitted for the given `authState`.
 *
 * Route access modes:
 * - access: 'public'             -> Always allowed (e.g., #/, #/docs, #/foundation)
 * - access: 'guest-only'         -> Redirects authenticated users away to #/profile (e.g., #/login, #/register)
 * - access: 'auth-required'      -> Redirects unauthenticated users to #/login?redirect=<path> (e.g., #/profile)
 * - access: 'division-protected' -> Full access when authenticated; allows Demo Theme Preview in Phase 03
 *                                   with clear sign-in prompt (switches to strict auth-required in Phases 05-17).
 */
export function evaluateRouteAccess(route, authState, requestedPath = '/') {
  const access = route?.access || 'public';
  const isAuthenticated = Boolean(authState?.authenticated);

  if (access === 'guest-only') {
    if (isAuthenticated) {
      return {
        decision: GUARD_DECISION.REDIRECT,
        redirect: '/profile',
        reason: 'Already authenticated.'
      };
    }
    return { decision: GUARD_DECISION.ALLOW, redirect: null, reason: null };
  }

  if (access === 'auth-required') {
    if (!isAuthenticated) {
      const encoded = encodeURIComponent(requestedPath || '/profile');
      return {
        decision: GUARD_DECISION.REDIRECT,
        redirect: `/login?redirect=${encoded}`,
        reason: 'Authentication required to access this route.'
      };
    }
    return { decision: GUARD_DECISION.ALLOW, redirect: null, reason: null };
  }

  if (access === 'division-protected') {
    if (isAuthenticated) {
      return { decision: GUARD_DECISION.ALLOW, redirect: null, reason: null };
    }
    return {
      decision: GUARD_DECISION.DEMO_PREVIEW,
      redirect: null,
      reason: 'Sign in required for live division features (Phases 05–17). Showing Phase 02 Demo Theme Preview.'
    };
  }

  return { decision: GUARD_DECISION.ALLOW, redirect: null, reason: null };
}

/**
 * Sanitizes a post-login redirect parameter so open redirects are impossible.
 */
export function getSafeRedirectTarget(rawRedirect, fallback = '/profile') {
  const cleaned = String(rawRedirect || '').trim();
  if (!cleaned || !cleaned.startsWith('/') || cleaned.startsWith('//')) {
    return fallback;
  }
  if (cleaned === '/login' || cleaned === '/register' || cleaned === '/forgot-password') {
    return fallback;
  }
  return cleaned;
}

export const authGuard = Object.freeze({
  GUARD_DECISION,
  PROTECTED_ROUTE_PATHS,
  evaluateRouteAccess,
  getSafeRedirectTarget
});
