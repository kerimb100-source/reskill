/**
 * JOB TEST: eight short questions, then the jobs that fit the answers best.
 * How the answers are counted is decided in js/career.js.
 */
window.ReSkill = window.ReSkill || {};
window.ReSkill.views = window.ReSkill.views || {};

(function (app) {
  'use strict';

  const getContent = () => document.getElementById('job-test-content');

  // ---------- Questions ----------

  function questionHtml({ question, options }, index) {
    return `
      <fieldset class="exam__question">
        <legend>${index + 1}. ${question}</legend>
        <div class="exam__options">
          ${options.map((option, optionIndex) => `
            <label class="exam__option">
              <input type="radio" name="question-${index}" value="${optionIndex}">
              <span>${option.text}</span>
            </label>`).join('')}
        </div>
      </fieldset>`;
  }

  function showQuestions() {
    getContent().innerHTML = `
      <form class="exam" id="job-test-form" novalidate>
        ${app.data.jobTest.map(questionHtml).join('')}
        <div>
          <p class="field__error" id="job-test-error" role="alert"></p>
          <button class="button button--primary" type="submit">Show my result</button>
        </div>
      </form>`;
  }

  // ---------- Result ----------

  function matchHtml({ role, reasons }, isBest) {
    const total = app.data.jobTest.length;
    const { owned, missing } = app.progress.compareSkills(role.skills);
    const bar = app.data.jobTest.map((question, index) => `<span class="${index < reasons.length ? 'is-owned' : ''}"></span>`).join('');

    return `
      <li class="job-match">
        <h3>${role.label}</h3>
        <div>
          <p>Fits ${reasons.length} of your ${total} answers</p>
          <div class="match-bar" aria-hidden="true">${bar}</div>
        </div>
        ${isBest ? `
          <div>
            <h4>Because you chose</h4>
            <ul class="job-match__reasons">${reasons.map((reason) => `<li>${reason}</li>`).join('')}</ul>
          </div>` : ''}
        <div>
          <h4>Skills for this job</h4>
          ${app.ui.skillTags(owned, missing)}
        </div>
        <button class="button ${isBest ? 'button--primary' : 'button--secondary'}" type="button" data-role="${role.id}">Show the route to this job</button>
      </li>`;
  }

  /** The best match, and two more to compare it with. */
  function showResult(answers) {
    const matches = app.career.getJobMatches(answers).slice(0, 3);
    getContent().innerHTML = `
      <h2 id="job-test-result" tabindex="-1">Your best match: ${matches[0].role.label}</h2>
      <p>This is a suggestion to help you start, not a professional assessment. You can choose any job you like.</p>
      <ol class="job-matches">${matches.map((match, index) => matchHtml(match, index === 0)).join('')}</ol>
      <button class="button button--secondary" type="button" id="job-test-again">Take the test again</button>`;
  }

  // ---------- Events ----------

  function handleSubmit(event) {
    event.preventDefault();
    const questions = [...event.target.querySelectorAll('fieldset')];
    const firstUnanswered = questions.find((fieldset) => !fieldset.querySelector(':checked'));
    if (firstUnanswered) {
      document.getElementById('job-test-error').textContent = 'Answer all the questions. We moved you to the first one that is missing.';
      firstUnanswered.querySelector('input').focus();
      return;
    }

    const answers = questions.map((fieldset) => Number(fieldset.querySelector(':checked').value));
    app.career.saveJobTest(answers);
    showResult(answers);
    window.scrollTo(0, 0);
    document.getElementById('job-test-result').focus({ preventScroll: true });
  }

  function handleClick(event) {
    const roleButton = event.target.closest('[data-role]');
    if (roleButton) {
      app.career.chooseRole(roleButton.dataset.role);
      app.router.goTo('#/');
      app.ui.showToast('Your new goal is saved.');
    }
    if (event.target.closest('#job-test-again')) {
      app.career.saveJobTest([]);
      showQuestions();
      window.scrollTo(0, 0);
      getContent().querySelector('input').focus({ preventScroll: true });
    }
  }

  function init() {
    getContent().addEventListener('submit', handleSubmit);
    getContent().addEventListener('click', handleClick);
  }

  /** The last result stays until the user takes the test again. */
  function render() {
    const { jobTest } = app.store.getState();
    if (jobTest.length === app.data.jobTest.length) showResult(jobTest);
    else showQuestions();
    return 'Which job suits me?';
  }

  app.views.jobTest = { init, render };
})(window.ReSkill);
