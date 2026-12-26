/**
 * DATA: skills, categories, previous occupations and target roles.
 *
 * Skills are the shared vocabulary of the whole app. Occupations GIVE skills,
 * courses TEACH skills, and jobs REQUIRE skills. Because they all use the same
 * ids, the app can compare them (see js/progress.js).
 */
window.ReSkill = window.ReSkill || {};

(function (app) {
  'use strict';

  app.data = app.data || {};

  /** Skill id -> label shown to the user. */
  app.data.skills = {
    // Transferable skills: people bring these from earlier jobs.
    communication: 'Communicating with people',
    sales: 'Sales conversations',
    organization: 'Planning and deadlines',
    pressure: 'Staying calm under pressure',
    accuracy: 'Accuracy',
    // Learnable skills: each one is taught by exactly one course.
    digital: 'Digital literacy',
    web: 'HTML and CSS',
    excel: 'Excel and spreadsheets',
    bookkeeping: 'Bookkeeping basics',
    support: 'Handling customer requests',
    social: 'Social media',
    warehouse: 'Warehouse operations',
    cv: 'CV and job interviews'
  };

  /** Course, mentor and job categories. Each has its own line color in CSS. */
  app.data.categories = [
    { id: 'digital', label: 'Digital and IT' },
    { id: 'office', label: 'Office and finance' },
    { id: 'customers', label: 'Customers and marketing' },
    { id: 'logistics', label: 'Logistics' },
    { id: 'career', label: 'Finding a job' }
  ];

  /** Previous occupations and the skills people already have from them. */
  app.data.occupations = [
    { id: 'hospitality', label: 'Hospitality', skills: ['communication', 'pressure', 'sales'] },
    { id: 'retail', label: 'Retail', skills: ['communication', 'sales', 'accuracy'] },
    { id: 'manufacturing', label: 'Manufacturing', skills: ['accuracy', 'organization', 'pressure'] },
    { id: 'driving', label: 'Driving and delivery', skills: ['organization', 'pressure', 'communication'] },
    { id: 'administration', label: 'Administration', skills: ['organization', 'accuracy', 'digital'] },
    { id: 'first-job', label: 'Looking for my first job', skills: [] }
  ];

  /** Target roles and the skills they need. */
  app.data.roles = [
    { id: 'support', label: 'Customer support', skills: ['communication', 'pressure', 'digital', 'support', 'cv'] },
    { id: 'admin', label: 'Office administration', skills: ['organization', 'accuracy', 'digital', 'excel', 'cv'] },
    { id: 'bookkeeping', label: 'Bookkeeping', skills: ['accuracy', 'organization', 'excel', 'bookkeeping', 'cv'] },
    { id: 'web', label: 'Web development', skills: ['accuracy', 'organization', 'digital', 'web', 'cv'] },
    { id: 'social', label: 'Social media management', skills: ['communication', 'sales', 'digital', 'social', 'cv'] },
    { id: 'warehouse', label: 'Warehouse work', skills: ['organization', 'accuracy', 'warehouse', 'excel', 'cv'] }
  ];
})(window.ReSkill);
