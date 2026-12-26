/**
 * RULES for the "Try it now" tasks in try-computer.js and try-people.js.
 *
 * In these tasks people use their own data, so there is often no single right answer.
 * The rules check that the work is complete and that the formulas are right for
 * whatever numbers the user typed.
 */
window.ReSkill = window.ReSkill || {};

(function (app) {
  'use strict';

  // ---------- Form fields ----------
  // Every rule returns a function that gets the value and returns an error, or '' if it is fine.

  const matches = (pattern, message) => (value) => (pattern.test(app.i18n.toEnglish(value)) ? '' : message);
  const filled = (message) => (value) => (value === '' ? message : '');
  const words = (count, message) => (value) => (app.checks.minWords(count).test(value) ? '' : message);
  const amount = (message) => (value) => (Number(value) > 0 ? '' : message);
  const optional = (rule) => (value) => (value === '' ? '' : rule(value));

  app.rules = { matches, filled, words, amount, optional };

  // ---------- Spreadsheets ----------
  // Every test gets a sheet: typed('B2') is the text in the cell, value('B2') is its result.

  /** range('A', 2, 4) -> ['A2', 'A3', 'A4'] */
  const range = (column, first, last) => Array.from({ length: last - first + 1 }, (item, index) => `${column}${first + index}`);

  const areNumbers = (cells) => (sheet) => cells.every((cell) => sheet.typed(cell) !== '' && typeof sheet.value(cell) === 'number');

  /** At least two letters, so that a dot or a number is not accepted as a name. */
  const areTexts = (cells) => (sheet) => cells.every((cell) => /\p{L}{2}/u.test(sheet.typed(cell)));

  const usesFormula = (cell, pattern) => (sheet) => sheet.typed(cell).startsWith('=') && pattern.test(sheet.typed(cell));

  /** The cell must have the same result as our formula. It is calculated with the user's numbers. */
  const sameAs = (cell, formula) => (sheet) => {
    const wanted = sheet.calculate(formula);
    const value = sheet.value(cell);
    return typeof value === 'number' && typeof wanted === 'number' && Math.abs(value - wanted) < 0.005;
  };

  app.sheetTests = { range, areNumbers, areTexts, usesFormula, sameAs };

  // ---------- Adding the tasks to the lessons ----------

  /**
   * The new task becomes the main one of the lesson, and the older one becomes "More practice".
   * Each gets a key, under which the work is saved: "2-try" for the new and "2" for the older one.
   */
  app.addTryTasks = (tryTasks) => {
    Object.entries(tryTasks).forEach(([courseId, tasks]) => {
      const course = app.data.courses.find((item) => item.id === courseId);
      course.lessons.forEach((lesson, index) => {
        lesson.practice.key = String(index);
        const task = tasks[index];
        if (!task) return;
        task.key = `${index}-try`;
        if (!task.replaces) lesson.extra = lesson.practice;
        lesson.practice = task;
      });
    });
  };
})(window.ReSkill);
