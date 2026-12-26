/**
 * CERTIFICATE: asks for the user's name once, then shows a printable page.
 */
window.ReSkill = window.ReSkill || {};
window.ReSkill.views = window.ReSkill.views || {};

(function (app) {
  'use strict';

  const { escapeHtml, findById, formatDate } = app.utils;

  function notEarned(course) {
    return `
      <div class="empty-state empty-state--page">
        <h1>Your certificate is not ready yet</h1>
        <p>Complete the lessons and the project, and pass the exam in “${course.title}”.</p>
        <a class="button button--primary" href="${app.progress.getContinueLink(course)}">Open course</a>
      </div>`;
  }

  function nameForm(suggestedName) {
    return `
      <div class="certificate-page">
        <h1>What name should we print?</h1>
        <form class="form" id="certificate-form" novalidate>
          <div class="field">
            <label for="certificate-name">Full name</label>
            <input class="input" type="text" id="certificate-name" name="name" value="${escapeHtml(suggestedName)}" autocomplete="name" aria-describedby="certificate-name-error">
            <p class="field__error" id="certificate-name-error"></p>
          </div>
          <p class="form__hint">Check the spelling. The name on a certificate cannot be changed later.</p>
          <button class="button button--primary" type="submit">Create certificate</button>
        </form>
      </div>`;
  }

  function certificate(course, record) {
    return `
      <div class="certificate-page">
        <div class="certificate-page__bar">
          <a class="text-link" href="#/progress">My progress</a>
          <button class="button button--primary" type="button" data-print>Print or save as PDF</button>
        </div>
        <article class="certificate" data-category="${course.category}">
          <p class="logo">
            <svg class="logo__mark" viewBox="0 0 40 24" aria-hidden="true"><path d="M6 18h9L25 6h9"/><circle cx="6" cy="18" r="4"/><circle cx="34" cy="6" r="4"/></svg>
            <span>ReSkill</span>
          </p>
          <div>
            <p>Certificate of completion, awarded to</p>
            <h1 class="certificate__name" translate="no">${escapeHtml(record.certificateName)}</h1>
          </div>
          <div>
            <p>for successfully completing the course</p>
            <p class="certificate__course">${course.title}</p>
            <p>including the practical project “${course.project.title}”</p>
          </div>
          ${app.ui.miniLine(course.lessons.length + 2, course.lessons.length + 2)}
          <dl class="certificate__facts">
            <div><dt>Date</dt><dd>${formatDate(record.completedAt)}</dd></div>
            <div><dt>Exam score</dt><dd>${record.examScore} of ${app.progress.getExamSize(course)}</dd></div>
            <div><dt>Certificate number</dt><dd>${escapeHtml(record.certificateId)}</dd></div>
          </dl>
        </article>
        <p class="form__hint certificate-page__note">This certificate confirms learning in a student project. It is not an accredited qualification.</p>
      </div>`;
  }

  function render([courseId]) {
    const course = findById(app.data.courses, courseId);
    if (!course) return null;

    const { record, isCompleted } = app.progress.getCourseProgress(course);
    const { name } = app.store.getState().profile;
    const content = document.getElementById('certificate-content');

    if (!isCompleted) content.innerHTML = notEarned(course);
    else if (!record.certificateName) content.innerHTML = nameForm(name);
    else content.innerHTML = certificate(course, record);

    content.dataset.course = courseId;
    // The page title becomes the suggested PDF file name.
    return `Certificate: ${course.title}`;
  }

  function init() {
    const content = document.getElementById('certificate-content');

    content.addEventListener('click', (event) => {
      if (event.target.closest('[data-print]')) window.print();
    });

    content.addEventListener('submit', (event) => {
      event.preventDefault();
      const { required, fullName } = app.validation.rules;
      const values = app.validation.validateForm(event.target, {
        name: [required('Enter your full name.'), fullName]
      });
      if (!values) return;

      app.progress.setCertificateName(content.dataset.course, values.name);
      render([content.dataset.course]);
    });
    app.validation.clearErrorsOnInput(content);
  }

  app.views.certificate = { init, render };
})(window.ReSkill);
