/**
 * UI: interface pieces shared by several pages
 * (toast, dialogs, mobile menu, category chips, skill tags).
 */
window.ReSkill = window.ReSkill || {};

(function (app) {
  'use strict';

  const { icon } = app.utils;
  const TOAST_DURATION = 4000;
  let toastTimer = null;

  // ---------- Toast ----------

  /** Shows a short message at the bottom of the screen. */
  function showToast(message, type = 'info') {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.classList.toggle('toast--error', type === 'error');
    toast.classList.add('is-visible');

    clearTimeout(toastTimer); // a new message restarts the countdown
    toastTimer = setTimeout(() => toast.classList.remove('is-visible'), TOAST_DURATION);
  }

  // ---------- Dialogs ----------

  function initDialogs() {
    document.querySelectorAll('dialog').forEach((dialog) => {
      dialog.addEventListener('mousedown', (event) => {
        // The content fills the dialog, so the dialog itself is only the
        // target when the user clicks the dark area around it.
        if (event.target === dialog) dialog.close();
      });
      dialog.querySelectorAll('[data-close-dialog]').forEach((button) => {
        button.addEventListener('click', () => dialog.close());
      });
    });
  }

  function openDialog(dialog) {
    dialog.showModal();
    dialog.scrollTop = 0;
  }

  function closeAllDialogs() {
    document.querySelectorAll('dialog[open]').forEach((dialog) => dialog.close());
  }

  /** Asks the user to confirm. onConfirm runs only if they accept. */
  function confirmAction({ title, text, acceptLabel, onConfirm }) {
    const dialog = document.getElementById('confirm-dialog');
    const acceptButton = document.getElementById('confirm-accept');

    document.getElementById('confirm-title').textContent = title;
    document.getElementById('confirm-text').textContent = text;
    acceptButton.textContent = acceptLabel;

    // onclick (not addEventListener) replaces the handler from the previous use.
    acceptButton.onclick = () => {
      dialog.close();
      onConfirm();
    };
    openDialog(dialog);
  }

  // ---------- Mobile menu ----------

  function setMenuOpen(isOpen) {
    const toggle = document.getElementById('nav-toggle');
    document.getElementById('site-nav').classList.toggle('is-open', isOpen);
    toggle.setAttribute('aria-expanded', String(isOpen));
    toggle.setAttribute('aria-label', isOpen ? 'Close menu' : 'Open menu');
    toggle.querySelector('use').setAttribute('href', isOpen ? '#icon-close' : '#icon-menu');
  }

  function initMenu() {
    const toggle = document.getElementById('nav-toggle');
    const isOpen = () => toggle.getAttribute('aria-expanded') === 'true';

    toggle.addEventListener('click', () => setMenuOpen(!isOpen()));

    // Clicking a link always closes the menu, even when it opens the current page.
    document.getElementById('site-nav').addEventListener('click', (event) => {
      if (event.target.closest('a')) setMenuOpen(false);
    });

    document.addEventListener('click', (event) => {
      if (isOpen() && !event.target.closest('.site-header')) setMenuOpen(false);
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && isOpen()) {
        setMenuOpen(false);
        toggle.focus();
      }
    });
  }

  // ---------- Account menu ----------

  /** Shows "Log in" to visitors, "Log out" to users, and "Admin" only to an admin. */
  function renderAccountMenu() {
    const isLoggedIn = app.accounts.isLoggedIn();
    document.getElementById('nav-login').hidden = isLoggedIn;
    document.getElementById('nav-logout').hidden = !isLoggedIn;
    document.getElementById('nav-progress').hidden = !isLoggedIn;
    document.getElementById('nav-admin').hidden = !app.accounts.isAdmin();

    // Small numbers: new answers for a user, waiting questions for an admin.
    showCount('nav-help-count', isLoggedIn ? app.support.countNewAnswers() : 0);
    showCount('nav-admin-count', app.accounts.isAdmin() ? app.support.countWaiting() : 0);
  }

  function showCount(id, count) {
    const badge = document.getElementById(id);
    badge.hidden = count === 0;
    badge.firstElementChild.textContent = count;
  }

  function initAccountMenu() {
    document.getElementById('logout-button').addEventListener('click', () => {
      app.accounts.logOut();
      app.router.goTo('#/');
      showToast('You are logged out. Your progress is saved.');
    });
  }

  // ---------- Language ----------

  function initLanguageMenu() {
    const select = document.getElementById('language-select');
    select.value = app.i18n.language;
    select.addEventListener('change', () => app.i18n.setLanguage(select.value));
  }

  // ---------- Shared HTML ----------

  /** Fills every [data-category-chips] element with one radio button per category. */
  function renderCategoryChips() {
    document.querySelectorAll('[data-category-chips]').forEach((container) => {
      const name = container.dataset.categoryChips;
      const chips = app.data.categories.map((category) => `
        <label class="chip" data-category="${category.id}">
          <input type="radio" name="${name}" value="${category.id}">
          <span>${category.label}</span>
        </label>`);

      container.innerHTML = `
        <label class="chip">
          <input type="radio" name="${name}" value="" checked>
          <span>All categories</span>
        </label>${chips.join('')}`;
    });
  }

  function categoryLabel(categoryId) {
    return app.utils.findById(app.data.categories, categoryId).label;
  }

  /** Skill tags: owned ones are green with a check, missing ones have a dashed border. */
  function skillTags(owned, missing) {
    const ownedTags = owned.map((id) => `<li class="skill skill--owned">${icon('check')}<span class="visually-hidden">You have:</span> ${app.data.skills[id]}</li>`);
    const missingTags = missing.map((id) => `<li class="skill"><span class="visually-hidden">Missing:</span> ${app.data.skills[id]}</li>`);
    return `<ul class="skill-list">${[...ownedTags, ...missingTags].join('')}</ul>`;
  }

  /** Progress drawn as stations on a line: filled = done. */
  function miniLine(done, total) {
    const stops = Array.from({ length: total }, (unused, index) => (
      `<span class="mini-line__stop${index < done ? ' is-done' : ''}"></span>`
    ));
    return `<div class="mini-line" role="img" aria-label="${done} of ${total} steps completed">${stops.join('')}</div>`;
  }

  /** Message for lists with nothing to show. action is ready HTML (a link or a button). */
  function emptyState(title, text, action = '', tag = 'div') {
    return `<${tag} class="empty-state"><h3>${title}</h3><p>${text}</p>${action}</${tag}>`;
  }

  app.ui = {
    showToast, initDialogs, openDialog, closeAllDialogs, confirmAction,
    setMenuOpen, initMenu, renderAccountMenu, initAccountMenu, initLanguageMenu, renderCategoryChips, categoryLabel, skillTags, miniLine, emptyState
  };
})(window.ReSkill);
