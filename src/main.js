// ============================================
// ORATOR — Main Entry Point
// ============================================

import './styles/index.css';
import './styles/pages.css';
import { Router } from './utils/router.js';
import { createSidebar } from './components/navigation.js';
import { renderLanding } from './pages/landing.js';
import { renderDashboard } from './pages/dashboard.js';
import { renderPractice } from './pages/practice.js';
import { renderAnalytics } from './pages/analytics.js';
import { renderRooms } from './pages/rooms.js';
import { renderPortfolio } from './pages/portfolio.js';
import { renderSettings } from './pages/settings.js';

const app = document.getElementById('app');
const router = new Router();

// Determine if we should show sidebar (not on landing)
function render() {
  const path = location.hash.slice(1) || '/';

  if (path === '/') {
    // Landing page — no sidebar
    app.innerHTML = '';
    const main = document.createElement('div');
    main.className = 'app-main no-sidebar';
    main.id = 'main-content';
    app.appendChild(main);
  } else {
    // App pages — with sidebar
    if (!document.getElementById('sidebar')) {
      app.innerHTML = '';
      const layout = document.createElement('div');
      layout.className = 'app-layout';

      const sidebar = createSidebar(router);
      layout.appendChild(sidebar);

      const main = document.createElement('div');
      main.className = 'app-main';
      main.id = 'main-content';
      layout.appendChild(main);

      app.appendChild(layout);
    }
  }
}

// Routes
router.addRoute('/', (container) => {
  render();
  const main = document.getElementById('main-content');
  if (main) renderLanding(main, router);
});

router.addRoute('/dashboard', (container) => {
  render();
  const main = document.getElementById('main-content');
  if (main) renderDashboard(main, router);
});

router.addRoute('/practice', (container) => {
  render();
  const main = document.getElementById('main-content');
  if (main) renderPractice(main);
});

router.addRoute('/analytics', (container) => {
  render();
  const main = document.getElementById('main-content');
  if (main) renderAnalytics(main);
});

router.addRoute('/rooms', (container) => {
  render();
  const main = document.getElementById('main-content');
  if (main) renderRooms(main);
});

router.addRoute('/portfolio', (container) => {
  render();
  const main = document.getElementById('main-content');
  if (main) renderPortfolio(main);
});

router.addRoute('/settings', (container) => {
  render();
  const main = document.getElementById('main-content');
  if (main) renderSettings(main);
});

// Handle navigation for sidebar rebuild
const originalNavigate = router.navigate.bind(router);
router.navigate = function(path, pushState = true) {
  const wasLanding = (location.hash.slice(1) || '/') === '/';
  const goingToLanding = path === '/';
  
  if (pushState) history.pushState(null, '', '#' + path);

  // Rebuild layout if transitioning between landing and app
  if (wasLanding !== goingToLanding) {
    render();
  }

  const main = document.getElementById('main-content');
  if (!main) {
    render();
  }

  const target = document.getElementById('main-content');
  if (target) {
    target.innerHTML = '';
    target.className = (path === '/' ? 'app-main no-sidebar' : 'app-main') + ' page-enter';
    
    const handler = this.routes[path] || this.routes['/'];
    if (handler) handler(target);
    
    this.currentPage = path;
    document.querySelectorAll('.nav-item').forEach(item => {
      item.classList.toggle('active', item.dataset.page === path);
    });
  }
};

// Listen for popstate
window.addEventListener('popstate', () => {
  const path = location.hash.slice(1) || '/';
  router.navigate(path, false);
});

// Initial render
const initialPath = location.hash.slice(1) || '/';
render();
router.navigate(initialPath, false);

// Clean up default Vite styles
const defaultStyle = document.querySelector('style');
if (defaultStyle) defaultStyle.remove();
