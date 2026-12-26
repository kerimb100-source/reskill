/**
 * APP: the starting point. It is loaded last and connects all other files.
 *
 * Order: data -> lang -> store -> i18n -> utils -> accounts -> assistant -> support -> progress -> career -> validation -> ui -> views -> router -> app
 */
(function (app) {
  'use strict';

  function start() {
    app.i18n.watchPage();
    app.ui.renderCategoryChips();
    app.ui.initDialogs();
    app.ui.initMenu();
    app.ui.initAccountMenu();
    app.ui.initLanguageMenu();
    app.supportView.init();
    if (app.store.getUserId() && !app.accounts.isLoggedIn()) app.accounts.logOut(); // the account was deleted

    // Every page attaches its event listeners once.
    Object.values(app.views).forEach((view) => view.init());

    // The normal "#main" link would change the address and confuse the router.
    document.getElementById('skip-link').addEventListener('click', (event) => {
      event.preventDefault();
      document.getElementById('main').focus();
    });

    // "storage" fires when ANOTHER tab changes localStorage: load the new data.
    // An open dialog, lesson, project, exam, test or CV is left alone so the user does not lose typed text.
    window.addEventListener('storage', (event) => {
      // Someone logged in or out, or the accounts changed: start again as the right person.
      if ([null, app.store.SESSION_KEY, app.store.ACCOUNTS_KEY, app.store.LANGUAGE_KEY].includes(event.key)) {
        window.location.reload();
        return;
      }
      if (event.key === app.store.QUESTIONS_KEY) app.ui.renderAccountMenu();
      if (event.key !== app.store.getUserKey(app.store.getUserId())) return;
      app.store.reload();
      if (!document.querySelector('dialog[open], #exam-form, #project-form, #job-test-form, .practice, [data-view="cv"]:not([hidden])')) app.router.renderCurrentPage();
    });

    app.router.init();
    document.getElementById('boot-notice').remove();
  }

  try {
    start();
  } catch (error) {
    console.error('ReSkill could not start.', error);
    const notice = document.getElementById('boot-notice');
    if (notice) notice.textContent = 'The app could not start. Refresh the page.';
  }
})(window.ReSkill);
