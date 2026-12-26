/**
 * HOME PAGE: route planner, skill editor, featured courses and official figures.
 */
window.ReSkill = window.ReSkill || {};
window.ReSkill.views = window.ReSkill.views || {};

(function (app) {
  'use strict';

  const { findById, formatMinutes, icon, plural } = app.utils;
  const FEATURED_COURSES = ['digital-basics', 'excel', 'cv-and-interview'];

  /** Fills a <select> from an array of { id, label }. The first option means "nothing chosen". */
  function fillSelect(select, items, selectedId) {
    const options = items.map((item) => `<option value="${item.id}">${item.label}</option>`);
    select.innerHTML = `<option value="">Choose…</option>${options.join('')}`;
    select.value = findById(items, selectedId) ? selectedId : '';
  }

  // ---------- Route ----------

  /** HTML of one station. "index" delays its animation a little (see pages.css). */
  function stationHtml({ label, note, isOwned, isEnd }, index) {
    const classes = ['route__stop'];
    if (isOwned) classes.push('is-owned');
    if (isEnd) classes.push('route__stop--end');

    return `
      <li class="${classes.join(' ')}" style="--index: ${index}">
        <span class="route__dot">${isOwned && !isEnd ? icon('check') : ''}</span>
        <span class="route__label">${label}</span>
        <span class="route__note">${note}</span>
      </li>`;
  }

  function drawRoute(stations, summary, buttonText, buttonLink) {
    document.getElementById('route-line').innerHTML = stations.map(stationHtml).join('');
    document.getElementById('route-summary').textContent = summary;
    const button = document.getElementById('route-cta');
    button.textContent = buttonText;
    button.href = buttonLink;
  }

  /** Shown until both fields are chosen: an example without any claims about the user. */
  function renderEmptyRoute(occupation, role) {
    drawRoute(
      [
        { label: occupation ? occupation.label : 'Your previous work', note: 'Start', isOwned: true, isEnd: true },
        { label: 'Skills you already have', note: 'Nothing to repeat' },
        { label: 'Skills to learn', note: 'One free course each' },
        { label: role ? role.label : 'The work you want', note: 'Goal', isEnd: true }
      ],
      'Choose your previous work and the work you want to see your route.',
      'Browse courses',
      '#/courses'
    );
  }

  /** Calculates the route for the saved selection and draws it. */
  function renderRoute() {
    const { from, to } = app.store.getState().route;
    const occupation = findById(app.data.occupations, from);
    const role = findById(app.data.roles, to);

    renderSkillEditor();
    if (!occupation || !role) {
      renderEmptyRoute(occupation, role);
      return;
    }

    const plan = app.progress.planRoute(to);
    const isReady = plan.toLearn.length === 0;
    const skillName = (skillId) => app.data.skills[skillId];
    const stations = [
      { label: occupation.label, note: 'Start', isOwned: true, isEnd: true },
      ...plan.owned.map((skillId) => ({ label: skillName(skillId), note: 'You have this', isOwned: true })),
      ...plan.toLearn.map(({ skillId, course }) => ({
        label: `<a href="${app.progress.getContinueLink(course)}">${skillName(skillId)}</a>`,
        note: `Course, ${formatMinutes(app.progress.getCourseMinutes(course))}`
      })),
      { label: role.label, note: 'Goal', isOwned: isReady, isEnd: true }
    ];

    if (isReady) {
      drawRoute(stations, 'You have all the skills you need. It is time to apply.', 'See jobs', '#/jobs');
      return;
    }

    const { course } = plan.toLearn[0];
    const isStarted = app.progress.getCourseProgress(course).isStarted;
    drawRoute(
      stations,
      `You have ${plan.owned.length} of the ${role.skills.length} skills you need. Left to do: ${plural(plan.toLearn.length, 'course', 'courses')}, about ${formatMinutes(plan.minutes)} in total.`,
      isStarted ? 'Continue course' : 'Start the first course',
      app.progress.getContinueLink(course)
    );
  }

  // ---------- Skill editor ----------

  /** One checkbox per skill. Skills from finished courses are fixed. */
  function renderSkillEditor() {
    const ownedSkills = app.progress.getOwnedSkills();
    const courseSkills = app.progress.getCourseSkills();

    document.getElementById('skill-count').textContent = `(${ownedSkills.size})`;
    document.getElementById('skill-options').innerHTML = Object.entries(app.data.skills)
      .map(([id, label]) => {
        const isFromCourse = courseSkills.includes(id);
        return `
          <label class="checkbox">
            <input type="checkbox" value="${id}" ${ownedSkills.has(id) ? 'checked' : ''} ${isFromCourse ? 'disabled' : ''}>
            <span>${label}${isFromCourse ? ' (course completed)' : ''}</span>
          </label>`;
      })
      .join('');
  }

  // ---------- Official figures ----------

  function renderFigures() {
    const { items, sourceName, sourceUrl } = app.data.figures;
    document.getElementById('figures').innerHTML = items
      .map((item) => `<div class="figures__item"><dt>${item.label}</dt><dd>${item.value}</dd></div>`)
      .join('');
    document.getElementById('figures-source').innerHTML = `Source: <a href="${sourceUrl}">${sourceName}</a>`;
  }

  /** Runs once when the app starts. */
  function init() {
    const form = document.getElementById('route-form');
    const skillOptions = document.getElementById('skill-options');

    form.elements.from.addEventListener('change', (event) => {
      app.progress.chooseOccupation(event.target.value);
      renderRoute();
    });
    form.elements.to.addEventListener('change', (event) => {
      app.store.update((state) => { state.route.to = event.target.value; });
      renderRoute();
    });
    form.addEventListener('submit', (event) => event.preventDefault());

    skillOptions.addEventListener('change', (event) => {
      const { value, checked } = event.target;
      app.progress.setSkill(value, checked);
      renderRoute();
      // The checkboxes were drawn again, so return the focus for keyboard users.
      skillOptions.querySelector(`[value="${value}"]`).focus({ preventScroll: true });
    });

    renderFigures();
  }

  /** Runs every time the page is opened. */
  function render() {
    const { route } = app.store.getState();
    fillSelect(document.getElementById('route-from'), app.data.occupations, route.from);
    fillSelect(document.getElementById('route-to'), app.data.roles, route.to);
    renderRoute();

    document.getElementById('featured-courses').innerHTML = FEATURED_COURSES
      .map((id) => app.views.courses.courseCard(findById(app.data.courses, id)))
      .join('');
    return 'Home';
  }

  app.views.home = { init, render };
})(window.ReSkill);
