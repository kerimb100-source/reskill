/**
 * TESTS: check the rules of the app, not how the pages look.
 * Open tests/index.html in a browser to run them.
 */
(function (app) {
  'use strict';

  const { group, test, equal, runAll } = window.testTools;
  const { progress, career, accounts, support, assistant, store, formulas, utils, checks } = app;
  const { rules } = app.validation;

  const excel = utils.findById(app.data.courses, 'excel');
  const PASSWORD = 'example-pass-1'; // exists only in the temporary storage

  // ---------- Helpers ----------

  function startFresh() {
    window.localStorage.clear();
    store.openUser(null);
  }

  const register = (name) => accounts.register({ name: `${name} Example`, email: `${name}@example.com`, password: PASSWORD });
  const logIn = (name, password = PASSWORD) => accounts.logIn({ email: `${name}@example.com`, password });

  /** Most rules are for users, and the first account is always the admin. */
  async function registerAdminAndUser() {
    await register('admin');
    await register('user');
  }

  function finishLesson(course, index) {
    progress.savePractice(course.id, course.lessons[index].practice.key, 'my work', true);
    progress.completeLesson(course.id, index);
  }

  /** Answers an exam with the given number of right answers. */
  function takeExam(course, rightCount) {
    const answers = progress.drawExam(course).map((index, position) => {
      const { correct } = course.questions[index];
      return { index, answer: position < rightCount ? correct : correct + 1 };
    });
    return progress.saveExamResult(course, answers);
  }

  // ---------- Route and skills ----------

  group('Route planner');

  test('Previous work suggests skills, and the user can correct them', () => {
    const { id, skills } = app.data.occupations[0];
    progress.chooseOccupation(id);
    equal(store.getState().skills, skills);
    progress.setSkill(skills[0], false);
    equal(store.getState().skills.includes(skills[0]), false);
  });

  test('Every needed skill is either owned or has a course', () => {
    progress.chooseOccupation(app.data.occupations[0].id);
    app.data.roles.forEach((role) => {
      const { owned, toLearn } = progress.planRoute(role.id);
      equal(owned.length + toLearn.length, role.skills.length);
      equal(toLearn.every(({ course }) => Boolean(course)), true);
    });
  });

  test('A completed course gives its skill', () => {
    equal(progress.getOwnedSkills().has('excel'), false);
    progress.startCourse('excel');
    takeExam(excel, progress.getExamSize(excel));
    equal(progress.getOwnedSkills().has('excel'), true);
  });

  // ---------- Job test and CV ----------

  group('Job test');

  test('In every question, each role belongs to exactly one answer', () => {
    const roleIds = app.data.roles.map(({ id }) => id).sort();
    const wrong = app.data.jobTest.filter(({ options }) => (
      JSON.stringify(options.flatMap(({ roles }) => roles).sort()) !== JSON.stringify(roleIds)
    ));
    equal(wrong.map(({ question }) => question), []);
  });

  test('Someone who always chooses the answers of one role gets that role', () => {
    const results = app.data.roles.map(({ id }) => {
      const answers = app.data.jobTest.map(({ options }) => options.findIndex(({ roles }) => roles.includes(id)));
      const [first, second] = career.getJobMatches(answers);
      return first.role.id === id && first.reasons.length === answers.length && second.reasons.length < answers.length;
    });
    equal(results.every(Boolean), true);
  });

  test('If two roles fit equally, the one with more owned skills comes first', () => {
    const getOrder = () => career.getJobMatches([]).map(({ role }) => role.id); // no answers: all roles are equal
    equal(getOrder()[0], 'support');
    ['accuracy', 'organization', 'bookkeeping'].forEach((skillId) => progress.setSkill(skillId, true));
    equal(getOrder()[0], 'bookkeeping');
  });

  test('The chosen job becomes the goal of the route planner', () => {
    career.chooseRole('web');
    store.reload();
    equal(store.getState().route.to, 'web');
  });

  group('CV');

  test('The CV starts with the name, email and goal that the app already knows', async () => {
    await register('admin');
    career.chooseRole('web');
    const { name, email, goal } = career.getCv();
    equal([name, email, goal], ['admin Example', 'admin@example.com', utils.findById(app.data.roles, 'web').label]);
  });

  test('Changes stay after a refresh, and an empty field stays empty', async () => {
    await register('admin');
    career.saveCv({ email: '', phone: '061 123 456' });
    store.reload();
    const { name, email, phone } = career.getCv();
    equal([name, email, phone], ['admin Example', '', '061 123 456']);
  });

  test('Owned skills and completed courses are on the CV, but the user can leave them out', () => {
    progress.setSkill('accuracy', true);
    progress.setSkill('cv', true); // the skill of writing a CV is never on the CV
    takeExam(excel, 8);
    const getKeys = ({ skills, courses }) => [...skills, ...courses].map(({ key }) => key);
    equal(getKeys(career.buildCv()), ['skill-accuracy', 'skill-excel', 'course-excel']);
    career.saveCv({ hidden: ['skill-accuracy', 'course-excel'] });
    equal(getKeys(career.buildCv()), ['skill-excel']);
  });

  test('Empty entries and empty lines are not on the CV', () => {
    const empty = { title: '', place: ' ', years: '', tasks: '' };
    career.saveCv({ jobs: [empty, { ...empty, title: 'Waiter', tasks: 'Served guests\n\n  Trained new people ' }] });
    equal(career.buildCv().jobs, [{ title: 'Waiter', place: ' ', years: '', tasks: ['Served guests', 'Trained new people'] }]);
  });

  test('Every user has a separate CV, and deleting the progress deletes it', async () => {
    await registerAdminAndUser();
    career.saveCv({ city: 'Sarajevo' });
    await logIn('admin');
    equal(career.getCv().city, '');
    await logIn('user');
    equal(career.getCv().city, 'Sarajevo');
    store.resetUser(store.getUserId());
    equal(career.getCv().city, '');
  });

  // ---------- Lessons, projects and exams ----------

  group('Lessons and projects');

  test('A user cannot skip a lesson', async () => {
    await registerAdminAndUser();
    equal([0, 1, 2].map((index) => progress.isLessonUnlocked(excel, index)), [true, false, false]);
    finishLesson(excel, 0);
    equal([0, 1, 2].map((index) => progress.isLessonUnlocked(excel, index)), [true, true, false]);
  });

  test('A lesson is not completed without its task', async () => {
    await registerAdminAndUser();
    progress.completeLesson('excel', 0);
    equal(progress.getCourseProgress(excel).record.completedLessons, []);
  });

  test('An admin can open every lesson, project and exam', async () => {
    await register('admin');
    const { isProjectUnlocked, isExamUnlocked } = progress.getCourseProgress(excel);
    equal([progress.isLessonUnlocked(excel, 6), isProjectUnlocked, isExamUnlocked], [true, true, true]);
  });

  test('The project opens after the last lesson, and an empty project is not accepted', async () => {
    await registerAdminAndUser();
    equal(progress.getCourseProgress(excel).isProjectUnlocked, false);
    excel.lessons.forEach((lesson, index) => finishLesson(excel, index));
    equal(progress.getCourseProgress(excel).isProjectUnlocked, true);
    progress.submitProject(excel);
    equal(progress.getCourseProgress(excel).isExamUnlocked, false);
  });

  group('Exams');

  test('An exam has half of the questions, without repeating one', () => {
    const exam = progress.drawExam(excel);
    equal(exam.length, excel.questions.length / 2);
    equal(new Set(exam).size, exam.length);
  });

  test('Opening the exam again does not change the questions', () => {
    const exam = progress.drawExam(excel);
    equal(progress.drawExam(excel), exam);
  });

  test('The second attempt has only new questions', () => {
    const first = progress.drawExam(excel);
    takeExam(excel, 0);
    equal(progress.drawExam(excel).filter((index) => first.includes(index)), []);
  });

  test('One point below the limit fails, and the wrong lessons must be read again', () => {
    takeExam(excel, progress.getPassingScore(excel) - 1);
    const { isCompleted, record } = progress.getCourseProgress(excel);
    equal([isCompleted, record.certificateId], [false, null]);
    equal(record.reviewLessons.length > 0, true);
  });

  test('75% passes and creates a certificate', () => {
    equal(progress.getPassingScore(excel), 6);
    takeExam(excel, 6);
    const { isCompleted, record } = progress.getCourseProgress(excel);
    equal([isCompleted, record.certificateId.startsWith('RS-')], [true, true]);
  });

  test('The name on a certificate cannot be changed', () => {
    takeExam(excel, 8);
    progress.setCertificateName('excel', 'Amra Example');
    progress.setCertificateName('excel', 'Someone Else');
    equal(progress.getCourseProgress(excel).record.certificateName, 'Amra Example');
  });

  // ---------- Accounts ----------

  group('Accounts');

  test('The first account is the admin, the next one is a user', async () => {
    await registerAdminAndUser();
    equal(store.getAccounts().map(({ role }) => role), ['admin', 'user']);
  });

  test('The password is not saved, only its hash', async () => {
    await register('admin');
    const saved = JSON.stringify(store.getAccounts());
    equal([saved.includes(PASSWORD), store.getAccounts()[0].hash.length], [false, 64]);
  });

  test('The same password gives two different hashes', async () => {
    await registerAdminAndUser();
    const [first, second] = store.getAccounts();
    equal(first.hash === second.hash, false);
  });

  test('Login works only with the right password', async () => {
    await register('admin');
    accounts.logOut();
    equal(await logIn('admin', 'wrong-pass-1'), 'The email or the password is wrong.');
    equal(accounts.isLoggedIn(), false);
    equal(await logIn('admin'), '');
    equal(accounts.isLoggedIn(), true);
  });

  test('An email can be used only once', async () => {
    await register('admin');
    equal(await register('admin'), 'An account with this email already exists. Log in instead.');
    equal(store.getAccounts().length, 1);
  });

  test('Every user has separate progress, and it stays after logging out', async () => {
    await registerAdminAndUser();
    finishLesson(excel, 0);
    await logIn('admin');
    equal(progress.getCourseProgress(excel).record.completedLessons, []);
    await logIn('user');
    equal(progress.getCourseProgress(excel).record.completedLessons, [0]);
  });

  test('A user cannot change roles or delete other accounts', async () => {
    await registerAdminAndUser();
    await register('visitor');
    const [, user, visitor] = store.getAccounts();
    accounts.setRole(visitor.id, 'admin');
    accounts.remove(user.id);
    equal(store.getAccounts().map(({ role }) => role), ['admin', 'user', 'user']);
  });

  test('The last admin cannot be removed while there are users', async () => {
    await registerAdminAndUser();
    await logIn('admin');
    const [admin] = store.getAccounts();
    accounts.setRole(admin.id, 'user');
    accounts.remove(admin.id);
    equal(store.getAccounts().map(({ role }) => role), ['admin', 'user']);
  });

  test('Damaged data does not stop the app', () => {
    window.localStorage.setItem(store.getUserKey(null), '{"skills": "not a list", "savedJobs": ["driver"]}');
    store.reload();
    equal([store.getState().skills, store.getState().savedJobs], [[], ['driver']]);
  });

  // ---------- Support ----------

  group('Support and the assistant');

  test('The assistant knows when the user wants a person', () => {
    const wishes = ['I want to talk to a human', 'Hoću da razgovaram s čovjekom', 'Bir insanla konuşmak istiyorum', 'admin'];
    equal(wishes.map(assistant.wantsPerson), [true, true, true, true]);
    equal(['How do I calm an angry person?', 'I forgot my password'].map(assistant.wantsPerson), [false, false]);
  });

  test('Without a key, the automatic assistant finds a frequent question', async () => {
    const { text, isAI } = await assistant.answer({ topic: 'general', messages: [{ from: 'user', text: 'I forgot my password' }] });
    const expected = app.data.help.faq.find(({ keywords }) => keywords.includes('password')).answer;
    equal([text, isAI], [expected, false]);
  });

  test('If the AI service does not work, the automatic assistant answers', async () => {
    const realFetch = window.fetch;
    let requestCount = 0;
    window.fetch = async () => { requestCount += 1; throw new TypeError('No internet'); };
    try {
      store.saveAiKey('not-a-real-key');
      const { isAI } = await assistant.answer({ topic: 'general', messages: [{ from: 'user', text: 'I forgot my password' }] });
      equal([isAI, requestCount], [false, 2]); // both models were asked
    } finally {
      window.fetch = realFetch;
    }
  });

  test('The admin sees a conversation only after the user asks for a person', async () => {
    await registerAdminAndUser();
    support.ask('general', 'I forgot my password');
    equal(support.getForAdmin().length, 0);
    support.callPerson(support.getMine()[0].id);
    equal([support.getForAdmin().length, support.countWaiting()], [1, 1]);
  });

  test('Only an admin can answer as support', async () => {
    await registerAdminAndUser();
    support.ask('general', 'Question');
    const [{ id }] = support.getMine();
    support.callPerson(id);
    equal(support.reply(id, 'A false answer', true), false);
    await logIn('admin');
    equal(support.reply(id, 'The answer', true), true);
    await logIn('user');
    equal(support.countNewAnswers(), 1);
  });

  // ---------- Spreadsheet ----------

  group('Practice spreadsheet');

  const cells = { A1: '10', A2: '20', A3: '30', B1: 'Food', B2: 'Rent', B3: 'food' };
  const calculate = (formula) => formulas.getSafeValue({ ...cells, D1: formula }, 'D1');

  test('Multiplication comes before addition, and brackets come first', () => {
    equal([calculate('=2+3*4'), calculate('=(2+3)*4'), calculate('=10-2-3')], [14, 20, 5]);
  });

  test('The functions from the courses give the same results as Excel', () => {
    equal([calculate('=SUM(A1:A3)'), calculate('=AVERAGE(A1:A3)'), calculate('=MAX(A1:A3)')], [60, 20, 30]);
    equal([calculate('=SUMIF(B1:B3,"Food",A1:A3)'), calculate('=COUNTIF(A1:A3,">10")')], [40, 2]);
    equal([calculate('=IF(A1<15,"Order","OK")'), calculate('=XLOOKUP("Rent",B1:B3,A1:A3)')], ['Order', 20]);
  });

  test('Mistakes show an error code', () => {
    equal([calculate('=A1/0'), calculate('=NOTHING(A1)'), calculate('=D1+1'), calculate('=XLOOKUP("Car",B1:B3,A1:A3)')],
      ['#DIV/0!', '#NAME?', '#CIRCULAR!', '#N/A']);
  });

  test('A copied formula moves, but a locked cell stays', () => {
    equal(formulas.shiftFormula('=E2*$H$1', 1), '=E3*$H$1');
  });

  // ---------- Forms, texts and safety ----------

  group('Forms and texts');

  test('HTML from the user becomes plain text', () => {
    equal(utils.escapeHtml('<img onerror="x">'), '&lt;img onerror=&quot;x&quot;&gt;');
  });

  test('Forms accept good values and refuse bad ones', () => {
    const isAccepted = (rule, values) => values.map((value) => rule(value) === '');
    equal(isAccepted(rules.email, ['amra@example.com', 'amra@example', 'amra example.com']), [true, false, false]);
    equal(isAccepted(rules.phone, ['+387 61 123 456', '061/123-456', '123']), [true, true, false]);
    equal(isAccepted(rules.password, ['lozinka1', 'lozinka', '12345678', 'abc1']), [true, false, false, false]);
    equal(isAccepted(rules.fullName, ['Amra Hodžić', 'Amra']), [true, false]);
  });

  test('Search works without our special letters', () => {
    equal([utils.matchesSearch('hadzic', ['Amila Hadžić']), utils.matchesSearch('hadzic', ['Selma Begović'])], [true, false]);
  });

  test('Text tasks check the number of words and the facts', () => {
    equal(checks.minWords(3).test('only two'), false);
    equal(checks.mentions('Day', 'thursday').test('It arrives on Thursday.'), true);
    equal(checks.avoids('No blame', 'your fault').test(''), false);
  });

  // ---------- Data ----------

  group('Course data');

  test('Every question has one right answer and belongs to a lesson', () => {
    const wrong = app.data.courses.flatMap((course) => course.questions.filter(({ options, correct, lesson }) => (
      new Set(options).size !== options.length || !options[correct] || !course.lessons[lesson]
    )));
    equal(wrong.map(({ question }) => question), []);
  });

  test('Every lesson has a task with its own key', () => {
    app.data.courses.forEach((course) => {
      const keys = course.lessons.map((lesson) => lesson.practice.key);
      equal([keys.every(Boolean), new Set(keys).size], [true, course.lessons.length]);
    });
  });

  test('Jobs and roles use only skills that exist', () => {
    const used = [...app.data.jobs, ...app.data.roles].flatMap(({ skills }) => skills);
    equal(used.filter((skillId) => !app.data.skills[skillId]), []);
  });

  test('Translations use only blanks that exist in the English text', () => {
    const wrong = ['bs', 'tr'].flatMap((language) => Object.entries(app.lang[language].texts).filter(([english, translation]) => {
      const blankCount = (english.match(/\{n?\}/g) || []).length;
      return (translation.match(/\{(\d)\}/g) || []).some((blank) => Number(blank[1]) > blankCount);
    }));
    equal(wrong.map(([english]) => english), []);
  });

  runAll(startFresh);
})(window.ReSkill);
