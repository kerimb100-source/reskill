/**
 * DATA: one practical project per course, a small piece of real work.
 *
 * Project: { title, minutes, brief, table?, notes?, tasks[] }
 * Task:    { type, label, ... }
 *   number: answer, hint
 *   choice: options[], correct (index), hint
 *   text:   rows, checks[], sample, and preview: true for HTML code
 * Check:   { label, test }, created by the functions in js/data/checks.js
 *
 * Checks look for facts and structure. They cannot judge style, so the user also
 * gets a sample answer to compare with after the project is accepted.
 */
window.ReSkill = window.ReSkill || {};

(function (app) {
  'use strict';

  /** The patterns are English, so the answer is prepared first. See js/i18n.js. */
  const toEnglish = (text) => app.i18n.toEnglish(text);

  const { minWords, maxWords, mentions, formula, page } = app.checks;

  const projects = {
    'digital-basics': {
      title: 'Your first day in the office',
      minutes: 30,
      brief: 'You are the new assistant at Dom Invest. Your manager, Ms. Begić, is away, and four things are waiting in your inbox.',
      notes: [
        'Message 1, from support@dom-invest-login.example: “Your mailbox will be deleted today. Click here and enter your password to keep it.”',
        'Message 2, from Ms. Begić: “Customers need to read the new price list. Only you and I may change it.”',
        'Message 3, from Ms. Begić: “Please ask Mr. Kovač for the invoice for order 2207. I need it by Friday.”',
        'Your computer: since 8:30, Word shows the error “File is locked for editing” when you open the price list.'
      ],
      tasks: [
        {
          type: 'choice',
          label: 'What do you do with message 1?',
          options: ['Click the link, because it is urgent', 'Reply and ask whether it is real', 'Do not click, and report it to IT support', 'Forward it to all colleagues'],
          correct: 2,
          hint: 'Look at the sender’s address, the pressure to hurry and what they ask you to enter.'
        },
        {
          type: 'choice',
          label: 'How do you share the price list with customers?',
          options: ['A link with viewer access', 'A link with editor access', 'Send them your password', 'A link with commenter access'],
          correct: 0,
          hint: 'Give people the lowest level of access they need. What do customers need to do?'
        },
        {
          type: 'text',
          label: 'Write the email to Mr. Kovač. Put the subject in the first line.',
          rows: 9,
          checks: [
            mentions('The first line starts with “Subject:”', '^\\s*subject:\\s*\\S+'),
            mentions('Greets Mr. Kovač by name', '(dear|hello|good (morning|afternoon)),? mr\\.? kova[cč]'),
            mentions('Contains the order number', '2207'),
            mentions('Says which document you need', 'invoice'),
            mentions('Gives the deadline', 'friday'),
            mentions('Ends with a polite closing', '(kind|best) regards|sincerely|thank you'),
            minWords(30)
          ],
          sample: 'Subject: Invoice for order 2207\n\nDear Mr. Kovač,\n\nI am writing on behalf of Ms. Begić from Dom Invest. Could you please send us the invoice for order 2207 by Friday?\n\nIf you need more information, please reply to this email.\n\nKind regards,\nAmra Hodžić\nDom Invest'
        },
        {
          type: 'text',
          label: 'Describe the Word problem to IT support.',
          rows: 5,
          checks: [
            mentions('Says when it started', '8[:.]30'),
            mentions('Says which program', 'word'),
            mentions('Quotes the exact error', 'locked for editing'),
            mentions('Says what you already tried', 'tried|restarted|reopened|closed|checked'),
            minWords(20)
          ],
          sample: 'Since 8:30 I cannot edit the price list in Word. The error says “File is locked for editing”. I closed and reopened Word and restarted the computer. Other documents open normally.'
        }
      ]
    },

    'web-basics': {
      title: 'A web page for a hair salon',
      minutes: 60,
      brief: 'Salon Lejla in Zenica has no website. Lejla says: “I want people to see what we offer and to be able to write to me.” Build the page in one HTML document. The preview below the editor shows your result.',
      notes: [
        'Name: Salon Lejla. Services: haircut 15 KM, coloring 40 KM, styling 20 KM.',
        'The menu needs links to the services and to the contact form.',
        'Use the photo salon.jpg. It shows two chairs in a bright room. The preview will not find the file, so you will see its alternative text.'
      ],
      tasks: [
        {
          type: 'text',
          preview: true,
          label: 'Your page (HTML with CSS inside a style element)',
          rows: 24,
          checks: [
            page('Exactly one h1, with the name of the salon', (doc) => {
              const headings = doc.querySelectorAll('h1');
              return headings.length === 1 && /lejla/i.test(headings[0].textContent);
            }),
            page('A nav with links to at least two sections that exist', (doc) => {
              const links = [...doc.querySelectorAll('nav a[href^="#"]')];
              return links.filter((link) => doc.getElementById(link.getAttribute('href').slice(1))).length >= 2;
            }),
            page('A main element with the content', (doc) => Boolean(doc.querySelector('main h1, main h2, main p'))),
            page('All three services with prices (15, 40 and 20 KM)', (doc) => (
              ['15', '40', '20'].every((price) => new RegExp(`\\b${price}\\s*KM`, 'i').test(doc.body.textContent))
            )),
            page('An image with alternative text', (doc) => {
              const image = doc.querySelector('img');
              return Boolean(image) && (image.getAttribute('alt') || '').trim().length >= 5;
            }),
            page('A form with an email field and a submit button', (doc) => (
              Boolean(doc.querySelector('form input[type="email"]'))
              && Boolean(doc.querySelector('form button:not([type="button"]), form input[type="submit"]'))
            )),
            page('Every form field has a label connected with for and id', (doc) => {
              const fields = [...doc.querySelectorAll('form input:not([type="submit"]), form textarea, form select')];
              const labels = [...doc.querySelectorAll('label')];
              return fields.length > 0 && fields.every((field) => field.id && labels.some((label) => label.htmlFor === field.id));
            }),
            page('CSS with a media query for wider screens', (doc) => (
              /@media[^{]*min-width[^{]*\{/.test([...doc.querySelectorAll('style')].map((style) => style.textContent).join(' '))
            )),
            page('No style attributes', (doc) => doc.body.children.length > 0 && !doc.querySelector('[style]'))
          ],
          sample: '<!DOCTYPE html>\n<html lang="en">\n<head>\n  <meta charset="UTF-8">\n  <meta name="viewport" content="width=device-width, initial-scale=1">\n  <title>Salon Lejla</title>\n  <style>\n    body { font-family: sans-serif; margin: 1rem; line-height: 1.5; }\n    nav { display: flex; gap: 1rem; }\n    img { max-width: 100%; }\n    @media (min-width: 700px) {\n      .services { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 1rem; }\n    }\n  </style>\n</head>\n<body>\n  <header>\n    <nav>\n      <a href="#services">Services</a>\n      <a href="#contact">Contact</a>\n    </nav>\n  </header>\n  <main>\n    <h1>Salon Lejla</h1>\n    <img src="salon.jpg" alt="Two chairs in a bright hair salon">\n    <h2 id="services">Services</h2>\n    <div class="services">\n      <p>Haircut: 15 KM</p>\n      <p>Coloring: 40 KM</p>\n      <p>Styling: 20 KM</p>\n    </div>\n    <h2 id="contact">Contact</h2>\n    <form>\n      <label for="email">Your email</label>\n      <input type="email" id="email" name="email" required>\n      <label for="message">Message</label>\n      <textarea id="message" name="message"></textarea>\n      <button type="submit">Send</button>\n    </form>\n  </main>\n</body>\n</html>'
        },
        {
          type: 'choice',
          label: 'Lejla says: “On my phone I have to scroll sideways.” Which rule is the most likely cause?',
          options: ['.services { gap: 1rem; }', '.services { width: 900px; }', 'h1 { color: darkgreen; }', 'img { max-width: 100%; }'],
          correct: 1,
          hint: 'A phone screen is about 375 pixels wide. Which rule cannot fit?'
        }
      ]
    },

    excel: {
      title: 'The stock report',
      minutes: 40,
      brief: 'You work in the office of a small shop. The owner needs answers from this table before a meeting. Copy it into Excel, Google Sheets or LibreOffice and calculate column E yourself. The word “Product” is in cell A1, and the VAT rate, 17%, is in cell H1.',
      table: {
        head: ['A: Product', 'B: Category', 'C: Quantity', 'D: Price', 'E: Total'],
        rows: [
          ['Coffee', 'Drinks', '12', '3.50', ''],
          ['Tea', 'Drinks', '8', '2.50', ''],
          ['Bread', 'Food', '30', '1.80', ''],
          ['Cheese', 'Food', '5', '14.00', ''],
          ['Soap', 'Household', '10', '2.20', '']
        ]
      },
      tasks: [
        { type: 'text', rows: 1, label: 'Which formula goes in E2?', checks: [formula('Multiplies the quantity by the price in row 2', '(C2\\*D2|D2\\*C2|PRODUCT\\(C2[:,]D2\\))')], sample: '=C2*D2' },
        { type: 'number', label: 'What is the total value of all products, in KM?', answer: 208, hint: 'Calculate quantity × price for every row, then use SUM on column E.' },
        { type: 'text', rows: 1, label: 'Write the formula that adds up column E only for the category Food.', checks: [formula('Uses SUMIF with the right ranges and condition', 'SUMIF\\(\\$?B\\$?2:\\$?B\\$?6,"=?FOOD",\\$?E\\$?2:\\$?E\\$?6\\)')], sample: '=SUMIF(B2:B6,"Food",E2:E6)' },
        { type: 'number', label: 'What is the result of that formula, in KM?', answer: 124, hint: 'Only bread and cheese are in the category Food.' },
        { type: 'text', rows: 1, label: 'Write the formula for the VAT in F2, so that you can copy it down to F6.', checks: [formula('Uses E2 and locks H1 with dollar signs', '(E2\\*\\$?H\\$1|\\$?H\\$1\\*E2)')], sample: '=E2*$H$1' },
        { type: 'text', rows: 1, label: 'Write a formula for G2 that shows "Order" if the quantity is below 10, and "OK" if it is not.', checks: [formula('Uses IF with the condition and both results', 'IF\\((C2<10,"ORDER","OK"|C2>=10,"OK","ORDER")\\)')], sample: '=IF(C2<10,"Order","OK")' },
        { type: 'number', label: 'How many products need to be ordered?', answer: 2, hint: 'Below 10 means 9 or less. Exactly 10 is still OK.' }
      ]
    },

    bookkeeping: {
      title: 'A month at the Lipa Bakery',
      minutes: 45,
      brief: 'You are the assistant to the bakery’s bookkeeper. It is 30 March, and you are closing the month. Round amounts to two decimals.',
      notes: [
        'Invoice 118 from the flour mill: net amount 480.00 KM, VAT 17%, issued on 5 March, payment term 14 days. It has not been paid.',
        'Invoice 121 for packaging: the delivery note says 200 boxes, but the invoice charges for 250.',
        'Income in March: 9,400 KM. Expenses: materials 3,100, wages 2,900, rent 800 KM.',
        'Bank balance in the books: 3,250 KM. Balance on the bank statement: 3,412 KM.',
        'A payment of 180 KM is in the books, but the bank has not processed it. The bank charged a fee of 18 KM that is not in the books.'
      ],
      tasks: [
        { type: 'number', label: 'How much is the VAT on invoice 118, in KM?', answer: 81.6, hint: 'Take 17% of the net amount.' },
        { type: 'number', label: 'What is the total of invoice 118, in KM?', answer: 561.6, hint: 'Add the VAT to the net amount.' },
        { type: 'number', label: 'How many days overdue is invoice 118 on 30 March?', answer: 11, hint: 'First find the due date: the issue date plus the payment term.' },
        {
          type: 'choice',
          label: 'What do you do with invoice 121?',
          options: ['Pay it, because the difference is small', 'Correct the quantity on the invoice yourself', 'Throw it away', 'Ask the supplier for a corrected invoice and make a note'],
          correct: 3,
          hint: 'You may not change someone else’s document, and you should not pay for goods that did not arrive.'
        },
        {
          type: 'choice',
          label: 'The bakery pays invoice 118 from its bank account. What is the double entry?',
          options: ['Debit bank, credit owed to suppliers', 'Debit owed to suppliers, credit bank', 'Debit income, credit bank', 'Debit bank, credit rent'],
          correct: 1,
          hint: 'The debt goes down and the money in the bank goes down. Assets grow on the debit side, so on which side do they shrink?'
        },
        { type: 'number', label: 'What was the profit in March, in KM?', answer: 2600, hint: 'Subtract all three expenses from the income.' },
        { type: 'number', label: 'What is the corrected bank balance after the reconciliation, in KM?', answer: 3232, hint: 'Correct the books for the fee and the bank for the payment. Both must give the same number.' }
      ]
    },

    'customer-support': {
      title: 'Your first shift',
      minutes: 45,
      brief: 'You are working in support for an online shop. You start at 8:00 and find four new tickets. Orders are delivered within 5 days, and unopened products can be returned within 30 days.',
      table: {
        head: ['Ticket', 'Message'],
        rows: [
          ['A', 'Do you also have this lamp in green?'],
          ['B', 'I cannot pay. My three friends have the same problem, the payment page is blank!'],
          ['C', 'Order 4512 is 5 days late. This is the third time I am asking! Nobody answers. Marko Ilić'],
          ['D', 'I would like to return an opened coffee machine I bought 10 days ago.']
        ]
      },
      tasks: [
        { type: 'choice', label: 'Which ticket do you handle first?', options: ['A', 'B', 'C', 'D'], correct: 1, hint: 'Which problem affects many customers and stops all sales?' },
        { type: 'choice', label: 'Which ticket comes second?', options: ['A', 'B', 'C', 'D'], correct: 2, hint: 'Who has been waiting the longest and already asked more than once?' },
        {
          type: 'choice',
          label: 'What is the best first question for the customer in ticket B?',
          options: ['Are you sure you have money on your card?', 'Can you send me your card number?', 'Can you try again tomorrow?', 'Which browser or device are you using, and since when has the page been blank?'],
          correct: 3,
          hint: 'You need facts that help find the cause. You may never ask for card details.'
        },
        {
          type: 'text',
          label: 'Write the reply to Marko Ilić (ticket C). The warehouse says that the package was sent today and will arrive on Thursday.',
          rows: 9,
          checks: [
            mentions('Greets the customer by name', 'marko|mr\\.? ili[cć]'),
            mentions('Contains the order number', '4512'),
            mentions('Apologizes or shows understanding', 'sorry|apologi[sz]e|understand'),
            mentions('Says when the package will arrive', 'thursday'),
            mentions('Says what happens next, or how to reach you', 'if |tracking|reply|contact|call|write to'),
            { label: 'Does not blame the customer or a colleague', test: (text) => text.trim() !== '' && !/your fault|you should have|not my|warehouse('s|’s) fault/i.test(toEnglish(text)) },
            minWords(35),
            maxWords(120)
          ],
          sample: 'Dear Mr. Ilić,\n\nI am sorry that order 4512 is late and that you had to ask three times. That should not have happened.\n\nThe package was sent today and will arrive on Thursday. I will send you the tracking number within an hour.\n\nIf it does not arrive on Thursday, please reply to this message and I will take care of it personally.\n\nKind regards,\nAmra, customer support'
        },
        {
          type: 'text',
          label: 'Reply to ticket D. The rules do not allow this return. Offer an alternative.',
          rows: 7,
          checks: [
            mentions('Says no clearly', 'cannot|can\'t|can’t|unable|not possible|unfortunately'),
            mentions('Gives the reason', 'open'),
            mentions('Offers something else', 'offer|repair|replace|exchange|instead|discount|help you|warranty'),
            minWords(25)
          ],
          sample: 'Thank you for your message. Unfortunately, we cannot take the coffee machine back, because it has been opened and we only accept unopened products.\n\nIf something is wrong with it, I can offer you a repair under warranty. If you are not sure how to use it, I am happy to help you set it up. What would suit you?'
        },
        {
          type: 'text',
          label: 'Write a handover note for the next shift about ticket C.',
          rows: 4,
          checks: [
            mentions('Contains the order number', '4512'),
            mentions('Says what was promised and for when', 'thursday'),
            mentions('Says what the next colleague should do', 'check|call|write|send|confirm|follow'),
            { label: 'Contains facts, not opinions about the customer', test: (text) => text.trim() !== '' && !/annoying|rude|crazy|stupid|difficult customer/i.test(toEnglish(text)) },
            minWords(15)
          ],
          sample: 'Order 4512, Marko Ilić: 5 days late, sent today, promised for Thursday. Customer asked three times. Please check the tracking on Thursday at noon and write to him if it is delayed.'
        }
      ]
    },

    'social-media': {
      title: 'One week for the Lipa Bakery',
      minutes: 45,
      brief: 'The Lipa Bakery in Mostar has hired you for a trial week. The goal is more orders for birthday cakes. A cake costs 45 KM and must be ordered two days in advance by phone, 036 000 000.',
      table: {
        head: ['Post', 'Reach', 'Reactions', 'Cake orders'],
        rows: [
          ['1: Photo of the shop front', '2,000', '40', '0'],
          ['2: Video of decorating a cake', '500', '30', '6'],
          ['3: Good morning wishes', '1,200', '36', '1']
        ]
      },
      notes: ['An ad for cakes cost 40 KM. It brought 80 clicks and 5 orders.', 'The bakery earns 15 KM on each cake.'],
      tasks: [
        { type: 'number', label: 'What is the engagement rate of post 2, in percent?', answer: 6, hint: 'Reactions divided by reach, times 100.' },
        { type: 'choice', label: 'Which kind of post should you make more of?', options: ['Post 1, because it had the highest reach', 'Post 3, because it is quick to make', 'Post 2, because it brought the most orders', 'All of them equally'], correct: 2, hint: 'Go back to the client’s goal.' },
        { type: 'number', label: 'How much did one click on the ad cost, in KM?', answer: 0.5, hint: 'Cost divided by clicks.' },
        { type: 'number', label: 'How much did the bakery earn from the five orders after paying for the ad, in KM?', answer: 35, hint: 'Earnings from five cakes, minus the cost of the ad.' },
        {
          type: 'text',
          label: 'Write a post that invites people to order a cake.',
          rows: 6,
          checks: [
            mentions('Says what is offered', 'cake'),
            mentions('Contains the price', '45 ?KM'),
            mentions('Says how far in advance to order', '(two|2) days'),
            mentions('Contains one clear request with the phone number', '036 ?000 ?000'),
            { label: 'Does not start with the bakery’s name or “We”', test: (text) => text.trim() !== '' && !/^\s*(lipa|the lipa|bakery|we |our )/i.test(toEnglish(text)) },
            minWords(20),
            maxWords(70)
          ],
          sample: 'Birthday this weekend? Forget the baking and enjoy the party. Choose the flavor and the message, and we will decorate the cake by hand. A birthday cake costs 45 KM. Order two days in advance: call 036 000 000.'
        },
        {
          type: 'text',
          label: 'Amar comments publicly: “The cake was an hour late and the party had already started!” Write your reply.',
          rows: 4,
          checks: [
            mentions('Speaks to Amar by name', 'amar'),
            mentions('Apologizes', 'sorry|apologi[sz]e'),
            mentions('Moves the details to a private channel', 'message|call|inbox|private|phone'),
            { label: 'Does not argue or make excuses', test: (text) => text.trim() !== '' && !/\bbut\b|not our fault|traffic/i.test(toEnglish(text)) },
            maxWords(60)
          ],
          sample: 'Thank you for telling us, Amar. We are sorry that the cake was late for the party. Please send us your order number in a private message, and we will make it right today.'
        }
      ]
    },

    warehouse: {
      title: 'A morning in the warehouse',
      minutes: 40,
      brief: 'You are on the morning shift. A truck with delivery note 7781 has arrived. You check the goods, prepare an order and look at the stock.',
      table: {
        head: ['Item', 'On the note', 'What you find'],
        rows: [
          ['Flour, 1 kg', '40', '40, all fine'],
          ['Oil, 1 l', '24', '21'],
          ['Sugar, 1 kg', '30', '30, but 2 bags are torn']
        ]
      },
      notes: [
        'Batches of yogurt on the shelf: batch A arrived on 2 March and expires on 28 March. Batch B arrived on 5 March and expires on 19 March.',
        'Yesterday the team picked 250 order lines, and 245 were correct.',
        'The shop uses 15 bags of flour a day. Delivery takes 4 days. The reserve should be 20 bags.'
      ],
      tasks: [
        { type: 'number', label: 'How many bottles of oil are missing?', answer: 3, hint: 'Compare the note with what you found.' },
        { type: 'number', label: 'How many bags of sugar go on the shelf for sale?', answer: 28, hint: 'Damaged goods go to a separate place.' },
        { type: 'choice', label: 'The driver says: “Just sign, I am late.” What do you do?', options: ['Sign, and check later', 'Write the differences on the note, take photos and have the driver sign too', 'Send the whole truck back', 'Do not sign, and leave'], correct: 1, hint: 'Your signature confirms what arrived. A difference is easiest to prove while the driver is there.' },
        { type: 'choice', label: 'Which yogurt do you send out first?', options: ['Batch A, because it arrived first', 'Batch B, because it expires first', 'Half of each', 'It does not matter'], correct: 1, hint: 'For food, the expiry date matters more than the date of arrival (FEFO).' },
        { type: 'number', label: 'What was the picking accuracy yesterday, in percent?', answer: 98, hint: 'Correct lines divided by all lines, times 100.' },
        { type: 'number', label: 'At how many bags of flour should you place a new order?', answer: 80, hint: 'Daily use × delivery days + reserve.' },
        {
          type: 'text',
          label: 'Write the report about delivery 7781 for your manager.',
          rows: 6,
          checks: [
            mentions('Contains the number of the delivery note', '7781'),
            mentions('States the missing oil', '(3|three)[^.]*oil|oil[^.]*(3|three|21)'),
            mentions('States the damaged sugar', '(2|two)[^.]*(sugar|bags)|sugar[^.]*(2|two)'),
            mentions('Mentions the proof', 'photo|picture|signed|signature'),
            mentions('Says where the damaged goods are', 'zone|separate|area|marked|shelf|location'),
            minWords(25)
          ],
          sample: 'Delivery note 7781: 3 of 24 bottles of oil are missing, and 2 of 30 bags of sugar are torn. The flour is fine. I took photos, and the driver signed the note. The damaged sugar is in the separate zone D-01. I entered 21 bottles and 28 bags.'
        }
      ]
    },

    'cv-and-interview': {
      title: 'A complete application',
      minutes: 60,
      brief: 'Apply for the job below. Use your own experience, or that of Amra, who worked as a waiter for six years until the restaurant closed.',
      notes: [
        'Customer support agent, Zelena Mreža, Sarajevo. Contact: Ms. Selma Hodžić.',
        'You answer calls and messages from customers.',
        'We are looking for a person who communicates clearly, stays calm under pressure and uses a computer every day. We train new colleagues.'
      ],
      tasks: [
        {
          type: 'choice',
          label: 'Which line from the CV best proves “stays calm under pressure”?',
          options: ['I am resistant to stress', 'Served up to 60 guests on a busy evening and resolved complaints without the manager', 'Worked in a restaurant from 2019 to 2025', 'I like working with people'],
          correct: 1,
          hint: 'Look for proof with a number and an action, not for a claim.'
        },
        {
          type: 'text',
          label: 'Write the short profile for the top of the CV.',
          rows: 4,
          checks: [
            mentions('Names the job or the field you want', 'support|customer'),
            mentions('Mentions experience', 'year|experience|worked'),
            { label: 'Avoids empty phrases such as “hardworking” and “team player”', test: (text) => text.trim() !== '' && !/hard-?working|team player|motivated|dynamic/i.test(toEnglish(text)) },
            minWords(20),
            maxWords(60)
          ],
          sample: 'Waiter with six years of experience in a busy restaurant, used to solving guests’ problems quickly and calmly. Completed a course in customer support and looking for a first job as a support agent.'
        },
        {
          type: 'text',
          label: 'Write two achievements from past work, each on its own line and with a number.',
          rows: 4,
          checks: [
            { label: 'Two lines', test: (text) => text.trim().split(/\n+/).filter((line) => line.trim()).length >= 2 },
            {
              label: 'A number in each line',
              test: (text) => text.trim() !== '' && text.trim().split(/\n+/).filter((line) => line.trim()).every((line) => /\d/.test(line))
            },
            mentions('Uses a verb that shows what you did', 'served|led|trained|reduced|increased|handled|resolved|organi[sz]ed|managed|looked after|prepared|sold|built|delivered|created|improved|checked|processed'),
            minWords(14)
          ],
          sample: 'Looked after 15 tables per shift and resolved complaints independently.\nTrained 4 new colleagues, who worked on their own after 2 weeks.'
        },
        {
          type: 'text',
          label: 'Write the application message.',
          rows: 12,
          checks: [
            mentions('Greets the contact person by name', 'hod[zž]i[cć]'),
            mentions('Names the job', 'support agent'),
            mentions('Names the company or says why you want to work there', 'zelena mre[zž]a|train'),
            mentions('Contains proof with a number', '\\d+|two|three|four|five|six|seven|eight|nine|ten'),
            mentions('Says when you are available or how to reach you', 'interview|available|call me|phone|my number|reach me'),
            mentions('Ends with a polite closing', '(kind|best) regards|sincerely'),
            minWords(60),
            maxWords(180)
          ],
          sample: 'Dear Ms. Hodžić,\n\nI am applying for the position of customer support agent at Zelena Mreža. In six years as a waiter, I looked after 15 tables per shift and resolved complaints on my own. I also completed a course in customer support, where I wrote replies to customers and learned to prioritize tickets.\n\nI would like to work for you because you train new colleagues, and I learn fastest with an experienced person beside me.\n\nI am available for an interview any day after 2 p.m. My phone number is 061 000 000.\n\nKind regards,\nAmra Kovač'
        },
        {
          type: 'text',
          label: 'Answer the interview question: “Why did you leave your last job?”',
          rows: 5,
          checks: [
            minWords(20),
            maxWords(80),
            { label: 'Does not criticize the former employer', test: (text) => text.trim() !== '' && !/terrible|awful|bad boss|horrible|hate/i.test(toEnglish(text)) },
            mentions('Says what you learned or did since then', 'learn|course|train|complet|since then|used the time')
          ],
          sample: 'The restaurant closed after ten years. I used the time to think about what I do best, which is helping people when something goes wrong. That is why I completed a course in customer support and am looking for my first job in this field.'
        }
      ]
    },

    'clear-communication': {
      title: 'Three messages at work',
      minutes: 20,
      brief: 'You work in a furniture shop. A delivery planned for today at 10:00 will arrive tomorrow at 14:00. Your colleague Emir forgot to write the phone number on two delivery forms, so the driver could not call the customers.',
      tasks: [
        {
          type: 'text',
          label: 'Tell the customer, Ms. Lukić, about the delay.',
          rows: 5,
          checks: [
            mentions('The new time is in the message', '14[:.]00|2 ?p\\.?m|two o’?\'?clock'),
            { label: 'The news comes in the first two sentences', test: (text) => /late|delay|tomorrow|14[:.]00/i.test(toEnglish(text.split(/[.!?]\s/).slice(0, 2).join(' '))) },
            mentions('Apologizes', 'sorry|apologi[sz]e'),
            mentions('Checks whether the time suits her', '\\?'),
            maxWords(70)
          ],
          sample: 'Hello Ms. Lukić, your delivery will be a day late. It will arrive tomorrow at 14:00 instead of today at 10:00. I am sorry for the change. Will you be at home at that time, or would another time suit you better?'
        },
        {
          type: 'text',
          label: 'Give Emir feedback: situation, what happened, effect, request.',
          rows: 5,
          checks: [
            mentions('Says what happened', 'phone|number'),
            mentions('Describes the effect', 'driver|customer|call'),
            mentions('Contains a request', 'please|could you|can you'),
            { label: 'Does not judge his character', test: (text) => text.trim() !== '' && !/always|never|careless|lazy|irresponsible/i.test(toEnglish(text)) },
            minWords(20)
          ],
          sample: 'Emir, two of today’s delivery forms had no phone number. The driver could not call the customers, so both deliveries failed. Please check that the number is there before you hand over the forms.'
        },
        { type: 'choice', label: 'How do you check that Emir understood?', options: ['“Is that clear?”', '“You understand, right?”', '“How will you check the forms from now on?”', 'Say it again, but louder'], correct: 2, hint: 'Which question cannot be answered with only “yes”?' }
      ]
    },

    'sales-conversations': {
      title: 'A customer in a phone shop',
      minutes: 20,
      brief: 'Mr. Tahić, 67, wants a phone. He says: “I only call my children and look at photos of my grandchildren. My eyes are not what they used to be.”',
      table: {
        head: ['Phone', 'Price', 'Features'],
        rows: [
          ['Model S', '150 KM', 'Small screen, weak camera'],
          ['Model M', '290 KM', 'Large bright screen, simple menu, long battery life'],
          ['Model X', '1,400 KM', 'Professional camera, fastest processor']
        ]
      },
      tasks: [
        { type: 'choice', label: 'Which phone do you suggest?', options: ['Model S, because it is the cheapest', 'Model M, because it fits what he said', 'Model X, because it earns the most', 'Whichever is in stock'], correct: 1, hint: 'Go through what he said: calls, photos, eyesight.' },
        {
          type: 'text',
          label: 'Recommend it to him with benefits, not just features.',
          rows: 5,
          checks: [
            mentions('Connects to what he told you', 'grandchild|children|photo|eyes|see|read'),
            mentions('Mentions a benefit of the phone', 'screen|menu|battery'),
            mentions('Gives the price', '290'),
            { label: 'Avoids technical terms', test: (text) => text.trim() !== '' && !/processor|megapixel|\bRAM\b|gigabyte|resolution/i.test(toEnglish(text)) },
            minWords(25)
          ],
          sample: 'I would suggest this one, for 290 KM. The screen is large and bright, so you will see your grandchildren’s faces clearly. The menu is simple, and you will not have to charge it during the day. Would you like to hold it and try a call?'
        },
        {
          type: 'text',
          label: 'He says: “That is a lot for a phone.” What do you answer?',
          rows: 4,
          checks: [
            mentions('Asks a question', '\\?'),
            { label: 'Does not pressure him', test: (text) => text.trim() !== '' && !/only today|last one|hurry|you must|you have to/i.test(toEnglish(text)) },
            minWords(12)
          ],
          sample: 'I understand, it is not a small amount. What did you have in mind? There is also a cheaper one, but its screen is smaller, so the photos would be harder to see.'
        }
      ]
    },

    planning: {
      title: 'Opening a shop on Friday',
      minutes: 25,
      brief: 'The shop opens on Friday at 10:00. Today is Monday, and you are responsible for the plan.',
      notes: [
        'Goods arrive two days after they are ordered.',
        'Shelves must be built before the goods are put on them. Building takes one day.',
        'Putting goods on the shelves takes one day.',
        'Balloons can be bought on any day.',
        'You also want one day in reserve.'
      ],
      tasks: [
        { type: 'choice', label: 'What must you do on Monday?', options: ['Order the goods', 'Buy balloons', 'Put goods on the shelves', 'Nothing yet'], correct: 0, hint: 'Which step takes the longest and holds up the others?' },
        { type: 'choice', label: 'The goods arrive on Wednesday. By the end of which day must the shelves be built, so that you can fill them on Wednesday?', options: ['Monday', 'Tuesday', 'Wednesday', 'Thursday'], correct: 1, hint: 'Building must be finished before the goods go on the shelves.' },
        { type: 'choice', label: 'Which delay puts the opening in danger?', options: ['The balloons arrive on Thursday', 'The coffee for guests is late', 'The goods arrive two days late', 'The poster is printed on Tuesday'], correct: 2, hint: 'What cannot be opened without? Remember that you have only one day in reserve.' },
        {
          type: 'text',
          label: 'On Tuesday, the supplier says that the goods will arrive on Thursday. Write to the owner.',
          rows: 6,
          checks: [
            mentions('Says what is late', 'goods|delivery|supplier'),
            mentions('Gives the new day', 'thursday'),
            mentions('Says what it means for the opening', 'friday|opening|open'),
            mentions('Suggests a solution', 'suggest|we can|could|i will|plan'),
            minWords(25)
          ],
          sample: 'The goods will arrive on Thursday instead of Wednesday. We can still open on Friday at 10:00, but we no longer have a day in reserve. The shelves will be ready today. I suggest that Ana and I fill them together on Thursday. Can Ana work until 18:00?'
        }
      ]
    },

    'calm-under-pressure': {
      title: 'Friday evening, everything at once',
      minutes: 20,
      brief: 'You are alone at a hotel reception. A guest is shouting that his room is not ready. The phone is ringing. A family is waiting to check out, and their taxi comes in ten minutes. A child says that there is water running down the stairs.',
      tasks: [
        { type: 'choice', label: 'What do you deal with first?', options: ['The ringing phone', 'The water on the stairs', 'The guest who is shouting', 'The family with the taxi'], correct: 1, hint: 'What could injure someone or cause more damage every minute?' },
        { type: 'choice', label: 'What comes next?', options: ['The family, because their taxi will not wait', 'A coffee break', 'Sorting the keys', 'A long talk about room sizes'], correct: 0, hint: 'Which task is short and has a deadline that cannot be moved?' },
        {
          type: 'text',
          label: 'Write what you say to the guest who is shouting.',
          rows: 5,
          checks: [
            mentions('Shows that you heard him', 'understand|sorry|you have waited|you are right|i see'),
            mentions('Says what you will do', 'i will|i\'ll|i’ll|i can'),
            mentions('Gives a time', '\\d+|minute|hour|five|ten|quarter'),
            { label: 'Does not say “calm down”', test: (text) => text.trim() !== '' && !/calm down|relax/i.test(toEnglish(text)) },
            minWords(20)
          ],
          sample: 'You have waited an hour for your room, and I am sorry. There is water on the stairs, and I have to make that safe first. I will be back in five minutes and will find out exactly when your room will be ready.'
        },
        {
          type: 'text',
          label: 'He insults you. Write the sentence that sets a limit.',
          rows: 3,
          checks: [
            mentions('Says that you want to help', 'help|solve'),
            mentions('Sets the limit', 'insult|respect|shout|politely|speak|tone'),
            { label: 'Contains no insult or threat', test: (text) => text.trim() !== '' && !/shut up|idiot|stupid|or else/i.test(toEnglish(text)) },
            minWords(8)
          ],
          sample: 'I want to help you, and I can do that if we speak without insults.'
        }
      ]
    },

    accuracy: {
      title: 'Find the mistakes',
      minutes: 25,
      brief: 'A colleague prepared this order and asks you to check it before it is sent. The customer asked for 20 notebooks, 15 markers, 8 calculators and 30 envelopes, delivered on 14 May to Titova 12, Zenica.',
      table: {
        head: ['Item', 'Quantity', 'Price', 'Total'],
        rows: [
          ['Notebooks', '20', '2.40', '48.00'],
          ['Markers', '15', '1.60', '24.00'],
          ['Calculators', '8', '12.50', '110.00'],
          ['Envelopes', '13', '0.30', '3.90'],
          ['Total', '', '', '185.90']
        ]
      },
      notes: ['Delivery: 14 May, Titova 21, Zenica'],
      tasks: [
        { type: 'choice', label: 'Which line is calculated wrong?', options: ['Notebooks', 'Markers', 'Calculators', 'Envelopes'], correct: 2, hint: 'Multiply the quantity by the price in every line.' },
        { type: 'number', label: 'What is the correct total for that line?', answer: 100, hint: '8 × 12.50' },
        { type: 'choice', label: 'Which quantity does not match the request?', options: ['Notebooks', 'Markers', 'Calculators', 'Envelopes'], correct: 3, hint: 'Compare each number with the text of the request. Watch out for similar digits.' },
        { type: 'number', label: 'What is the correct total of the whole order?', answer: 181, hint: 'Correct both mistakes first: the calculation and the quantity. Then add up all four lines.' },
        { type: 'choice', label: 'What else is wrong?', options: ['The date', 'The house number', 'The city', 'Nothing'], correct: 1, hint: 'Compare the delivery details digit by digit.' },
        {
          type: 'text',
          label: 'Tell your colleague what you found.',
          rows: 5,
          checks: [
            mentions('Mentions the calculators', 'calculator'),
            mentions('Mentions the envelopes', 'envelope'),
            mentions('Mentions the address', 'address|titova|house number|street'),
            mentions('Gives the correct total', '181'),
            minWords(20)
          ],
          sample: 'I found three things in the order: 8 calculators cost 100.00, not 110.00. The customer asked for 30 envelopes, not 13, so that line is 9.00. The house number is Titova 12, not 21. The correct total is 181.00. Could you change it before you send it?'
        }
      ]
    }
  };

  app.data.courses.forEach((course) => { course.project = projects[course.id]; });
})(window.ReSkill);
