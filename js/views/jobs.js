/**
 * JOBS: list, filters, saved ads, details and application form.
 */
window.ReSkill = window.ReSkill || {};
window.ReSkill.views = window.ReSkill.views || {};

(function (app) {
  'use strict';

  const { findById, formatDate, icon, matchesSearch, plural } = app.utils;
  const TYPES = { job: 'Job', internship: 'Internship' };
  let selectedJobId = null; // job shown in the dialog

  function isJobSaved(jobId) {
    return app.store.getState().savedJobs.includes(jobId);
  }

  function hasApplied(jobId) {
    return app.store.getState().applications.some((application) => application.jobId === jobId);
  }

  /** Text under the company name: application, closed or deadline. */
  function statusHtml(job) {
    if (hasApplied(job.id)) return '<strong>Application saved</strong>';
    if (app.progress.isJobClosed(job)) return `<strong>Closed on ${formatDate(job.deadline)}</strong>`;
    return `Apply by ${formatDate(job.deadline)}`;
  }

  /** How well the user fits. For a new visitor we only say how many skills are needed. */
  function matchHtml(job) {
    if (!app.progress.knowsUserSkills()) return `<strong>${plural(job.skills.length, 'skill', 'skills')} needed</strong>`;

    const { owned, missing } = app.progress.compareSkills(job.skills);
    const bars = [...owned.map(() => '<span class="is-owned"></span>'), ...missing.map(() => '<span></span>')];
    return `
          <strong>You have ${owned.length} of ${job.skills.length} skills</strong>
          <div class="match-bar" aria-hidden="true">${bars.join('')}</div>`;
  }

  // ---------- List ----------

  function jobRow(job) {
    const isSaved = isJobSaved(job.id);

    return `
      <li class="job">
        <div>
          <h2 class="job__title"><button type="button" data-open-job="${job.id}">${job.title}</button></h2>
          <p class="job__company">${job.company}, ${job.city}</p>
          <p class="job__deadline"><span class="job__type">${TYPES[job.type]}</span>${statusHtml(job)}</p>
        </div>
        <div class="job__match">${matchHtml(job)}</div>
        <button class="icon-button job__save" type="button" data-save-job="${job.id}"
          aria-pressed="${isSaved}" aria-label="Save job: ${job.title}">${icon('bookmark')}</button>
      </li>`;
  }

  function getVisibleJobs(form) {
    const { search, type, city, saved } = form.elements;
    return app.data.jobs
      .filter((job) => {
        const skillNames = job.skills.map((id) => app.data.skills[id]);
        return (!type.value || job.type === type.value)
          && (!city.value || job.city === city.value)
          && (!saved.checked || isJobSaved(job.id))
          && matchesSearch(search.value, [job.title, job.company, job.city, job.description, ...skillNames]);
      })
      // Open ads first, then the newest. true - false is 1, so closed ads go last.
      .sort((a, b) => app.progress.isJobClosed(a) - app.progress.isJobClosed(b)
        || b.postedOn.localeCompare(a.postedOn));
  }

  function render() {
    const form = document.getElementById('job-filters');
    const jobs = getVisibleJobs(form);
    const isSavedListEmpty = form.elements.saved.checked && app.store.getState().savedJobs.length === 0;

    document.getElementById('job-hint').hidden = app.progress.knowsUserSkills();
    document.getElementById('job-count').textContent = plural(jobs.length, 'job', 'jobs');
    document.getElementById('job-list').innerHTML = jobs.length > 0
      ? jobs.map(jobRow).join('')
      : app.ui.emptyState(
        isSavedListEmpty ? 'No saved jobs yet' : 'No jobs match your search',
        isSavedListEmpty ? 'Select the bookmark next to a job to find it here quickly.' : 'Try another location or clear the filters.',
        '<button class="button button--secondary" type="button" data-clear-filters>Show all jobs</button>',
        'li'
      );
    return 'Jobs and internships';
  }

  function toggleSaved(jobId) {
    const wasSaved = isJobSaved(jobId);
    const isStored = app.store.update((state) => {
      state.savedJobs = wasSaved
        ? state.savedJobs.filter((id) => id !== jobId)
        : [...state.savedJobs, jobId];
    });
    render();

    // render() created new buttons, so return the focus for keyboard users.
    const button = document.querySelector(`[data-save-job="${jobId}"]`);
    if (button) button.focus({ preventScroll: true });
    if (isStored) app.ui.showToast(wasSaved ? 'Job removed from your saved list.' : 'Job saved.');
  }

  // ---------- Details and application ----------

  /** For every missing skill: a link to its course. */
  function missingSkillLinks(missing) {
    const links = missing.map((skillId) => {
      const course = app.progress.findCourseForSkill(skillId);
      return `<li><a class="text-link" href="#/courses/${course.id}">${app.data.skills[skillId]}: take “${course.title}”</a></li>`;
    });
    return `<ul class="job-details__missing">${links.join('')}</ul>`;
  }

  function jobDetails(job) {
    const { owned, missing } = app.progress.compareSkills(job.skills);
    return `
      <div class="job-details">
        <p class="job__company">${job.company}, ${job.city} · ${TYPES[job.type]}</p>
        <p class="job__company">Posted on ${formatDate(job.postedOn)} · ${statusHtml(job)}</p>
        <p>${job.description}</p>
        <div>
          <h3>What they offer</h3>
          <ul class="check-list">${job.offers.map((offer) => `<li>${icon('check')}<span>${offer}</span></li>`).join('')}</ul>
        </div>
        <div>
          <h3>Required skills</h3>
          ${app.ui.skillTags(owned, missing)}
          ${missing.length > 0 ? missingSkillLinks(missing) : ''}
        </div>
        ${hasApplied(job.id) ? '<p class="notice">You already have a saved application for this job. You can find it under My progress.</p>' : ''}
        ${app.progress.isJobClosed(job) ? '<p class="notice notice--review">This ad is closed, so you can no longer apply. You can still use it to see which skills are in demand.</p>' : ''}
      </div>`;
  }

  function openJob(jobId) {
    const job = findById(app.data.jobs, jobId);
    const form = document.getElementById('application-form');
    const { profile } = app.store.getState();

    selectedJobId = jobId;
    document.getElementById('job-dialog-title').textContent = job.title;
    document.getElementById('job-dialog-body').innerHTML = jobDetails(job);

    form.reset();
    app.validation.clearErrors(form);
    form.hidden = hasApplied(jobId) || app.progress.isJobClosed(job); // one application per open job
    form.elements.name.value = profile.name;
    form.elements.email.value = profile.email;
    app.ui.openDialog(document.getElementById('job-dialog'));
  }

  function handleApplicationSubmit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const { required, minLength, email, phone, fullName } = app.validation.rules;

    const values = app.validation.validateForm(form, {
      name: [required('Enter your full name.'), fullName],
      email: [required('Enter your email.'), email],
      phone: [phone],
      message: [required('Write why you are applying.'), minLength(30, 'Write at least 30 characters.')]
    });
    if (!values) return;

    app.store.reload(); // another tab may already have applied
    if (!hasApplied(selectedJobId)) {
      const isSaved = app.store.update((state) => {
        state.applications.push({
          id: app.store.createId('P'), jobId: selectedJobId, sentAt: new Date().toISOString(), ...values
        });
      });
      if (!isSaved) return;
    }

    document.getElementById('job-dialog').close();
    render();
    app.ui.showToast('Application saved. You can find it under My progress.');
  }

  function init() {
    const filters = document.getElementById('job-filters');
    const applicationForm = document.getElementById('application-form');

    // Build the city list from the data, without duplicates.
    const cities = [...new Set(app.data.jobs.map((job) => job.city))].sort((a, b) => a.localeCompare(b, app.i18n.locale));
    cities.forEach((city) => filters.elements.city.add(new Option(city, city)));

    filters.addEventListener('input', render);
    filters.addEventListener('submit', (event) => event.preventDefault());

    document.getElementById('job-list').addEventListener('click', (event) => {
      const openButton = event.target.closest('[data-open-job]');
      const saveButton = event.target.closest('[data-save-job]');

      if (openButton) openJob(openButton.dataset.openJob);
      if (saveButton) toggleSaved(saveButton.dataset.saveJob);
      if (event.target.closest('[data-clear-filters]')) {
        filters.reset();
        render();
        filters.elements.search.focus();
      }
    });

    applicationForm.addEventListener('submit', handleApplicationSubmit);
    app.validation.clearErrorsOnInput(applicationForm);
  }

  app.views.jobs = { init, render };
})(window.ReSkill);
