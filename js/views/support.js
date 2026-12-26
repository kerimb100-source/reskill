/**
 * SUPPORT on the page: the question form and conversations on the Help page, and on the
 * Admin page the conversations with a person and the key for the AI assistant.
 * The rules are in js/support.js and js/assistant.js.
 */
window.ReSkill = window.ReSkill || {};

(function (app) {
  'use strict';

  const { escapeHtml, formatDateTime } = app.utils;

  const answering = new Set(); // ids of questions that the assistant is answering right now

  /** The user, a person from support, or the assistant. The assistant never looks like a person. */
  function senderHtml({ from, isAI }, name) {
    if (from === 'user') return `<span translate="no">${escapeHtml(name)}</span>`;
    if (from === 'support') return 'Support';
    return isAI ? 'AI assistant' : 'Automatic assistant';
  }

  function getStatus(question) {
    if (!question.withPerson) return 'With the assistant';
    return app.support.isWaiting(question) ? 'Waiting for a person' : 'Answered';
  }

  /**
   * One question with all its messages and a field for the next one.
   * translate="no" keeps the words of people as they wrote them.
   */
  function questionHtml(question, isSupport) {
    const isAnswering = answering.has(question.id);
    const status = getStatus(question);
    const { name, email } = app.store.readUser(question.userId).profile;
    const id = `reply-${question.id}`;
    const me = isSupport ? 'support' : 'user';

    const messages = question.messages.map((message) => `
          <li class="chat__message ${message.from === me ? 'chat__message--me' : 'chat__message--other'}">
            <span class="chat__name">${senderHtml(message, name)}</span>
            <span class="question__text" translate="no">${escapeHtml(message.text)}</span>
            ${message.link ? `<a class="question__link" href="${escapeHtml(message.link.href)}" translate="no">${escapeHtml(message.link.label)}</a>` : ''}
            <small>${formatDateTime(message.sentAt)}</small>
          </li>`);
    if (isAnswering) messages.push('<li class="chat__message chat__message--other">The assistant is writing…</li>');

    return `
      <li class="account" data-question="${question.id}">
        <div class="account__header">
          <div class="row__content">
            <h3>${app.support.getTopicLabel(question.topic)}</h3>
            ${isSupport ? `<p translate="no">${escapeHtml(name)}, ${escapeHtml(email)}</p>` : ''}
          </div>
          <span class="account__role${status === 'Answered' ? ' account__role--admin' : ''}">${status}</span>
        </div>
        <ul class="chat" role="log" aria-label="Conversation">${messages.join('')}</ul>
        <form class="form" novalidate>
          <div class="field">
            <label for="${id}">${isSupport ? 'Your answer' : 'Write more'}</label>
            <textarea class="input" id="${id}" name="text" rows="2" maxlength="1000" aria-describedby="${id}-error"></textarea>
            <p class="field__error" id="${id}-error"></p>
          </div>
          <div class="practice__chips">
            <button class="button button--secondary" type="submit" ${isAnswering ? 'disabled' : ''}>Send</button>
            ${question.withPerson ? '' : '<button class="button button--accent" type="button" data-call-person>Talk to a person</button>'}
          </div>
        </form>
      </li>`;
  }

  /** Draws all conversations. Text that somebody has started to write stays in its field. */
  function draw(listId, questions, isSupport, emptyText) {
    const list = document.getElementById(listId);
    const drafts = [...list.querySelectorAll('textarea')].map(({ id, value }) => ({ id, value }));
    const focusedId = list.contains(document.activeElement) ? document.activeElement.id : '';

    list.innerHTML = questions.length > 0
      ? questions.map((question) => questionHtml(question, isSupport)).join('')
      : `<li>${emptyText}</li>`;

    drafts.forEach(({ id, value }) => {
      const field = document.getElementById(id);
      if (field) field.value = value;
    });
    if (focusedId && document.getElementById(focusedId)) document.getElementById(focusedId).focus({ preventScroll: true });
  }

  // ---------- Help page ----------

  function drawMine() {
    draw('my-questions', app.support.getMine(), false, 'You have not asked anything yet.');
  }

  /** Lets the assistant answer every question that waits for it, also one from before a refresh. */
  function startAssistant() {
    app.support.getMine().filter((question) => app.support.needsAssistant(question) && !answering.has(question.id)).forEach(async (question) => {
      answering.add(question.id);
      drawMine();
      try {
        await app.support.letAssistantAnswer(question);
      } finally {
        answering.delete(question.id); // also after an error, so the user can write again
      }
      drawMine();
      app.ui.renderAccountMenu();
    });
  }

  /** topic is chosen for the user when they come from a lesson, for example 'excel/3'. */
  function renderHelp(topic) {
    const isLoggedIn = app.accounts.isLoggedIn();
    const form = document.getElementById('ask-form');
    form.hidden = !isLoggedIn;
    document.getElementById('ask-login').hidden = isLoggedIn;
    document.getElementById('my-questions-box').hidden = !isLoggedIn;
    if (!isLoggedIn) return;

    const topics = Object.keys(app.support.TOPICS);
    if (topic && app.support.getTopicLabel(topic) !== app.support.TOPICS.general) topics.unshift(topic);
    form.elements.topic.innerHTML = [...new Set(topics)]
      .map((id) => `<option value="${escapeHtml(id)}">${app.support.getTopicLabel(id)}</option>`).join('');
    form.elements.topic.value = topic && topics.includes(topic) ? topic : 'general';
    app.validation.clearErrors(form);
    document.getElementById('ask-ai-note').hidden = !app.assistant.hasAI();
    document.getElementById('ask-automatic-note').hidden = app.assistant.hasAI();

    drawMine();
    app.support.markSeen();
    startAssistant();
  }

  function handleAsk(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const { required, minLength } = app.validation.rules;
    const values = app.validation.validateForm(form, {
      topic: [],
      text: [required('Write your question.'), minLength(10, 'Write at least 10 characters.')]
    });
    if (!values || !app.support.ask(values.topic, values.text)) return;

    form.reset();
    renderHelp();
    document.querySelector('#my-questions textarea').focus(); // the new conversation is the first one
  }

  // ---------- Admin page ----------

  function renderAdmin() {
    draw('admin-questions', app.support.getForAdmin(), true, 'Nobody has asked for a person yet.');
    const hasAI = app.assistant.hasAI();
    document.getElementById('ai-status').textContent = hasAI
      ? 'The AI assistant is on. It answers questions in this browser.'
      : 'The AI assistant is off. The automatic assistant answers from the frequent questions and lessons.';
    document.getElementById('ai-remove').hidden = !hasAI;
  }

  async function handleKey(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = app.validation.validateForm(form, { key: [app.validation.rules.required('Enter the key.')] });
    if (!values) return;

    const button = form.querySelector('[type="submit"]');
    button.disabled = true;
    const error = await app.assistant.checkKey(values.key);
    button.disabled = false;
    app.validation.setFieldError(form.elements.key, error);
    if (error || !app.accounts.isAdmin() || !app.store.saveAiKey(values.key)) return;

    form.reset();
    renderAdmin();
    app.ui.showToast('The AI assistant is on.');
  }

  function handleRemoveKey() {
    app.store.removeAiKey();
    renderAdmin();
    document.getElementById('ai-key').focus();
    app.ui.showToast('The key was removed from this browser.');
  }

  // ---------- Events ----------

  function handleReply(event, isSupport) {
    event.preventDefault();
    const values = app.validation.validateForm(event.target, { text: [app.validation.rules.required('Write a message.')] });
    if (!values) return;
    const { question } = event.target.closest('[data-question]').dataset;
    if (!app.support.reply(question, values.text, isSupport)) return;

    event.target.reset(); // the message is sent, so the field must not keep it
    if (isSupport) renderAdmin();
    else renderHelp();
    app.ui.renderAccountMenu(); // the number of waiting questions has changed
    app.ui.showToast(isSupport ? 'Answer sent.' : 'Message sent.');
    document.querySelector(`[data-question="${question}"] textarea`).focus({ preventScroll: true });
  }

  function handleCallPerson(event) {
    if (!event.target.closest('[data-call-person]')) return;
    const { question } = event.target.closest('[data-question]').dataset;
    if (!app.support.callPerson(question)) return;
    drawMine();
    app.ui.renderAccountMenu();
    app.ui.showToast('A person will answer you here.');
    document.querySelector(`[data-question="${question}"] textarea`).focus({ preventScroll: true });
  }

  function init() {
    document.getElementById('my-questions').addEventListener('click', handleCallPerson);
    const keyForm = document.getElementById('ai-form');
    keyForm.addEventListener('submit', handleKey);
    app.validation.clearErrorsOnInput(keyForm);
    document.getElementById('ai-remove').addEventListener('click', handleRemoveKey);

    const askForm = document.getElementById('ask-form');
    askForm.addEventListener('submit', handleAsk);
    app.validation.clearErrorsOnInput(askForm);

    [['my-questions', false], ['admin-questions', true]].forEach(([listId, isSupport]) => {
      const list = document.getElementById(listId);
      list.addEventListener('submit', (event) => handleReply(event, isSupport));
      app.validation.clearErrorsOnInput(list);
    });
  }

  app.supportView = { init, renderHelp, renderAdmin };
})(window.ReSkill);
