/**
 * COURSE PROJECT: a small piece of real work with automatic checks.
 * The tasks are in js/data/projects.js and the checking rules in js/progress.js.
 *
 * course.js calls page() to draw the project and handles the submit event.
 */
window.ReSkill = window.ReSkill || {};

(function (app) {
  'use strict';

  const { escapeHtml, icon } = app.utils;

  // ---------- Assignment ----------

  function tableHtml(table) {
    return `
      <div class="table-scroll" tabindex="0" role="region" aria-label="Project data">
        <table class="table">
          <thead><tr>${table.head.map((cell) => `<th scope="col">${escapeHtml(cell)}</th>`).join('')}</tr></thead>
          <tbody>${table.rows.map((row) => `<tr>${row.map((cell) => `<td>${escapeHtml(cell)}</td>`).join('')}</tr>`).join('')}</tbody>
        </table>
      </div>`;
  }

  function notesHtml(notes) {
    return `<ul class="project__notes">${notes.map((note) => `<li>${escapeHtml(note)}</li>`).join('')}</ul>`;
  }

  // ---------- Tasks ----------

  /** The field for one task. The saved answer is filled in, so a refresh loses nothing. */
  function fieldHtml(task, index, answer) {
    const id = `task-${index}`;
    const label = `${index + 1}. ${escapeHtml(task.label)}`;

    if (task.type === 'choice') {
      const options = task.options.map((option, optionIndex) => `
          <label class="exam__option">
            <input type="radio" name="${id}" value="${optionIndex}" ${answer === String(optionIndex) ? 'checked' : ''}>
            <span>${escapeHtml(option)}</span>
          </label>`);
      return `<fieldset class="exam__question"><legend>${label}</legend><div class="exam__options">${options.join('')}</div></fieldset>`;
    }

    if (task.type === 'number') {
      return `
        <label class="project__label" for="${id}">${label}</label>
        <input class="input project__number" type="number" step="any" id="${id}" name="${id}" value="${escapeHtml(answer)}" aria-describedby="${id}-feedback">`;
    }

    // The sandbox attribute means that nothing in the preview can run scripts or touch the app.
    const preview = task.preview
      ? `<p class="project__label">Preview</p><iframe class="project__preview" sandbox="" title="Preview of your page" srcdoc="${escapeHtml(answer)}"></iframe>`
      : '';
    return `
      <label class="project__label" for="${id}">${label}</label>
      <textarea class="input${task.preview ? ' project__code' : ''}" id="${id}" name="${id}" rows="${task.rows}"
        ${task.preview ? 'spellcheck="false"' : ''} aria-describedby="${id}-feedback">${escapeHtml(answer)}</textarea>
      ${preview}`;
  }

  /**
   * What is shown under a field. Text tasks always list their requirements.
   * After a check, each requirement gets a mark, and wrong answers get a hint.
   */
  function feedbackHtml(task, answer, isChecked) {
    const { isRight, results } = app.progress.checkTask(task, answer);

    if (task.type !== 'text') {
      if (!isChecked) return '';
      return isRight
        ? '<p class="project__verdict is-right">Correct</p>'
        : `<p class="project__verdict is-wrong">${answer === '' ? 'No answer yet.' : 'Not correct yet.'} Hint: ${escapeHtml(task.hint)}</p>`;
    }

    const items = results.map(({ label, isMet }) => {
      if (!isChecked) return `<li>${escapeHtml(label)}</li>`;
      return `<li class="${isMet ? 'is-right' : 'is-wrong'}">${icon(isMet ? 'check' : 'close')}<span><span class="visually-hidden">${isMet ? 'Done:' : 'Missing:'}</span> ${escapeHtml(label)}</span></li>`;
    });
    return `<ul class="project__checks${isChecked ? ' is-checked' : ''}">${items.join('')}</ul>`;
  }

  function taskHtml(task, index, answer, isChecked, isDone) {
    const sample = isDone && task.type === 'text'
      ? `<details class="project__sample"><summary>Compare with a sample answer</summary><pre tabindex="0"><code>${escapeHtml(task.sample)}</code></pre></details>`
      : '';
    return `
      <div class="project__task">
        ${fieldHtml(task, index, answer)}
        <div id="task-${index}-feedback">${feedbackHtml(task, answer, isChecked)}</div>
        ${sample}
      </div>`;
  }

  // ---------- Page ----------

  /** The box at the top after the user has pressed "Check my project". */
  function resultHtml(course, rightCount) {
    const { project } = course;
    const isAllRight = rightCount === project.tasks.length;
    return `
      <div class="exam-result${isAllRight ? ' exam-result--passed' : ''}" id="project-result" tabindex="-1">
        <h2>${rightCount} of ${project.tasks.length} tasks done</h2>
        <p>${isAllRight
    ? 'Your project is accepted. Compare your texts with the sample answers below, because the automatic check cannot judge style.'
    : 'Look at the hints under the tasks, correct your work and check it again. You can try as many times as you need.'}</p>
      </div>`;
  }

  /** isChecked: true right after the user has pressed the button. */
  function page(course, isChecked = false) {
    const { project } = course;
    const { record, isExamUnlocked } = app.progress.getCourseProgress(course);
    const isDone = Boolean(record.projectDoneAt);
    const answers = project.tasks.map((task, index) => record.projectAnswers[index] || '');
    const rightCount = project.tasks.filter((task, index) => app.progress.checkTask(task, answers[index]).isRight).length;

    return `
      <p class="course__progress">Project, about ${project.minutes} min</p>
      <h1>${project.title}</h1>
      ${isChecked ? resultHtml(course, rightCount) : ''}
      <p class="course__lead">${escapeHtml(project.brief)}</p>
      ${project.table ? tableHtml(project.table) : ''}
      ${project.notes ? notesHtml(project.notes) : ''}
      <p class="form__hint">Your work is saved in this browser while you type. Write in the language that you chose for the app or in English, because the automatic check looks for certain words and facts.</p>
      <form class="project" id="project-form" novalidate>
        ${project.tasks.map((task, index) => taskHtml(task, index, answers[index], isChecked, isDone)).join('')}
        <div class="course__actions">
          <button class="button ${isDone ? 'button--secondary' : 'button--primary'}" type="submit">Check my project</button>
          ${isDone && isExamUnlocked ? `<a class="button button--primary" href="#/courses/${course.id}/exam">Go to the exam</a>` : ''}
        </div>
      </form>`;
  }

  /** Saves a field while the user is typing and refreshes the preview. */
  function handleInput(courseId, field) {
    const index = Number(field.name.replace('task-', ''));
    app.progress.saveProjectAnswer(courseId, index, field.value);

    const preview = field.closest('.project__task').querySelector('.project__preview');
    if (preview) preview.srcdoc = field.value;
  }

  app.courseProject = { page, handleInput };
})(window.ReSkill);
