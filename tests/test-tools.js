/**
 * TEST TOOLS: a very small test framework, so that we do not need a library.
 *
 *   group('Exams')                              starts a new heading on the page
 *   test('what must be true', () => { ... })    adds one test. It fails if it throws an error
 *   equal(actual, expected)                     throws an error if the two values are different
 *
 * This file must be loaded before the app, because it replaces localStorage.
 */
window.testTools = (function () {
  'use strict';

  /** Keeps data only in memory, so the tests never touch the real accounts and progress. */
  function createFakeStorage() {
    const values = new Map();
    return {
      getItem: (key) => (values.has(key) ? values.get(key) : null),
      setItem: (key, value) => { values.set(key, String(value)); },
      removeItem: (key) => { values.delete(key); },
      clear: () => { values.clear(); }
    };
  }

  const fakeStorage = createFakeStorage();
  Object.defineProperty(window, 'localStorage', { value: fakeStorage });
  // Without this check, a browser that refuses the replacement would let the tests delete real data.
  if (window.localStorage !== fakeStorage) throw new Error('The tests stopped, because the storage could not be replaced.');

  const tests = [];
  let currentGroup = '';

  function group(name) {
    currentGroup = name;
  }

  function test(name, run) {
    tests.push({ group: currentGroup, name, run });
  }

  /** Arrays and objects are compared as JSON text. */
  function equal(actual, expected) {
    const actualText = JSON.stringify(actual);
    const expectedText = JSON.stringify(expected);
    if (actualText !== expectedText) throw new Error(`Expected ${expectedText}, but got ${actualText}.`);
  }

  function addElement(parent, tag, text) {
    const element = document.createElement(tag);
    element.textContent = text;
    parent.append(element);
    return element;
  }

  /** Runs the tests one after another. beforeEach() gives every test a clean start. */
  async function runAll(beforeEach) {
    const results = document.getElementById('results');
    const summary = document.getElementById('summary');
    let list = null;
    let shownGroup = '';
    let failedCount = 0;

    for (const item of tests) {
      if (item.group !== shownGroup) {
        addElement(results, 'h2', item.group);
        list = addElement(results, 'ul', '');
        shownGroup = item.group;
      }
      try {
        beforeEach();
        await item.run();
        addElement(list, 'li', `Passed: ${item.name}`);
      } catch (error) {
        failedCount += 1;
        addElement(list, 'li', `FAILED: ${item.name}. ${error.message}`).className = 'is-failed';
      }
    }

    summary.textContent = failedCount === 0
      ? `All ${tests.length} tests passed.`
      : `${failedCount} of ${tests.length} tests failed.`;
  }

  return { group, test, equal, runAll };
})();