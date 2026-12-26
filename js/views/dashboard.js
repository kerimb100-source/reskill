/**
 * DASHBOARD ("My progress"): numbers, tabs, profile and data reset.
 */
window.ReSkill = window.ReSkill || {};
window.ReSkill.views = window.ReSkill.views || {};

(function (app) {
  'use strict';

  const { escapeHtml, findById, formatDate, formatDateTime } = app.utils;

  // ---------- Numbers and next step ----------

  function renderStats() {
    let lessons = 0;
    let minutes = 0;
    let practiceDone = 0;
    let projects = 0;
    let completedCourses = 0;

    app.data.courses.forEach((course) => {
      const progress = app.progress.getCourseProgress(course);
      lessons += progress.record.completedLessons.length;
      progress.record.completedLessons.forEach((index) => { minutes += course.lessons[index].minutes; });
      practiceDone += app.progress.countPracticeDone(course);
      if (progress.record.projectDoneAt) {
        projects += 1;
        minutes += course.project.minutes;
      }
      if (progress.isCompleted) completedCourses += 1;
    });

    const stats = [
      ['Lessons completed', lessons],
      ['Practice tasks done', practiceDone],
      ['Minutes of learning', minutes],
      ['Projects accepted', projects],
      ['Courses completed', completedCourses]
    ];
    document.getElementById('dashboard-stats').innerHTML = stats
      .map(([label, value]) => `<div class="stats__item"><dt>${label}</dt><dd>${value}</dd></div>`)
      .join('');
  }

  /** Dark box with one suggestion, based on the route chosen on the home page. */
  function nextStep() {
    const role = findById(app.data.roles, app.store.getState().route.to);
    if (!role) {
      return `
        <div class="next-step">
          <div class="row__content"><h2>Where do you want to go?</h2><p>Choose the work you want, and we will suggest the next course. <a href="#/job-test">Not sure? Take a short test</a></p></div>
          <a class="button button--accent" href="#/">Plan my route</a>
        </div>`;
    }

    const { toLearn } = app.progress.planRoute(role.id);

    if (toLearn.length === 0) {
      return `
        <div class="next-step">
          <div class="row__content"><h2>Ready to apply</h2><p>You have every skill for your goal: ${role.label}. <a href="#/">Change goal</a></p></div>
          <a class="button button--accent" href="#/jobs">See jobs</a>
        </div>`;
    }

    const { course } = toLearn[0];
    return `
      <div class="next-step">
        <div class="row__content"><h2>Next: ${course.title}</h2><p>Needed for your goal: ${role.label}. <a href="#/">Change goal</a></p></div>
        <a class="button button--accent" href="${app.progress.getContinueLink(course)}">${app.progress.getCourseProgress(course).isStarted ? 'Continue' : 'Open course'}</a>
      </div>`;
  }

  // ---------- Tab panels ----------

  function renderLearning() {
    const started = app.data.courses.filter((course) => app.progress.getCourseProgress(course).isStarted);

    const rows = started.map((course) => {
      const progress = app.progress.getCourseProgress(course);
      return `
        <li class="row" data-category="${course.category}">
          <div class="row__content">
            <h3>${course.title}</h3>
            ${app.ui.miniLine(progress.doneSteps, progress.totalSteps)}
            <p>${progress.isCompleted ? 'Completed' : `${progress.doneSteps} of ${progress.totalSteps} steps completed`}</p>
          </div>
          <a class="button button--secondary" href="${app.progress.getContinueLink(course)}">${progress.isCompleted ? 'Open' : 'Continue'}</a>
        </li>`;
    });

    document.getElementById('panel-learning').innerHTML = nextStep() + (rows.length > 0
      ? `<ul class="row-list">${rows.join('')}</ul>`
      : app.ui.emptyState('No courses started yet', 'When you start a course, you will see how far you are here.', '<a class="button button--secondary" href="#/courses">Browse courses</a>'));
  }

  function renderCertificates() {
    const completed = app.data.courses.filter((course) => app.progress.getCourseProgress(course).isCompleted);

    const rows = completed.map((course) => {
      const { record } = app.progress.getCourseProgress(course);
      return `
        <li class="row">
          <div class="row__content">
            <h3>${course.title}</h3>
            <p>Issued on ${formatDate(record.completedAt)}, score ${record.examScore} of ${app.progress.getExamSize(course)}</p>
          </div>
          <a class="button button--secondary" href="#/certificate/${course.id}">Open certificate</a>
        </li>`;
    });

    document.getElementById('panel-certificates').innerHTML = rows.length > 0
      ? `<ul class="row-list">${rows.join('')}</ul>`
      : app.ui.emptyState('No certificates yet', 'You get a certificate when you complete the lessons and the project, and pass the exam.', '<a class="button button--secondary" href="#/courses">Browse courses</a>');
  }

  function renderBookings() {
    // ISO-style dates sort correctly as plain text.
    // Skip bookings whose mentor is no longer in the data.
    const bookings = app.store.getState().bookings
      .filter((booking) => findById(app.data.mentors, booking.mentorId))
      .sort((a, b) => a.slot.localeCompare(b.slot));

    const rows = bookings.map((booking) => {
      const mentor = findById(app.data.mentors, booking.mentorId);
      const isPast = new Date(booking.slot) < new Date();
      return `
        <li class="row">
          <div class="row__content">
            <h3>${mentor.name}</h3>
            <p>${formatDateTime(booking.slot)}${isPast ? ' (past)' : ''}</p>
            <p translate="no">${escapeHtml(booking.message)}</p>
          </div>
          <button class="button button--danger" type="button" data-cancel-booking="${escapeHtml(booking.id)}">${isPast ? 'Remove' : 'Cancel booking'}</button>
        </li>`;
    });

    document.getElementById('panel-bookings').innerHTML = rows.length > 0
      ? `<ul class="row-list">${rows.join('')}</ul>`
      : app.ui.emptyState('No bookings yet', 'Mentors have been down a similar road and are happy to answer questions.', '<a class="button button--secondary" href="#/mentors">Find a mentor</a>');
  }

  function renderApplications() {
    const applications = app.store.getState().applications
      .filter((application) => findById(app.data.jobs, application.jobId));

    const rows = applications.map((application) => {
      const job = findById(app.data.jobs, application.jobId);
      return `
        <li class="row">
          <div class="row__content">
            <h3>${job.title}</h3>
            <p>${job.company}, saved on ${formatDate(application.sentAt)}</p>
            <p translate="no">${escapeHtml(application.message)}</p>
          </div>
          <button class="button button--danger" type="button" data-withdraw="${escapeHtml(application.id)}">Withdraw application</button>
        </li>`;
    });

    document.getElementById('panel-applications').innerHTML = rows.length > 0
      ? `<ul class="row-list">${rows.join('')}</ul>`
      : app.ui.emptyState('No applications yet', 'Look through the jobs and check which skills you already have.', '<a class="button button--secondary" href="#/jobs">See jobs</a>');
  }

  function renderProfile() {
    const { profile } = app.store.getState();
    const form = document.getElementById('profile-form');
    app.validation.clearErrors(form);
    form.elements.name.value = profile.name;
    form.elements.email.value = profile.email;

    const passwordForm = document.getElementById('password-form');
    app.validation.clearErrors(passwordForm);
    passwordForm.reset();
  }

  function render() {
    const { profile } = app.store.getState();
    const firstName = profile.name.split(' ')[0];
    document.getElementById('dashboard-intro').textContent = `Hello, ${firstName}. Your progress is saved in this browser and waits for you when you come back.`;

    renderStats();
    renderLearning();
    renderCertificates();
    renderBookings();
    renderApplications();
    renderProfile();
    return 'My progress';
  }

  // ---------- Tabs ----------

  function selectTab(selectedTab) {
    document.querySelectorAll('#dashboard-tabs [role="tab"]').forEach((tab) => {
      const isSelected = tab === selectedTab;
      tab.setAttribute('aria-selected', String(isSelected));
      tab.tabIndex = isSelected ? 0 : -1;
      document.getElementById(tab.getAttribute('aria-controls')).hidden = !isSelected;
    });
    selectedTab.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }

  /** Arrow keys, Home and End move between tabs (standard ARIA behaviour). */
  function handleTabKeys(event) {
    const tabs = [...document.querySelectorAll('#dashboard-tabs [role="tab"]')];
    const current = tabs.indexOf(document.activeElement);
    const targets = {
      ArrowRight: (current + 1) % tabs.length,
      ArrowLeft: (current - 1 + tabs.length) % tabs.length,
      Home: 0,
      End: tabs.length - 1
    };
    if (!(event.key in targets)) return;

    event.preventDefault();
    const nextTab = tabs[targets[event.key]];
    selectTab(nextTab);
    nextTab.focus();
  }

  // ---------- Actions ----------

  function cancelBooking(bookingId) {
    app.ui.confirmAction({
      title: 'Remove this booking?',
      text: 'The time slot will be free again.',
      acceptLabel: 'Remove booking',
      onConfirm() {
        app.store.update((state) => {
          state.bookings = state.bookings.filter((booking) => booking.id !== bookingId);
        });
        render();
        app.ui.showToast('Booking removed.');
      }
    });
  }

  function withdrawApplication(applicationId) {
    app.ui.confirmAction({
      title: 'Withdraw this application?',
      text: 'The application will be deleted. You can apply for this job again.',
      acceptLabel: 'Withdraw application',
      onConfirm() {
        app.store.update((state) => {
          state.applications = state.applications.filter((application) => application.id !== applicationId);
        });
        render();
        app.ui.showToast('Application withdrawn.');
      }
    });
  }

  function resetData() {
    app.ui.confirmAction({
      title: 'Delete your progress?',
      text: 'Your skills, progress, certificates, CV, bookings and applications will be permanently deleted. Your account stays.',
      acceptLabel: 'Delete progress',
      onConfirm() {
        app.store.resetUser(app.store.getUserId());
        render();
        app.ui.showToast('Your progress was deleted.');
      }
    });
  }

  function deleteAccount() {
    app.ui.confirmAction({
      title: 'Delete your account?',
      text: 'Your account and all your progress will be permanently deleted.',
      acceptLabel: 'Delete account',
      onConfirm() {
        const error = app.accounts.remove(app.store.getUserId());
        if (error) {
          app.ui.showToast(error, 'error');
          return;
        }
        app.router.goTo('#/');
        app.ui.showToast('Your account was deleted.');
      }
    });
  }

  async function handlePasswordSubmit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const { required, password } = app.validation.rules;
    const values = app.validation.validateForm(form, {
      oldPassword: [required('Enter your current password.')],
      newPassword: [required('Enter a new password.'), password]
    });
    if (!values) return;

    const error = await app.accounts.changePassword(values.oldPassword, values.newPassword);
    if (error) {
      app.validation.setFieldError(form.elements.oldPassword, error);
      form.elements.oldPassword.focus();
      return;
    }
    form.reset();
    app.ui.showToast('Password changed.');
  }

  function handleProfileSubmit(event) {
    event.preventDefault();
    const { required, fullName } = app.validation.rules;
    const values = app.validation.validateForm(event.currentTarget, {
      name: [required('Enter your full name.'), fullName]
    });
    if (!values) return;

    if (app.store.update((state) => { state.profile.name = values.name; })) {
      render();
      app.ui.showToast('Details saved.');
    }
  }

  function init() {
    const tabs = document.getElementById('dashboard-tabs');
    const profileForm = document.getElementById('profile-form');

    tabs.addEventListener('click', (event) => {
      const tab = event.target.closest('[role="tab"]');
      if (tab) selectTab(tab);
    });
    tabs.addEventListener('keydown', handleTabKeys);

    document.getElementById('panel-bookings').addEventListener('click', (event) => {
      const button = event.target.closest('[data-cancel-booking]');
      if (button) cancelBooking(button.dataset.cancelBooking);
    });
    document.getElementById('panel-applications').addEventListener('click', (event) => {
      const button = event.target.closest('[data-withdraw]');
      if (button) withdrawApplication(button.dataset.withdraw);
    });

    profileForm.addEventListener('submit', handleProfileSubmit);
    app.validation.clearErrorsOnInput(profileForm);
    document.getElementById('password-form').addEventListener('submit', handlePasswordSubmit);
    app.validation.clearErrorsOnInput(document.getElementById('password-form'));
    document.getElementById('reset-button').addEventListener('click', resetData);
    document.getElementById('delete-account-button').addEventListener('click', deleteAccount);
  }

  app.views.dashboard = { init, render };
})(window.ReSkill);
