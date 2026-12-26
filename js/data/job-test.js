/**
 * DATA: the short test "Which job suits me?".
 *
 * Every answer lists the target roles (see skills.js) that it fits.
 * In every question, each role belongs to exactly one answer, so all roles have the same chance.
 */
window.ReSkill = window.ReSkill || {};

(function (app) {
  'use strict';

  app.data = app.data || {};

  app.data.jobTest = [
    {
      question: 'What do you enjoy most?',
      options: [
        { text: 'Helping someone solve a problem', roles: ['support'] },
        { text: 'Keeping papers, dates and numbers in order', roles: ['admin', 'bookkeeping'] },
        { text: 'Making something that other people can see', roles: ['web', 'social'] },
        { text: 'Being on my feet and seeing the work get done', roles: ['warehouse'] }
      ]
    },
    {
      question: 'Which working day sounds best?',
      options: [
        { text: 'Many short conversations with people', roles: ['support', 'social'] },
        { text: 'Long, quiet work on one task', roles: ['web', 'bookkeeping'] },
        { text: 'A little of everything: calls, emails and documents', roles: ['admin'] },
        { text: 'Moving around, without sitting at a desk', roles: ['warehouse'] }
      ]
    },
    {
      question: 'A friend opens a small shop. How would you help?',
      options: [
        { text: 'I would talk to customers who have a question or a complaint', roles: ['support'] },
        { text: 'I would check the bills and work out the costs', roles: ['bookkeeping'] },
        { text: 'I would arrange the storeroom and order what is missing', roles: ['warehouse', 'admin'] },
        { text: 'I would make sure that people can find the shop online', roles: ['web', 'social'] }
      ]
    },
    {
      question: 'What could you do for an hour without getting bored?',
      options: [
        { text: 'Talk to people I do not know', roles: ['support', 'social'] },
        { text: 'Compare two long lists and find the mistakes', roles: ['bookkeeping', 'warehouse'] },
        { text: 'Search for the reason why something does not work', roles: ['web'] },
        { text: 'Plan a trip or a meeting for a group', roles: ['admin'] }
      ]
    },
    {
      question: 'How do you feel about computers?',
      options: [
        { text: 'I would like to know how things are made on them', roles: ['web'] },
        { text: 'They are useful for documents and tables', roles: ['admin', 'bookkeeping'] },
        { text: 'I like them most for messages, pictures and videos', roles: ['support', 'social'] },
        { text: 'I would rather spend most of the day without one', roles: ['warehouse'] }
      ]
    },
    {
      question: 'Where would you like to work?',
      options: [
        { text: 'In a quiet place, mostly on my own', roles: ['web', 'bookkeeping'] },
        { text: 'In an office, with a small team', roles: ['support', 'admin'] },
        { text: 'Somewhere with new ideas every week', roles: ['social'] },
        { text: 'In a large space where I can move', roles: ['warehouse'] }
      ]
    },
    {
      question: 'What makes you proud at the end of the day?',
      options: [
        { text: 'Someone was upset, and now they are satisfied', roles: ['support'] },
        { text: 'All the numbers are right', roles: ['bookkeeping'] },
        { text: 'There is something new that I made', roles: ['web', 'social'] },
        { text: 'Everything is in its place', roles: ['admin', 'warehouse'] }
      ]
    },
    {
      question: 'What would other people say about you?',
      options: [
        { text: 'Patient and polite', roles: ['support', 'admin'] },
        { text: 'Notices every detail', roles: ['web', 'bookkeeping'] },
        { text: 'Always has an idea', roles: ['social'] },
        { text: 'Practical and quick', roles: ['warehouse'] }
      ]
    }
  ];
})(window.ReSkill);
