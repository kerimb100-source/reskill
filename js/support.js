/**
 * SUPPORT: conversations between users and support (rules only, no HTML).
 *
 * The assistant (js/assistant.js) answers first. When the user asks for a person,
 * "withPerson" becomes true, the assistant stops, and an admin sees the whole conversation.
 *
 * A question is { id, userId, topic, messages, withPerson, isSeen }.
 *   topic     'general', 'account'... or a lesson, for example 'excel/3'
 *   messages  [{ from: 'user', 'assistant' or 'support', text, sentAt, link?, isAI? }], the oldest first
 *   isSeen    false when there is an answer from a person that the user has not opened yet
 *
 * LIMIT: there is no server, so the admin sees questions only from this browser.
 */
window.ReSkill = window.ReSkill || {};

(function (app) {
  'use strict';

  const TOPICS = {
    general: 'Something else',
    account: 'Account and login',
    courses: 'Courses, projects and exams',
    certificates: 'Certificates',
    jobs: 'Jobs and mentors',
    ideas: 'An idea or a mistake in the app'
  };

  /** The name of a topic. A lesson shows the course and the title of the lesson. */
  function getTopicLabel(topic) {
    const [courseId, lessonNumber] = topic.split('/');
    const course = app.utils.findById(app.data.courses, courseId);
    const lesson = course && course.lessons[lessonNumber - 1];
    return lesson ? `${course.title}: ${lesson.title}` : TOPICS[topic] || TOPICS.general;
  }

  const getLast = (messages) => messages[messages.length - 1];

  /** True when a person has to answer: the last words, without the assistant, are from the user. */
  const isWaiting = ({ withPerson, messages }) => withPerson && getLast(messages.filter(({ from }) => from !== 'assistant')).from === 'user';

  /** True when it is the assistant's turn. */
  const needsAssistant = ({ withPerson, messages }) => !withPerson && getLast(messages).from === 'user';

  const getMine = () => app.store.getQuestions().filter((question) => question.userId === app.store.getUserId());

  /** For the admin: only conversations with a person. Those that wait for an answer come first. */
  const getForAdmin = () => app.store.getQuestions().filter(({ withPerson }) => withPerson).sort((a, b) => isWaiting(b) - isWaiting(a));

  const createMessage = (from, text, more = {}) => ({ from, text, sentAt: new Date().toISOString(), ...more });

  // ---------- Actions. They return false if the browser could not save. ----------

  function ask(topic, text) {
    const question = {
      id: app.store.createId('Q'),
      userId: app.store.getUserId(),
      topic,
      messages: [createMessage('user', text)],
      withPerson: false,
      isSeen: true
    };
    return app.store.saveQuestions([question, ...app.store.getQuestions()]);
  }

  /** An admin answers as support. Users can only write in their own questions. */
  function reply(questionId, text, isSupport) {
    if (isSupport && !app.accounts.isAdmin()) return false;
    const questions = app.store.getQuestions();
    const question = questions.find((item) => item.id === questionId);
    if (!question || (!isSupport && question.userId !== app.store.getUserId())) return false;

    question.messages.push(createMessage(isSupport ? 'support' : 'user', text));
    question.isSeen = !isSupport;
    return app.store.saveQuestions(questions);
  }

  /** The user wants a person. The admin gets the whole conversation, so nobody has to explain twice. */
  function callPerson(questionId) {
    const questions = app.store.getQuestions();
    const question = questions.find((item) => item.id === questionId);
    if (!question || question.withPerson) return false;
    question.withPerson = true;
    question.messages.push(createMessage('assistant', app.i18n.t('I passed the whole conversation to a person. The answer will appear here.')));
    return app.store.saveQuestions(questions);
  }

  /** Asks the assistant and saves its answer. Returns false if nothing was added. */
  async function letAssistantAnswer(question) {
    const { text, link, isAI, wantsPerson } = await app.assistant.answer(question);
    if (wantsPerson) return callPerson(question.id);

    // Read again: while the AI was thinking, the user may have called a person or deleted the account.
    const questions = app.store.getQuestions();
    const current = questions.find((item) => item.id === question.id);
    if (!current || !needsAssistant(current)) return false;
    current.messages.push(createMessage('assistant', text, { link, isAI }));
    return app.store.saveQuestions(questions);
  }

  /** Runs when the user opens the Help page and sees the answers. */
  function markSeen() {
    if (!getMine().some((question) => !question.isSeen)) return;
    const userId = app.store.getUserId();
    app.store.saveQuestions(app.store.getQuestions().map((question) => (
      question.userId === userId ? { ...question, isSeen: true } : question
    )));
  }

  const countNewAnswers = () => getMine().filter((question) => !question.isSeen).length;
  const countWaiting = () => app.store.getQuestions().filter(isWaiting).length;

  app.support = {
    TOPICS, getTopicLabel, isWaiting, needsAssistant, getMine, getForAdmin, ask, reply, callPerson, letAssistantAnswer, markSeen, countNewAnswers, countWaiting
  };
})(window.ReSkill);
