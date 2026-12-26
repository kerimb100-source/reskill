/**
 * STORE: the only file that reads or writes localStorage.
 *
 * There is no server: all data exists only in this browser, on this device.
 * It is saved as JSON text under these keys:
 *   reskill.accounts        the list of accounts (see accounts.js)
 *   reskill.session         the id of the user who is logged in
 *   reskill.questions       questions to support (see support.js)
 *   reskill.language        the chosen language
 *   reskill.aiKey           the key for the AI assistant, if an admin saved one (see assistant.js)
 *   reskill.v3.{user id}    the progress of one user
 *   reskill.v3              a visitor who is not logged in
 */
window.ReSkill = window.ReSkill || {};

(function (app) {
  'use strict';

  const ACCOUNTS_KEY = 'reskill.accounts';
  const SESSION_KEY = 'reskill.session';
  const QUESTIONS_KEY = 'reskill.questions';
  const LANGUAGE_KEY = 'reskill.language';
  const AI_KEY = 'reskill.aiKey';
  const GUEST_KEY = 'reskill.v3';

  const getUserKey = (userId) => (userId ? `${GUEST_KEY}.${userId}` : GUEST_KEY);

  // ---------- Reading and writing ----------

  /** Returns null if the value is missing or damaged, so the app always starts. */
  function readKey(key) {
    try {
      return JSON.parse(localStorage.getItem(key));
    } catch (error) {
      console.warn(`ReSkill: ${key} could not be read.`, error);
      return null;
    }
  }

  /** Returns false if the browser refused to save (storage full or blocked). */
  function writeKey(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (error) {
      console.error('ReSkill: data could not be saved.', error);
      app.ui.showToast('Your data was not saved. Check that your browser allows storage.', 'error');
      return false;
    }
  }

  function removeKey(key) {
    try {
      localStorage.removeItem(key);
    } catch (error) {
      console.error('ReSkill: data could not be removed.', error);
    }
  }

  // ---------- Progress of one user ----------

  /** A function, so every call returns a fresh object. */
  function createEmptyState() {
    return {
      profile: { name: '', email: '' },
      route: { from: '', to: '' }, // empty until the user chooses
      skills: [],       // [skillId], skills the user says they already have
      courses: {},      // { [courseId]: see emptyRecord in progress.js }
      bookings: [],     // [{ id, mentorId, slot, name, email, message }]
      savedJobs: [],    // [jobId]
      applications: [], // [{ id, jobId, name, email, phone, message, sentAt }]
      helpSteps: [],    // [stepId], ticked first steps on the Help page
      jobTest: [],      // the chosen option for every question of the job test
      cv: {},           // what the user changed on the CV, see getCv in career.js
      lastActiveAt: ''  // when this user last changed something
    };
  }

  /** Reads the data of any user. The admin page uses it too. Without an id, it reads the visitor. */
  function readUser(userId) {
    const state = createEmptyState();
    const saved = readKey(getUserKey(userId));
    if (!saved) return state;

    // Accept a saved value only if it has the same type as the default one.
    Object.keys(state).forEach((key) => {
      const value = saved[key];
      const isSameType = value !== null && typeof value === typeof state[key] && Array.isArray(value) === Array.isArray(state[key]);
      if (isSameType) state[key] = value;
    });
    return state;
  }

  let currentUserId = readKey(SESSION_KEY);
  let state = readUser(currentUserId);

  const getState = () => state;
  const getUserId = () => currentUserId;

  /** Switches to another user. The session stays saved, so they are still logged in tomorrow. */
  function openUser(userId) {
    currentUserId = userId;
    if (userId) writeKey(SESSION_KEY, userId);
    else removeKey(SESSION_KEY);
    state = readUser(userId);
  }

  /**
   * The only way to change the data of the current user. It takes a function that
   * edits the state, then saves the result.
   * Example: update((state) => { state.savedJobs.push('dispatcher'); });
   */
  function update(change) {
    change(state);
    state.lastActiveAt = new Date().toISOString();
    return writeKey(getUserKey(currentUserId), state);
  }

  /** Reads localStorage again, e.g. after another tab changed it. */
  function reload() {
    state = readUser(currentUserId);
  }

  /** Deletes the progress of one user, but keeps the name and email. */
  function resetUser(userId) {
    const { profile } = readUser(userId);
    writeKey(getUserKey(userId), { ...createEmptyState(), profile });
    if (userId === currentUserId) reload();
  }

  /** Deletes everything about one user, also their questions. */
  function removeUser(userId) {
    removeKey(getUserKey(userId));
    saveQuestions(getQuestions().filter((question) => question.userId !== userId));
  }

  /** What a visitor did before registering becomes the start of the new account. */
  function moveGuestTo(userId, profile) {
    const isSaved = writeKey(getUserKey(userId), { ...readUser(null), profile });
    if (isSaved) removeKey(GUEST_KEY);
    return isSaved;
  }

  // ---------- Accounts, questions and language ----------

  const getAccounts = () => readKey(ACCOUNTS_KEY) || [];
  const saveAccounts = (accounts) => writeKey(ACCOUNTS_KEY, accounts);

  /** Questions from before there was an assistant have no "withPerson", and a person answered them. */
  const getQuestions = () => (readKey(QUESTIONS_KEY) || []).map((question) => ({ withPerson: true, ...question }));
  const saveQuestions = (questions) => writeKey(QUESTIONS_KEY, questions);

  const getLanguage = () => readKey(LANGUAGE_KEY);
  const saveLanguage = (language) => writeKey(LANGUAGE_KEY, language);

  const getAiKey = () => readKey(AI_KEY) || '';
  const saveAiKey = (key) => writeKey(AI_KEY, key);
  const removeAiKey = () => removeKey(AI_KEY);

  /** Creates a short unique id. Example: createId('RS') -> 'RS-MB3K2X9A-7F2C' */
  function createId(prefix) {
    const timePart = Date.now().toString(36);
    const randomPart = Math.random().toString(36).slice(2, 6);
    return `${prefix}-${timePart}-${randomPart}`.toUpperCase();
  }

  app.store = {
    ACCOUNTS_KEY, SESSION_KEY, LANGUAGE_KEY, QUESTIONS_KEY, getUserKey, getUserId, getState, update, reload, openUser, readUser, resetUser, removeUser,
    moveGuestTo, getAccounts, saveAccounts, getQuestions, saveQuestions, getLanguage, saveLanguage,
    getAiKey, saveAiKey, removeAiKey, createId
  };
})(window.ReSkill);
