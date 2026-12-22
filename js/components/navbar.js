/**
 * PROJECT ECHO — Phase 01 Responsive Global Header & Division Switcher
 * Supports Desktop, Laptop, and Android touch navigation (44px+ targets).
 */

import { DIVISIONS, PLATFORM_INFO } from '../core/divisions.js';
import { escapeHtml } from '../core/ui-feedback.js';

export function mountNavbar(container) {
  if (!container) return { setActivePath() {} };

  const navItems = [
    { label: 'Foundation', route: '/' },
    ...DIVISIONS.map((div) => ({ label: div.name, route: div.route }))
  ];

  container.innerHTML = `
    <div class="echo-container">
      <div class="header-inner">
        <a href="#/" class="brand-link" aria-label="${escapeHtml(PLATFORM_INFO.name)} Home">
          <img src="./assets/svg/echo-emblem.svg" alt="" class="brand-emblem" width="34" height="34" />
          <span class="brand-text">
            <span class="brand-title">${escapeHtml(PLATFORM_INFO.name)}</span>
            <span class="brand-subtitle">Starless Studio &middot; Phase 01</span>
          </span>
        </a>

        <button
          type="button"
          class="nav-toggle"
          id="echo-nav-toggle"
          aria-expanded="false"
          aria-controls="echo-nav-menu"
          aria-label="Toggle navigation menu"
        >
          <span aria-hidden="true">&#9776;</span>
        </button>

        <nav id="echo-nav-menu" class="nav-menu" aria-label="Primary division navigation">
          ${navItems
            .map(
              (item) => `
              <a class="nav-link" href="#${escapeHtml(item.route)}" data-route="${escapeHtml(item.route)}">
                ${escapeHtml(item.label)}
              </a>
            `
            )
            .join('')}
        </nav>
      </div>
    </div>
  `;

  const toggleBtn = container.querySelector('#echo-nav-toggle');
  const navMenu = container.querySelector('#echo-nav-menu');

  const closeMenu = () => {
    navMenu?.classList.remove('is-open');
    toggleBtn?.setAttribute('aria-expanded', 'false');
  };

  toggleBtn?.addEventListener('click', () => {
    const isOpen = navMenu?.classList.toggle('is-open');
    toggleBtn.setAttribute('aria-expanded', String(Boolean(isOpen)));
  });

  navMenu?.addEventListener('click', (event) => {
    if (event.target.closest('a.nav-link')) {
      closeMenu();
    }
  });

  return {
    setActivePath(activePath) {
      const links = container.querySelectorAll('.nav-link');
      links.forEach((link) => {
        const route = link.getAttribute('data-route');
        const isActive = route === activePath;
        link.classList.toggle('is-active', isActive);
        if (isActive) {
          link.setAttribute('aria-current', 'page');
        } else {
          link.removeAttribute('aria-current');
        }
      });
      closeMenu();
    }
  };
}
