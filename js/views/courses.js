/**
 * COURSE CATALOGUE: search, filters, sorting and course cards.
 */
window.ReSkill = window.ReSkill || {};
window.ReSkill.views = window.ReSkill.views || {};

(function (app) {
  'use strict';

  const { formatMinutes, matchesSearch, plural } = app.utils;
  const LEVELS = { beginner: 'Beginner', intermediate: 'Intermediate' };

  /** Card used here and on the home page. */
  function courseCard(course) {
    const progress = app.progress.getCourseProgress(course);
    let status = LEVELS[course.level];
    if (progress.isCompleted) status = 'Completed';
    else if (progress.isStarted) status = 'In progress';

    return `
      <article class="course-card" data-category="${course.category}">
        ${app.ui.miniLine(progress.doneSteps, progress.totalSteps)}
        <p class="course-card__category">${app.ui.categoryLabel(course.category)}</p>
        <h3 class="course-card__title"><a href="#/courses/${course.id}">${course.title}</a></h3>
        <p class="course-card__summary">${course.summary}</p>
        <p class="course-card__meta">
          <span>${formatMinutes(app.progress.getCourseMinutes(course))}</span>
          <span>${status}</span>
        </p>
      </article>`;
  }

  /** Returns the courses that match the current filters, in the chosen order. */
  function getVisibleCourses(filters) {
    const visible = app.data.courses.filter((course) => {
      const matchesCategory = !filters.category || course.category === filters.category;
      const matchesLevel = !filters.level || course.level === filters.level;
      const texts = [
        course.title, course.summary, app.ui.categoryLabel(course.category), app.data.skills[course.skill],
        ...course.outcomes, ...course.lessons.map((lesson) => lesson.title)
      ];
      return matchesCategory && matchesLevel && matchesSearch(filters.search, texts);
    });

    // filter() returned a new array, so sort() does not change the original data.
    if (filters.sort === 'title') {
      visible.sort((a, b) => a.title.localeCompare(b.title, app.i18n.locale));
    } else if (filters.sort === 'duration') {
      visible.sort((a, b) => app.progress.getCourseMinutes(a) - app.progress.getCourseMinutes(b));
    }
    return visible;
  }

  function render() {
    const form = document.getElementById('course-filters');
    const courses = getVisibleCourses({
      search: form.elements.search.value,
      level: form.elements.level.value,
      sort: form.elements.sort.value,
      category: form.elements['course-category'].value
    });

    document.getElementById('course-count').textContent = plural(courses.length, 'course', 'courses');
    document.getElementById('course-list').innerHTML = courses.length > 0
      ? courses.map(courseCard).join('')
      : app.ui.emptyState(
        'No courses match your search',
        'Try a shorter word or clear the filters.',
        '<button class="button button--secondary" type="button" data-clear-filters>Clear filters</button>'
      );
    return 'Courses';
  }

  function init() {
    const form = document.getElementById('course-filters');
    form.addEventListener('input', render); // fires for typing, selects and radios
    form.addEventListener('submit', (event) => event.preventDefault());

    // Event delegation: the button is created later, so we listen on its parent.
    document.getElementById('course-list').addEventListener('click', (event) => {
      if (!event.target.closest('[data-clear-filters]')) return;
      form.reset();
      render();
      form.elements.search.focus();
    });
  }

  app.views.courses = { init, render, courseCard, LEVELS };
})(window.ReSkill);
