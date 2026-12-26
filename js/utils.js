/**
 * UTILS: small helper functions with no side effects.
 */
window.ReSkill = window.ReSkill || {};

(function (app) {
  'use strict';

  const LOCALE = app.i18n.locale; // decides how dates are written, for example 'en-GB'
  const NAMES = app.i18n.dates; // our own names of days and months, only for Bosnian

  /**
   * Makes text safe to insert with innerHTML.
   * Without it, a user could type <script> in a form and it would become real HTML.
   * Example: escapeHtml('<b>') -> '&lt;b&gt;'
   */
  function escapeHtml(text) {
    const replacements = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
    return String(text).replace(/[&<>"']/g, (character) => replacements[character]);
  }

  /**
   * Prepares text for searching: lowercase and without diacritics,
   * so "hadzic" also finds "Hadžić".
   */
  function normalizeText(text) {
    return String(text)
      .toLowerCase()
      .normalize('NFD') // splits "ž" into "z" + accent mark
      .replace(/[\u0300-\u036f]/g, '') // removes the accent marks
      .replace(/đ/g, 'd') // "đ" is one letter and cannot be split
      .replace(/ı/g, 'i') // the Turkish i without a dot
      .trim();
  }

  /** True when every typed word appears somewhere in the given texts. */
  function matchesSearch(query, texts) {
    const content = normalizeText(texts.join(' '));
    return normalizeText(query).split(/\s+/).every((word) => content.includes(word));
  }

  /** Example: plural(1, 'course', 'courses') -> '1 course' */
  function plural(count, one, many) {
    return `${count} ${count === 1 ? one : many}`;
  }

  /** Example: formatDate('2026-12-23T10:00') -> '23 December 2026' */
  function formatDate(value) {
    const date = new Date(value);
    if (NAMES) return `${date.getDate()}. ${NAMES.months[date.getMonth()]} ${date.getFullYear()}.`;
    return date.toLocaleDateString(LOCALE, { day: 'numeric', month: 'long', year: 'numeric' });
  }

  /** Example: formatDateTime('2026-12-29T18:00') -> 'Tuesday, 29 December, 18:00' */
  function formatDateTime(value) {
    const date = new Date(value);
    const time = date.toLocaleTimeString(LOCALE, { hour: '2-digit', minute: '2-digit' });
    if (NAMES) return `${NAMES.days[date.getDay()]}, ${date.getDate()}. ${NAMES.months[date.getMonth()]}, ${time}`;
    const weekday = date.toLocaleDateString(LOCALE, { weekday: 'long' });
    const day = date.toLocaleDateString(LOCALE, { day: 'numeric', month: 'long' });
    return `${weekday}, ${day}, ${time}`;
  }

  /** Returns a new date moved by a number of days. */
  function addDays(date, days) {
    const result = new Date(date);
    result.setDate(result.getDate() + days);
    return result;
  }

  /** Finds an item in an array by its id. Returns undefined if it is missing. */
  function findById(items, id) {
    return items.find((item) => item.id === id);
  }

  /** Returns a new array in random order (Fisher-Yates shuffle). */
  function shuffle(items) {
    const result = [...items];
    for (let i = result.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [result[i], result[j]] = [result[j], result[i]]; // swap two items
    }
    return result;
  }

  /** Example: formatMinutes(155) -> '2 h 35 min' */
  function formatMinutes(minutes) {
    const hours = Math.floor(minutes / 60);
    const rest = minutes % 60;
    if (hours === 0) return `${rest} min`;
    return rest === 0 ? `${hours} h` : `${hours} h ${rest} min`;
  }

  /** HTML for one icon from the sprite in index.html. */
  function icon(name) {
    return `<svg class="icon" aria-hidden="true"><use href="#icon-${name}"></use></svg>`;
  }

  app.utils = { escapeHtml, normalizeText, matchesSearch, plural, formatDate, formatDateTime, addDays, findById, shuffle, formatMinutes, icon };
})(window.ReSkill);
