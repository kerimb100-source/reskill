/**
 * DATA: lesson practice for the computer courses
 * (digital basics, web, Excel and bookkeeping), one per lesson, in the same order.
 *
 * Practice: { type, brief, hint?, done?, solution?, ... }
 *   type      the tool, see js/practice/tools.js for the rest of the properties
 *   hint      shown when something is not right yet
 *   done      shown when everything is right
 *   solution  shown after the first check
 */
window.ReSkill = window.ReSkill || {};

(function (app) {
  'use strict';

  /** The patterns are English, so the answer is prepared first. See js/i18n.js. */
  const toEnglish = (text) => app.i18n.toEnglish(text);

  const { minWords, maxWords, mentions, avoids, page, css } = app.checks;

  const practice = {
    // =====================================================================
    'digital-basics': [
      {
        type: 'match',
        brief: 'Your Downloads folder is a mess. Put every file in the right folder.',
        groups: ['CV', 'Applications', 'Certificates'],
        items: [
          ['CV_Amra_Hodzic_2026.pdf', 0],
          ['Excel_course_certificate_2026.pdf', 2],
          ['Message_Lipa_cashier.docx', 1],
          ['Forklift_licence_scan.jpg', 2],
          ['CV_photo.jpg', 0],
          ['Job_ad_Lipa_cashier.pdf', 1]
        ],
        hint: 'Ask what you would use the file for: to describe yourself, to apply for one job, or to prove what you completed.',
        done: 'Notice that you could sort all of them without opening any. That is what good file names do.'
      },
      {
        type: 'write',
        brief: 'You saw an ad for a cashier at Lipa Market. Write an email that asks whether the job is still open. Start with a line such as “Subject: …”.',
        label: 'Your email',
        rows: 9,
        checks: [
          mentions('Starts with a subject', '^\\s*subject:\\s*\\S+'),
          mentions('Has a greeting', '\\b(dear|hello|good (morning|afternoon|day))\\b'),
          mentions('Names the job', 'cashier'),
          mentions('Asks whether it is still open', '(still|open|available)[^.!]*\\?'),
          mentions('Ends politely with your name', '(regards|sincerely|thank you)[\\s\\S]*\\n\\s*\\S+'),
          maxWords(90)
        ],
        solution: 'Subject: Question about the cashier job\n\nDear Sir or Madam,\n\nI saw your ad for a cashier at Lipa Market. Is the position still open? If it is, I would like to send you my CV today.\n\nKind regards,\nAmra Hodzic\n061 000 000'
      },
      {
        type: 'spot',
        brief: 'This application form was sent back with the message “Please correct your data”. Select every field that has a problem.',
        lines: [
          ['Name: Amra Hodžić'],
          ['Email: amra.hodzic@mail', 'The end is missing, such as .com or .ba.'],
          ['Phone: 061 000 000'],
          ['CV (required): no file chosen', 'A required field was left empty.'],
          ['Password: amra123', 'It is short and contains the name, so it is easy to guess.'],
          ['Available from: 12 January 2027']
        ],
        hint: 'Look for something incomplete, something missing and something easy to guess.'
      },
      {
        type: 'spot',
        brief: 'You receive this message. Select every sentence that is a warning sign.',
        lines: [
          ['From: jobs@lipa-market-hr.win', 'The real company would write from its own domain.'],
          ['Subject: Job offer'],
          ['Dear candidate,'],
          ['We offer 6,000 KM a month for two hours of work a day.', 'The pay is unusually high for little work.'],
          ['The job is in the office in Zenica.'],
          ['Answer within one hour, or we give the job to someone else.', 'Pressure keeps you from checking.'],
          ['Send 50 KM for your training to reserve your place.', 'A serious employer never asks for money.']
        ],
        done: 'The normal sentences are there on purpose. Scam messages mix them in so that the whole message looks real.'
      },
      {
        type: 'match',
        brief: 'You are sharing the new price list. Give each person the lowest access they need.',
        groups: ['Viewer', 'Commenter', 'Editor'],
        items: [
          ['Customers read the prices', 0],
          ['Your manager checks the text and leaves notes', 1],
          ['A colleague updates the prices with you', 2],
          ['A driver looks up a price on the phone', 0],
          ['An accountant points out mistakes, but may not change anything', 1]
        ],
        hint: 'Ask whether the person must only read, leave notes, or change the text.'
      },
      {
        type: 'write',
        brief: 'Your manager says: “We need to talk about the holiday schedule on Thursday, half an hour, online.” Write the invitation. Choose the time yourself.',
        label: 'Your invitation',
        rows: 6,
        start: 'Title: \nTime: \nWhere: \nPrepare: ',
        checks: [
          mentions('The title says what it is about', 'title:.*(holiday|schedule|vacation)'),
          mentions('The day', 'time:.*thursday'),
          mentions('A start and an end time, such as 10:00-10:30', '\\d{1,2}[:.]\\d{2}\\s*(-|–|to|until)\\s*\\d{1,2}[:.]\\d{2}'),
          mentions('Where or how to join', 'where:.*(link|online|video|call|zoom|teams|meet)'),
          mentions('What to prepare', 'prepare:\\s*\\S+\\s+\\S+')
        ],
        solution: 'Title: Holiday schedule for January\nTime: Thursday, 10:00-10:30\nWhere: video call, link in the invitation\nPrepare: the dates when you would like to be off'
      },
      {
        type: 'chat',
        brief: 'You cannot print an invoice, and a customer is waiting. You call IT support.',
        person: 'Tarik, IT support',
        steps: [
          {
            says: 'IT support, this is Tarik. What is the problem?',
            options: [
              ['Since 9:15 I cannot print from Word. It says “Printer offline”.', ''],
              ['Nothing works!', 'Tarik asks: “What exactly? Your computer, the internet, a program?” You lost a minute.'],
              ['I think I need a new printer.', 'Tarik asks: “What makes you think so? What do you see on the screen?”']
            ]
          },
          {
            says: 'Thanks, that helps. What have you tried so far?',
            options: [
              ['I restarted Word and the computer. The cable is plugged in.', ''],
              ['Everything.', 'Tarik now has to go through every step with you from the beginning.'],
              ['Nothing, it is your job.', 'Tarik stays polite, but the simple steps still have to be done first.']
            ]
          },
          {
            says: 'Good. Can anyone else print on that printer?',
            options: [
              ['Yes, my colleague printed on it a minute ago.', ''],
              ['Why does that matter?', 'It shows whether the problem is in the printer or in your computer.'],
              ['I will give you my password, and you look.', 'Never share your password. IT support does not need it.']
            ]
          },
          {
            says: 'Then the printer is fine, and the problem is on your computer. I will connect to it now. What about the customer?',
            options: [
              ['My colleague will print the invoice for me in the meantime.', ''],
              ['They have to wait until you finish.', 'It could take a while. Is there another computer that can print?']
            ]
          }
        ],
        ending: 'Perfect. I can see the cause already. You will be able to print in five minutes.',
        done: 'You gave the time, the exact error, what you tried and whether others have the problem. That is all IT support needs.'
      }
    ],

    // =====================================================================
    'web-basics': [
      {
        type: 'code',
        brief: 'Build the start of a page for the Lipa Bakery. Add one main heading, a paragraph about the bread and a link with the text Contact. The result changes while you type.',
        start: '<!-- Write your code below this line -->\n',
        checks: [
          page('Exactly one h1 heading with text', (doc) => doc.querySelectorAll('h1').length === 1 && doc.querySelector('h1').textContent.trim() !== ''),
          page('A paragraph with at least four words', (doc) => [...doc.querySelectorAll('p')].some((p) => p.textContent.trim().split(/\s+/).length >= 4)),
          page('A link that says Contact and has an address in href', (doc) => [...doc.querySelectorAll('a[href]')].some((a) => /contact/i.test(toEnglish(a.textContent)) && a.getAttribute('href') !== ''))
        ],
        hint: 'A heading looks like this: <h1>Text</h1>. A link needs an address: <a href="contact.html">Text</a>',
        solution: '<h1>Lipa Bakery</h1>\n<p>Fresh bread every day from 6 a.m.</p>\n<a href="contact.html">Contact</a>'
      },
      {
        type: 'code',
        brief: 'The page works, but it looks plain. In the style element, give the page a background color, make the h1 a different color, and put padding inside the box called notice.',
        start: '<style>\n  body {\n    font-family: sans-serif;\n  }\n\n  /* Add your rules here */\n\n</style>\n\n<h1>Lipa Bakery</h1>\n<p class="notice">Order your cake two days in advance.</p>\n',
        checks: [
          css('body has a background color', (get) => get('body', 'background-color') !== ''),
          css('h1 has a color', (get) => get('h1', 'color') !== ''),
          css('.notice has padding', (get) => get('.notice', 'padding-top') !== '')
        ],
        hint: 'A class selector starts with a dot: .notice { padding: 1rem; }. Check that every rule ends with a curly bracket.',
        solution: '<style>\n  body {\n    font-family: sans-serif;\n    background-color: #fff8e7;\n  }\n  h1 {\n    color: darkgreen;\n  }\n  .notice {\n    padding: 1rem;\n    background-color: white;\n  }\n</style>\n\n<h1>Lipa Bakery</h1>\n<p class="notice">Order your cake two days in advance.</p>'
      },
      {
        type: 'code',
        brief: 'Put the menu links in a row with Flexbox and the three products in three columns with Grid. Leave space between the items in both.',
        start: '<style>\n  body { font-family: sans-serif; }\n  .card { padding: 1rem; background: #eef3ee; }\n\n  .menu {\n\n  }\n\n  .cards {\n\n  }\n</style>\n\n<nav class="menu">\n  <a href="#bread">Bread</a>\n  <a href="#cakes">Cakes</a>\n  <a href="#contact">Contact</a>\n</nav>\n\n<div class="cards">\n  <div class="card">White bread</div>\n  <div class="card">Corn bread</div>\n  <div class="card">Apple cake</div>\n</div>\n',
        checks: [
          css('.menu uses Flexbox', (get) => get('.menu', 'display') === 'flex'),
          css('.cards uses Grid', (get) => get('.cards', 'display') === 'grid'),
          css('.cards has three columns', (get) => /^(\S+\s+\S+\s+\S+|repeat\(3,.+\))$/.test(get('.cards', 'grid-template-columns').trim())),
          css('Both have a gap', (get) => get('.menu', 'column-gap') !== '' && get('.cards', 'column-gap') !== '')
        ],
        hint: 'Start with display. Then use grid-template-columns: 1fr 1fr 1fr; for the cards, and gap for the space.',
        solution: '.menu {\n  display: flex;\n  gap: 1rem;\n}\n\n.cards {\n  display: grid;\n  grid-template-columns: 1fr 1fr 1fr;\n  gap: 1rem;\n}'
      },
      {
        type: 'code',
        brief: 'On a phone, this page scrolls sideways and the cards are too narrow. Fix the banner, show the cards in one column on a phone and in three columns from 768px. Switch between Phone and Laptop to check your work.',
        start: '<style>\n  body { font-family: sans-serif; margin: 1rem; }\n  .card { padding: 1rem; background: #eef3ee; }\n\n  .banner {\n    width: 900px;\n    padding: 1rem;\n    background: #ffdf8a;\n  }\n\n  .cards {\n    display: grid;\n    gap: 1rem;\n    grid-template-columns: 1fr 1fr 1fr;\n  }\n</style>\n\n<div class="banner">Fresh bread every day from 6 a.m.</div>\n<br>\n<div class="cards">\n  <div class="card">White bread, 2.50 KM</div>\n  <div class="card">Corn bread, 3.00 KM</div>\n  <div class="card">Apple cake, 4.50 KM</div>\n</div>\n',
        checks: [
          css('The banner no longer has a fixed width in pixels', (get) => !/px/.test(get('.banner', 'width')) || get('.banner', 'max-width') === '100%'),
          css('The cards are in one column outside the media query', (get) => ['', '1fr', '100%'].includes(get('.cards', 'grid-template-columns').trim())),
          css('The cards are in three columns inside the media query', (get) => /^(\S+\s+\S+\s+\S+|repeat\(3,.+\))$/.test(get('.cards', 'grid-template-columns', true).trim())),
          mentions('The media query starts at 768px', '@media[^{]*(min-width:\\s*768px|width\\s*>=\\s*768px)')
        ],
        hint: 'Move the line with three columns into @media (min-width: 768px) { .cards { ... } }. Remove the width of the banner.',
        solution: '.banner {\n  padding: 1rem;\n  background: #ffdf8a;\n}\n\n.cards {\n  display: grid;\n  gap: 1rem;\n}\n\n@media (min-width: 768px) {\n  .cards {\n    grid-template-columns: 1fr 1fr 1fr;\n  }\n}'
      },
      {
        type: 'code',
        brief: 'This page uses only div elements, and its form cannot be used with a screen reader. Use the right elements for the navigation and the main content, connect the label to the field, and choose the right type for an email.',
        start: '<div>\n  <a href="#orders">Orders</a>\n</div>\n\n<div>\n  <h1>Order a cake</h1>\n  <form id="orders">\n    <label>Your email</label>\n    <input type="text" name="email">\n    <button type="submit">Send</button>\n  </form>\n</div>\n',
        checks: [
          page('The link is inside a nav element', (doc) => Boolean(doc.querySelector('nav a[href]'))),
          page('The heading and the form are inside main', (doc) => Boolean(doc.querySelector('main h1') && doc.querySelector('main form'))),
          page('The label is connected to the field', (doc) => {
            const input = doc.querySelector('form input');
            return Boolean(input && input.id && doc.querySelector('label') && doc.querySelector('label').htmlFor === input.id);
          }),
          page('The field has the type email', (doc) => Boolean(doc.querySelector('input[type="email"]')))
        ],
        hint: 'The for value of the label and the id of the field must be the same word. Change the closing tags too.',
        done: 'Click the words “Your email” in the result. The cursor now jumps into the field.',
        solution: '<nav>\n  <a href="#orders">Orders</a>\n</nav>\n\n<main>\n  <h1>Order a cake</h1>\n  <form id="orders">\n    <label for="email">Your email</label>\n    <input type="email" id="email" name="email">\n    <button type="submit">Send</button>\n  </form>\n</main>'
      },
      {
        type: 'code',
        brief: 'Emir repairs bicycles. He says: “People keep calling to ask when I am open and how much a new tire costs. It is 25 KM, and I work from 8 to 16.” Turn this into the content of a page. Leave the styling for later.',
        start: '<main>\n\n</main>\n',
        checks: [
          page('A main heading with the name or the service', (doc) => /emir|bi(cycle|ke)/i.test(toEnglish(doc.querySelector('h1')?.textContent || ''))),
          page('At least two h2 headings for the sections', (doc) => doc.querySelectorAll('h2').length >= 2),
          mentions('The price of a new tire', '25\\s*KM'),
          mentions('The opening hours', '\\b0?8(:00)?\\b[^<]{0,12}\\b(16|4)(:00)?\\b'),
          page('A phone link that starts with tel:', (doc) => Boolean(doc.querySelector('a[href^="tel:"]'))),
          avoids('No styling yet', '<style|style=')
        ],
        hint: 'List the content first: name, prices, opening hours, contact. A phone link looks like this: <a href="tel:+38761000000">Call Emir</a>',
        done: 'A visitor can now find both answers without calling. The design can come next.',
        solution: '<main>\n  <h1>Emir’s Bicycle Repair</h1>\n\n  <h2>Prices</h2>\n  <ul>\n    <li>New tire: 25 KM</li>\n  </ul>\n\n  <h2>Opening hours</h2>\n  <p>Monday to Friday, 8 to 16</p>\n\n  <h2>Contact</h2>\n  <a href="tel:+38761000000">Call Emir</a>\n</main>'
      },
      {
        type: 'code',
        brief: 'A colleague left you this broken page. It has four mistakes: two in the CSS and two in the HTML. Find and fix them all.',
        start: '<style>\n  body { font-family: sans-serif; }\n\n  price {\n    color: darkgreen;\n  }\n\n  .offer {\n    background: #ffdf8a\n    padding: 1rem;\n  }\n</style>\n\n<h1>Lipa Bakery</h1>\n<p class="offer">Today: <strong>apple cake</p>\n<p class="price">4.50 KM</p>\n<p>We are open every day.</p>\n<a>Call us</a>\n',
        checks: [
          css('The price is green', (get) => get('.price', 'color') !== ''),
          css('The offer has a background and padding', (get) => get('.offer', 'background-color') !== '' && get('.offer', 'padding-top') !== ''),
          page('Only “apple cake” is bold', (doc) => {
            const bold = [...doc.querySelectorAll('strong')].map((element) => element.textContent.trim()).filter(Boolean);
            return bold.length === 1 && bold[0].toLowerCase() === app.i18n.t('apple cake');
          }),
          page('The link leads somewhere', (doc) => Boolean(doc.querySelector('a[href]')?.getAttribute('href')))
        ],
        hint: 'Check the dot before class names, the semicolon at the end of each line, the closing tags, and what every link needs.',
        done: 'The missing semicolon broke two lines at once, and the unclosed tag made everything after it bold. Mistakes often show up below the place where they are.',
        solution: '.price {               <- the dot was missing\n  color: darkgreen;\n}\n\n.offer {\n  background: #ffdf8a;  <- the semicolon was missing\n  padding: 1rem;\n}\n\n<p class="offer">Today: <strong>apple cake</strong></p>\n<a href="tel:+38761000000">Call us</a>'
      }
    ],

    // =====================================================================
    excel: [
      {
        type: 'sheet',
        brief: 'Finish this table. Write the missing heading in C1, “Bus ticket” in B4 and the amount 2.50 in C4.',
        rows: [
          ['Date', 'Description', ''],
          ['2 March', 'Bread', 3.2],
          ['2 March', 'Coffee', 2],
          ['3 March', '', ''],
          ['4 March', 'Phone bill', 25]
        ],
        open: ['C1', 'B4', 'C4'],
        checks: [
          { label: 'C1 has the heading Amount', cells: { C1: 'Amount' }, plain: true },
          { label: 'B4 has the text Bus ticket', cells: { B4: 'Bus ticket' }, plain: true },
          { label: 'C4 has the number 2.5', cells: { C4: 2.5 }, plain: true }
        ],
        hint: 'The letter is the column and the number is the row. Write only the number for the amount, without KM.',
        done: 'Notice that numbers move to the right side of the cell and text stays on the left.',
        solution: { C1: 'Amount', B4: 'Bus ticket', C4: '2.50' }
      },
      {
        type: 'sheet',
        brief: 'Write a formula for the total in C7 and for the average in C8. Then change the amount in C2 and watch both results change.',
        rows: [
          ['Date', 'Description', 'Amount'],
          ['2 March', 'Bread', 4],
          ['2 March', 'Coffee', 2],
          ['3 March', 'Bus ticket', 3],
          ['4 March', 'Phone bill', 25],
          ['5 March', 'Fruit', 6],
          ['', 'Total', ''],
          ['', 'Average', '']
        ],
        open: ['C2', 'C7', 'C8'],
        checks: [
          { label: 'You changed the amount in C2', cells: {}, changed: 'C2' },
          { label: 'C7 calculates the total with SUM', formula: { cell: 'C7', sameAs: '=SUM(C2:C6)' }, uses: /SUM\(/i },
          { label: 'C8 calculates the average with AVERAGE', formula: { cell: 'C8', sameAs: '=AVERAGE(C2:C6)' }, uses: /AVERAGE\(/i }
        ],
        hint: 'A formula starts with an equals sign. C2:C6 means from C2 to C6. The average must not include the total.',
        done: 'You did not have to calculate anything again after the change. That is why results are never typed by hand.',
        solution: { C2: '5', C7: '=SUM(C2:C6)', C8: '=AVERAGE(C2:C6)' }
      },
      {
        type: 'fields',
        brief: 'Use the sort and the filter to answer three questions about these expenses.',
        table: {
          head: ['Date', 'Description', 'Category', 'Amount'],
          filterColumn: 2,
          rows: [
            ['1 March', 'Bread', 'Food', 3.2],
            ['1 March', 'Bus ticket', 'Transport', 2.5],
            ['2 March', 'Phone bill', 'Bills', 25],
            ['3 March', 'Fruit', 'Food', 6.4],
            ['4 March', 'Taxi', 'Transport', 11],
            ['5 March', 'Electricity', 'Bills', 48.3],
            ['6 March', 'Cheese', 'Food', 9.8],
            ['7 March', 'Water', 'Bills', 14.6]
          ]
        },
        questions: [
          { label: 'How many expenses are in the Food category?', answer: 3, hint: 'Filter the category and count the rows.' },
          { label: 'What is the second largest amount?', answer: 25, hint: 'Show all categories and sort by Amount.' },
          { label: 'What is the largest amount in Transport?', answer: 11, hint: 'Use the filter and the sort together.' }
        ],
        done: 'The filter only hid rows. Choose “Show all” and everything is still there.'
      },
      {
        type: 'sheet',
        brief: 'Mark what to order. In C2, write a formula that shows Order if the stock is below 10, and OK if it is not. Then copy it down.',
        rows: [
          ['Product', 'Stock', 'Status'],
          ['Coffee', 12, ''],
          ['Tea', 8, ''],
          ['Sugar', 10, ''],
          ['Soap', 3, ''],
          ['Paper', 25, '']
        ],
        open: ['C2', 'C3', 'C4', 'C5', 'C6'],
        copyDown: [{ from: 'C2', to: 'C6' }],
        checks: [
          { label: 'C2 uses IF and shows OK for 12', cells: { C2: 'OK' }, uses: /IF\(/i },
          { label: 'Tea and Soap show Order', cells: { C3: 'Order', C5: 'Order' } },
          { label: 'Sugar and Paper show OK', cells: { C4: 'OK', C6: 'OK' } }
        ],
        hint: 'The order is condition, value if true, value if false: =IF(B2<10,"Order","OK"). Text needs quotation marks.',
        done: 'Sugar is the one to watch: 10 is not below 10. Always test a rule with the number at its limit.',
        solution: { C2: '=IF(B2<10,"Order","OK")' }
      },
      {
        type: 'sheet',
        brief: 'Calculate the VAT for every price. The rate is in E1. Write one formula in C2 and copy it down. If you get zeros, look at which cell the copied formula uses.',
        rows: [
          ['Product', 'Price', 'VAT', 'Rate:', '17%'],
          ['Chair', 100, '', '', ''],
          ['Desk', 200, '', '', ''],
          ['Lamp', 50, '', '', ''],
          ['Shelf', 80, '', '', '']
        ],
        open: ['C2', 'C3', 'C4', 'C5', 'E1'],
        copyDown: [{ from: 'C2', to: 'C5' }],
        checks: [
          { label: 'The VAT for the chair is right', formula: { cell: 'C2', sameAs: '=B2*E1' } },
          { label: 'The copied formulas are right too', formula: { cell: 'C5', sameAs: '=B5*E1' }, uses: /\$E\$1|E\$1/i },
          { label: 'The desk and the lamp are right', formula: { cell: 'C3', sameAs: '=B3*E1' }, uses: /\$E\$1|E\$1/i }
        ],
        hint: 'Lock the cell with the rate: $E$1. Then copy the formula down again.',
        done: 'Now change the rate in E1 to 10% and watch all four results change at once.',
        solution: { C2: '=B2*$E$1' }
      },
      {
        type: 'sheet',
        brief: 'The owner asks three questions. In H2, add up the sales of the Food category. In H3, count the products with a stock below 10. In H4, look up the price for the code A-105.',
        rows: [
          ['Code', 'Category', 'Stock', 'Price', 'Sales', '', 'Question', 'Answer'],
          ['A-101', 'Food', 12, 3.5, 420, '', 'Food sales', ''],
          ['A-102', 'Drinks', 8, 2, 310, '', 'Stock below 10', ''],
          ['A-103', 'Food', 4, 14, 280, '', 'Price of A-105', ''],
          ['A-104', 'Household', 30, 2.2, 95, '', '', ''],
          ['A-105', 'Food', 9, 6.8, 150, '', '', '']
        ],
        open: ['H2', 'H3', 'H4'],
        checks: [
          { label: 'H2 adds the Food sales with SUMIF', cells: { H2: 850 }, uses: /SUMIF\(/i },
          { label: 'H3 counts with COUNTIF', cells: { H3: 3 }, uses: /COUNTIF\(/i },
          { label: 'H4 finds the price with XLOOKUP or VLOOKUP', cells: { H4: 6.8 }, uses: /[XV]LOOKUP\(/i }
        ],
        hint: 'SUMIF: where to look, what to look for, what to add. For COUNTIF, the condition is in quotation marks: "<10".',
        solution: { H2: '=SUMIF(B2:B6,"Food",E2:E6)', H3: '=COUNTIF(C2:C6,"<10")', H4: '=XLOOKUP("A-105",A2:A6,D2:D6)' }
      },
      {
        type: 'sheet',
        brief: 'You received this export. The original program says that the total is 1,000 KM, but the total in B7 is too small. Find the two numbers that are stored as text and type them again. Then write a formula in B8 for the difference between the original total in B6 and your total in B7.',
        rows: [
          ['Week', 'Sales'],
          ['Week 1', 240],
          ['Week 2', "'310"],
          ['Week 3', 180],
          ['Week 4', "'270"],
          ['Original total', 1000],
          ['Our total', '=SUM(B2:B5)'],
          ['Difference', '']
        ],
        open: ['B2', 'B3', 'B4', 'B5', 'B8'],
        checks: [
          { label: 'All four weeks are real numbers', cells: { B2: 240, B3: 310, B4: 180, B5: 270 }, plain: true },
          { label: 'Our total is 1000', cells: { B7: 1000 } },
          { label: 'B8 calculates the difference, and it is 0', cells: { B8: 0 }, uses: /B6.*B7|B7.*B6/i }
        ],
        hint: 'Look at the sides: numbers are on the right, and text is on the left. Click the cell, delete the content and type the number again.',
        done: 'A difference of 0 is your proof that nothing was lost. Keep this line in every report you make from an export.',
        solution: { B3: '310', B5: '270', B8: '=B6-B7' }
      }
    ],

    // =====================================================================
    bookkeeping: [
      {
        type: 'match',
        brief: 'It is Monday, and there is a box of papers on your desk. Decide what each one is for the bakery.',
        groups: ['Proof of income', 'Proof of an expense', 'Not for the books'],
        items: [
          ['Invoice from the flour mill to the bakery', 1],
          ['Invoice from the bakery to a hotel for bread', 0],
          ['Receipt for the owner’s family dinner', 2],
          ['Electricity bill for the shop', 1],
          ['Daily report from the till: 640 KM', 0],
          ['An offer for a new oven, not ordered yet', 2]
        ],
        hint: 'Ask who pays whom. An offer or a private cost is not a business event.',
        done: 'The offer becomes important only when the bakery orders the oven and gets an invoice.'
      },
      {
        type: 'sheet',
        brief: 'Complete three invoices with formulas. For the first two, you know the net amount. For the third, you know only the total. The VAT rate is 17%.',
        rows: [
          ['Invoice', 'Net', 'VAT', 'Total'],
          ['201', 300, '', ''],
          ['202', 80, '', ''],
          ['203', '', '', 234]
        ],
        open: ['C2', 'D2', 'C3', 'D3', 'B4', 'C4'],
        checks: [
          { label: 'Invoice 201: VAT and total', cells: { C2: 51, D2: 351 } },
          { label: 'Invoice 202: VAT and total', cells: { C3: 13.6, D3: 93.6 } },
          { label: 'Invoice 203: net amount and VAT', cells: { B4: 200, C4: 34 } }
        ],
        hint: 'VAT is the net amount × 17%. If you know only the total, divide it by 1.17 to get the net amount.',
        done: 'If you had subtracted 17% from 234, you would have got 194.22. That is the most common mistake with VAT.',
        solution: { C2: '=B2*17%', D2: '=B2+C2', C3: '=B3*17%', D3: '=B3+C3', B4: '=D4/1.17', C4: '=D4-B4' }
      },
      {
        type: 'match',
        brief: 'Sort the items from the bakery’s balance sheet.',
        groups: ['Assets', 'Liabilities', 'Equity'],
        items: [
          ['Oven', 0],
          ['Bank loan', 1],
          ['Flour in the storeroom', 0],
          ['Unpaid invoice from the mill', 1],
          ['Money the owner put into the business', 2],
          ['Money a hotel still has to pay us', 0]
        ],
        hint: 'What the company has, what it owes others, and what belongs to the owner.',
        done: 'Money that customers owe us is an asset, because it will come to us.'
      },
      {
        type: 'sheet',
        brief: 'Find out whether the bakery made a profit in April. Use formulas for total income, total expenses and profit.',
        rows: [
          ['Income', 'KM', 'Expenses', 'KM'],
          ['Shop sales', 9400, 'Flour and supplies', 3900],
          ['Hotel orders', 2100, 'Wages', 4600],
          ['Cakes', 1300, 'Rent', 800],
          ['', '', 'Electricity', 650],
          ['Total income', '', 'Total expenses', ''],
          ['Profit', '', '', '']
        ],
        open: ['B6', 'D6', 'B7'],
        checks: [
          { label: 'Total income', cells: { B6: 12800 } },
          { label: 'Total expenses', cells: { D6: 9950 } },
          { label: 'Profit', cells: { B7: 2850 } }
        ],
        hint: 'Use SUM for the two totals. Profit is income minus expenses, so use the two cells with the totals.',
        done: 'If the hotel has not paid yet, 2,100 KM of this is not in the bank. Profit and cash are not the same.',
        solution: { B6: '=SUM(B2:B4)', D6: '=SUM(D2:D5)', B7: '=B6-D6' }
      },
      {
        type: 'match',
        brief: 'Record three events without VAT. For each line, choose the side.',
        groups: ['Debit', 'Credit'],
        items: [
          ['The bakery pays 800 KM rent from the bank. Rent expense:', 0],
          ['The bakery pays 800 KM rent from the bank. Bank:', 1],
          ['The bakery buys flour for 500 KM and will pay later. Flour (stock):', 0],
          ['The bakery buys flour for 500 KM and will pay later. Owed to suppliers:', 1],
          ['The bakery sells cakes for 120 KM in cash. Cash:', 0],
          ['The bakery sells cakes for 120 KM in cash. Income:', 1]
        ],
        hint: 'Assets and expenses grow on the debit side. Income and debts grow on the credit side. Money that leaves the bank is on the credit side.',
        done: 'Every event has one debit and one credit with the same amount.'
      },
      {
        type: 'spot',
        brief: 'You work for Lipa Bakery Ltd. It ordered 40 bags of flour and got 40, as the delivery note says. Select everything that is wrong on this invoice.',
        lines: [
          ['Invoice to: Lipa Bakery Ltd.'],
          ['Invoice number:', 'The number is missing.'],
          ['Date: 3 March 2026. Payment term: 15 days'],
          ['Due date: 28 March 2026', '3 March + 15 days is 18 March.'],
          ['Flour: 45 bags × 20.00 KM', 'Only 40 bags were ordered and delivered.'],
          ['Net amount: 900.00 KM'],
          ['VAT 17%: 135.00 KM', '17% of 900.00 is 153.00. Two digits were swapped.']
        ],
        hint: 'Go through the five checks: company, number and dates, order, calculation. Use a calculator for the VAT.',
        done: 'You do not correct any of this yourself. You ask the supplier for a new invoice and write down when you asked.'
      },
      {
        type: 'sheet',
        brief: 'The books and the bank do not agree. The bank took a fee of 15 KM that is not in the books. A payment of 220 KM is in the books, but the bank has not processed it yet. Enter the corrections in row 3 and use formulas in row 4 and in B5.',
        rows: [
          ['', 'Books', 'Bank'],
          ['Balance', 3400, 3605],
          ['Correction', '', ''],
          ['Corrected balance', '', ''],
          ['Difference', '', '']
        ],
        open: ['B3', 'C3', 'B4', 'C4', 'B5'],
        checks: [
          { label: 'The correction of the books', cells: { B3: -15 }, plain: true },
          { label: 'The correction of the bank', cells: { C3: -220 }, plain: true },
          { label: 'Both corrected balances are 3385', cells: { B4: 3385, C4: 3385 } },
          { label: 'B5 shows that the difference is 0', cells: { B5: 0 } }
        ],
        hint: 'Correct each side for what it does not know yet. Money that goes out has a minus sign.',
        done: 'The difference is explained. You enter the fee in the books, and the bank will process the payment on its own.',
        solution: { B3: '-15', C3: '-220', B4: '=B2+B3', C4: '=C2+C3', B5: '=B4-C4' }
      }
    ]
  };

  Object.entries(practice).forEach(([courseId, items]) => {
    const course = app.data.courses.find((item) => item.id === courseId);
    items.forEach((item, index) => { course.lessons[index].practice = item; });
  });
})(window.ReSkill);
