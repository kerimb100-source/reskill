/**
 * ADMIN: all accounts, their progress, and the actions only an admin can do.
 * The router opens this page only for an admin.
 */
window.ReSkill = window.ReSkill || {};
window.ReSkill.views = window.ReSkill.views || {};

(function (app) {
  'use strict';

  const { escapeHtml, formatDate, plural } = app.utils;

  /** Progress of one user in every course they started. */
  function getStartedCourses(state) {
    return app.data.courses
      .map((course) => ({ course, progress: app.progress.getCourseProgress(course, state) }))
      .filter(({ progress }) => progress.isStarted);
  }

  const countLessons = (items) => items.reduce((total, { progress }) => total + progress.record.completedLessons.length, 0);
  const countCompleted = (items) => items.filter(({ progress }) => progress.isCompleted).length;

  // ---------- HTML ----------

  function coursesTable(started) {
    if (started.length === 0) return '<p>No courses started yet.</p>';
    const rows = started.map(({ course, progress }) => `
          <tr>
            <td>${course.title}</td>
            <td>${progress.record.completedLessons.length} of ${course.lessons.length}</td>
            <td>${progress.record.projectDoneAt ? 'Accepted' : 'Not yet'}</td>
            <td>${progress.record.examScore === null ? 'Not yet' : `${progress.record.examScore} of ${app.progress.getExamSize(course)}`}</td>
            <td>${progress.isCompleted ? formatDate(progress.record.completedAt) : 'No'}</td>
          </tr>`);
    return `
      <div class="table-scroll" tabindex="0" role="region" aria-label="Progress by course">
        <table class="table">
          <thead><tr><th scope="col">Course</th><th scope="col">Lessons</th><th scope="col">Project</th><th scope="col">Best exam</th><th scope="col">Completed</th></tr></thead>
          <tbody>${rows.join('')}</tbody>
        </table>
      </div>`;
  }

  function accountRow(account, state, isOpen) {
    const started = getStartedCourses(state);
    const isOwn = account.id === app.store.getUserId();
    const name = escapeHtml(state.profile.name || account.email);
    const button = (action, label, style) => `
              <button class="button button--${style}" type="button" data-admin-action="${action}">${label}</button>`;

    return `
      <li class="account" data-account="${account.id}">
        <div class="account__header">
          <div class="row__content">
            <h3><span translate="no">${name}</span>${isOwn ? ' (you)' : ''}</h3>
            <p translate="no">${escapeHtml(account.email)}</p>
          </div>
          <span class="account__role${account.role === 'admin' ? ' account__role--admin' : ''}">${account.role === 'admin' ? 'Admin' : 'User'}</span>
        </div>
        <p>${plural(countLessons(started), 'lesson', 'lessons')} and ${plural(countCompleted(started), 'course', 'courses')} completed.
          ${state.lastActiveAt ? `Last active on ${formatDate(state.lastActiveAt)}.` : 'Not active yet.'}</p>
        <details ${isOpen ? 'open' : ''}>
          <summary>Progress and settings</summary>
          <div class="account__details">
            <p>Registered on ${formatDate(account.createdAt)}. ${plural(state.bookings.length, 'booking', 'bookings')}, ${plural(state.applications.length, 'application', 'applications')}.</p>
            ${coursesTable(started)}
            ${isOwn ? '<p class="form__hint">Change your own password under My progress, in the Profile tab.</p>' : `
            <form class="practice__add" data-password-form novalidate>
              <label for="new-${account.id}">New password, if they forgot the old one</label>
              <input class="input" type="text" id="new-${account.id}" name="password" autocomplete="off" aria-describedby="new-${account.id}-error">
              <button class="button button--secondary" type="submit">Set password</button>
              <p class="field__error account__error" id="new-${account.id}-error"></p>
            </form>`}
            <div class="practice__chips">
              ${button('role', account.role === 'admin' ? 'Make a normal user' : 'Make an admin', 'secondary')}
              ${button('reset', 'Reset progress', 'danger')}
              ${isOwn ? '' : button('remove', 'Delete account', 'danger')}
            </div>
          </div>
        </details>
      </li>`;
  }

  function render() {
    const list = document.getElementById('admin-accounts');
    // Rows that were open stay open after an action.
    const openIds = [...list.querySelectorAll('details[open]')].map((details) => details.closest('[data-account]').dataset.account);

    const accounts = app.store.getAccounts();
    const states = accounts.map((account) => app.store.readUser(account.id));
    const started = states.flatMap(getStartedCourses);

    document.getElementById('admin-stats').innerHTML = [
      ['Users', accounts.filter((account) => account.role === 'user').length],
      ['Admins', accounts.filter((account) => account.role === 'admin').length],
      ['Lessons completed', countLessons(started)],
      ['Courses completed', countCompleted(started)],
      ['Questions waiting', app.support.countWaiting()]
    ].map(([label, value]) => `<div class="stats__item"><dt>${label}</dt><dd>${value}</dd></div>`).join('');

    app.supportView.renderAdmin();
    list.innerHTML = accounts.map((account, index) => accountRow(account, states[index], openIds.includes(account.id))).join('');
    return 'Admin';
  }

  // ---------- Actions ----------

  /** Shows the result of an action: an error, or the message and the new list. */
  function finish(error, message) {
    if (error) {
      app.ui.showToast(error, 'error');
      return;
    }
    app.ui.showToast(message);
    app.router.renderCurrentPage(); // not render(): the admin may have just lost the admin role
  }

  function handleAction(action, account) {
    const { name } = app.store.readUser(account.id).profile;
    const newRole = account.role === 'admin' ? 'user' : 'admin';

    const actions = {
      role: {
        title: newRole === 'admin' ? 'Make this person an admin?' : 'Remove the admin role?',
        text: newRole === 'admin'
          ? `${name} will be able to open every lesson and manage all accounts.`
          : `${name} will have to complete the lessons in order and will not see this page.`,
        acceptLabel: newRole === 'admin' ? 'Make an admin' : 'Remove the role',
        onConfirm: () => finish(app.accounts.setRole(account.id, newRole), 'Role changed.')
      },
      reset: {
        title: 'Reset the progress?',
        text: `All courses, certificates, bookings, the CV and applications of ${name} will be permanently deleted. The account stays.`,
        acceptLabel: 'Reset progress',
        onConfirm() {
          app.store.resetUser(account.id);
          finish('', 'Progress reset.');
        }
      },
      remove: {
        title: 'Delete this account?',
        text: `The account of ${name} and all their progress will be permanently deleted.`,
        acceptLabel: 'Delete account',
        onConfirm: () => finish(app.accounts.remove(account.id), 'Account deleted.')
      }
    };
    app.ui.confirmAction(actions[action]);
  }

  async function handlePassword(event) {
    event.preventDefault();
    const form = event.target;
    const { required, password } = app.validation.rules;
    const values = app.validation.validateForm(form, { password: [required('Enter a new password.'), password] });
    if (!values) return;
    const error = await app.accounts.setPassword(form.closest('[data-account]').dataset.account, values.password);
    finish(error, 'New password set. Tell it to the user, who can change it in the profile.');
  }

  function init() {
    const list = document.getElementById('admin-accounts');
    list.addEventListener('click', (event) => {
      const button = event.target.closest('[data-admin-action]');
      if (!button) return;
      const { account: id } = button.closest('[data-account]').dataset;
      handleAction(button.dataset.adminAction, app.store.getAccounts().find((account) => account.id === id));
    });
    list.addEventListener('submit', handlePassword);
    app.validation.clearErrorsOnInput(list);
  }

  app.views.admin = { init, render };
})(window.ReSkill);
