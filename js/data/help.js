/**
 * DATA: the "Help" page.
 *
 * Unlike mentors and jobs, everything here is REAL. Links, phone numbers and rules
 * were checked on the date in "checkedOn". Rules change, so check them again
 * before you present or publish the project, and then update the date.
 */
window.ReSkill = window.ReSkill || {};

(function (app) {
  'use strict';

  app.data = app.data || {};

  const FEDERATION_RULES = 'https://wageindicator.org/bs-ba/rad-u-bosni-i-hercegovini/zakon-o-radu-fbih/socijalno-osiguranje/naknade-za-nezaposlene';
  const SRPSKA_RULES = 'https://wageindicator.org/bs-ba/rad-u-bosni-i-hercegovini/zakon-o-radu-republika-srpska/socijalno-osiguranje/naknade-za-nezaposlene';

  app.data.help = {
    checkedOn: '2026-12-23',

    /** First steps. The ids are saved when the user ticks them off. */
    steps: [
      { id: 'papers', title: 'Collect your papers', text: 'Ask for the written decision that ended your job. Keep it with your contract and recent payslips.' },
      { id: 'register', title: 'Register as unemployed', text: 'Do it as soon as you can. In the Federation of BiH and Republika Srpska, 30 days is the key deadline for unemployment benefit.' },
      { id: 'ask', title: 'Ask what you are entitled to', text: 'At the employment office, ask about unemployment benefit, health insurance and free training.' },
      { id: 'advice', title: 'Get advice if something seems unfair', text: 'Contact legal aid quickly, because deadlines for a complaint can be short.' },
      { id: 'budget', title: 'Make a plan for the next month', text: 'Write down the bills you must pay. If you cannot pay one, call the company before it is due.' },
      { id: 'talk', title: 'Tell someone you trust', text: 'Losing a job is hard, and you do not have to handle it alone. Someone may also know of an opening.' }
    ],

    /** Frequent questions about the app. "keywords" are other words that people use; the assistant searches in them. */
    faq: [
      { question: 'Is ReSkill really free?', keywords: 'price cost pay money free', answer: 'Yes. All courses, projects, exams and certificates are free, and there are no ads.' },
      { question: 'Why can I not open the next lesson?', keywords: 'locked unlock lesson next closed', answer: 'The lessons build on each other. Finish the “Try it now” task in the current lesson and press “Complete lesson and continue”. Then the next one opens.' },
      { question: 'My task is not accepted. What should I do?', keywords: 'task wrong check accepted exercise incorrect', answer: 'Press “Check my work” and read the list: every part that is missing is marked. After you try, you can also open an example solution. If it is still unclear, ask support.' },
      { question: 'What happens if I fail an exam?', keywords: 'exam failed test repeat again retake', answer: 'Nothing is lost. The app shows which lessons to read again, and then you get a new exam with different questions. You can try as many times as you need.' },
      { question: 'Will I lose my progress when I close the app?', keywords: 'progress saved lost close disappear', answer: 'No. Everything is saved while you work, and it waits for you in the same browser. It is lost only if you clear the browser data or use a private window.' },
      { question: 'Can I continue on another device?', keywords: 'phone computer device another laptop', answer: 'Not yet. This version has no server, so your account exists only in the browser where you created it.' },
      { question: 'I forgot my password. What now?', keywords: 'password forgot login log in sign reset', answer: 'Ask the admin to set a new one for you. Nobody can see your old password. Later, you can change it under My progress, in the Profile tab.' },
      { question: 'Does an employer recognize the certificate?', keywords: 'employer certificate recognized accredited valid diploma', answer: 'It shows what you practiced, but it is not an accredited qualification. In an interview, describe the project you made. That often says more than a certificate.' },
      { question: 'Are the mentors and jobs real?', keywords: 'real fake mentors jobs companies', answer: 'No, they are examples for this student project. The contacts for employment offices, legal help and support on this page are real.' },
      { question: 'How do I change the language?', keywords: 'language english bosnian turkish translate', answer: 'Use the language menu at the top of the page. The lessons, tasks and exams change too, and your progress stays.' }
    ],

    /** More answers for the assistant (js/assistant.js). They are not in the list on the page. */
    guides: [
      { question: 'I lost my job. What should I do?', keywords: 'lost job fired unemployed laid off', answer: 'I am sorry to hear that. First register at the employment office, because in the Federation of BiH and Republika Srpska 30 days is the key deadline for the benefit. The Help page has all the first steps and contacts.', link: { href: '#/help', label: 'Help after losing a job' } },
      { question: 'How do I write a CV?', keywords: 'cv resume interview write', answer: 'Open My CV under My progress. You fill in your experience, the app adds your skills and completed courses, and you print it or save it as a PDF. The course about CVs and job interviews shows what to write.', link: { href: '#/cv', label: 'My CV' } },
      { question: 'Which job suits me?', keywords: 'suits fits test unsure career decide choose job', answer: 'Take the short test. You answer eight questions, and the app suggests three jobs and shows the route to each one.', link: { href: '#/job-test', label: 'Which job suits me?' } },
      { question: 'How do I make a website?', keywords: 'website web page html css code programming', answer: 'Start with the course in which you write your first web page and see at once how it looks.', link: { href: '#/courses/web-basics', label: 'Your first web page' } },
      { question: 'How do I calm an angry customer?', keywords: 'angry unhappy customer complaint calm', answer: 'Listen until the end, say that you are sorry, and then say what you will do and by when. You can practice such conversations in the course about customer support.', link: { href: '#/courses/customer-support', label: 'Customer support' } },
      { question: 'I cannot go on', keywords: 'suicide suicidal kill myself die dying', answer: 'I am sorry that it is so hard. You do not have to go through this alone. If you are in danger, call 124 or 112 now, and tell someone near you how you feel.', link: { href: '#/help', label: 'Someone to talk to' } },
      { question: 'Where do I start?', keywords: 'start begin first new course choose recommend', answer: 'Open the home page, choose your previous work and the work you want. You will see which skills you already have and which course to take first.', link: { href: '#/', label: 'Plan my route' } },
      { question: 'How do I get a certificate?', keywords: 'certificate download print earn', answer: 'Complete all lessons of a course, then its project, and pass the exam with at least 75%. The certificate is then under My progress, and you can print it or save it as a PDF.', link: { href: '#/progress', label: 'My progress' } },
      { question: 'How do I book a mentor?', keywords: 'mentor book booking call appointment talk cancel', answer: 'Open Mentors, choose a person and a free time slot, and save. You can cancel the booking under My progress.', link: { href: '#/mentors', label: 'Mentors' } },
      { question: 'How do I apply for a job?', keywords: 'job apply application internship work find', answer: 'Open Jobs and choose one. You will see which skills you have and which are missing, and below them is the application form.', link: { href: '#/jobs', label: 'Jobs' } },
      { question: 'What is the project in a course?', keywords: 'project submit final', answer: 'It is a small piece of real work after the last lesson. The app checks every task and gives you hints, and you can try as often as you like. When everything is right, the exam opens.', link: { href: '#/courses', label: 'Courses' } },
      { question: 'How do I change my name or password?', keywords: 'name change password profile details email', answer: 'Open My progress and then the Profile tab. The email cannot be changed, and a finished certificate keeps the name it was made with.', link: { href: '#/progress', label: 'My progress' } },
      { question: 'How do I delete my account?', keywords: 'delete account remove data erase', answer: 'Open My progress, then the Profile tab, and choose “Delete my account”. This removes all your data and cannot be undone.', link: { href: '#/progress', label: 'My progress' } },
      { question: 'Who are you?', keywords: 'hello hi hey robot bot chatbot', answer: 'Hello! I am the assistant of ReSkill. Ask me about the lessons, exams, certificates or your account.' },
      { question: 'Thank you', keywords: 'thanks great', answer: 'You are welcome! Write here if anything else is unclear.' }
    ],

    /** Employment offices. "rules" are only shown where we found a source. */
    offices: [
      {
        region: 'Federation of BiH',
        name: 'Federal Employment Institute',
        url: 'https://www.fzzz.ba/',
        rules: [
          'Apply within 30 days after your job ends.',
          'You need at least 8 months of work in the last 18 months.',
          'The benefit is 40% of the average net salary in the Federation.'
        ],
        source: FEDERATION_RULES
      },
      {
        region: 'Republika Srpska',
        name: 'Employment Institute of Republika Srpska',
        url: 'https://www.zzzrs.net/',
        rules: [
          'Apply within 30 days to be paid from the first day.',
          'You need 8 months of insurance in the last 12 months, or 12 months in the last 18.',
          'The benefit is 45% of your average salary, or 50% with 15 or more years of insurance.'
        ],
        source: SRPSKA_RULES
      },
      {
        region: 'Brčko District',
        name: 'Employment Institute of Brčko District',
        url: 'https://www.zzzbrcko.org/',
        phone: '+387 49 217 411',
        rules: ['We could not confirm the current rules. Ask the institute about deadlines and conditions.']
      }
    ],

    legal: [
      {
        name: 'Vaša prava BiH',
        text: 'An organization that gives free legal aid to people who need it most.',
        url: 'https://vasaprava.org/',
        phone: '+387 33 789 105'
      },
      {
        name: 'Free legal aid, Ministry of Justice of BiH',
        text: 'For cases before state institutions and the Court of BiH. Unemployed people without other regular income can qualify.',
        url: 'https://mpr.gov.ba/bs/besplatna-pravna-pomoc'
      },
      {
        name: 'Free legal aid, Sarajevo Canton',
        text: 'For people in Sarajevo Canton with a low income.',
        url: 'https://zbpp.ks.gov.ba/',
        phone: '+387 33 275 660'
      }
    ],

    support: [
      {
        name: 'Community mental health centers',
        text: 'Ask at your local health center (dom zdravlja) how to get an appointment and whether you need a referral.'
      },
      {
        name: 'Plavi telefon',
        text: 'A free, anonymous advice line for children and young people, with a section for ages 18 to 30.',
        url: 'https://www.plavitelefon.ba/',
        phone: '080 05 03 05'
      },
      {
        name: 'Emergency medical service',
        text: 'If you or someone near you is in danger, call right away.',
        phone: '124'
      }
    ]
  };

  /** Official figures on the home page, all from one published report. */
  app.data.figures = {
    items: [
      { value: '304,570', label: 'people were registered as unemployed on 31 October 2026' },
      { value: '8,147', label: 'people had their employment recorded as ended in October 2026' },
      { value: '32.9%', label: 'was the unemployment rate for ages 15 to 24 in the second quarter of 2026. For everyone it was 12.2%.' }
    ],
    sourceName: 'Labour and Employment Agency of Bosnia and Herzegovina, 14 December 2026',
    sourceUrl: 'https://www.arz.gov.ba/bs/portal/objava/pregled-stanja-trzista-rada-na-dan-31-oktobra-2026-godine-1797242254870'
  };
})(window.ReSkill);
