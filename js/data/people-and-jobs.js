/**
 * DATA: mentors and jobs.
 * All people, companies and ads are fictional demo data.
 *
 * Mentor slots repeat every week: day 0 = Sunday ... 6 = Saturday (same as Date.getDay()).
 * Job deadlines are real dates: after that day an ad closes and nobody can apply.
 * When most ads have closed, move the dates here.
 */
window.ReSkill = window.ReSkill || {};

(function (app) {
  'use strict';

  app.data = app.data || {};

  app.data.mentors = [
    {
      id: 'selma', name: 'Selma Begović', role: 'Customer support manager', category: 'customers', years: 9, city: 'Sarajevo',
      bio: 'She started as a waitress and now leads a team of 20. She can help you turn experience with guests into a support job.',
      topics: ['Moving on from hospitality', 'Difficult conversations', 'Shift work'],
      slots: [{ day: 2, time: '18:00' }, { day: 4, time: '19:30' }]
    },
    {
      id: 'damir', name: 'Damir Kovač', role: 'Front-end developer', category: 'digital', years: 7, city: 'Mostar',
      bio: 'He learned to code at 33, after years in a factory. He will review your code and tell you what to learn next.',
      topics: ['HTML and CSS', 'First portfolio', 'Learning while working'],
      slots: [{ day: 1, time: '20:00' }, { day: 3, time: '20:00' }]
    },
    {
      id: 'amila', name: 'Amila Hadžić', role: 'Independent accountant', category: 'office', years: 14, city: 'Zenica',
      bio: 'She keeps the books for small companies and trains one assistant every year. She explains things with examples, not jargon.',
      topics: ['Bookkeeping', 'Excel at work', 'Working with small companies'],
      slots: [{ day: 1, time: '17:00' }, { day: 5, time: '16:00' }]
    },
    {
      id: 'nikola', name: 'Nikola Petrović', role: 'Warehouse manager', category: 'logistics', years: 12, city: 'Banja Luka',
      bio: 'He worked his way up from picker to shift manager. He knows what logistics employers look for in someone without experience.',
      topics: ['First day in a warehouse', 'Getting promoted', 'Safety at work'],
      slots: [{ day: 3, time: '20:00' }, { day: 6, time: '10:00' }]
    },
    {
      id: 'ivana', name: 'Ivana Marić', role: 'Career advisor', category: 'career', years: 11, city: 'Tuzla',
      bio: 'She used to work in recruitment and now advises people after a layoff. Go through your CV or a practice interview with her.',
      topics: ['CV review', 'Practice interview', 'Career breaks'],
      slots: [{ day: 2, time: '10:00' }, { day: 4, time: '17:00' }]
    },
    {
      id: 'tarik', name: 'Tarik Suljić', role: 'Marketer for small businesses', category: 'customers', years: 6, city: 'Sarajevo',
      bio: 'He runs social media for bakeries, salons and repair shops. He will show you how to find your first client in your own town.',
      topics: ['Posting plans', 'First client', 'Setting your price'],
      slots: [{ day: 5, time: '18:00' }, { day: 6, time: '12:00' }]
    }
  ];

  app.data.jobs = [
    {
      id: 'support-agent', title: 'Customer support agent', company: 'Zelena Mreža', city: 'Sarajevo', type: 'job', category: 'customers', postedOn: '2026-12-14', deadline: '2027-02-26',
      skills: ['communication', 'pressure', 'digital', 'support'],
      description: 'You answer calls and messages from home internet customers. For the first three weeks you work next to an experienced colleague.',
      offers: ['Paid training', 'Two shifts, no night work', 'One-year contract']
    },
    {
      id: 'web-internship', title: 'Web development intern', company: 'Studio Kotač', city: 'Remote', type: 'internship', category: 'digital', postedOn: '2026-12-10', deadline: '2027-04-30',
      skills: ['web', 'digital', 'accuracy'],
      description: 'For three months you help build simple websites for local companies. A developer reviews everything you make.',
      offers: ['Paid internship', 'Work from home', 'Real projects for your portfolio']
    },
    {
      id: 'admin-assistant', title: 'Administrative assistant', company: 'Dom Invest', city: 'Tuzla', type: 'job', category: 'office', postedOn: '2026-12-17', deadline: '2027-03-15',
      skills: ['organization', 'accuracy', 'excel', 'digital'],
      description: 'You keep document records, schedule meetings and prepare spreadsheets for a team of eight.',
      offers: ['Working hours 8:00–16:00', 'Introductory training', 'Meal and travel allowance']
    },
    {
      id: 'warehouse-worker', title: 'Warehouse worker', company: 'Brza Pošiljka', city: 'Banja Luka', type: 'job', category: 'logistics', postedOn: '2026-11-20', deadline: '2026-12-18',
      skills: ['accuracy', 'organization', 'warehouse'],
      description: 'You receive goods, pick orders and prepare packages for shipping. No previous experience is needed.',
      offers: ['Permanent contract after a trial period', 'Protective equipment', 'Forklift training']
    },
    {
      id: 'bookkeeping-internship', title: 'Bookkeeping intern', company: 'Bilans Plus', city: 'Zenica', type: 'internship', category: 'office', postedOn: '2026-12-11', deadline: '2027-05-31',
      skills: ['accuracy', 'excel', 'bookkeeping'],
      description: 'You sort and check invoices, enter data and learn from an accountant with long experience.',
      offers: ['Six months', 'Possible employment afterwards', 'Flexible hours']
    },
    {
      id: 'social-assistant', title: 'Social media assistant', company: 'Pekara Lipa', city: 'Mostar', type: 'job', category: 'customers', postedOn: '2026-12-08', deadline: '2027-03-31',
      skills: ['communication', 'sales', 'social'],
      description: 'You prepare three posts a week, photograph products and answer messages from customers of a local bakery.',
      offers: ['Part-time', 'Partly from home', 'Free weekends']
    },
    {
      id: 'support-internship', title: 'Online shop support intern', company: 'Korpa Demo', city: 'Remote', type: 'internship', category: 'customers', postedOn: '2026-12-21', deadline: '2027-06-30',
      skills: ['communication', 'support', 'digital'],
      description: 'You answer customers in chat and record tickets, with a mentor on every shift.',
      offers: ['Paid internship', 'Four hours a day', 'Work from home']
    },
    {
      id: 'dispatcher', title: 'Dispatcher assistant', company: 'Trasa Logistika', city: 'Sarajevo', type: 'job', category: 'logistics', postedOn: '2026-12-03', deadline: '2027-04-15',
      skills: ['organization', 'pressure', 'excel', 'communication'],
      description: 'You follow routes, tell drivers about changes and keep the delivery spreadsheet. Driving experience is a big advantage.',
      offers: ['On-the-job training', 'Company phone', 'Permanent contract']
    }
  ];
})(window.ReSkill);
