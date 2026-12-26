/**
 * SINGLE COURSE: overview, lessons, and the frame for the practice, the project and the exam.
 *   #/courses/excel          -> overview
 *   #/courses/excel/2        -> second lesson (its practice is in course-practice.js)
 *   #/courses/excel/project  -> project (course-project.js)
 *   #/courses/excel/exam     -> exam (course-exam.js)
 */
window.ReSkill = window.ReSkill || {};
window.ReSkill.views = window.ReSkill.views || {};

(function (app) {
  'use strict';

  const { escapeHtml, findById, formatMinutes, icon, plural } = app.utils;

  // ---------- Side panel ----------

  function stationHtml({ href, label, number, isDone, isCurrent, isLocked }) {
    let symbol = number;
    if (isLocked) symbol = icon('lock');
    if (isDone) symbol = icon('check');

    return `
      <li class="stations__item${isDone ? ' is-done' : ''}">
        <a class="stations__link${isLocked ? ' is-locked' : ''}" href="${href}"${isCurrent ? ' aria-current="step"' : ''}>
          <span class="stations__dot">${symbol}</span>
          <span class="stations__label">${label}${isDone ? '<span class="visually-hidden">, completed</span>' : ''}</span>
        </a>
      </li>`;
  }

  function sidePanel(course, step) {
    const progress = app.progress.getCourseProgress(course);
    const lessonStations = course.lessons.map((lesson, index) => stationHtml({
      href: `#/courses/${course.id}/${index + 1}`,
      label: lesson.title,
      number: index + 1,
      isDone: progress.record.completedLessons.includes(index) && !progress.record.reviewLessons.includes(index),
      isCurrent: step === String(index + 1),
      isLocked: !app.progress.isLessonUnlocked(course, index)
    }));
    const projectStation = stationHtml({
      href: `#/courses/${course.id}/project`,
      label: 'Project',
      number: 'P',
      isDone: Boolean(progress.record.projectDoneAt),
      isCurrent: step === 'project',
      isLocked: !progress.isProjectUnlocked
    });
    const examStation = stationHtml({
      href: `#/courses/${course.id}/exam`,
      label: 'Exam',
      number: 'E',
      isDone: progress.isCompleted,
      isCurrent: step === 'exam',
      isLocked: !progress.isExamUnlocked
    });
    return `
      <aside class="course__side" aria-label="Course contents">
        <p><a class="text-link" href="#/courses">All courses</a></p>
        <p class="course__name"><a href="#/courses/${course.id}">${course.title}</a></p>
        <p class="course__progress">${progress.doneSteps} of ${progress.totalSteps} steps completed</p>
        <ol class="stations">${lessonStations.join('')}${projectStation}${examStation}</ol>
      </aside>`;
  }

  // ---------- Overview ----------

  function overview(course) {
    const progress = app.progress.getCourseProgress(course);
    let action = '<button class="button button--primary" type="button" data-start-course>Start course</button>';
    if (progress.isCompleted) {
      action = `
        <a class="button button--primary" href="#/certificate/${course.id}">Open certificate</a>
        <a class="button button--secondary" href="#/courses/${course.id}/project">My project</a>
        <a class="button button--secondary" href="#/courses/${course.id}/1">Review lessons</a>`;
    } else if (progress.isStarted) {
      action = `<a class="button button--primary" href="${app.progress.getContinueLink(course)}">Continue course</a>`;
    }

    return `
      <h1>${course.title}</h1>
      <p class="course__lead">${course.summary}</p>
      <dl class="course__facts">
        <div><dt>Length</dt><dd>${formatMinutes(app.progress.getCourseMinutes(course))}</dd></div>
        <div><dt>Content</dt><dd>${plural(course.lessons.length, 'lesson', 'lessons')} with practice, a project and an exam</dd></div>
        <div><dt>Level</dt><dd>${app.views.courses.LEVELS[course.level]}</dd></div>
        <div><dt>Price</dt><dd>Free</dd></div>
      </dl>
      <section class="course__outcomes">
        <h2>After this course you can</h2>
        <ul class="check-list">
          ${course.outcomes.map((outcome) => `<li>${icon('check')}<span>${outcome}</span></li>`).join('')}
        </ul>
      </section>
      <section class="lesson-task">
        <h2>Your project: ${course.project.title}</h2>
        <p>${escapeHtml(course.project.brief)}</p>
      </section>
      <div class="course__actions">${action}</div>`;
  }

  // ---------- Lesson ----------

  /** Turns one body item (paragraph, list or code) into HTML. */
  function bodyItem(item) {
    if (typeof item === 'string') return `<p>${escapeHtml(item)}</p>`;
    if (item.list) return `<ul>${item.list.map((text) => `<li>${escapeHtml(text)}</li>`).join('')}</ul>`;
    // tabindex lets keyboard users scroll long code lines sideways.
    return `<pre tabindex="0"><code>${escapeHtml(item.code)}</code></pre>`;
  }

  function lessonPage(course, index) {
    const lesson = course.lessons[index];
    const progress = app.progress.getCourseProgress(course);
    const isReview = progress.record.reviewLessons.includes(index);

    return `
      <p class="course__progress">Lesson ${index + 1} of ${course.lessons.length}, ${lesson.minutes} min</p>
      <h1>${lesson.title}</h1>
      ${isReview ? '<p class="notice notice--review">You missed an exam question about this lesson. Read it again to unlock the exam.</p>' : ''}
      <div class="lesson-body">${lesson.body.map(bodyItem).join('')}</div>
      ${app.coursePractice.sections(course, index)}
      <div class="course__actions" id="lesson-actions">${lessonActions(course, index)}</div>
      <p class="form__hint">Is something in this lesson unclear? <a href="#/help/ask/${course.id}/${index + 1}">Ask support</a></p>`;
  }

  /** The buttons at the end of a lesson. They change when the practice is done. */
  function lessonActions(course, index) {
    const { record } = app.progress.getCourseProgress(course);
    const previous = index > 0 ? `<a class="button button--secondary" href="#/courses/${course.id}/${index}">Previous</a>` : '';
    const isReview = record.reviewLessons.includes(index);
    const isDone = record.completedLessons.includes(index) && !isReview;
    const isPracticeDone = app.coursePractice.getPractice(course, index).isDone;
    const isLast = index === course.lessons.length - 1;

    let mainButton;
    if (isDone) {
      mainButton = `<a class="button button--primary" href="#/courses/${course.id}/${isLast ? 'project' : index + 2}">${isLast ? 'Go to the project' : 'Next lesson'}</a>`;
    } else if (!app.progress.canCompleteLesson(course, index)) {
      return `
        <p class="notice notice--review" id="lesson-locked">Finish the “Try it now” task to unlock the ${isLast ? 'project' : 'next lesson'}.</p>
        <button class="button button--primary" type="button" disabled aria-describedby="lesson-locked">Complete lesson and continue</button>${previous}`;
    } else {
      // Only an admin can skip the task.
      let label = isPracticeDone ? 'Complete lesson and continue' : 'Skip the task and continue';
      if (isReview) label = 'I have read it again';
      const style = isPracticeDone || isReview ? 'primary' : 'secondary';
      mainButton = `<button class="button button--${style}" type="button" data-complete-lesson="${index}">${label}</button>`;
    }
    return mainButton + previous;
  }

  // ---------- Locked steps ----------

  /** Shown when the user opens a lesson, the project or the exam too early. step is '3', 'project' or 'exam'. */
  function lockedPage(course, step) {
    const { record } = app.progress.getCourseProgress(course);
    const remaining = course.lessons.length - record.completedLessons.length;
    const isLesson = Number(step) > 0;
    let text = 'Finish the project first. It shows that you can use what you learned.';
    if (isLesson) text = 'The lessons build on each other. Complete the earlier ones first, in order.';
    else if (remaining > 0) text = `You have ${plural(remaining, 'lesson', 'lessons')} left before the project and the exam.`;
    else if (record.reviewLessons.length > 0) text = `Read ${plural(record.reviewLessons.length, 'lesson', 'lessons')} again, then you can take a new exam.`;

    return `
      <h1>${isLesson ? `Lesson ${step}` : `The ${step}`} is still locked</h1>
      <p class="course__lead">${text}</p>
      <div class="course__actions">
        <a class="button button--primary" href="${app.progress.getContinueLink(course)}">Continue learning</a>
      </div>`;
  }

  // ---------- Rendering and events ----------

  function renderCourse(course, step) {
    const progress = app.progress.getCourseProgress(course);
    let main;
    if (!step) main = overview(course);
    else if (step === 'project') main = progress.isProjectUnlocked ? app.courseProject.page(course) : lockedPage(course, step);
    else if (step === 'exam') main = progress.isExamUnlocked ? app.courseExam.page(course) : lockedPage(course, step);
    else if (!app.progress.isLessonUnlocked(course, Number(step) - 1)) main = lockedPage(course, step);
    else main = lessonPage(course, Number(step) - 1);

    drawCourse(course, step, main);
  }

  /** Puts the side panel and the main part on the page. */
  function drawCourse(course, step, main) {
    const content = document.getElementById('course-content');
    content.dataset.category = course.category;
    content.dataset.course = course.id;
    content.innerHTML = `${sidePanel(course, step)}<article class="course__main">${main}</article>`;

    const lessonIndex = Number(step) - 1; // NaN for the overview, project and exam
    if (document.querySelector('.practice') && course.lessons[lessonIndex]) app.coursePractice.afterDraw(course, lessonIndex);
  }

  /** Returns the page title, or null when the course or the step does not exist. */
  function render([courseId, step]) {
    const course = findById(app.data.courses, courseId);
    if (!course) return null;

    const isValidStep = !step || step === 'project' || step === 'exam' || Boolean(course.lessons[Number(step) - 1]);
    if (!isValidStep) return null;

    renderCourse(course, step);
    return course.title;
  }

  /** Draws a result and moves the user (and the screen reader) to it. */
  function showResult(course, step, main, resultId) {
    drawCourse(course, step, main);
    window.scrollTo(0, 0);
    document.getElementById(resultId).focus({ preventScroll: true });
  }

  function handleSubmit(event) {
    event.preventDefault();
    const form = event.target;
    const course = findById(app.data.courses, document.getElementById('course-content').dataset.course);

    if (form.id === 'project-form') {
      app.progress.submitProject(course);
      showResult(course, 'project', app.courseProject.page(course, true), 'project-result');
      return;
    }

    const answers = app.courseExam.readAnswers(form);
    if (!answers) return;
    const score = app.progress.saveExamResult(course, answers);
    showResult(course, 'exam', app.courseExam.resultPage(course, answers, score), 'exam-result');
  }

  /** Sends an event to the practice and updates the lesson button when the practice is finished. */
  function handlePractice(event) {
    if (!app.coursePractice.handleEvent(event)) return;
    const course = findById(app.data.courses, document.getElementById('course-content').dataset.course);
    const index = Number(document.querySelector('.practice').dataset.lesson);
    document.getElementById('lesson-actions').innerHTML = lessonActions(course, index);
  }

  function init() {
    const content = document.getElementById('course-content');

    // The content changes all the time, so one listener on the parent handles all buttons.
    content.addEventListener('click', (event) => {
      const courseId = content.dataset.course;
      const completeButton = event.target.closest('[data-complete-lesson]');

      if (event.target.closest('[data-start-course]')) {
        // A visitor sees the login form on the next page. The course starts when they are logged in.
        if (app.accounts.isLoggedIn()) app.progress.startCourse(courseId);
        window.location.hash = `#/courses/${courseId}/1`;
      } else if (completeButton) {
        const course = findById(app.data.courses, courseId);
        const index = Number(completeButton.dataset.completeLesson);
        app.progress.completeLesson(courseId, index);
        // The next unread lesson, the project or the exam. An admin who jumped ahead goes to the lesson after this one.
        const isJump = !course.lessons.slice(0, index).every((lesson, i) => app.progress.getCourseProgress(course).record.completedLessons.includes(i));
        window.location.hash = isJump && course.lessons[index + 1] ? `#/courses/${courseId}/${index + 2}` : app.progress.getContinueLink(course);
      } else if (event.target.closest('[data-retry-exam]')) {
        renderCourse(findById(app.data.courses, courseId), 'exam');
        window.scrollTo(0, 0);
        content.querySelector('.exam input').focus({ preventScroll: true });
      }
    });

    content.addEventListener('click', handlePractice);
    content.addEventListener('input', handlePractice);
    content.addEventListener('keydown', app.coursePractice.handleKeydown);
    content.addEventListener('focusin', app.coursePractice.handleFocus);
    content.addEventListener('focusout', app.coursePractice.handleFocus);

    content.addEventListener('submit', handleSubmit);
    content.addEventListener('input', (event) => {
      if (event.target.closest('#project-form')) app.courseProject.handleInput(content.dataset.course, event.target);
    });
  }

  app.views.course = { init, render };
})(window.ReSkill);
