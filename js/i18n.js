/**
 * I18N (internationalization): shows the app in English, Bosnian or Turkish.
 *
 * The whole app is written in English, and the English text is also the key.
 * js/lang/bs.js and js/lang/tr.js are dictionaries: { 'Courses': 'Kursevi', ... }.
 * This file uses them in three places:
 *   1. translateData()  courses, jobs and other data, once, before the pages are drawn
 *   2. watchPage()      every text that appears on the page (buttons, messages, labels)
 *   3. toEnglish()      words in the user's answers, so that the checks understand them
 *
 * A missing translation is not an error: the English text stays.
 */
window.ReSkill = window.ReSkill || {};

(function (app) {
  'use strict';

  /**
   * The locale decides how the browser writes times and chooses plurals. Chrome does not know
   * Bosnian, so we use Croatian, which has the same rules. The names of months are different,
   * so they are in js/lang/bs.js.
   */
  const LANGUAGES = { en: 'en-GB', bs: 'hr-HR', tr: 'tr-TR' };

  const saved = app.store.getLanguage();
  const language = LANGUAGES[saved] ? saved : 'en';
  const locale = LANGUAGES[language];
  const { texts, words, patterns, dates } = app.lang[language] || { texts: {}, words: {}, patterns: {} };

  // ---------- 1. One text ----------

  /**
   * Keys with blanks become regular expressions: {n} is a number, {} is any text.
   * '{n} of {n} steps completed' -> /^(\d+) of (\d+) steps completed$/
   */
  const templates = Object.keys(texts).filter((key) => key.includes('{')).map((key) => {
    const source = key.replace(/[.*+?^$()|[\]\\]/g, '\\$&').replace(/\{n\}/g, '([\\d.]+)').replace(/\{\}/g, '(.+?)');
    return { pattern: new RegExp(`^${source}$`, 's'), translation: texts[key] };
  });

  /** Chooses the right plural: 'lekcija|lekcije|lekcija' for 1, 2 and 5. */
  function choosePlural(translation, count) {
    const forms = translation.split('|');
    if (forms.length === 1) return translation;
    const index = { one: 0, few: 1 }[new Intl.PluralRules(locale).select(Number(count))];
    return forms[index === undefined ? forms.length - 1 : index];
  }

  /** Translates one text. The values in the blanks are translated too, for example a course title. */
  function t(text) {
    if (language === 'en' || !/\p{L}/u.test(text)) return text;
    if (Object.hasOwn(texts, text)) return texts[text];

    const template = templates.find(({ pattern }) => pattern.test(text));
    if (!template) return text;
    const values = text.match(template.pattern).slice(1).map(t);
    return choosePlural(template.translation, values[0]).replace(/\{(\d)\}/g, (blank, number) => values[number - 1]);
  }

  // ---------- 2. Data ----------

  /** Translates every text in an array or object, and everything inside it. */
  function translateData(item) {
    Object.entries(item).forEach(([key, value]) => {
      if (typeof value === 'string' && key !== 'id' && Object.hasOwn(texts, value)) item[key] = texts[value];
      else if (value && typeof value === 'object') translateData(value);
    });
  }

  // ---------- 3. The page ----------

  const ATTRIBUTES = ['placeholder', 'aria-label', 'alt', 'title'];

  /** Spaces around the text are kept, because they separate it from a link next to it. */
  function translateTextNode(node) {
    const [, before, text, after] = node.data.match(/^(\s*)(.*?)(\s*)$/s);
    const translated = t(text.replace(/\s+/g, ' '));
    if (text && translated !== text.replace(/\s+/g, ' ')) node.data = before + translated + after;
  }

  function translateElement(root) {
    if (root.nodeType === Node.TEXT_NODE) {
      if (root.parentElement && !root.parentElement.closest('[translate="no"], script, style')) translateTextNode(root);
      return;
    }
    if (root.nodeType !== Node.ELEMENT_NODE || root.closest('[translate="no"], script, style')) return;
    ATTRIBUTES.forEach((name) => {
      if (root.hasAttribute(name)) root.setAttribute(name, t(root.getAttribute(name)));
    });
    [...root.childNodes].forEach(translateElement);
  }

  /**
   * Translates the page and everything that JavaScript adds later.
   * The observer runs before the browser paints, so the English text is never visible.
   */
  function watchPage() {
    document.documentElement.lang = language;
    if (language === 'en') return;
    translateElement(document.body);
    new MutationObserver((changes) => {
      changes.forEach((change) => {
        if (change.type === 'childList') change.addedNodes.forEach(translateElement);
        else if (change.type === 'characterData') translateElement(change.target);
        else {
          const value = change.target.getAttribute(change.attributeName);
          if (value && t(value) !== value) change.target.setAttribute(change.attributeName, t(value));
        }
      });
    }).observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRIBUTES });
  }

  // ---------- 4. The user's answers ----------

  /** 'Žao mi je' -> 'zao mi je'. Many people type without the special letters. */
  const simplify = (text) => text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/ı/g, 'i');

  /**
   * Longer phrases come first, so "ne radi" is found before "ne". A key also matches longer
   * forms of the word: 'faktur' finds "faktura" and "fakture". A dot at the end means the
   * whole word: 'mi.' does not find "mislim".
   */
  const wordRules = Object.keys(words).sort((a, b) => b.length - a.length).map((key) => {
    const source = key.endsWith('.') ? `${key.slice(0, -1)}(?!\\p{L})` : `${key}\\p{L}*`;
    return { pattern: new RegExp(`(?<!\\p{L})(?:${source})`, 'gu'), english: words[key] };
  });

  /**
   * The checks look for English words. This replaces the important words of the answer
   * with English ones, for example 'Paket stiže u četvrtak' -> 'paket stize u thursday'.
   * The other words of a phrase stay, so the number of words does not get smaller.
   */
  function toEnglish(text) {
    if (language === 'en') return text;
    const replacements = [];
    let result = simplify(text);
    wordRules.forEach(({ pattern, english }) => {
      result = result.replace(pattern, (match) => {
        const rest = match.split(/\s+/).slice(english.split(' ').length).join(' ');
        replacements.push(rest ? `${english} ${rest}` : english);
        return `\uE000${replacements.length - 1}\uE001`; // a marker, so that no other rule changes it again
      });
    });
    return result.replace(/\uE000(\d+)\uE001/g, (marker, index) => replacements[index]);
  }

  /** Word order is different in Turkish, so a few checks need their own pattern. */
  const getPattern = (pattern) => patterns[pattern] || pattern;

  // ---------- Changing the language ----------

  /** The page starts again, so all data is loaded in the new language. Progress is already saved. */
  function setLanguage(newLanguage) {
    if (app.store.saveLanguage(newLanguage)) window.location.reload();
  }

  translateData(app.data);

  app.i18n = { language, locale, dates, t, watchPage, toEnglish, getPattern, setLanguage };
})(window.ReSkill);
