/**
 * ROUTER: shows the page that matches the address after "#".
 * Example: "#/courses/excel/2" -> view "course" with parameters ['excel', '2'].
 *
 * Changing the hash does not reload the page, but Back, Forward and
 * bookmarks still work.
 */
window.ReSkill = window.ReSkill || {};

(function (app) {
  'use strict';

  /** Splits the hash into parts. '#/courses/excel' -> ['courses', 'excel'] */
  function getHashParts() {
    return window.location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
  }

  /** Chooses the view name for the first part of the address. */
  function getViewName([page, id]) {
    if (!page) return 'home';
    if (page === 'courses') return id ? 'course' : 'courses';
    const pages = {
      mentors: 'mentors', jobs: 'jobs', help: 'help', progress: 'dashboard', certificate: 'certificate', cv: 'cv', 'job-test': 'jobTest',
      login: 'login', register: 'register', admin: 'admin'
    };
    return pages[page];
  }

  /**
   * Decides which page this person may see. Visitors can look around, but lessons, bookings,
   * applications and progress need an account. Only an admin can open the admin page.
   */
  function checkAccess(viewName, parts) {
    const { hasAccounts, isLoggedIn, isAdmin } = app.accounts;
    const isPublic = [undefined, 'home', 'courses', 'help', 'jobTest', 'login', 'register'].includes(viewName)
      || (viewName === 'course' && parts.length < 3); // the overview, but not the lessons

    if (viewName === 'admin' && isLoggedIn() && !isAdmin()) return 'no-access';
    const allowedView = isPublic || isLoggedIn() ? viewName : 'login';
    // Nobody can log in before the first account exists.
    return allowedView === 'login' && !hasAccounts() ? 'register' : allowedView;
  }

  /** Shows one <section data-view> and hides the others. */
  function showView(viewName) {
    document.querySelectorAll('[data-view]').forEach((section) => {
      section.hidden = section.dataset.view !== viewName;
    });
  }

  function highlightNavigation(page) {
    document.querySelectorAll('[data-nav]').forEach((link) => {
      if (link.dataset.nav === page) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
  }

  /** Draws the page for the current address. */
  function renderCurrentPage() {
    const parts = getHashParts();
    let viewName = checkAccess(getViewName(parts), parts);

    // render() returns the page title, or null when the content does not exist.
    let title = viewName && app.views[viewName] ? app.views[viewName].render(parts.slice(1)) : null;
    if (viewName === 'no-access') title = 'No access';
    if (!title) {
      viewName = 'not-found';
      title = 'Page not found';
    }

    showView(viewName);
    highlightNavigation(parts[0]);
    app.ui.renderAccountMenu();
    document.title = `${app.i18n.t(title)} | ReSkill`;
  }

  /**
   * Moves focus to the new heading so screen readers announce the page.
   * Some addresses mean a part of the page: "#/help/faq" -> the heading with the id "help-faq-title".
   */
  function focusHeading() {
    const partHeading = document.getElementById(`${getHashParts().slice(0, 2).join('-')}-title`);
    const heading = partHeading || document.querySelector('[data-view]:not([hidden]) h1');
    heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
    if (partHeading) partHeading.scrollIntoView();
  }

  function handleNavigation() {
    app.ui.closeAllDialogs();
    app.ui.setMenuOpen(false);
    renderCurrentPage();
    window.scrollTo(0, 0);
    focusHeading();
  }

  /** Opens an address. It also works when that address is already open, for example after logging in. */
  function goTo(hash) {
    if (window.location.hash === hash) handleNavigation();
    else window.location.hash = hash;
  }

  function init() {
    window.addEventListener('hashchange', handleNavigation);
    renderCurrentPage();
    if (getHashParts()[1]) focusHeading();
  }

  app.router = { init, goTo, renderCurrentPage };
})(window.ReSkill);
