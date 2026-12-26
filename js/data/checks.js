/**
 * CHECKS: small functions that create requirements for texts and code.
 * Projects and lesson practice both use them.
 *
 * Every function returns { label, test }, where test(text) returns true when the
 * requirement is met. They look for facts and structure. They cannot judge style.
 */
window.ReSkill = window.ReSkill || {};

(function (app) {
  'use strict';

  const countWords = (text) => text.split(/\s+/).filter(Boolean).length;

  const minWords = (count) => ({ label: `At least ${count} words`, test: (text) => countWords(text) >= count });

  const maxWords = (count) => ({
    label: `No more than ${count} words`,
    test: (text) => countWords(text) > 0 && countWords(text) <= count
  });

  /** Looks for an English pattern in an answer in any of our languages. "i" ignores capital letters. */
  const hasPattern = (text, pattern) => new RegExp(app.i18n.getPattern(pattern), 'i').test(app.i18n.toEnglish(text));

  /** The text must contain the pattern. */
  const mentions = (label, pattern) => ({ label, test: (text) => hasPattern(text, pattern) });

  /** The text must not contain the pattern, but it must not be empty either. */
  const avoids = (label, pattern) => ({
    label,
    test: (text) => text.trim() !== '' && !hasPattern(text, pattern)
  });

  /** Accepts ; instead of , and ignores spaces, because Excel settings differ. */
  const formula = (label, pattern) => ({
    label,
    test: (text) => new RegExp(`^=${app.i18n.getPattern(pattern)}$`, 'i').test(text.replace(/\s/g, '').replace(/;/g, ','))
  });

  /** Reads the code as a page (without running it). */
  const parsePage = (text) => new DOMParser().parseFromString(text, 'text/html');

  /** Asks a question about the HTML of the page. */
  const page = (label, question) => ({ label, test: (text) => question(parsePage(text)) });

  /**
   * Asks a question about the CSS in the <style> elements.
   * question receives getStyle(selector, property, isInMedia), for example
   * getStyle('.menu', 'display') -> 'flex'
   */
  const css = (label, question) => ({
    label,
    test(text) {
      const code = [...parsePage(text).querySelectorAll('style')].map((element) => element.textContent).join('\n');
      const sheet = new CSSStyleSheet(); // the browser reads the CSS for us
      sheet.replaceSync(code);
      const rules = [...sheet.cssRules];
      const mediaRules = rules.filter((rule) => rule instanceof CSSMediaRule).flatMap((rule) => [...rule.cssRules]);

      const getStyle = (selector, property, isInMedia = false) => (isInMedia ? mediaRules : rules)
        .filter((rule) => rule.selectorText && rule.selectorText.split(',').some((part) => part.trim() === selector))
        .map((rule) => rule.style.getPropertyValue(property))
        .filter(Boolean)
        .pop() || '';
      return question(getStyle);
    }
  });

  app.checks = { minWords, maxWords, mentions, avoids, formula, page, css };
})(window.ReSkill);
