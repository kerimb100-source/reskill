/**
 * VALIDATION: checks forms and shows a message under each wrong field.
 *
 * A rule is a function that gets the field value and returns an error message,
 * or an empty string when the value is fine.
 */
window.ReSkill = window.ReSkill || {};

(function (app) {
  'use strict';

  const required = (message) => (value) => (value ? '' : message);

  const minLength = (length, message) => (value) => (value.length >= length ? '' : message);

  /** Something before @, something after it, a dot and at least two letters. */
  const email = (value) => (
    !value || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value) ? '' : 'Enter a valid email, for example name@example.com.'
  );

  /** Optional +, then 8 to 15 digits. Spaces, dashes, slashes and brackets are ignored. */
  const phone = (value) => (
    !value || /^\+?\d{8,15}$/.test(value.replace(/[\s\-/()]/g, '')) ? '' : 'Enter a valid number, for example +387 61 123 456.'
  );

  /** At least two words, because the name is printed on the certificate. */
  const fullName = (value) => (
    value.split(/\s+/).filter((word) => word.length >= 2).length >= 2 ? '' : 'Enter your first and last name.'
  );

  /** At least 8 characters with a letter and a number. \p{L} is any letter, also "č". */
  const password = (value) => (
    value.length >= 8 && /\p{L}/u.test(value) && /\d/.test(value) ? '' : 'Use at least 8 characters, with a letter and a number.'
  );

  /** Shows or clears the error of one field. Expects <p id="{field id}-error">. */
  function setFieldError(field, message) {
    document.getElementById(`${field.id}-error`).textContent = message;
    if (message) {
      field.setAttribute('aria-invalid', 'true');
    } else {
      field.removeAttribute('aria-invalid');
    }
  }

  /**
   * Checks the whole form.
   * rules: { fieldName: [rule, rule, ...] }
   * Returns the clean values, or null if something is wrong.
   */
  function validateForm(form, rules) {
    const values = {};
    let firstInvalidField = null;

    Object.entries(rules).forEach(([name, fieldRules]) => {
      const field = form.elements[name];
      const value = field.value.trim();

      // Run the rules in order and keep the first error message.
      const message = fieldRules.map((rule) => rule(value)).find((error) => error) || '';

      setFieldError(field, message);
      if (message && !firstInvalidField) firstInvalidField = field;
      values[name] = value;
    });

    if (firstInvalidField) {
      firstInvalidField.focus();
      return null;
    }
    return values;
  }

  /** Removes all error messages, used when a form is opened again. */
  function clearErrors(form) {
    form.querySelectorAll('[aria-invalid]').forEach((field) => setFieldError(field, ''));
  }

  /** Clears a field's error as soon as the user starts fixing it. */
  function clearErrorsOnInput(form) {
    form.addEventListener('input', (event) => {
      if (event.target.hasAttribute('aria-invalid')) setFieldError(event.target, '');
    });
  }

  app.validation = {
    rules: { required, minLength, email, phone, fullName, password },
    validateForm, setFieldError, clearErrors, clearErrorsOnInput
  };
})(window.ReSkill);
