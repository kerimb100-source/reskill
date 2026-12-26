/**
 * ACCOUNTS: registration, login and roles (rules only, no HTML).
 *
 * An account is { id, email, role, salt, hash, createdAt }. role is 'admin' or 'user'.
 * The first account in a browser is the admin, and everyone after that is a user.
 *
 * The password itself is never saved. We save its hash: a long number calculated from
 * the password, which cannot be turned back into it.
 *
 * LIMIT: there is no server, so the check runs in the browser. It separates the people
 * who share this app, but a person with technical knowledge can open localStorage.
 */
window.ReSkill = window.ReSkill || {};

(function (app) {
  'use strict';

  const HASH_ROUNDS = 600000; // many rounds make guessing passwords slow

  const normalizeEmail = (email) => email.trim().toLowerCase();

  // ---------- Passwords ----------

  /** Bytes as text: [10, 255] -> '0aff' */
  const toHex = (bytes) => [...new Uint8Array(bytes)].map((byte) => byte.toString(16).padStart(2, '0')).join('');

  /** Calculates the hash with PBKDF2, which is built into the browser. */
  async function hashPassword(password, salt) {
    const encoder = new TextEncoder();
    const key = await crypto.subtle.importKey('raw', encoder.encode(password), 'PBKDF2', false, ['deriveBits']);
    const bits = await crypto.subtle.deriveBits(
      { name: 'PBKDF2', hash: 'SHA-256', salt: encoder.encode(salt), iterations: HASH_ROUNDS }, key, 256);
    return toHex(bits);
  }

  /** The salt is random, so two people with the same password have different hashes. */
  async function createPassword(password) {
    const salt = toHex(crypto.getRandomValues(new Uint8Array(16)));
    return { salt, hash: await hashPassword(password, salt) };
  }

  const isPasswordRight = async (account, password) => (await hashPassword(password, account.salt)) === account.hash;

  // ---------- Who is logged in ----------

  const findAccount = (id) => app.store.getAccounts().find((account) => account.id === id);
  const findByEmail = (email) => app.store.getAccounts().find((account) => account.email === normalizeEmail(email));

  const getCurrent = () => findAccount(app.store.getUserId());
  const isLoggedIn = () => Boolean(getCurrent());
  const hasAccounts = () => app.store.getAccounts().length > 0;

  function isAdmin() {
    const account = getCurrent();
    return Boolean(account) && account.role === 'admin';
  }

  /** There must always be one admin, or nobody could manage the accounts. */
  function isLastAdmin(id) {
    const admins = app.store.getAccounts().filter((account) => account.role === 'admin');
    return admins.length === 1 && admins[0].id === id;
  }

  // ---------- Actions. They return an error message, or '' if everything is fine. ----------

  async function register({ name, email, password }) {
    const newPassword = await createPassword(password);
    // Read the list after the hash is ready, because another tab could have changed it.
    if (findByEmail(email)) return 'An account with this email already exists. Log in instead.';

    const account = {
      id: app.store.createId('U'),
      email: normalizeEmail(email),
      role: hasAccounts() ? 'user' : 'admin',
      ...newPassword,
      createdAt: new Date().toISOString()
    };
    const isSaved = app.store.moveGuestTo(account.id, { name, email: account.email })
      && app.store.saveAccounts([...app.store.getAccounts(), account]);
    if (!isSaved) return 'The account could not be saved in this browser.';
    app.store.openUser(account.id);
    return '';
  }

  async function logIn({ email, password }) {
    const account = findByEmail(email);
    // The same message for both cases, so it does not reveal who has an account.
    if (!account || !(await isPasswordRight(account, password))) return 'The email or the password is wrong.';
    app.store.openUser(account.id);
    return '';
  }

  const logOut = () => app.store.openUser(null);

  function changeAccount(id, changes) {
    return app.store.saveAccounts(app.store.getAccounts().map((account) => (account.id === id ? { ...account, ...changes } : account)));
  }

  /** The user must know the old password. */
  async function changePassword(oldPassword, newPassword) {
    const account = getCurrent();
    if (!(await isPasswordRight(account, oldPassword))) return 'The current password is wrong.';
    return changeAccount(account.id, await createPassword(newPassword)) ? '' : 'The password could not be saved.';
  }

  // ---------- Only for the admin ----------

  /** Used when someone forgets the password. Nobody can read the old one, not even the admin. */
  async function setPassword(id, newPassword) {
    if (!isAdmin()) return 'Only an admin can do this.';
    return changeAccount(id, await createPassword(newPassword)) ? '' : 'The password could not be saved.';
  }

  function setRole(id, role) {
    if (!isAdmin()) return 'Only an admin can do this.';
    if (role !== 'admin' && isLastAdmin(id)) return 'There must be at least one admin.';
    changeAccount(id, { role });
    return '';
  }

  /** People can delete their own account. The admin can delete any account. */
  function remove(id) {
    const isOwn = id === app.store.getUserId();
    if (!isOwn && !isAdmin()) return 'Only an admin can do this.';
    if (isLastAdmin(id) && app.store.getAccounts().length > 1) return 'Make someone else an admin first.';
    app.store.saveAccounts(app.store.getAccounts().filter((account) => account.id !== id));
    app.store.removeUser(id);
    if (isOwn) logOut();
    return '';
  }

  app.accounts = {
    getCurrent, isLoggedIn, isAdmin, isLastAdmin, hasAccounts,
    register, logIn, logOut, changePassword, setPassword, setRole, remove
  };
})(window.ReSkill);
