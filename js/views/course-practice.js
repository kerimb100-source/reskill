/**
 * COURSE PRACTICE: the frame around the practice tools in a lesson.
 * It draws the instructions, saves the work, checks it and shows the result.
 * The tools themselves are in js/practice/.
 *
 * A lesson has one main task ("Try it now") and sometimes a second one ("More practice").
 * Each has a key, for example "2-try", under which its work is saved.
 *
 * course.js calls sections() to draw them and handleEvent() for every click and input.
 */
window.ReSkill = window.ReSkill || {};

(function (app) {
  'use strict';

  const { escapeHtml, findById, icon } = app.utils;

  const getTasks = (lesson) => [lesson.practice, lesson.extra].filter(Boolean);

  /** One practice, its tool and the saved work. */
  function getPractice(course, index, key = course.lessons[index].practice.key) {
    const practice = getTasks(course.lessons[index]).find((item) => item.key === key);
    const tool = app.practiceTools[practice.type];
    const { record } = app.progress.getCourseProgress(course);
    const saved = record.practice[key];
    if (saved) return { practice, tool, answer: saved.answer, isDone: saved.isDone };

    return { practice, tool, answer: getStart(course, practice), isDone: false };
  }

  /** The answer at the beginning. Some tasks continue with the table from an earlier lesson. */
  function getStart(course, practice) {
    const { record } = app.progress.getCourseProgress(course);
    const start = app.practiceTools[practice.type].start(practice);
    const earlierKey = (practice.continues || []).find((item) => record.practice[item] && record.practice[item].isDone);
    if (!earlierKey) return start;

    // Take only the cells that this lesson uses: those with a value or open for typing.
    const earlier = record.practice[earlierKey].answer;
    practice.rows.forEach((row, rowIndex) => row.forEach((value, columnIndex) => {
      const cell = app.formulas.toAddress({ column: columnIndex + 1, row: rowIndex + 1 });
      if (cell in earlier && (value !== '' || practice.open.includes(cell))) start[cell] = earlier[cell];
    }));
    return start;
  }

  /** Finds the practice that contains an element of the page. */
  function findContext(element) {
    const root = element.closest('.practice');
    const course = findById(app.data.courses, document.getElementById('course-content').dataset.course);
    return { root, course, index: Number(root.dataset.lesson), key: root.dataset.practiceKey };
  }

  // ---------- HTML ----------

  /** A sample solution. It is shown only after the user has tried. */
  function solutionHtml({ solution, fields, example }) {
    let text = example ? example.join('\n') : solution;
    if (fields) {
      const examples = fields.filter((field) => field.example);
      text = examples.map((field) => `${field.label}\n${field.kind === 'select' ? field.options[field.example] : field.example}`).join('\n\n');
    } else if (solution && typeof solution !== 'string') {
      text = Object.entries(solution).map(([cell, typed]) => `${cell}:  ${typed}`).join('\n');
    }
    if (!text) return '';
    return `<details class="project__sample"><summary>Show an example solution</summary><pre tabindex="0"><code>${escapeHtml(text)}</code></pre></details>`;
  }

  function feedbackHtml(practice, tool, results) {
    const wrongCount = results.filter((result) => !result.isMet).length;
    const items = results.map(({ label, isMet }) => `
        <li class="${isMet ? 'is-right' : 'is-wrong'}">${icon(isMet ? 'check' : 'close')}<span><span class="visually-hidden">${isMet ? 'Right:' : 'Not yet:'}</span> ${escapeHtml(label)}</span></li>`);
    let details = `<ul class="project__checks is-checked">${items.join('')}</ul>`;
    if (tool.checksItself) details = '';
    // Forms show the errors next to the fields.
    if (tool.mark) details = wrongCount > 0 ? `<p>Look at the messages next to the fields. Left to correct: ${wrongCount}</p>` : '';

    return `
      <h3>${wrongCount === 0 ? 'Well done' : 'Not quite yet'}</h3>
      ${wrongCount === 0 && practice.done ? `<p>${escapeHtml(practice.done)}</p>` : ''}
      ${details}
      ${wrongCount > 0 && practice.hint ? `<p>Hint: ${escapeHtml(practice.hint)}</p>` : ''}
      ${solutionHtml(practice)}`;
  }

  function sectionHtml(course, index, key, title) {
    const { practice, tool, answer, isDone } = getPractice(course, index, key);
    const notes = practice.notes
      ? `<ul class="practice__notes">${practice.notes.map((note) => `<li>${escapeHtml(note)}</li>`).join('')}</ul>`
      : '';
    const checkButton = tool.checksItself ? '' : `<button class="button button--primary" type="button" data-practice="check" data-key="check">${practice.checkLabel || 'Check my work'}</button>`;
    return `
      <section class="practice" data-lesson="${index}" data-practice-key="${key}" aria-labelledby="practice-title-${key}">
        <div class="practice__bar">
          <h2 id="practice-title-${key}">${title}</h2>
          <p class="practice__status">${isDone ? `${icon('check')} Done` : ''}</p>
        </div>
        <p>${escapeHtml(practice.brief)}</p>
        ${notes}
        <div class="practice__tool">${tool.html(practice, answer)}</div>
        <div class="practice__chips">
          ${checkButton}
          <button class="button button--secondary" type="button" data-practice="reset" data-key="reset">Start again</button>
        </div>
        <div class="practice__feedback" role="status"></div>
      </section>`;
  }

  function sections(course, index) {
    const { practice, extra } = course.lessons[index];
    return sectionHtml(course, index, practice.key, 'Try it now')
      + (extra ? sectionHtml(course, index, extra.key, 'More practice') : '');
  }

  // ---------- Updating the page ----------

  function refresh(root, course, index, key) {
    const { practice, tool, answer } = getPractice(course, index, key);
    if (tool.refresh) tool.refresh(root, practice, answer);
  }

  /** Runs after the lesson is on the page: shows results that need the real size or values. */
  function afterDraw(course, index) {
    document.querySelectorAll('.practice').forEach((root) => refresh(root, course, index, root.dataset.practiceKey));
  }

  /** Draws the tool again and returns the focus to the same button or field. */
  function redraw(root, course, index, key) {
    const focusKey = root.contains(document.activeElement) ? document.activeElement.dataset.key : null;
    const { practice, tool, answer } = getPractice(course, index, key);
    const toolBox = root.querySelector('.practice__tool');
    toolBox.innerHTML = tool.html(practice, answer);
    refresh(root, course, index, key);

    const sameElement = focusKey && root.querySelector(`[data-key="${focusKey}"]:not(:disabled)`);
    const target = sameElement || toolBox.querySelector('textarea, input, button:not(:disabled)');
    if (target) target.focus({ preventScroll: true });
  }

  /** Returns true when the practice was finished just now. */
  function showResult(root, course, index, key) {
    const { practice, tool, answer, isDone } = getPractice(course, index, key);
    const results = tool.check(practice, answer);
    root.querySelector('.practice__feedback').innerHTML = feedbackHtml(practice, tool, results);
    if (tool.mark) tool.mark(root, results);
    if (!results.every((result) => result.isMet)) return false;

    app.progress.savePractice(course.id, key, answer, true);
    root.querySelector('.practice__status').innerHTML = `${icon('check')} Done`;
    return !isDone;
  }

  // ---------- Events ----------

  /**
   * Handles a click or typing inside a practice.
   * Returns true when it was finished just now, so course.js can update its button.
   */
  function handleEvent(event) {
    const element = event.target.closest('button, input, textarea, select');
    if (!element || !element.closest('.practice')) return false;
    // Buttons react to a click. Fields react to typing, which is the "input" event.
    if ((event.type === 'click') !== (element.tagName === 'BUTTON')) return false;

    const { root, course, index, key } = findContext(element);
    const { practice, tool, answer } = getPractice(course, index, key);
    const action = element.dataset.practice;
    if (action === 'check') return showResult(root, course, index, key);

    /** For tools that change the answer themselves, or later. change(answer) returns the new answer. */
    const save = (change, shouldDraw = true) => {
      app.progress.savePractice(course.id, key, change(getPractice(course, index, key).answer));
      if (!root.isConnected) return; // the user is already on another page
      root.querySelector('.practice__feedback').innerHTML = '';
      if (!shouldDraw) return;
      if (tool.redraws) redraw(root, course, index, key);
      else refresh(root, course, index, key);
    };

    const newAnswer = action === 'reset' ? getStart(course, practice) : tool.update(practice, answer, element, save);
    if (newAnswer === null) return false;

    app.progress.savePractice(course.id, key, newAnswer);
    root.querySelector('.practice__feedback').innerHTML = ''; // the old result is no longer true
    if (tool.redraws || action === 'reset') redraw(root, course, index, key);
    else refresh(root, course, index, key);

    // A finished conversation shows its result without a button.
    const isFinished = tool.checksItself && tool.check(practice, newAnswer)[0].isMet;
    return isFinished ? showResult(root, course, index, key) : false;
  }

  /** The spreadsheet shows a formula in the active cell, so it must know when the focus moves. */
  function handleFocus(event) {
    if (!event.target.matches('.practice [data-cell]')) return;
    const { root, course, index, key } = findContext(event.target);
    // Wait until the browser has finished moving the focus.
    setTimeout(() => { if (root.isConnected) refresh(root, course, index, key); }, 0);
  }

  /** Enter in a small field clicks the button next to it, for example "Add". */
  function handleKeydown(event) {
    if (event.key !== 'Enter' || !event.target.matches('.practice [data-enter]')) return;
    event.target.closest('.practice').querySelector(event.target.dataset.enter).click();
  }

  app.coursePractice = { getPractice, sections, afterDraw, handleEvent, handleFocus, handleKeydown };
})(window.ReSkill);
