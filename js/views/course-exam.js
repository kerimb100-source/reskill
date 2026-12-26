/**
 * COURSE EXAM: draws the questions and the result.
 * Which questions are used, and how they are graded, is decided in js/progress.js.
 *
 * course.js calls page() to draw the exam and handles the submit event.
 */
window.ReSkill = window.ReSkill || {};

(function (app) {
  'use strict';

  const { escapeHtml, plural, shuffle } = app.utils;

  /** One question without an answer. "index" is its place in course.questions, "number" its place on the page. */
  function questionHtml(question, index, number) {
    // Each option keeps its original index as the value, so shuffling does not affect grading.
    const options = question.options.map((option, optionIndex) => `
        <label class="exam__option">
          <input type="radio" name="question-${index}" value="${optionIndex}">
          <span>${escapeHtml(option)}</span>
        </label>`);

    return `
      <fieldset class="exam__question">
        <legend>${number}. ${escapeHtml(question.question)}</legend>
        <div class="exam__options">${shuffle(options).join('')}</div>
      </fieldset>`;
  }

  function page(course) {
    const { record, isCompleted } = app.progress.getCourseProgress(course);
    const examSize = app.progress.getExamSize(course);
    const bestScore = record.examScore === null ? '' : ` Your best score so far: ${record.examScore} of ${examSize}.`;
    const questionIndexes = app.progress.drawExam(course);

    return `
      <h1>Exam: ${course.title}</h1>
      <p class="course__lead">You need ${app.progress.getPassingScore(course)} of ${examSize} correct answers to pass. Every attempt has different questions.${bestScore}</p>
      ${isCompleted ? `<p class="notice">You have completed this course. <a href="#/certificate/${course.id}">Open certificate</a></p>` : ''}
      <form class="exam" id="exam-form" novalidate>
        ${questionIndexes.map((index, position) => questionHtml(course.questions[index], index, position + 1)).join('')}
        <div>
          <p class="field__error" id="exam-error" role="alert"></p>
          <button class="button button--primary" type="submit">Check answers</button>
        </div>
      </form>`;
  }

  /**
   * Reads the form. Returns [{ index, answer }], where answer is the chosen
   * option, or null (and shows an error) if a question has no answer.
   */
  function readAnswers(form) {
    const questions = [...form.querySelectorAll('fieldset')];
    const firstUnanswered = questions.find((fieldset) => !fieldset.querySelector(':checked'));
    if (firstUnanswered) {
      document.getElementById('exam-error').textContent = 'Answer all the questions. We moved you to the first one that is missing.';
      firstUnanswered.querySelector('input').focus();
      return null;
    }

    return questions.map((fieldset) => {
      const input = fieldset.querySelector(':checked');
      return { index: Number(input.name.replace('question-', '')), answer: Number(input.value) };
    });
  }

  /**
   * One question after grading. After a failed attempt we do not reveal the
   * correct answer. We only say which lesson explains it.
   */
  function checkedQuestionHtml(course, { index, answer }, position, showAnswers) {
    const question = course.questions[index];
    const isRight = answer === question.correct;
    const correctAnswer = !isRight && showAnswers
      ? `<p class="exam__option is-correct"><span>${escapeHtml(question.options[question.correct])}</span><span class="exam__verdict">Correct answer</span></p>`
      : '';
    const explanation = isRight || showAnswers
      ? escapeHtml(question.explanation)
      : `Read again: <a href="#/courses/${course.id}/${question.lesson + 1}">${course.lessons[question.lesson].title}</a>`;

    return `
      <section class="exam__question">
        <h3>${position + 1}. ${escapeHtml(question.question)}</h3>
        <div class="exam__options">
          <p class="exam__option ${isRight ? 'is-correct' : 'is-wrong'}">
            <span>${escapeHtml(question.options[answer])}</span>
            <span class="exam__verdict">${isRight ? 'Correct' : 'Incorrect'}</span>
          </p>
          ${correctAnswer}
        </div>
        <p class="exam__explanation">${explanation}</p>
      </section>`;
  }

  function resultText(course, answers, isPassed, isCompleted) {
    if (isPassed) return 'You passed the exam and your certificate is ready.';
    const needed = `You need ${app.progress.getPassingScore(course)} to pass.`;
    if (isCompleted) return `${needed} You keep the certificate you already earned.`;
    const reviewCount = app.progress.getLessonsToReview(course, answers).length;
    return `${needed} Read ${plural(reviewCount, 'lesson', 'lessons')} again. Your next exam will have new questions.`;
  }

  function resultPage(course, answers, score) {
    const isPassed = score >= app.progress.getPassingScore(course);
    const { isCompleted } = app.progress.getCourseProgress(course);
    const actions = isCompleted
      ? `<a class="button button--primary" href="#/certificate/${course.id}">Open certificate</a>
          <button class="button button--secondary" type="button" data-retry-exam>Take another exam</button>`
      : `<a class="button button--primary" href="${app.progress.getContinueLink(course)}">Read again</a>`;

    return `
      <h1>Exam result</h1>
      <div class="exam-result${isPassed ? ' exam-result--passed' : ''}" id="exam-result" tabindex="-1">
        <h2>${score} of ${answers.length} correct</h2>
        <p>${resultText(course, answers, isPassed, isCompleted)}</p>
        <div class="course__actions">${actions}</div>
      </div>
      <div class="exam">
        ${answers.map((item, position) => checkedQuestionHtml(course, item, position, isCompleted)).join('')}
      </div>`;
  }

  app.courseExam = { page, readAnswers, resultPage };
})(window.ReSkill);
