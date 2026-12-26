/**
 * DATA: "Try it now" tasks for the computer courses. The user does each one inside
 * the app, often with their own data: their expenses, their receipts, their page.
 *
 * tryTasks[course id][lesson index] = practice (same format as practice-computer.js)
 *   continues: ['0-try']  the task starts with the work saved in an earlier lesson
 *   replaces: true        the older practice of this lesson is not needed anymore
 *
 * A lesson without a task here already does its "Try it now" in practice-computer.js.
 */
window.ReSkill = window.ReSkill || {};

(function (app) {
  'use strict';

  /** The patterns are English, so the answer is prepared first. See js/i18n.js. */
  const toEnglish = (text) => app.i18n.toEnglish(text);

  const { minWords, mentions, page, css } = app.checks;
  const { filled, words, matches, amount, optional } = app.rules;
  const { range, areTexts, areNumbers, sameAs, usesFormula } = app.sheetTests;

  const emptyRows = (count, columns) => Array.from({ length: count }, () => Array(columns).fill(''));

  // The example table is used when the user skipped the lesson where they make their own.
  const expenses = [
    ['Date', 'Description', 'Amount'],
    ['2 March', 'Bread', 4],
    ['2 March', 'Coffee', 2],
    ['3 March', 'Bus ticket', 3],
    ['4 March', 'Phone bill', 25],
    ['5 March', 'Fruit', 6]
  ];
  const categories = ['Category', 'Food', 'Food', 'Transport', 'Bills', 'Food'];
  const expensesWithCategories = expenses.map((row, index) => [...row, categories[index]]);

  const tryTasks = {
    // =====================================================================
    'digital-basics': {
      0: {
        type: 'folders',
        brief: 'Create a folder called “Work”. Open it, and create the folders “CV”, “Applications” and “Certificates” inside.',
        wanted: ['Work', 'Work/CV', 'Work/Applications', 'Work/Certificates'],
        hint: 'Click the folder Work to open it before you create the other three. If you made one in the wrong place, delete it with the ×.',
        done: 'Now make the same folders on your computer. The steps are the same: right-click, New, Folder.'
      },
      1: {
        type: 'form',
        replaces: true,
        brief: 'Write an email asking whether a job ad is still open. Use an ad from the Jobs page or a real one. Then read it as if you were the employer. Nothing is sent, so you can copy it into your own email later.',
        checkLabel: 'Check the email',
        fields: [
          { label: 'To', kind: 'email', error: matches(/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/, 'Enter an email address such as jobs@example.com.'), example: 'jobs@lipa.example' },
          { label: 'Subject', error: words(2, 'Say what the email is about, in at least two words.'), example: 'Question about the cashier job' },
          {
            label: 'Message',
            kind: 'area',
            error(value) {
              if (!/\b(dear|hello|good (morning|afternoon|day))\b/i.test(toEnglish(value))) return 'Start with a greeting, for example “Good afternoon”.';
              if (!/\b(open|available|taken|filled|accepting)\b[\s\S]*\?/i.test(toEnglish(value))) return 'Ask whether the job is still open, with a question mark.';
              return /\b(regards|sincerely|thank you|best wishes)\b/i.test(toEnglish(value)) ? '' : 'End politely, for example “Kind regards” and your name.';
            },
            example: 'Good afternoon,\n\nI saw your ad for a cashier in Zenica. Is the job still open? I can start on 1 March.\n\nKind regards,\nAmra Hodzic, 061 000 000'
          },
          { label: 'Read it as the employer: which job does this person mean?', error: words(1, 'Write the job. If you cannot find it in the email, add it there.'), example: 'The cashier job in Zenica' },
          { label: 'As the employer, I know who is writing and what they want', kind: 'tick', error: filled('Read the email once more, then tick the box.'), example: 'yes' }
        ]
      },
      2: {
        type: 'form',
        brief: 'This is a booking form like the one on the Mentors page. First send it empty and see which fields are required. Then fill it in and send it again. Nothing leaves your browser.',
        checkLabel: 'Send the form',
        fields: [
          { label: 'Full name', error: words(2, 'Enter your first and last name.'), example: 'Amra Hodzic' },
          { label: 'Email', kind: 'email', error: matches(/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/, 'Enter an email address such as name@example.com.'), example: 'amra@example.com' },
          { label: 'Phone', kind: 'tel', error: optional(matches(/^\+?[\d\s/-]{8,18}$/, 'Enter at least 8 digits, or leave the field empty.')), example: '061 000 000' },
          { label: 'What would you like to talk about?', kind: 'area', error: words(4, 'Write at least four words.'), example: 'How to prepare for an interview' },
          { label: 'When you sent the form empty, which field had no error?', kind: 'select', options: ['Full name', 'Email', 'Phone', 'The message'], error: matches(/^2$/, 'Clear the fields, send the form again and look for the field without a message.'), example: '2' }
        ],
        done: 'Required fields stop the form, and the message is right below each one. Always look there before you think that the page is broken.'
      },
      3: {
        type: 'form',
        brief: 'This is your inbox. Find the suspicious message, and write down two signs that show it is not genuine.',
        notes: [
          '1. Una Print, jobs@una-print.example: “Thank you for your application. We will contact you by Friday.”',
          '2. Post, delivery@p0st-ba.win: “Your package is on hold. Pay 2 KM with your card within 3 hours, or it will be destroyed.”',
          '3. Lejla: “Are we still meeting for coffee tomorrow at five?”',
          '4. Employment office: “Reminder: your appointment is on 12 January at 9:00. Bring your ID card.”'
        ],
        fields: [
          { label: 'Which message is suspicious?', kind: 'select', options: ['Message 1', 'Message 2', 'Message 3', 'Message 4'], error: matches(/^1$/, 'Look at the addresses and at what each message asks you to do.'), example: '1' },
          { label: 'First sign', error: matches(/(address|sender|domain|p0st|zero|\.win|hour|urgent|hurry|pressure|deadline|threat|destroy|card|pay|money|2 KM)/i, 'Name something concrete from the message: the address, the hurry, the threat or the payment.'), example: 'The address has a zero in the word post' },
          {
            label: 'Second sign',
            error: (value, values) => (value.toLowerCase() === String(values[1] || '').trim().toLowerCase()
              ? 'Write a second, different sign.'
              : matches(/(address|sender|domain|p0st|zero|\.win|hour|urgent|hurry|pressure|deadline|threat|destroy|card|pay|money|2 KM)/i, 'Name something concrete from the message: the address, the hurry, the threat or the payment.')(value)),
            example: 'It asks for a card payment within 3 hours'
          }
        ],
        done: 'Now open your real inbox and look at the last three messages in the same way: address, hurry, money.'
      },
      4: {
        type: 'document',
        brief: 'Write two or three sentences and save the version. Share the document with one person as a commenter. Then change a sentence, save it again, and restore the old version from the history.',
        hint: 'Follow the list from top to bottom. The person must have the access “Commenter”.',
        done: 'Restoring did not delete anything. Your changed text is still in the history. Google Docs and Word online work the same way.'
      },
      5: {
        type: 'form',
        brief: 'Create a calendar event for a practice meeting, with one thing to prepare. Invite yourself.',
        checkLabel: 'Save the event',
        fields: [
          { label: 'Title', error: words(2, 'Say what the meeting is about, in at least two words.'), example: 'Practice meeting: my CV' },
          { label: 'Date', kind: 'date', error: filled('Choose a date.'), example: '2027-01-12' },
          { label: 'Starts at', kind: 'time', error: filled('Choose the start.'), example: '10:00' },
          { label: 'Ends at', kind: 'time', error: (value, values) => (value > (values[2] || '') ? '' : 'The end must be after the start.'), example: '10:30' },
          { label: 'Link for the call', error: matches(/^https?:\/\/\S+\.\S+/, 'Enter a link that starts with https://'), example: 'https://meet.example.com/practice' },
          { label: 'What should people prepare?', error: words(2, 'Name one thing, in at least two words.'), example: 'Read the job ad' },
          { label: 'Invite (your own email)', kind: 'email', error: matches(/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/, 'Enter an email address.'), example: 'amra@example.com' }
        ],
        done: 'Your invitation answers all four questions: what, when, where and what to prepare.'
      },
      6: {
        type: 'form',
        brief: 'Remember the last computer problem you had. Describe it in four lines for IT support.',
        fields: [
          { label: '1. Since when, and what were you doing?', error: words(4, 'Say when it started and what you were doing.'), example: 'Since 9:15 I cannot print from Word.' },
          { label: '2. The exact error or what you saw', error: words(2, 'Write what the screen said.'), example: 'Error: “Printer offline”.' },
          { label: '3. What you already tried', error: words(3, 'Write at least one thing you tried.'), example: 'I restarted Word and the computer.' },
          { label: '4. Do others, or other devices, have the same problem?', error: words(3, 'It helps to find out where the problem is.'), example: 'My colleague can print on the same printer.' }
        ]
      }
    },

    // =====================================================================
    'web-basics': {
      1: {
        type: 'code',
        brief: 'Change the background color and the text size of this page. Change one value at a time and watch what happens.',
        start: '<style>\n  body {\n    background-color: white;\n    font-size: 16px;\n    font-family: sans-serif;\n  }\n</style>\n\n<h1>Lipa Bakery</h1>\n<p>Fresh bread every day from 6 a.m.</p>\n',
        checks: [
          css('The background is no longer white', (get) => !['', 'white'].includes(get('body', 'background-color'))),
          css('The text size is no longer 16px', (get) => !['', '16px'].includes(get('body', 'font-size')))
        ],
        hint: 'Change only what is between the colon and the semicolon, for example lightyellow or 20px.',
        solution: '<style>\n  body {\n    background-color: lightyellow;\n    font-size: 20px;\n    font-family: sans-serif;\n  }\n</style>\n\n<h1>Lipa Bakery</h1>\n<p>Fresh bread every day from 6 a.m.</p>'
      },
      2: {
        type: 'code',
        replaces: true,
        brief: 'Add a menu with three links using Flexbox, and three product cards using Grid. Give the menu the class “menu” and the box around the cards the class “cards”.',
        start: '<style>\n  body { font-family: sans-serif; }\n\n  .menu {\n\n  }\n\n  .cards {\n\n  }\n</style>\n\n<!-- Add the menu here -->\n\n<h1>Lipa Bakery</h1>\n\n<!-- Add the cards here -->\n',
        checks: [
          page('The menu has three links', (doc) => doc.querySelectorAll('.menu a[href]').length === 3),
          css('.menu uses Flexbox', (get) => get('.menu', 'display') === 'flex'),
          page('There are three cards inside .cards', (doc) => Boolean(doc.querySelector('.cards')) && doc.querySelector('.cards').children.length === 3),
          css('.cards uses Grid with three columns', (get) => get('.cards', 'display') === 'grid' && /^(\S+\s+\S+\s+\S+|repeat\(3,.+\))$/.test(get('.cards', 'grid-template-columns').trim())),
          css('Both have a gap', (get) => get('.menu', 'column-gap') !== '' && get('.cards', 'column-gap') !== '')
        ],
        hint: 'Write the HTML first: <nav class="menu"> with three links and <div class="cards"> with three div elements. Then add display and gap.',
        solution: '<style>\n  body { font-family: sans-serif; }\n\n  .menu {\n    display: flex;\n    gap: 1rem;\n  }\n\n  .cards {\n    display: grid;\n    grid-template-columns: 1fr 1fr 1fr;\n    gap: 1rem;\n  }\n</style>\n\n<nav class="menu">\n  <a href="#bread">Bread</a>\n  <a href="#cakes">Cakes</a>\n  <a href="#contact">Contact</a>\n</nav>\n\n<h1>Lipa Bakery</h1>\n\n<div class="cards">\n  <div>White bread</div>\n  <div>Corn bread</div>\n  <div>Apple cake</div>\n</div>'
      },
      4: {
        type: 'code',
        brief: 'Add a contact form with a name field and an email field to this page. Then click each label in the result and check that the right field is selected.',
        start: '<main>\n  <h1>Lipa Bakery</h1>\n  <p>Fresh bread every day from 6 a.m.</p>\n\n  <!-- Add the form here -->\n\n</main>\n',
        checks: [
          page('A form with two fields', (doc) => doc.querySelectorAll('form input').length >= 2),
          page('One field has the type email', (doc) => Boolean(doc.querySelector('form input[type="email"]'))),
          page('Every field has its own label', (doc) => {
            const inputs = [...doc.querySelectorAll('form input:not([type="submit"])')];
            return inputs.length >= 2 && inputs.every((input) => input.id && [...doc.querySelectorAll('label')].some((label) => label.htmlFor === input.id && label.textContent.trim()));
          }),
          page('Every id is used only once', (doc) => {
            const ids = [...doc.querySelectorAll('form [id]')].map((element) => element.id);
            return ids.length > 0 && new Set(ids).size === ids.length;
          }),
          page('A button to send the form', (doc) => Boolean(doc.querySelector('form button, form input[type="submit"]')))
        ],
        hint: 'Each field needs a pair: <label for="name">Your name</label> and <input type="text" id="name" name="name">',
        solution: '<main>\n  <h1>Lipa Bakery</h1>\n  <p>Fresh bread every day from 6 a.m.</p>\n\n  <form>\n    <label for="name">Your name</label>\n    <input type="text" id="name" name="name">\n    <label for="email">Your email</label>\n    <input type="email" id="email" name="email">\n    <button type="submit">Send</button>\n  </form>\n</main>'
      },
      5: {
        type: 'talk',
        brief: 'Emir repairs bicycles and wants a page. Ask him who the page is for and what they should do on it. Then write the content list. Write your own questions.',
        person: 'Emir',
        steps: [
          {
            says: 'Hi! I need a website. Something nice, in blue.',
            task: 'Ask who the page is for',
            checks: [mentions('Ask about the visitors: who are they?', '(who|customers|visitors|people)'), mentions('End with a question mark', '\\?\\s*$')],
            sample: 'Who are your customers, and who will visit the page?'
          },
          {
            says: 'Mostly people from the neighborhood who ride to work. When something breaks, they need it fixed fast.',
            task: 'Ask what they should do on the page',
            checks: [mentions('Ask what visitors should do or find', '(what|which|how)[\\s\\S]*(do|find|need|see|want|know)'), mentions('End with a question mark', '\\?\\s*$')],
            sample: 'What should they do on the page, or what do they need to find?'
          },
          {
            says: 'Call me! And they always ask the same things: how much a new tire costs, when I am open and where the shop is.',
            task: 'Write the content list for the page',
            checks: [
              mentions('The phone number', '(phone|call|number)'),
              mentions('The prices', '(price|cost|tire)'),
              mentions('The opening hours', '(hours|open)'),
              mentions('The address or a map', '(address|map|where|location)')
            ],
            sample: 'Name of the shop, phone number, prices for the most common repairs, opening hours, address with a map.'
          }
        ],
        ending: 'Yes, that is exactly what they ask me every day. When can I see it?',
        done: 'He asked for “something nice, in blue”. He needed four pieces of information. Now ask the same two questions to someone you know with a small business.'
      },
      6: {
        type: 'code',
        validator: true,
        brief: 'Break this page on purpose: remove one closing tag, for example </strong>. Look at the result and at what the validator says. Then fix it.',
        start: '<h1>Lipa Bakery</h1>\n<p>Today: <strong>apple cake</strong>, 4.50 KM</p>\n<p>We are open <em>every day</em> from 6 a.m.</p>\n<ul>\n  <li>White bread</li>\n  <li>Corn bread</li>\n</ul>\n',
        checks: [page('The page still has its heading, two paragraphs and the list', (doc) => Boolean(doc.querySelector('h1')) && doc.querySelectorAll('p').length >= 2 && doc.querySelectorAll('li').length >= 2)],
        hint: 'Delete a closing tag, read the message with the line number, and put the tag back.',
        done: 'You saw how one missing tag changes everything after it, and how the line number leads you to the cause.'
      }
    },

    // =====================================================================
    excel: {
      0: {
        type: 'sheet',
        brief: 'Make your own table of expenses. Write the headings Date, Description and Amount in row 1, and five real expenses from this week below. You will use this table in the next lessons.',
        rows: emptyRows(6, 3),
        open: [...range('A', 1, 6), ...range('B', 1, 6), ...range('C', 1, 6)],
        checks: [
          { label: 'Row 1 has the headings Date, Description and Amount', cells: { A1: 'Date', B1: 'Description', C1: 'Amount' }, plain: true },
          { label: 'Five descriptions', test: areTexts(range('B', 2, 6)) },
          { label: 'Five amounts that are real numbers, without KM', test: areNumbers(range('C', 2, 6)) },
          { label: 'A date for each expense', test: (sheet) => range('A', 2, 6).every((cell) => sheet.typed(cell) !== '') }
        ],
        hint: 'Write only the number for the amount, for example 4.50. Write a date like 2 March.',
        done: 'Your table is saved. In the next lesson, it will wait for you with an empty line for the total.',
        solution: { A1: 'Date', B1: 'Description', C1: 'Amount', A2: '2 March', B2: 'Bread', C2: '4', A3: '2 March', B3: 'Coffee', C3: '2', A4: '3 March', B4: 'Bus ticket', C4: '3', A5: '4 March', B5: 'Phone bill', C5: '25', A6: '5 March', B6: 'Fruit', C6: '6' }
      },
      1: {
        type: 'sheet',
        continues: ['0-try'],
        brief: 'Calculate the total and the average of your expenses. Then change one amount and check that the total changes too.',
        rows: [...expenses, ['', 'Total', ''], ['', 'Average', '']],
        open: [...range('B', 2, 6), ...range('C', 2, 8)],
        checks: [
          { label: 'C7 calculates the total with SUM', test: (sheet) => usesFormula('C7', /SUM\(/i)(sheet) && sameAs('C7', '=SUM(C2:C6)')(sheet) },
          { label: 'C8 calculates the average with AVERAGE', test: (sheet) => usesFormula('C8', /AVERAGE\(/i)(sheet) && sameAs('C8', '=AVERAGE(C2:C6)')(sheet) },
          { label: 'You changed an amount after you wrote the formula', test: (sheet) => Boolean(sheet.answer.changedAfterFormula) }
        ],
        hint: 'A formula starts with an equals sign: =SUM(C2:C6). When both formulas work, change any amount above them.',
        solution: { C7: '=SUM(C2:C6)', C8: '=AVERAGE(C2:C6)', C2: '5' }
      },
      2: {
        type: 'sheet',
        continues: ['1-try', '0-try'],
        filterColumn: 'D',
        brief: 'Add the heading “Category” in D1 and a category for each expense, such as Food, Transport or Bills. Then use the filter to show only food.',
        rows: expenses.map((row) => [...row, '']),
        open: range('D', 1, 6),
        checks: [
          { label: 'D1 has the heading Category', cells: { D1: 'Category' }, plain: true },
          { label: 'Every expense has a category', test: areTexts(range('D', 2, 6)) },
          { label: 'The table shows only Food', test: (sheet) => String(sheet.answer.filter).toLowerCase() === app.i18n.t('Food').toLowerCase() }
        ],
        hint: 'At least one expense must have the category Food. Then choose Food in the filter above the table.',
        done: 'The other rows are only hidden. Choose “Show all” and they come back.',
        solution: { D1: 'Category', D2: 'Food', D3: 'Food', D4: 'Transport', D5: 'Bills', D6: 'Food', filter: 'Food' }
      },
      3: {
        type: 'sheet',
        replaces: true,
        brief: 'Make a list of five products with their stock levels, for a shop or for your kitchen. Use a formula in C2 to mark what to order when the stock is below 10. Copy it down.',
        rows: [['Product', 'Stock', 'Status'], ...emptyRows(5, 3)],
        open: [...range('A', 2, 6), ...range('B', 2, 6), ...range('C', 2, 6)],
        copyDown: [{ from: 'C2', to: 'C6' }],
        checks: [
          { label: 'Five products', test: areTexts(range('A', 2, 6)) },
          { label: 'Five stock levels, some below 10 and some not', test: (sheet) => areNumbers(range('B', 2, 6))(sheet) && range('B', 2, 6).some((cell) => sheet.value(cell) < 10) && range('B', 2, 6).some((cell) => sheet.value(cell) >= 10) },
          { label: 'Every status is calculated with IF', test: (sheet) => range('C', 2, 6).every((cell) => usesFormula(cell, /IF\(/i)(sheet)) },
          {
            label: 'Everything below 10 gets one word, and everything else gets another',
            test(sheet) {
              const wordsFor = (isLow) => new Set([2, 3, 4, 5, 6].filter((row) => (sheet.value(`B${row}`) < 10) === isLow).map((row) => sheet.value(`C${row}`)));
              const low = wordsFor(true);
              const high = wordsFor(false);
              return low.size === 1 && high.size === 1 && [...low][0] !== [...high][0] && !String([...low][0]).startsWith('#');
            }
          }
        ],
        hint: 'The formula in C2 is =IF(B2<10,"Order","OK"). Text needs quotation marks.',
        solution: { A2: 'Coffee', B2: '12', A3: 'Tea', B3: '8', A4: 'Sugar', B4: '10', A5: 'Soap', B5: '3', A6: 'Paper', B6: '25', C2: '=IF(B2<10,"Order","OK")' }
      },
      4: {
        type: 'sheet',
        replaces: true,
        brief: 'Make a table with five prices. Put 17% in cell E1. In C2, calculate the VAT for the first price, with a formula that you can copy down for all of them.',
        rows: [['Product', 'Price', 'VAT', 'Rate:', ''], ...emptyRows(5, 5)],
        open: [...range('A', 2, 6), ...range('B', 2, 6), ...range('C', 2, 6), 'E1'],
        copyDown: [{ from: 'C2', to: 'C6' }],
        checks: [
          { label: 'E1 has the rate 17%', cells: { E1: 0.17 }, plain: true },
          { label: 'Five products with prices', test: (sheet) => areTexts(range('A', 2, 6))(sheet) && areNumbers(range('B', 2, 6))(sheet) },
          { label: 'The first VAT is right and uses E1', test: (sheet) => usesFormula('C2', /E\$?1/i)(sheet) && sameAs('C2', '=B2*E1')(sheet) },
          { label: 'The copied formulas are right too', test: (sheet) => [3, 4, 5, 6].every((row) => usesFormula(`C${row}`, /E\$?1(?!\d)/i)(sheet) && sameAs(`C${row}`, `=B${row}*E1`)(sheet)) }
        ],
        hint: 'If the copied results are 0, the address of the rate moved down too. Lock it: $E$1.',
        done: 'Now change the rate in E1 and watch all five results change.',
        solution: { E1: '17%', A2: 'Chair', B2: '100', A3: 'Desk', B3: '200', A4: 'Lamp', B4: '50', A5: 'Shelf', B5: '80', A6: 'Clock', B6: '30', C2: '=B2*$E$1' }
      },
      5: {
        type: 'sheet',
        continues: ['2-try'],
        brief: 'This is your table with categories. Write your categories in F2 to F5. Use SUMIF in G2 to G5 for the total of each one. In G6, add them up. In G7, calculate the total of all amounts in column C. The two must be equal.',
        rows: [
          ...expensesWithCategories.map((row, index) => [...row, '', index === 0 ? 'My categories' : '', index === 0 ? 'Total' : '']),
          ['', '', '', '', '', '', '']
        ].map((row, index) => {
          if (index === 5) return [...row.slice(0, 5), 'All categories', ''];
          return index === 6 ? [...row.slice(0, 5), 'All expenses', ''] : row;
        }),
        open: [...range('D', 2, 6), ...range('F', 2, 5), ...range('G', 2, 7)],
        copyDown: [{ from: 'G2', to: 'G5' }],
        checks: [
          { label: 'At least two categories with SUMIF', test: (sheet) => [2, 3].every((row) => sheet.typed(`F${row}`) !== '' && usesFormula(`G${row}`, /SUMIF\(/i)(sheet) && sameAs(`G${row}`, `=SUMIF(D2:D6,F${row},C2:C6)`)(sheet)) },
          { label: 'G7 is the total of all expenses', test: (sheet) => usesFormula('G7', /SUM\(/i)(sheet) && sameAs('G7', '=SUM(C2:C6)')(sheet) },
          { label: 'G6 adds up the categories, and it is equal to G7', test: (sheet) => usesFormula('G6', /G2/i)(sheet) && sameAs('G6', '=G7')(sheet) }
        ],
        hint: 'G2 is =SUMIF($D$2:$D$6,F2,$C$2:$C$6). If G6 is smaller than G7, one category is missing in column F or is spelled differently.',
        done: 'If the two totals ever differ, a category is misspelled or missing. This one check finds it.',
        solution: { F2: 'Food', F3: 'Transport', F4: 'Bills', G2: '=SUMIF($D$2:$D$6,F2,$C$2:$C$6)', G6: '=SUM(G2:G5)', G7: '=SUM(C2:C6)' }
      },
      6: {
        type: 'sheet',
        continues: ['5-try', '2-try'],
        brief: 'Turn your expenses into a report on the right side. Write a title with the period in F1, for example “Expenses, 2–5 March”. Put the total in G1. Below it are the totals by category. Check in G6 that they add up.',
        rows: expensesWithCategories.map((row, index) => [...row, '', index === 5 ? 'Check' : '', '']),
        open: [...range('F', 1, 5), ...range('G', 1, 6)],
        copyDown: [{ from: 'G2', to: 'G5' }],
        checks: [
          { label: 'The title in F1 says what it is and which period it covers', test: (sheet) => minWords(2).test(sheet.typed('F1')) && /(\d|january|february|march|april|may|june|july|august|september|october|november|december|week)/i.test(toEnglish(sheet.typed('F1'))) },
          { label: 'G1 calculates the total', test: (sheet) => usesFormula('G1', /SUM\(/i)(sheet) && sameAs('G1', '=SUM(C2:C6)')(sheet) },
          { label: 'Totals for at least two categories', test: (sheet) => [2, 3].every((row) => sheet.typed(`F${row}`) !== '' && sameAs(`G${row}`, `=SUMIF(D2:D6,F${row},C2:C6)`)(sheet)) },
          { label: 'G6 adds up the categories, and it is equal to G1', test: (sheet) => usesFormula('G6', /G2/i)(sheet) && sameAs('G6', '=G1')(sheet) }
        ],
        hint: 'If you finished lesson 6, your categories are already here. You only need the title, the total and the check.',
        done: 'You made this report yourself, from your own receipts: the main number first, the details below and a check at the end.',
        solution: { F1: 'Expenses, 2-5 March', G1: '=SUM(C2:C6)', F2: 'Food', F3: 'Transport', F4: 'Bills', G2: '=SUMIF($D$2:$D$6,F2,$C$2:$C$6)', G6: '=SUM(G2:G5)' }
      }
    },

    // =====================================================================
    bookkeeping: {
      0: {
        type: 'form',
        brief: 'Collect three receipts you have at home. Enter them sorted by date, with the oldest first: who issued each one, and for how much.',
        fields: [1, 2, 3].flatMap((number) => [
          {
            label: `Receipt ${number}: date`,
            kind: 'date',
            error(value, values) {
              if (!value) return 'Enter the date on the receipt.';
              const previous = values[(number - 2) * 3];
              return number > 1 && previous && value < previous ? 'This receipt is older than the one above. Sort them by date.' : '';
            },
            example: `2026-03-0${number}`
          },
          { label: `Receipt ${number}: issued by`, error: filled('Who issued it? The name is usually at the top.'), example: ['Lipa Market', 'City Pharmacy', 'Bus station'][number - 1] },
          { label: `Receipt ${number}: amount (KM)`, kind: 'number', error: amount('Enter the total as a number.'), example: ['12.40', '8.90', '3.00'][number - 1] }
        ]),
        done: 'Three documents, in order, with the issuer and the amount. This is how every bookkeeping day starts.'
      },
      1: {
        type: 'sheet',
        brief: 'The total of an invoice is 234 KM, with 17% VAT. Calculate the net amount and the VAT with formulas.',
        rows: [['Total with VAT', 234], ['Net amount', ''], ['VAT', '']],
        open: ['B2', 'B3'],
        checks: [
          { label: 'The net amount', cells: { B2: 200 } },
          { label: 'The VAT', cells: { B3: 34 } }
        ],
        hint: 'The total is 117% of the net amount, so divide it by 1.17. The rest is VAT.',
        done: 'Check: 200 + 34 = 234. If you had taken 17% of 234, the VAT would be wrong.',
        solution: { B2: '=B1/1.17', B3: '=B1-B2' }
      },
      2: {
        type: 'sheet',
        brief: 'Make the same overview for your household. Write what you have on the left and what you owe on the right, with amounts. Use formulas for the two totals and the difference. The numbers stay in your browser, and you may invent them.',
        rows: [['What we have', 'KM', 'What we owe', 'KM'], ...emptyRows(3, 4), ['Total', '', 'Total', ''], ['Difference', '', '', '']],
        open: [...range('A', 2, 4), ...range('B', 2, 6), ...range('C', 2, 4), ...range('D', 2, 5)],
        checks: [
          { label: 'At least two things you have, with amounts', test: (sheet) => areTexts(['A2', 'A3'])(sheet) && areNumbers(['B2', 'B3'])(sheet) },
          { label: 'At least one thing you owe, with an amount', test: (sheet) => areTexts(['C2'])(sheet) && areNumbers(['D2'])(sheet) },
          { label: 'Both totals are formulas', test: (sheet) => usesFormula('B5', /B2/i)(sheet) && sameAs('B5', '=SUM(B2:B4)')(sheet) && usesFormula('D5', /D2/i)(sheet) && sameAs('D5', '=SUM(D2:D4)')(sheet) },
          { label: 'B6 is the difference', test: (sheet) => usesFormula('B6', /B5/i)(sheet) && sameAs('B6', '=B5-D5')(sheet) }
        ],
        hint: 'B5 is =SUM(B2:B4), D5 is =SUM(D2:D4), and B6 is =B5-D5.',
        done: 'You made a small balance sheet: assets on the left, liabilities on the right, and equity as the difference.',
        solution: { A2: 'Car', B2: '6000', A3: 'Savings', B3: '1500', C2: 'Loan', D2: '2500', B5: '=SUM(B2:B4)', D5: '=SUM(D2:D4)', B6: '=B5-D5' }
      },
      3: {
        type: 'sheet',
        brief: 'Make a table of income and expenses for one month, for your household or an imaginary shop. Calculate both totals and the difference with formulas.',
        rows: [['Income', 'KM', 'Expenses', 'KM'], ...emptyRows(4, 4), ['Total', '', 'Total', ''], ['Difference', '', '', '']],
        open: [...range('A', 2, 5), ...range('B', 2, 7), ...range('C', 2, 5), ...range('D', 2, 6)],
        checks: [
          { label: 'At least one income with an amount', test: (sheet) => areTexts(['A2'])(sheet) && areNumbers(['B2'])(sheet) },
          { label: 'At least three expenses with amounts', test: (sheet) => areTexts(range('C', 2, 4))(sheet) && areNumbers(range('D', 2, 4))(sheet) },
          { label: 'Both totals are formulas', test: (sheet) => usesFormula('B6', /B2/i)(sheet) && sameAs('B6', '=SUM(B2:B5)')(sheet) && usesFormula('D6', /D2/i)(sheet) && sameAs('D6', '=SUM(D2:D5)')(sheet) },
          { label: 'B7 is the difference', test: (sheet) => usesFormula('B7', /B6/i)(sheet) && sameAs('B7', '=B6-D6')(sheet) }
        ],
        hint: 'B6 is =SUM(B2:B5), D6 is =SUM(D2:D5), and B7 is =B6-D6.',
        solution: { A2: 'Wages', B2: '1400', C2: 'Rent', D2: '400', C3: 'Food', D3: '450', C4: 'Electricity', D4: '90', B6: '=SUM(B2:B5)', D6: '=SUM(D2:D5)', B7: '=B6-D6' }
      },
      4: {
        type: 'sheet',
        brief: 'The owner pays 800 KM rent from the bank account. Write the double entry: the name of each account in column A and the amount on the right side. Then add up both sides.',
        rows: [['Account', 'Debit', 'Credit'], ...emptyRows(2, 3), ['Total', '', '']],
        open: [...range('A', 2, 3), ...range('B', 2, 4), ...range('C', 2, 4)],
        checks: [
          { label: 'The rent expense is on the debit side with 800', test: (sheet) => [2, 3].some((row) => /rent/i.test(toEnglish(sheet.typed(`A${row}`))) && sheet.value(`B${row}`) === 800 && sheet.typed(`C${row}`) === '') },
          { label: 'The bank is on the credit side with 800', test: (sheet) => [2, 3].some((row) => /bank/i.test(toEnglish(sheet.typed(`A${row}`))) && sheet.value(`C${row}`) === 800 && sheet.typed(`B${row}`) === '') },
          { label: 'Both totals are formulas, and they are equal', test: (sheet) => ['B', 'C'].every((column) => usesFormula(`${column}4`, new RegExp(`${column}2`, 'i'))(sheet) && sheet.value(`${column}4`) === 800) }
        ],
        hint: 'Expenses grow on the debit side. Money leaves the bank, so the bank is on the credit side.',
        solution: { A2: 'Rent expense', B2: '800', A3: 'Bank', C3: '800', B4: '=SUM(B2:B3)', C4: '=SUM(C2:C3)' }
      },
      5: {
        type: 'form',
        brief: 'Take any invoice or bill you have at home. Go through the five checks, then calculate its due date.',
        fields: [
          { label: 'Is it addressed to the right person or company?', kind: 'select', options: ['Yes', 'No, I would ask for a corrected one'], error: filled('Look at the address.'), example: '0' },
          { label: 'The number of the invoice', error: filled('Every invoice needs a number. Look near the date.'), example: '2026-118' },
          { label: 'Does it match what you ordered or used?', kind: 'select', options: ['Yes', 'No, I would ask about it'], error: filled('Compare it with the order, the delivery or your meter.'), example: '0' },
          { label: 'Is the calculation right? Check it with a calculator.', kind: 'select', options: ['Yes', 'No, I would ask for a corrected one'], error: filled('Check quantity × price, VAT and the total.'), example: '0' },
          { label: 'Has it already been paid or entered?', kind: 'select', options: ['No', 'Yes, so I must not pay it again'], error: filled('Look for the number among the paid bills.'), example: '0' },
          { label: 'Date of the invoice', kind: 'date', error: filled('Enter the date.'), example: '2026-03-03' },
          { label: 'Days to pay', kind: 'number', error: amount('Enter the number of days. If it is not written, use 15.'), example: '15' },
          {
            label: 'Due date (date of the invoice + days to pay)',
            kind: 'date',
            error(value, values) {
              if (!value || !values[5] || !values[6]) return 'Enter the due date you calculated.';
              const due = new Date(`${values[5]}T12:00:00`);
              due.setDate(due.getDate() + Number(values[6]));
              const chosen = new Date(`${value}T12:00:00`);
              return due.toDateString() === chosen.toDateString() ? '' : 'Count the days again. Remember how many days the month has.';
            },
            example: '2026-03-18'
          }
        ],
        done: 'You processed the invoice the way an assistant does. Now it can be paid on time, and only once.'
      },
      6: {
        type: 'sheet',
        isWide: true,
        brief: 'Compare a bank statement for one week with the receipts. You can use this example or type in your own. Calculate the difference (bank minus receipt) in column D, and explain every difference in one sentence in column E.',
        rows: [
          ['What', 'Bank', 'Receipt', 'Difference', 'Explanation'],
          ['Lipa Market', 42.6, 42.6, '', ''],
          ['Pharmacy', 18.9, 19.8, '', ''],
          ['Bank fee', 5, 0, '', ''],
          ['Bus ticket', 3, 3, '', '']
        ],
        open: ['A', 'B', 'C', 'D', 'E'].flatMap((column) => range(column, 2, 5)),
        copyDown: [{ from: 'D2', to: 'D5' }],
        checks: [
          { label: 'Column D calculates every difference', test: (sheet) => [2, 3, 4, 5].every((row) => usesFormula(`D${row}`, /B\d/i)(sheet) && sameAs(`D${row}`, `=B${row}-C${row}`)(sheet)) },
          { label: 'Every line with a difference has an explanation of at least three words', test: (sheet) => [2, 3, 4, 5].every((row) => Math.abs(sheet.value(`D${row}`)) < 0.005 || minWords(3).test(sheet.typed(`E${row}`))) },
          { label: 'There is at least one difference to explain', test: (sheet) => [2, 3, 4, 5].some((row) => Math.abs(sheet.value(`D${row}`)) >= 0.005) }
        ],
        hint: 'D2 is =B2-C2. A difference can be a fee without a receipt, swapped digits, or a payment that is not processed yet.',
        done: 'In the example, 18.90 and 19.80 differ by 0.90. In cents that is 90, which you can divide by 9: two swapped digits.',
        solution: { D2: '=B2-C2', E3: 'Two digits were swapped, 18.90 and 19.80', E4: 'The bank took a fee without a receipt' }
      }
    }
  };

  app.addTryTasks(tryTasks);
})(window.ReSkill);
