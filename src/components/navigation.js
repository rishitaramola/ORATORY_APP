// ============================================
// ORATOR — Sidebar Navigation Component
// ============================================

import { createElement } from '../utils/helpers.js';

const navItems = [
  { section: 'Main' },
  { id: '/dashboard', icon: '📊', label: 'Dashboard' },
  { id: '/practice', icon: '🎙️', label: 'Practice' },
  { id: '/analytics', icon: '📈', label: 'Analytics' },
  { section: 'Social' },
  { id: '/rooms', icon: '👥', label: 'Practice Rooms' },
  { id: '/portfolio', icon: '📂', label: 'Portfolio' },
  { section: 'System' },
  { id: '/settings', icon: '⚙️', label: 'Settings' }
];

export function createSidebar(router) {
  const sidebar = createElement('aside', { className: 'sidebar', id: 'sidebar' });

  // Logo
  const logo = createElement('div', { className: 'sidebar__logo' });
  logo.innerHTML = `
    <div class="sidebar__logo-icon">🎤</div>
    <span class="sidebar__logo-text">Orator</span>
  `;
  logo.style.cursor = 'pointer';
  logo.addEventListener('click', () => router.navigate('/dashboard'));
  sidebar.appendChild(logo);

  // Navigation
  const nav = createElement('nav', { className: 'sidebar__nav' });

  navItems.forEach(item => {
    if (item.section) {
      nav.appendChild(createElement('div', { className: 'nav-section-label', textContent: item.section }));
    } else {
      const navEl = createElement('div', {
        className: 'nav-item' + (location.hash === '#' + item.id ? ' active' : ''),
        dataset: { page: item.id }
      });
      navEl.innerHTML = `<span class="nav-item__icon">${item.icon}</span><span>${item.label}</span>`;
      navEl.addEventListener('click', () => router.navigate(item.id));
      nav.appendChild(navEl);
    }
  });

  sidebar.appendChild(nav);

  // Footer / User
  const footer = createElement('div', { className: 'sidebar__footer' });
  footer.innerHTML = `
    <div class="sidebar__user">
      <div class="sidebar__avatar">L</div>
      <div>
        <div style="font-size:var(--text-sm);font-weight:600">Learner</div>
        <div style="font-size:var(--text-xs);color:var(--text-tertiary)">Free Plan</div>
      </div>
    </div>
  `;
  sidebar.appendChild(footer);

  return sidebar;
}
