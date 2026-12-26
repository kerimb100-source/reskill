/**
 * PROGRESS: the rules of the app (calculations only, no HTML).
 * Answers questions like "How far is this course?" and "Which skills does the user have?"
 */
window.ReSkill = window.ReSkill || {};

(function (app) {
  'use strict';

  const { findById, shuffle } = app.utils;

  /** Share of correct answers needed to pass an exam: 6 of 8, or 4 of 5. */
  const PASS_RATIO = 0.75;

  /** Saved progress for a course. Missing values are filled with empty ones. */
  function getRecord(courseId, state = app.store.getState()) {
    const emptyRecord = {
      startedAt: null,
      completedLessons: [], // lesson indexes
      reviewLessons: [], // lessons to read again after a failed exam
      practice: {}, // work in the lessons: { task key: { answer, isDone } }
      projectAnswers: [], // one text per project task
      projectDoneAt: null,
      exam: [], // questions of the current exam (indexes in course.questions)
      lastExam: [], // questions of the previous attempt
      examScore: null,
      completedAt: null,
      certificateId: null,
      certificateName: null // set once, when the certificate is created
    };
    return { ...emptyRecord, ...state.courses[courseId] };
  }

  /**
   * Summary of one course. The order is lessons -> project -> exam.
   * The project and the exam are one step each, so 7 lessons make 9 steps.
   * The admin page passes the state of another user. Everyone else sees their own.
   */
  function getCourseProgress(course, state = app.store.getState()) {
    const record = getRecord(course.id, state);
    const isAdmin = app.accounts.isAdmin(); // an admin can open everything
    const isCompleted = Boolean(record.completedAt);
    const totalSteps = course.lessons.length + 2;
    const doneSteps = record.completedLessons.length + (record.projectDoneAt ? 1 : 0) + (isCompleted ? 1 : 0);

    // Index of the first lesson to read: not done yet, or due for a review.
    // -1 means there is none.
    const nextLesson = course.lessons.findIndex((lesson, index) => (
      !record.completedLessons.includes(index) || record.reviewLessons.includes(index)
    ));

    return {
      record,
      isStarted: Boolean(record.startedAt),
      isCompleted,
      isProjectUnlocked: isAdmin || record.completedLessons.length === course.lessons.length,
      isExamUnlocked: isAdmin || (nextLesson === -1 && Boolean(record.projectDoneAt)),
      nextLesson,
      doneSteps,
      totalSteps
    };
  }

  /** A user can open a lesson when all lessons before it are completed. */
  function isLessonUnlocked(course, index) {
    if (app.accounts.isAdmin()) return true;
    const { completedLessons } = getRecord(course.id);
    return course.lessons.slice(0, index).every((lesson, earlierIndex) => completedLessons.includes(earlierIndex));
  }

  /** A user must do the "Try it now" task first. A lesson that is only read again is already done. */
  function canCompleteLesson(course, index) {
    if (app.accounts.isAdmin()) return true;
    const { completedLessons, practice } = getRecord(course.id);
    const task = practice[course.lessons[index].practice.key];
    return completedLessons.includes(index) || (isLessonUnlocked(course, index) && Boolean(task) && task.isDone);
  }

  /** Lessons + project. */
  function getCourseMinutes(course) {
    return course.lessons.reduce((total, lesson) => total + lesson.minutes, course.project.minutes);
  }

  /** The address where the user should continue a course. */
  function getContinueLink(course) {
    const progress = getCourseProgress(course);
    if (!progress.isStarted || progress.isCompleted) return `#/courses/${course.id}`;
    let step = 'project';
    if (progress.nextLesson !== -1) step = progress.nextLesson + 1;
    else if (progress.isExamUnlocked) step = 'exam';
    return `#/courses/${course.id}/${step}`;
  }

  /** Every skill has exactly one course, so every route can be finished. */
  function findCourseForSkill(skillId) {
    return app.data.courses.find((course) => course.skill === skillId);
  }

  // ---------- Skills ----------

  /** Skills proven in the app: one for every finished course. */
  function getCourseSkills() {
    return app.data.courses
      .filter((course) => getCourseProgress(course).isCompleted)
      .map((course) => course.skill);
  }

  /**
   * All skills the user has: the ones they ticked + the ones from finished courses.
   * A Set stores each value once and has a fast has() check.
   */
  function getOwnedSkills() {
    return new Set([...app.store.getState().skills, ...getCourseSkills()]);
  }

  /** False for a new visitor. Then we must not claim to know what they can do. */
  function knowsUserSkills() {
    return Boolean(app.store.getState().route.from) || getOwnedSkills().size > 0;
  }

  /** Splits a list of needed skills into owned and missing. */
  function compareSkills(neededSkills) {
    const ownedSkills = getOwnedSkills();
    return {
      owned: neededSkills.filter((skillId) => ownedSkills.has(skillId)),
      missing: neededSkills.filter((skillId) => !ownedSkills.has(skillId))
    };
  }

  /**
   * THE MAIN IDEA OF THE APP: compares the user's skills with the skills
   * the new role needs.
   *
   * Returns { owned, toLearn, minutes }:
   *   owned   - needed skills the user already has
   *   toLearn - missing skills and the course for each: [{ skillId, course }]
   *   minutes - total length of the missing courses
   */
  function planRoute(roleId) {
    const { owned, missing } = compareSkills(findById(app.data.roles, roleId).skills);
    const toLearn = missing.map((skillId) => ({ skillId, course: findCourseForSkill(skillId) }));
    const minutes = toLearn.reduce((total, item) => total + getCourseMinutes(item.course), 0);
    return { owned, toLearn, minutes };
  }

  /**
   * Saves a new previous occupation. Its skills are only a suggestion:
   * the user can tick or untick them afterwards.
   */
  function chooseOccupation(occupationId) {
    const occupation = findById(app.data.occupations, occupationId);
    app.store.update((state) => {
      state.route.from = occupationId;
      state.skills = occupation ? [...occupation.skills] : [];
    });
  }

  function setSkill(skillId, isOwned) {
    app.store.update((state) => {
      state.skills = state.skills.filter((id) => id !== skillId);
      if (isOwned) state.skills.push(skillId);
    });
  }

  // ---------- Jobs ----------

  /** An ad is open until the end of its last day. */
  function isJobClosed(job) {
    return new Date(`${job.deadline}T23:59:59`) < new Date();
  }

  // ---------- Practice in lessons ----------

  /**
   * Saves the work in one task. A task that was done once stays done.
   * key is for example "2-try" or "2", see js/data/try-rules.js.
   */
  function savePractice(courseId, key, answer, isDone = false) {
    startCourse(courseId); // does nothing if the course is already started
    const { practice } = getRecord(courseId);
    const wasDone = Boolean(practice[key] && practice[key].isDone);
    app.store.update((state) => {
      state.courses[courseId].practice = { ...practice, [key]: { answer, isDone: isDone || wasDone } };
    });
  }

  /** In how many lessons of the course the "Try it now" task is done. */
  function countPracticeDone(course) {
    const { practice } = getRecord(course.id);
    return course.lessons.filter((lesson) => practice[lesson.practice.key] && practice[lesson.practice.key].isDone).length;
  }

  // ---------- Project ----------

  /**
   * Checks one project task. Returns { isRight, results }.
   * results is only used for text tasks: [{ label, isMet }], one item per requirement.
   */
  function checkTask(task, answer) {
    if (task.type === 'number') {
      // Number('') is 0, so an empty field must be excluded first.
      const isRight = answer !== '' && Math.abs(Number(answer) - task.answer) < 0.005;
      return { isRight, results: [] };
    }
    if (task.type === 'choice') return { isRight: answer === String(task.correct), results: [] };

    const results = task.checks.map((check) => ({ label: check.label, isMet: check.test(answer) }));
    return { isRight: results.every((result) => result.isMet), results };
  }

  function saveProjectAnswer(courseId, taskIndex, answer) {
    startCourse(courseId); // an admin can open the project before the course is started
    app.store.update((state) => { state.courses[courseId].projectAnswers[taskIndex] = answer; });
  }

  /** Accepts the project if every task is right. An accepted project stays accepted. */
  function submitProject(course) {
    if (!getCourseProgress(course).isProjectUnlocked) return;
    const { projectAnswers } = getRecord(course.id);
    const isAccepted = course.project.tasks.every((task, index) => checkTask(task, projectAnswers[index] || '').isRight);
    if (!isAccepted) return;
    app.store.update((state) => {
      const record = state.courses[course.id];
      if (!record.projectDoneAt) record.projectDoneAt = new Date().toISOString();
    });
  }

  // ---------- Exam ----------

  /** One exam uses half of the questions, so the next one can be completely different. */
  function getExamSize(course) {
    return Math.floor(course.questions.length / 2);
  }

  function getPassingScore(course) {
    return Math.ceil(getExamSize(course) * PASS_RATIO);
  }

  /**
   * Chooses the questions for an exam and returns their indexes.
   * An exam that was not submitted is kept, so refreshing the page does not change it.
   * Questions from the previous attempt are used only if there are not enough new ones.
   */
  function drawExam(course) {
    const { exam, lastExam } = getRecord(course.id);
    if (exam.length > 0) return exam;

    const allIndexes = shuffle(course.questions.map((question, index) => index));
    const newIndexes = allIndexes.filter((index) => !lastExam.includes(index));
    const oldIndexes = allIndexes.filter((index) => lastExam.includes(index));
    const chosen = [...newIndexes, ...oldIndexes].slice(0, getExamSize(course));

    startCourse(course.id); // an admin can open the exam before the course is started
    app.store.update((state) => { state.courses[course.id].exam = chosen; });
    return chosen;
  }

  /** True when the answer to one question is right. An answer is { index, answer }. */
  function isAnswerRight(course, { index, answer }) {
    return course.questions[index].correct === answer;
  }

  /** Lessons behind the wrong answers, without duplicates. */
  function getLessonsToReview(course, answers) {
    const wrongAnswers = answers.filter((item) => !isAnswerRight(course, item));
    return [...new Set(wrongAnswers.map((item) => course.questions[item.index].lesson))];
  }

  // ---------- Actions that change saved progress ----------

  function startCourse(courseId) {
    app.store.update((state) => {
      if (!state.courses[courseId]) {
        state.courses[courseId] = { ...getRecord(courseId), startedAt: new Date().toISOString() };
      }
    });
  }

  /**
   * Marks a lesson as completed. It also removes the lesson from the review list.
   * The rule is checked here too, not only in the button, so it cannot be avoided by mistake.
   */
  function completeLesson(courseId, lessonIndex) {
    if (!canCompleteLesson(findById(app.data.courses, courseId), lessonIndex)) return;
    startCourse(courseId); // does nothing if the course is already started
    app.store.update((state) => {
      const record = state.courses[courseId];
      if (!record.completedLessons.includes(lessonIndex)) record.completedLessons.push(lessonIndex);
      record.reviewLessons = record.reviewLessons.filter((index) => index !== lessonIndex);
    });
  }

  /**
   * Saves the best score. The first pass finishes the course.
   * After a failed attempt the exam locks until the right lessons are read again.
   */
  function saveExamResult(course, answers) {
    const score = answers.filter((item) => isAnswerRight(course, item)).length;
    app.store.update((state) => {
      const record = state.courses[course.id];
      record.examScore = Math.max(record.examScore || 0, score);
      record.lastExam = answers.map((item) => item.index);
      record.exam = []; // the next exam will be drawn again
      if (record.completedAt) return; // practice after passing changes nothing else

      if (score >= getPassingScore(course)) {
        record.completedAt = new Date().toISOString();
        record.certificateId = app.store.createId('RS');
      } else {
        record.reviewLessons = getLessonsToReview(course, answers);
      }
    });
    return score;
  }

  /** The name can be set only once, so a certificate cannot be passed on to someone else. */
  function setCertificateName(courseId, name) {
    app.store.update((state) => {
      const record = state.courses[courseId];
      if (!record.certificateName) record.certificateName = name;
      if (!state.profile.name) state.profile.name = name;
    });
  }

  app.progress = {
    getCourseProgress, isLessonUnlocked, canCompleteLesson, getCourseMinutes, getContinueLink, findCourseForSkill,
    getCourseSkills, getOwnedSkills, knowsUserSkills, compareSkills, planRoute, chooseOccupation, setSkill,
    isJobClosed, checkTask, getExamSize, getPassingScore, drawExam, getLessonsToReview,
    startCourse, completeLesson, savePractice, countPracticeDone, saveProjectAnswer, submitProject, saveExamResult, setCertificateName
  };
})(window.ReSkill);
