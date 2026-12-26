# ReSkill

ReSkill helps people who lost their job, or want a new career, learn practical skills for free, talk to a mentor and apply for their first new job.

Built with HTML5, CSS3 and vanilla JavaScript. No frameworks, no libraries, no build step.

![The home page with the route planner: two of five skills are already there, and three courses are left](docs/images/home.png)

## The problem

Losing a job takes away income, routine and confidence. Training often costs money just when people have the least of it, and most platforms treat a career changer as a complete beginner.

ReSkill starts from what a person **already knows**. Choose your previous work and the work you want, and the app shows which skills you can transfer and which ones are left to learn.

## Features

- **Route planner:** suggests skills from a previous occupation, lets the user correct them, and compares them with the skills a new role needs. Every missing skill has a course.
- **Job test:** for people who do not know what they want. Eight short questions, then the three jobs that fit the answers best, the reasons, and a button that opens the route to that job.
- **CV builder:** the user types the experience, and the app adds the skills and completed courses. The finished page is visible all the time and can be printed or saved as a PDF.
- **Accounts:** registration and login with email and password. Every user has separate progress and stays logged in after closing the browser.
- **Two roles:** a user completes the lessons in order and cannot skip a task. An admin can open everything and manages the accounts: progress, roles, new passwords, reset and delete.
- **Courses:** 13 free courses with 71 written lessons. The later lessons show how the work is done on the job.
- **A "Try it now" task in every lesson:** 71 tasks that people do inside the app, mostly with their own data. They create folders, make an expense table that continues from lesson to lesson, write and break a web page, share and restore a document, answer customers in their own words, pick an order, record an interview answer and more. 61 lessons also have a second task under "More practice".
- **Projects:** every course ends with a small piece of real work, such as a stock report, a bank reconciliation or a web page with a live preview. The app checks it and gives hints.
- **Exams:** a bank of 178 questions. Each exam uses half of the questions for its course, so the next attempt has only new ones. After a failed exam, the user reads the right lessons again first.
- **Progress and certificates:** saved progress and a personalized certificate you can print or save as a PDF.
- **Mentors:** search, filters and booking. A time slot cannot be booked twice.
- **Jobs and internships:** search, filters, saved jobs, a skill match for every job, real deadlines, and an application form.
- **Help after losing a job:** first steps, employment offices, legal aid and emotional support in Bosnia and Herzegovina, with real contacts and sources.
- **Questions and support:** 10 frequent questions with answers on the Help page. If something is still unclear, a logged-in user asks the assistant, which answers right away. With **Talk to a person**, the whole conversation goes to an admin, who answers on the Admin page. A link under every lesson opens the form with that lesson already chosen.
- **Three languages:** English, Bosnian and Turkish, for the whole app: pages, lessons, tasks, projects and exams. The language is changed in the header, and progress stays.
- **My progress:** statistics, certificates, bookings, applications, profile and data deletion.

## Screenshots

**The CV builder.** The form is on the left, and the finished page is on the right.

![The CV page with a form and a preview of the CV](docs/images/cv.png)

**A lesson with a task inside the app.** The next lesson opens when the task is done.

![A lesson about the IF function with a practice spreadsheet](docs/images/lesson.png)

**Help in Bosnian.** Frequent questions, and the assistant below them.

![The Help page in Bosnian with frequent questions and a form for support](docs/images/help.png)

**The admin page.** A person continues the conversation that the assistant started.

![The admin page with a conversation between a user, the assistant and support](docs/images/admin.png)

**On a small screen.**

<img src="docs/images/phone.png" alt="The list of courses on a small screen" width="320">

The people in the pictures are examples.

## How to run it

Download the project and double-click `index.html`. No server or installation is needed.

The font loads from Google Fonts. Without internet, the app uses a system font and still works.

### First start

There is no ready-made account. **The first account created in a browser is the admin.** Everyone who registers after that is a user, and an admin can make them an admin too.

Always open the app the same way, in the same browser. A double-clicked file, `localhost` and GitHub Pages each have their own separate accounts.

### The AI assistant (optional)

Without any setup, an **automatic assistant** answers. It is not AI: it finds the best match in the frequent questions and lessons. To turn on real AI:

1. Create a free API key in [Google AI Studio](https://aistudio.google.com/apikey). Do not turn on billing, so that it stays free. You must be at least 18.
2. Log in to ReSkill as the admin, open **Admin → AI assistant**, paste the key and save it.

The key is saved only in that browser. **Never put the key in the code or on GitHub.** A key in a browser is acceptable only for a demo on your own computer, because everyone who uses that browser can read it. A public version needs a server that keeps the key.

The free plan of Google Gemini has a limit on the number of questions. When it is used up, the automatic assistant answers. On the free plan, Google may use the questions to improve its products, and people may read them. Google's terms do not allow the free plan in apps for users in the EU/EEA, Switzerland or the United Kingdom, so a public version there needs the paid plan.

## Tests

Open `tests/index.html` in a browser. It runs 48 tests and shows the result of each one. Nothing needs to be installed.

The tests check the rules: the route planner, the job test, the CV, locked lessons, exams, accounts and roles, support, the spreadsheet formulas, form validation and the course data. They use a temporary storage, so accounts and progress in the browser stay as they are. They do not check how the pages look or an answer from the real AI.

## Project structure

```
index.html              All pages (one <section data-view> each) and the dialogs
css/
  base.css              Design tokens, reset, typography, layout helpers
  components.css        Buttons, forms, cards, tabs, dialogs, navigation
  pages.css             Styles for single pages, and print styles
js/
  data/                 Skills, courses, practice, projects, exam questions, mentors, jobs, job test, help
  utils.js              Small helpers (escaping, search, dates)
  lang/                 Dictionaries: bs.js (Bosnian) and tr.js (Turkish)
  i18n.js               Shows the app in the chosen language
  store.js              The only file that uses localStorage
  accounts.js           Registration, login, password hashes, roles
  assistant.js          The assistant: AI (Google Gemini) or automatic answers
  support.js            Conversations with the assistant and with a person
  progress.js           Rules: lesson order, skills, progress, project checks, exams, job match
  career.js             Rules: the job test and the CV
  practice/
    formulas.js         The calculator behind the practice spreadsheets
    tools.js            Tools: code, spreadsheet, conversation, sorting, writing...
    life-tools.js       Tools: forms, folders, shared document, speaking, picking, lists...
  validation.js         Form validation
  ui.js                 Toast, dialogs, mobile menu, shared HTML
  views/                One file per page
  router.js             Shows the page that matches the address
  app.js                Starts the app
tests/
  index.html            Runs the tests in the browser
  test-tools.js         A very small test framework and the temporary storage
  tests.js              The tests
docs/images/            Screenshots for this page
```

## Data and privacy

There is no server. Everything the user enters is stored in `localStorage`, in their own browser. The only exception is the AI assistant: if an admin turns it on, questions to support are sent to Google, without the name and email of the user, and the form says so. Users can delete their progress or their account under **My progress → Profile**. Passwords are never saved as text, only as a salted PBKDF2 hash. Mentors, companies and jobs are fictional. The contacts and figures on the Help and home pages are real.

## Known limitations

- Bookings, applications and the CV are not sent to anyone.
- The job test is a simple comparison of answers, made by us. It is a suggestion, not a professional career assessment.
- A person can answer support questions only in the same browser, because there is no server.
- The automatic assistant compares words, so it can miss a question or give an answer that does not fit. AI can also make mistakes. That is why a person is always one click away.
- The Bosnian and Turkish texts were made with AI and were not reviewed by native speakers.
- Accounts exist only in one browser. They separate the people who share it, but they are not real security: a technical user can open or change `localStorage`. Real protection needs a server.
- Progress stays after closing the browser. It is lost if someone clears the browser data or uses a private window.
- Double-booking is prevented between the accounts in one browser, not between devices.
- Data does not move between devices or browsers.
- A forgotten password can only be replaced by an admin. If the only admin forgets theirs, the browser data must be cleared.
- Help contacts were checked on 23 December 2026. The benefit rules come from a summary of the law by WageIndicator, not from the law itself. Check them again before publishing.
- Job deadlines are fixed dates. The last one is 30 June 2027. Change them in `js/data/people-and-jobs.js`.
- The lessons were not reviewed by experts.
- The practice spreadsheet knows 11 functions, the ones used in the courses and a few more. It is not a full Excel.
- The code editor shows HTML and CSS. For safety, it does not run JavaScript.
- When people use their own data, the app checks that the work is complete and that the formulas are right. It cannot know whether a receipt or an expense is real.
- Voice recordings are only played back. They are not saved, and only their length is checked. Without a microphone, the app measures the time.
- The shared document and the folders are simulations. Nothing is shared with anyone or created on the computer.
- Project and practice texts are checked for certain facts and words. The app cannot judge style, so it shows a sample answer to compare with. Texts can be written in the chosen language or in English. The app looks for certain words, so it can reject an unusual but correct sentence, or accept a weak one.
- What people typed is not translated. If someone changes the language in the middle of a task, the unfinished work stays in the first language.
- The third attempt at an exam can repeat questions from the first one.
- Exam and project answers are in the JavaScript files, so a technical user could find them.
- A certificate confirms learning in this project. It is not an accredited qualification.

## Publishing with GitHub Pages

1. Create a repository on GitHub and choose **Add file → Upload files**.
2. Drag in `index.html`, `README.md` and the folders `assets`, `css`, `docs`, `js` and `tests`, then commit.
3. Open **Settings → Pages**, choose the `main` branch and save. GitHub shows the public link after a short wait.
