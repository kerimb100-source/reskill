/**
 * CV: a form on one side, the finished page on the other. Every change is saved at once.
 * What goes on the CV is decided in js/career.js. The print styles are in css/pages.css.
 */
window.ReSkill = window.ReSkill || {};
window.ReSkill.views = window.ReSkill.views || {};

(function (app) {
  'use strict';

  const { escapeHtml, formatDate } = app.utils;

  const SIMPLE_FIELDS = ['name', 'goal', 'email', 'phone', 'city', 'about', 'other'];

  /** The two lists with entries that the user can add and remove. */
  const LISTS = {
    jobs: {
      legend: 'Job',
      empty: { title: '', place: '', years: '', tasks: '' },
      fields: [
        { name: 'title', label: 'Your position' },
        { name: 'place', label: 'Company and city' },
        { name: 'years', label: 'Years', placeholder: 'For example: 2019 to 2024' },
        { name: 'tasks', label: 'What you did, one thing per line', isLong: true }
      ]
    },
    schools: {
      legend: 'Education',
      empty: { title: '', place: '', years: '' },
      fields: [
        { name: 'title', label: 'Qualification or course' },
        { name: 'place', label: 'School and city' },
        { name: 'years', label: 'Years', placeholder: 'For example: 2010 to 2014' }
      ]
    }
  };

  const getForm = () => document.getElementById('cv-form');

  // ---------- Form ----------

  function fieldHtml(listName, index, entry, { name, label, placeholder = '', isLong }) {
    const id = `cv-${listName}-${index}-${name}`;
    const attributes = `class="input" id="${id}" data-field="${name}"`;
    const value = escapeHtml(entry[name]);
    return `
      <div class="field">
        <label for="${id}">${label}</label>
        ${isLong
          ? `<textarea ${attributes} rows="3" maxlength="600">${value}</textarea>`
          : `<input ${attributes} type="text" maxlength="100" placeholder="${placeholder}" value="${value}">`}
      </div>`;
  }

  function renderList(listName) {
    const { legend, fields } = LISTS[listName];
    document.getElementById(`cv-${listName}`).innerHTML = app.career.getCv()[listName].map((entry, index) => `
      <fieldset class="cv-entry" data-entry>
        <legend>${legend} ${index + 1}</legend>
        ${fields.map((field) => fieldHtml(listName, index, entry, field)).join('')}
        <button class="button button--secondary" type="button" data-remove="${listName}" data-index="${index}" aria-label="Remove: ${legend} ${index + 1}">Remove</button>
      </fieldset>`).join('');
  }

  /** One checkbox for every skill or completed course. Unticked ones are not on the CV. */
  function renderChoices(id, items, emptyText) {
    const { hidden } = app.career.getCv();
    document.getElementById(id).innerHTML = items.length === 0
      ? `<p class="form__hint">${emptyText}</p>`
      : items.map(({ key, label }) => `
        <label class="checkbox">
          <input type="checkbox" value="${key}" ${hidden.includes(key) ? '' : 'checked'}>
          <span>${label}</span>
        </label>`).join('');
  }

  function fillForm() {
    const form = getForm();
    const cv = app.career.getCv();
    app.validation.clearErrors(form);
    SIMPLE_FIELDS.forEach((name) => { form.elements[name].value = cv[name]; });
    renderList('jobs');
    renderList('schools');
    renderChoices('cv-skills', app.career.getCvSkills(), 'No skills yet. Choose your previous work on the <a href="#/">home page</a>, and we will suggest some.');
    renderChoices('cv-courses', app.career.getCvCourses(), 'A course appears here when you complete it.');
  }

  /** Reads all entries of one list from the form. */
  function readList(listName) {
    return [...document.querySelectorAll(`#cv-${listName} [data-entry]`)].map((fieldset) => {
      const entry = {};
      fieldset.querySelectorAll('[data-field]').forEach((field) => { entry[field.dataset.field] = field.value; });
      return entry;
    });
  }

  function saveForm() {
    const form = getForm();
    const changes = { jobs: readList('jobs'), schools: readList('schools') };
    SIMPLE_FIELDS.forEach((name) => { changes[name] = form.elements[name].value; });
    changes.hidden = [...form.querySelectorAll('[type="checkbox"]:not(:checked)')].map((checkbox) => checkbox.value);
    app.career.saveCv(changes);
    renderPreview();
  }

  // ---------- The finished CV ----------

  /** Text from the user is never translated and never becomes HTML. */
  const userText = (tag, text, className = '') => (text.trim() ? `<${tag} class="${className}" translate="no">${escapeHtml(text.trim())}</${tag}>` : '');

  const section = (title, content) => (content ? `<section class="cv__section"><h3>${title}</h3>${content}</section>` : '');

  function entryHtml({ title, place, years, tasks = [] }) {
    return `
      <div class="cv__entry">
        <div class="cv__entry-header">${userText('h4', title)}${userText('p', years, 'cv__years')}</div>
        ${userText('p', place)}
        ${tasks.length > 0 ? `<ul>${tasks.map((task) => userText('li', task)).join('')}</ul>` : ''}
      </div>`;
  }

  function listHtml(items) {
    return items.length > 0 ? `<ul>${items.join('')}</ul>` : '';
  }

  function renderPreview() {
    const cv = app.career.buildCv();
    const contact = [cv.email, cv.phone, cv.city].map((text) => userText('li', text)).join('');

    document.getElementById('cv-preview').innerHTML = `
      <header class="cv__header">
        ${userText('h2', cv.name) || '<h2>Your name</h2>'}
        ${userText('p', cv.goal, 'cv__goal')}
        ${contact ? `<ul class="cv__contact">${contact}</ul>` : ''}
      </header>
      ${section('About me', userText('p', cv.about, 'cv__about'))}
      ${section('Work experience', cv.jobs.map(entryHtml).join(''))}
      ${section('Education', cv.schools.map(entryHtml).join(''))}
      ${section('Skills', listHtml(cv.skills.map(({ label }) => `<li>${label}</li>`)))}
      ${section('Completed courses', listHtml(cv.courses.map(({ label, completedAt }) => `<li><span>${label}</span>, <span>ReSkill</span>, <span>${formatDate(completedAt)}</span></li>`)))}
      ${section('Other', listHtml(cv.other.map((line) => userText('li', line))))}`;
  }

  // ---------- Actions ----------

  function addEntry(listName) {
    app.career.saveCv({ [listName]: [...readList(listName), { ...LISTS[listName].empty }] });
    renderList(listName);
    document.querySelector(`#cv-${listName} [data-entry]:last-child .input`).focus();
  }

  function removeEntry(listName, index) {
    const entries = readList(listName);
    const remove = () => {
      app.career.saveCv({ [listName]: entries.filter((entry, position) => position !== index) });
      renderList(listName);
      renderPreview();
      document.querySelector(`[data-add="${listName}"]`).focus();
    };

    if (!app.career.isFilled(entries[index])) {
      remove();
      return;
    }
    app.ui.confirmAction({
      title: 'Remove this entry?',
      text: 'What you wrote in it will be deleted.',
      acceptLabel: 'Remove',
      onConfirm: remove
    });
  }

  /** Prints only if the contact details make sense, because an employer needs them. */
  function printCv() {
    const { required, fullName, email, phone } = app.validation.rules;
    const values = app.validation.validateForm(getForm(), {
      name: [required('Enter your full name.'), fullName],
      email: [required('Enter your email.'), email],
      phone: [phone]
    });
    if (values) window.print();
  }

  function init() {
    const form = getForm();
    form.addEventListener('input', saveForm);
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      printCv();
    });
    form.addEventListener('click', (event) => {
      const addButton = event.target.closest('[data-add]');
      const removeButton = event.target.closest('[data-remove]');
      if (addButton) addEntry(addButton.dataset.add);
      if (removeButton) removeEntry(removeButton.dataset.remove, Number(removeButton.dataset.index));
    });
    app.validation.clearErrorsOnInput(form);
  }

  function render() {
    fillForm();
    renderPreview();
    return 'My CV';
  }

  app.views.cv = { init, render };
})(window.ReSkill);
