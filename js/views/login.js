/**
 * LOGIN and REGISTER: the two account forms.
 *
 * The router also shows the login form when someone who is not logged in opens a
 * protected page. The address does not change, so after logging in they are where they wanted to be.
 */
window.ReSkill = window.ReSkill || {};
window.ReSkill.views = window.ReSkill.views || {};

(function (app) {
  'use strict';

  function resetForm(formId) {
    const form = document.getElementById(formId);
    form.reset();
    form.querySelectorAll('[name="password"]').forEach((field) => { field.type = 'password'; });
    app.validation.clearErrors(form);
    form.querySelector('[role="alert"]').textContent = '';
  }

  /** Opens the page the user wanted, or a useful first page after #/login and #/register. */
  function openNextPage() {
    const isAccountPage = /^#\/(login|register)/.test(window.location.hash);
    const firstPage = app.accounts.isAdmin() ? '#/admin' : '#/courses';
    app.router.goTo(isAccountPage ? firstPage : window.location.hash);
  }

  /** Runs login or registration. The button is off while the browser calculates the password hash. */
  async function send(form, action, values, message) {
    const button = form.querySelector('[type="submit"]');
    const alertBox = form.querySelector('[role="alert"]');
    alertBox.textContent = '';
    button.disabled = true;
    try {
      const error = await action(values);
      if (error) {
        alertBox.textContent = error;
        return;
      }
      openNextPage();
      app.ui.showToast(message());
    } catch (error) {
      console.error('ReSkill: the account action failed.', error);
      alertBox.textContent = 'This browser cannot protect passwords here. Open the app from your computer, from localhost or over https.';
    } finally {
      button.disabled = false;
    }
  }

  const getFirstName = () => app.store.getState().profile.name.split(' ')[0];

  function handleLogin(event) {
    event.preventDefault();
    const { required, email } = app.validation.rules;
    const values = app.validation.validateForm(event.currentTarget, {
      email: [required('Enter your email.'), email],
      password: [required('Enter your password.')]
    });
    if (values) send(event.currentTarget, app.accounts.logIn, values, () => `Welcome back, ${getFirstName()}.`);
  }

  function handleRegister(event) {
    event.preventDefault();
    const { required, email, fullName, password } = app.validation.rules;
    const values = app.validation.validateForm(event.currentTarget, {
      name: [required('Enter your full name.'), fullName],
      email: [required('Enter your email.'), email],
      password: [required('Choose a password.'), password]
    });
    if (values) send(event.currentTarget, app.accounts.register, values, () => `Welcome, ${getFirstName()}. Your progress is now saved.`);
  }

  function initForm(formId, handler) {
    const form = document.getElementById(formId);
    form.addEventListener('submit', handler);
    app.validation.clearErrorsOnInput(form);
    form.querySelector('[data-show-password]').addEventListener('change', (event) => {
      form.elements.password.type = event.target.checked ? 'text' : 'password';
    });
  }

  app.views.login = {
    init: () => initForm('login-form', handleLogin),
    render() {
      resetForm('login-form');
      return 'Log in';
    }
  };

  app.views.register = {
    init: () => initForm('register-form', handleRegister),

    /** The first account is the admin, so the page explains that. */
    render() {
      resetForm('register-form');
      const isFirst = !app.accounts.hasAccounts();
      document.getElementById('register-title').textContent = isFirst ? 'Create the admin account' : 'Create an account';
      document.getElementById('register-intro').textContent = isFirst
        ? 'There are no accounts in this browser yet. The first one is the admin, who can open every lesson and manage the users.'
        : 'It is free. Your progress is saved, and you continue where you stopped.';
      document.getElementById('register-switch').hidden = isFirst;
      return isFirst ? 'Create the admin account' : 'Create an account';
    }
  };
})(window.ReSkill);
