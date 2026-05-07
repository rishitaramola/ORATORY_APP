// ============================================
// ORATOR — Router (SPA Client-Side)
// ============================================

export class Router {
  constructor() {
    this.routes = {};
    this.currentPage = null;
    this.container = null;
    window.addEventListener('popstate', () => this.navigate(location.hash.slice(1) || '/', false));
  }

  init(container) {
    this.container = container;
    const path = location.hash.slice(1) || '/';
    this.navigate(path, false);
  }

  addRoute(path, handler) {
    this.routes[path] = handler;
  }

  navigate(path, pushState = true) {
    if (pushState) {
      history.pushState(null, '', '#' + path);
    }
    const handler = this.routes[path] || this.routes['/'];
    if (handler && this.container) {
      this.container.innerHTML = '';
      this.container.className = 'page-enter';
      handler(this.container);
      this.currentPage = path;
      // Update active nav
      document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.toggle('active', item.dataset.page === path);
      });
    }
  }
}
