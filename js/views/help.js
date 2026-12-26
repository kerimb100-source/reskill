/**
 * HELP: first steps after losing a job, employment offices, legal aid, support,
 * frequent questions and questions to support (js/views/support.js).
 * The content is in js/data/help.js.
 */
window.ReSkill = window.ReSkill || {};
window.ReSkill.views = window.ReSkill.views || {};

(function (app) {
  'use strict';

  const { formatDate } = app.utils;

  // ---------- First steps ----------

  function renderSteps() {
    const { steps } = app.data.help;
    const doneIds = app.store.getState().helpSteps;
    const doneCount = steps.filter((step) => doneIds.includes(step.id)).length;

    document.getElementById('help-count').textContent = `${doneCount} of ${steps.length} steps done`;
    document.getElementById('help-steps').innerHTML = steps.map((step) => `
      <li>
        <label class="help-step">
          <input type="checkbox" value="${step.id}" ${doneIds.includes(step.id) ? 'checked' : ''}>
          <span><strong>${step.title}</strong>${step.text}</span>
        </label>
      </li>`).join('');
  }

  function handleStepChange(event) {
    const { value, checked } = event.target;
    app.store.update((state) => {
      state.helpSteps = state.helpSteps.filter((id) => id !== value);
      if (checked) state.helpSteps.push(value);
    });
    renderSteps();
    // The list was drawn again, so return the focus for keyboard users.
    document.querySelector(`#help-steps [value="${value}"]`).focus({ preventScroll: true });
  }

  // ---------- Contacts ----------

  /** Website and phone. Both are optional. "tel:" links start a call on a phone. */
  function contactLinks({ name, url, phone }) {
    const website = url ? `<a class="text-link" href="${url}" aria-label="Website: ${name}">Website</a>` : '';
    const call = phone ? `<a class="text-link" href="tel:${phone.replace(/\s/g, '')}">${phone}</a>` : '';
    return website || call ? `<p class="contact__links">${website}${call}</p>` : '';
  }

  function officeHtml(office) {
    return `
      <li class="contact">
        <h3>${office.region}</h3>
        <p>${office.name}</p>
        <ul class="contact__rules">${office.rules.map((rule) => `<li>${rule}</li>`).join('')}</ul>
        ${office.source ? `<p class="contact__source">Source: <a href="${office.source}">WageIndicator, summary of the law</a></p>` : ''}
        ${contactLinks(office)}
      </li>`;
  }

  function contactHtml(contact) {
    return `
      <li class="contact">
        <h3>${contact.name}</h3>
        <p>${contact.text}</p>
        ${contactLinks(contact)}
      </li>`;
  }

  /** "#/help/ask/excel/3" chooses the third Excel lesson as the topic of the question. */
  function render([part, ...topic]) {
    renderSteps();
    app.supportView.renderHelp(part === 'ask' ? topic.join('/') : '');
    return 'Help after losing a job';
  }

  /** Contacts never change while the app is open, so they are drawn only once. */
  function init() {
    const { offices, legal, support, faq, checkedOn } = app.data.help;
    document.getElementById('help-offices').innerHTML = offices.map(officeHtml).join('');
    document.getElementById('help-legal').innerHTML = legal.map(contactHtml).join('');
    document.getElementById('help-support').innerHTML = support.map(contactHtml).join('');
    document.getElementById('help-faq').innerHTML = faq.map(({ question, answer }) => `
      <details class="faq"><summary>${question}</summary><p>${answer}</p></details>`).join('');
    document.getElementById('help-checked').textContent = formatDate(checkedOn);
    document.getElementById('help-steps').addEventListener('change', handleStepChange);
  }

  app.views.help = { init, render };
})(window.ReSkill);
