/**
 * PROJECT ECHO — ANIMUS Layout Wrapper Component (Phase 05)
 * Unifies ANIMUS Header, Collapsible ANIMUS Sidebar, and Dynamic Content Panel
 * seamlessly inside PROJECT ECHO's global shell without creating a separate app.
 */

import { renderAnimusHeader } from './animus-header.js';
import { renderAnimusSidebar } from './animus-sidebar.js';

let animusSidebarCollapsed = false;

export function mountAnimusLayout(outlet, { activeRoute = '/animus', subtitle = 'Organization Management System', contentHtml = '' } = {}) {
  outlet.innerHTML = `
    <div class="echo-container">
      <div class="animus-frame">
        ${renderAnimusHeader({ subtitle })}
        <div class="animus-shell-grid ${animusSidebarCollapsed ? 'is-sidebar-collapsed' : ''}" id="animus-shell-grid">
          ${renderAnimusSidebar(activeRoute)}
          <div class="animus-main-panel" id="animus-main-panel">
            ${contentHtml}
          </div>
        </div>
      </div>
    </div>
  `;

  const shellGrid = outlet.querySelector?.('#animus-shell-grid');
  const sidebarEl = outlet.querySelector?.('#animus-internal-sidebar');
  const collapseBtn = outlet.querySelector?.('#animus-sidebar-collapse');
  const mobileBtn = outlet.querySelector?.('#animus-mobile-menu-btn');

  const onCollapseClick = () => {
    animusSidebarCollapsed = !animusSidebarCollapsed;
    shellGrid?.classList.toggle('is-sidebar-collapsed', animusSidebarCollapsed);
    collapseBtn?.setAttribute('aria-expanded', String(!animusSidebarCollapsed));
  };

  const onMobileClick = () => {
    const opened = sidebarEl?.classList.toggle('is-mobile-open');
    mobileBtn?.setAttribute('aria-expanded', String(Boolean(opened)));
  };

  const onSidebarLinkClick = (event) => {
    if (event.target.closest?.('a.animus-nav-link')) {
      sidebarEl?.classList.remove('is-mobile-open');
      mobileBtn?.setAttribute('aria-expanded', 'false');
    }
  };

  collapseBtn?.addEventListener('click', onCollapseClick);
  mobileBtn?.addEventListener('click', onMobileClick);
  sidebarEl?.addEventListener('click', onSidebarLinkClick);

  return () => {
    collapseBtn?.removeEventListener('click', onCollapseClick);
    mobileBtn?.removeEventListener('click', onMobileClick);
    sidebarEl?.removeEventListener('click', onSidebarLinkClick);
  };
}
