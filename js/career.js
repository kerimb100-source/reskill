/**
 * CAREER: the rules of the job test and the CV (calculations only, no HTML).
 */
window.ReSkill = window.ReSkill || {};

(function (app) {
  'use strict';

  const { findById } = app.utils;

  // ---------- The test "Which job suits me?" ----------

  /**
   * Compares the answers with every target role. answers[i] is the chosen option of question i.
   * Returns [{ role, reasons, ownedCount }], the best match first. "reasons" are the user's
   * answers that fit the role, so the page can explain the result.
   * If two roles fit equally, the one for which the user already has more skills comes first.
   */
  function getJobMatches(answers) {
    const chosen = app.data.jobTest.map((question, index) => question.options[answers[index]]).filter(Boolean);
    return app.data.roles
      .map((role) => ({
        role,
        reasons: chosen.filter((option) => option.roles.includes(role.id)).map((option) => option.text),
        ownedCount: app.progress.compareSkills(role.skills).owned.length
      }))
      .sort((a, b) => b.reasons.length - a.reasons.length || b.ownedCount - a.ownedCount);
  }

  function saveJobTest(answers) {
    app.store.update((state) => { state.jobTest = answers; });
  }

  /** The chosen role becomes the goal of the route planner. */
  function chooseRole(roleId) {
    app.store.update((state) => { state.route.to = roleId; });
  }

  // ---------- CV ----------

  /** What the user typed. Before the first change, we suggest what the app already knows. */
  function getCv() {
    const { profile, route, cv } = app.store.getState();
    const role = findById(app.data.roles, route.to);
    const suggestion = {
      name: profile.name,
      email: profile.email,
      phone: '',
      city: '',
      goal: role ? role.label : '',
      about: '',
      jobs: [],    // [{ title, place, years, tasks }]
      schools: [], // [{ title, place, years }]
      other: '',
      hidden: []   // skills and courses that should not be on the CV, for example 'skill-excel'
    };
    return { ...suggestion, ...cv };
  }

  /** Saves some fields of the CV, for example saveCv({ phone: '061 123 456' }). */
  function saveCv(changes) {
    return app.store.update((state) => { state.cv = { ...getCv(), ...changes }; });
  }

  /** Skills that can be on the CV. "How to write a CV" is useful, but not something to write in it. */
  function getCvSkills() {
    return [...app.progress.getOwnedSkills()]
      .filter((id) => id !== 'cv' && app.data.skills[id])
      .map((id) => ({ key: `skill-${id}`, label: app.data.skills[id] }));
  }

  /** Completed courses, the newest first. */
  function getCvCourses() {
    return app.data.courses
      .map((course) => ({ course, record: app.progress.getCourseProgress(course).record }))
      .filter(({ record }) => record.completedAt)
      .sort((a, b) => b.record.completedAt.localeCompare(a.record.completedAt))
      .map(({ course, record }) => ({ key: `course-${course.id}`, label: course.title, completedAt: record.completedAt }));
  }

  const isFilled = (entry) => Object.values(entry).some((value) => value.trim());

  /** Each line of a text is one item. Empty lines are left out. */
  const getLines = (text) => text.split('\n').map((line) => line.trim()).filter(Boolean);

  /** The finished CV: without empty entries, and only with the skills and courses the user left on. */
  function buildCv() {
    const cv = getCv();
    const isShown = ({ key }) => !cv.hidden.includes(key);
    return {
      ...cv,
      jobs: cv.jobs.filter(isFilled).map((job) => ({ ...job, tasks: getLines(job.tasks) })),
      schools: cv.schools.filter(isFilled),
      other: getLines(cv.other),
      skills: getCvSkills().filter(isShown),
      courses: getCvCourses().filter(isShown)
    };
  }

  app.career = { getJobMatches, saveJobTest, chooseRole, getCv, saveCv, getCvSkills, getCvCourses, isFilled, buildCv };
})(window.ReSkill);
