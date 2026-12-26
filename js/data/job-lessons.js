/**
 * DATA: on-the-job lessons.
 *
 * The first lessons of a course (courses.js, short-courses.js) explain the basics.
 * These lessons show how the work is really done: the steps, the tools, a worked
 * example and the usual mistakes. They are added to the end of each course.
 */
window.ReSkill = window.ReSkill || {};

(function (app) {
  'use strict';

  /** Course id -> lessons. Same lesson format as in courses.js. */
  const jobLessons = {
    'digital-basics': [
      {
        title: 'Working in shared documents',
        minutes: 16,
        body: [
          'In most offices, a document is not sent around by email. It is stored in one shared place, such as Google Drive or OneDrive, and everyone works on the same copy.',
          'When you share a document, you choose what others can do. “Viewer” can only read, “commenter” can leave notes and “editor” can change the text. Give people the lowest level they need.',
          { list: ['Check who has access before you add private information.', 'Use comments for questions. Do not write them into the text.', 'Open the version history if something disappears. You can restore an older version.', 'Do not make copies called “final2”. They are how two people end up working on different versions.'] },
          'Example: your manager must approve a price list and customers may read it. The manager gets “commenter” or “editor”, and customers get a “viewer” link.'
        ]
      },
      {
        title: 'Calendars and video calls',
        minutes: 14,
        body: [
          'A good meeting invitation answers four questions: what it is about, when it starts and ends, where it is or which link to use, and what people should prepare.',
          { code: 'Title:    Weekly stock meeting\nTime:     Tuesday, 10:00-10:30\nWhere:    video link in the invitation\nPrepare:  list of items below 10 pieces' },
          'Join a video call five minutes early and test the microphone. Mute yourself when you are not speaking. If you share your screen, close private tabs and messages first.',
          'After the call, write down who does what and by when. A meeting without this list usually has to be repeated.'
        ]
      },
      {
        title: 'When something does not work',
        minutes: 15,
        body: [
          'Computer problems are part of every job. You are not expected to fix everything, but you are expected to try the simple steps and describe the problem clearly.',
          { list: ['Read the error message to the end and take a screenshot.', 'Check the cable, the Wi-Fi and whether others have the same problem.', 'Close and reopen the program, then restart the computer.', 'Think about what changed since it last worked.'] },
          'A useful message to IT support says what you were doing, what happened, the exact error text and what you already tried.',
          { code: 'Since 9:15 I cannot print from Word.\nError: "Printer offline".\nI restarted Word and the computer.\nMy colleague can print on the same printer.' },
          'Never give your password to anyone, not even to IT support. Real support staff do not need it.'
        ]
      }
    ],

    'web-basics': [
      {
        title: 'Page sections and accessible forms',
        minutes: 22,
        body: [
          'Use elements that say what a part of the page is for: header, nav, main, section and footer. A page made only of div elements looks the same, but screen readers and other developers cannot find their way around.',
          { code: '<header>\n  <nav>\n    <a href="#services">Services</a>\n    <a href="#contact">Contact</a>\n  </nav>\n</header>\n<main>\n  <h1>Salon Lejla</h1>\n  <img src="salon.jpg" alt="Two chairs in a bright hair salon">\n</main>' },
          'Every form field needs a label. The “for” value of the label must match the “id” of the field. Then a click on the text selects the field, and a screen reader reads the label aloud.',
          { code: '<form>\n  <label for="email">Your email</label>\n  <input type="email" id="email" name="email" required>\n  <button type="submit">Send</button>\n</form>' },
          'The type matters too. On a phone, type="email" opens a keyboard with the @ sign, and the browser checks the address for you.'
        ]
      },
      {
        title: 'From a client’s request to a finished page',
        minutes: 24,
        body: [
          'Clients rarely say “I need a nav element”. They say “I want people to find us and book”. Your first job is to turn that into a list of content.',
          { list: ['1. Ask: who is the page for, and what should they do on it?', '2. List the content: name, services, prices, opening hours, contact.', '3. Write all the HTML first, without any styling.', '4. Add CSS for the phone layout, then for wider screens.', '5. Test links, forms and small screens. Then show the client.'] },
          'Developers often lose time by starting with colors. If the structure is right, the design can change in an hour. If it is wrong, you start again.',
          'Keep styles in one place. Use a class for things that repeat, and avoid the style attribute, because you would have to change every element one by one.',
          { code: '<style>\n  body { font-family: sans-serif; margin: 1rem; }\n  .price { font-weight: bold; }\n  @media (min-width: 700px) {\n    .services { display: grid; grid-template-columns: 1fr 1fr; }\n  }\n</style>' }
        ]
      },
      {
        title: 'Finding mistakes and publishing',
        minutes: 22,
        body: [
          'Every developer spends a large part of the day finding mistakes. Press F12 in the browser to open the developer tools. The Elements tab shows the HTML and which CSS rules apply. A crossed-out rule was replaced by another one.',
          { list: ['Style does nothing: check the class name, the dot in the selector and the missing semicolon one line above.', 'Image does not show: check the file name, including capital letters.', 'Page scrolls sideways on a phone: look for a fixed width in pixels.', 'Everything after a certain point looks wrong: a tag was not closed.'] },
          'The free W3C validator at validator.w3.org finds unclosed tags and missing attributes. Run it before you show the page to anyone.',
          'To publish for free, upload the files to a GitHub repository and turn on GitHub Pages. The first page must be called index.html.',
          'Work in small steps and check after each one. If something breaks, you know that the last change caused it.'
        ]
      }
    ],

    excel: [
      {
        title: 'Copying formulas without mistakes',
        minutes: 18,
        body: [
          'When you copy a formula down, Excel moves the addresses with it. =C2*D2 becomes =C3*D3 in the next row. This is called a relative reference, and most of the time it is what you want.',
          'Sometimes one address must stay the same, for example the cell with the VAT rate. Put a dollar sign before the letter and the number to lock it.',
          { code: '=E2*$H$1    row 2\n=E3*$H$1    row 3, H1 stays locked' },
          'In the formula bar, press F4 to add the dollar signs. Never type the rate itself into a hundred formulas. If it changes, you want to edit one cell.',
          'If a result is 0 or an error after copying, click the cell and look at which cells the formula really uses. A missing $ is the most common cause.'
        ]
      },
      {
        title: 'Answers from large tables',
        minutes: 22,
        body: [
          'At work, someone asks: “How much did we sell in the Food category?” You do not add it up by hand. SUMIF adds only the rows that match a condition, and COUNTIF counts them.',
          { code: '=SUMIF(B2:B200,"Food",E2:E200)\n=COUNTIF(C2:C200,"<10")' },
          'Read SUMIF like this: look in B2:B200, find “Food”, add the matching values from E2:E200. Both ranges must have the same number of rows.',
          'To find one piece of information, such as the price of an item code, use XLOOKUP. In older versions, use VLOOKUP.',
          { code: '=XLOOKUP("A-105",A2:A200,D2:D200)\n=VLOOKUP("A-105",A2:D200,4,FALSE)' },
          'In VLOOKUP, 4 means the fourth column of the range, and FALSE means an exact match. Without FALSE, you can get the wrong price and not notice. #N/A means the value was not found, often because of an extra space.'
        ]
      },
      {
        title: 'A monthly report you can trust',
        minutes: 20,
        body: [
          'A typical task for an office assistant: you receive an export from another program and must send a report by noon. Work in this order.',
          { list: ['1. Save the original and work in a copy.', '2. Clean the data: remove duplicates and empty rows, and check that dates and numbers are not stored as text.', '3. Add formulas for the totals.', '4. Check one result by hand and compare the total with the original.', '5. Put the most important number at the top, with the period it covers.'] },
          'Numbers stored as text are aligned to the left and SUM ignores them. If a total looks too small, check this first.',
          'Before you send it, freeze the header row, set the column widths and look at the print preview. The person who opens the file should not have to repair it.',
          'In the message, write the result in one sentence: “Sales in March were 12,400 KM, which is 8% more than in February.” Many people will read only that.'
        ]
      }
    ],

    bookkeeping: [
      {
        title: 'Double entry: debit and credit',
        minutes: 24,
        body: [
          'Every event is recorded twice, because money always comes from somewhere and goes somewhere. One side is called debit (left) and the other credit (right). The two sides must be equal.',
          { list: ['Assets and expenses grow on the debit side.', 'Liabilities, equity and income grow on the credit side.'] },
          'Example: a bakery buys flour for 200 KM and will pay later. For simplicity, this example leaves out VAT.',
          { code: '                      Debit    Credit\nFlour (stock)          200\nOwed to suppliers                200' },
          'When the bakery pays the supplier, the debt goes down and so does the money in the bank.',
          { code: '                      Debit    Credit\nOwed to suppliers      200\nBank                             200' },
          'If debit and credit are not equal, there is a mistake. But equal sides do not prove that everything is right: the amount may be on the wrong account.'
        ]
      },
      {
        title: 'Processing an incoming invoice',
        minutes: 22,
        body: [
          'This is the daily work of a bookkeeping assistant. An invoice arrives, and before anyone pays it, you check it.',
          { list: ['1. Is it addressed to our company, with the right tax number?', '2. Does it have a number and a date?', '3. Does it match the order and the delivery note?', '4. Is the calculation right: quantity × price, VAT, total?', '5. Has it already been entered? Search for the invoice number.'] },
          'If something is wrong, do not correct the invoice yourself. Ask the supplier for a corrected one and write down when you asked.',
          'Then enter the due date. An invoice from 3 March with a payment term of 15 days is due on 18 March. On 30 March it is 12 days overdue.',
          'Sort unpaid invoices by how late they are: not due yet, up to 30 days, 31 to 60 days, and more than 60 days. This list shows the owner whom to pay first and whom to remind.'
        ]
      },
      {
        title: 'Comparing the books with the bank',
        minutes: 24,
        body: [
          'At the end of the month, the balance in the books must agree with the bank statement. This check is called a bank reconciliation. The two numbers are rarely equal at first, and that is normal.',
          { list: ['A payment is already in the books, but the bank has not processed it yet.', 'The bank charged a fee that is not in the books yet.', 'Someone typed a wrong amount or entered a payment twice.'] },
          'Correct each side for what it does not know yet:',
          { code: 'Balance in the books        2,000\n- bank fee                    -10\nCorrected books             1,990\n\nBalance at the bank         2,140\n- payment not processed      -150\nCorrected bank              1,990' },
          'The corrected balances are the same, so the difference is explained. If they were not, you would tick off the entries one by one until you found the reason.',
          'You enter the fee in the books with the bank statement as proof. You do not enter the unprocessed payment again, because it is already there.'
        ]
      }
    ],

    'customer-support': [
      {
        title: 'A shift from start to finish',
        minutes: 18,
        body: [
          'Before the first call, read the notes from the previous shift: what is broken, which customers are waiting and what was promised.',
          'You then work from a queue of tickets. Every ticket has a status: new, open, waiting for the customer, or solved. An SLA is the promised time for a reply, for example “first reply within four hours”.',
          { list: ['First: problems that stop many people from working or buying.', 'Then: tickets that are close to missing the promised time.', 'Then: the rest, oldest first.'] },
          'A first reply does not have to contain the solution. “I am checking this with the warehouse and will write to you by 2 p.m.” stops the customer from worrying and calling again.',
          'At the end of the shift, write a handover: open problems, promises with times, and who takes over. Your colleague should not have to ask the customer everything again.'
        ]
      },
      {
        title: 'Finding the cause of a problem',
        minutes: 20,
        body: [
          'Customers describe what they see: “It does not work.” You find the cause with a small set of questions, from general to specific.',
          { list: ['What exactly happens? Is there an error message?', 'When did it last work, and what has changed since then?', 'Does it happen every time and on every device?', 'What have you already tried?'] },
          'Worked example. “The internet is not working.” Does it fail on both the phone and the laptop? Only on the laptop. So the connection is fine and the problem is in the laptop. Now you ask about its Wi-Fi settings, and not about the cable in the street.',
          'Change only one thing at a time and check after each step. If you change three things and it works, you do not know what helped.',
          'Give one instruction at a time and wait: “Please open Settings. What do you see now?” Never make the customer feel stupid. Say “Let us check the cable together”, not “Is it even plugged in?”'
        ]
      },
      {
        title: 'Refunds, personal data and escalation',
        minutes: 18,
        body: [
          'Before you discuss an account or an order, check that you are talking to the right person, for example with the order number and the email address used. Never ask for a password or a full card number.',
          'For refunds and complaints, follow the company rules, and explain them in plain words. If the answer is no, say it clearly, give the reason and offer what is possible.',
          { code: 'I cannot refund the used filter, because the\npackage was opened. I can offer you a free\nreplacement part or a repair. Which would\nyou prefer?' },
          'Escalate, which means pass the case to someone with more authority, when there is a threat, an injury, a legal question, a data leak or a request above your limit.',
          'When you escalate, send a summary: who, what happened, what you tried and what the customer expects. Tell the customer who will contact them and when.'
        ]
      }
    ],

    'social-media': [
      {
        title: 'Working with a client',
        minutes: 18,
        body: [
          'Before you post anything, agree with the client on one goal that can be measured. “More followers” is weak. “Ten more cake orders a month through messages” is useful, because you can both see whether it happened.',
          { list: ['Goal: what should people do?', 'Audience: who are they, and where do they live?', 'Limits: what may you never post?', 'Approval: who says yes, and how long does it take?', 'Access: the client stays the owner of the page and gives you a role.'] },
          'Never ask for the client’s password. Networks let the owner add you as an editor. If you stop working together, the owner removes your access.',
          'Send a week of posts for approval at once, in a table: date, text, image, goal. Ask for an answer by a certain day. This prevents ten phone calls a week.'
        ]
      },
      {
        title: 'Comments, complaints and permission',
        minutes: 18,
        body: [
          'Reply to comments on the same working day. A question about price or opening hours that stays unanswered is a lost customer, and everyone else can see it.',
          'For a public complaint: thank the person, apologize for the experience, and move the details to private messages. Do not argue and do not delete criticism, because screenshots spread faster than the original.',
          { code: 'Thank you for telling us, Amar. We are sorry the\ncake arrived late. Please send us your order number\nin a message, and we will solve it today.' },
          'You may remove insults, spam and private data. It helps to publish the rules in advance.',
          'Do not take photos from the internet. Use your own, or ones with a license that allows it. Ask people for permission before you post their picture, and ask a parent if it shows a child.'
        ]
      },
      {
        title: 'Ads and the monthly report',
        minutes: 22,
        body: [
          'With an ad, you pay to reach people who do not follow the page. Start small: one goal, one area and a few days. Test two versions that differ in only one thing, such as the photo.',
          { code: 'Cost per click  = cost / clicks\nClick rate (%)  = clicks / views x 100\nCost per order  = cost / orders\n\n50 KM, 100 clicks, 5 orders:\n0.50 KM per click, 10 KM per order' },
          'A cheap click is not the goal. If an order brings the bakery 8 KM of profit and costs 10 KM in ads, the ad loses money.',
          'The monthly report fits on one page: the goal, three numbers, what worked, what did not and what you suggest next. Clients do not want twenty charts. They want to know what to do.'
        ]
      }
    ],

    warehouse: [
      {
        title: 'Receiving a delivery step by step',
        minutes: 20,
        body: [
          'A truck is at the door and the driver is in a hurry. Do not let that rush you: your signature means that you received what is on the paper.',
          { list: ['1. Compare the delivery note with our order.', '2. Look at the outside: torn, wet or crushed packages?', '3. Count the packages, then the items inside if the rules require it.', '4. Check the expiry dates and batch numbers.', '5. Write every difference on the delivery note, take photos and have the driver sign it.', '6. Enter the quantity that really arrived. Put damaged goods in a separate, marked place.'] },
          'A good damage report contains facts: date, delivery note number, item, quantity, what is wrong and where the goods are now.',
          { code: '12 March, note 7781: 3 of 24 bottles of oil\nbroken. Photos taken, driver signed.\nDamaged goods are in zone D-01.' }
        ]
      },
      {
        title: 'Picking and packing an order',
        minutes: 20,
        body: [
          'Picking is most of the work in many warehouses. The pick list shows the location, the item and the quantity. Follow the order of the list, because it is planned so that you walk as little as possible.',
          { list: ['Read the location, then check the item code on the shelf. Similar packages are the most common mistake.', 'Count the quantity twice for small items.', 'Scan or tick each line right after you take it, not at the end.', 'If the shelf is empty, report it. Do not replace the item on your own.'] },
          'When packing, put heavy items at the bottom and fragile items on top, and fill the empty space so that nothing moves. Check the label against the order before you close the box.',
          'Work is measured in accuracy, not only in speed.',
          { code: 'Accuracy = correct lines / all lines x 100\n196 / 200 x 100 = 98%' },
          'Four wrong lines mean four customers with the wrong goods, four returns and four new shipments. A slower correct order is cheaper.'
        ]
      },
      {
        title: 'Having enough stock',
        minutes: 18,
        body: [
          'If you order too late, the shelf is empty. If you order too much, goods expire and money is stuck. The reorder point tells you when to order.',
          { code: 'Reorder point = daily use x delivery days + reserve\n10 a day x 5 days + 20 = 70 pieces' },
          'When stock falls to 70, you place an order. While you wait five days, you use 50 pieces and still have 20 in reserve in case the truck is late.',
          'A cycle count means that you count a small part of the warehouse every day instead of everything once a year. Count the most valuable and fastest-moving items more often.',
          'When you find a difference, first look for the reason: an unscanned item, the wrong location or a return that was not entered. Change the number in the system only according to the rules, with a note about the reason.'
        ]
      }
    ],

    'cv-and-interview': [
      {
        title: 'Matching your CV to a job ad',
        minutes: 18,
        body: [
          'One CV for every job is the most common mistake. Employers look for the words from their own ad, and some use software that does the same.',
          { list: ['1. Underline what the ad asks for: skills, tools, conditions.', '2. For each one, write proof from your experience.', '3. Move the matching proof to the top of your CV.', '4. Use the same words as the ad, as long as they are true.', '5. Remove what does not help for this job.'] },
          'Example. The ad asks for “accuracy and experience with cash”. A former shop assistant writes: “Handled up to 3,000 KM in cash per shift, with no differences for a year.”',
          'If you do not have a required skill, do not hide it and do not invent it. Write what you are doing about it: “Currently completing an Excel course, including a practical project.”'
        ]
      },
      {
        title: 'An application message that gets a reply',
        minutes: 18,
        body: [
          'The message is not a summary of your CV. It answers one question: why should they invite you for this job?',
          { list: ['First sentence: which job you are applying for.', 'Middle: two pieces of proof that match the ad.', 'Then: one sentence about why this company or this job.', 'End: when you are available, and your phone number.'] },
          { code: 'Dear Ms. Hodzic,\n\nI am applying for the position of customer support\nagent. In six years as a waiter I looked after 15\ntables per shift and resolved complaints on my own.\nI have also completed a course in customer support.\n\nI would like to work for you because you train new\ncolleagues. I can come to an interview any day\nafter 2 p.m. My number is 061 000 000.\n\nKind regards,\nAmra Kovac' },
          'Leave out “I am hardworking and communicative”. Everyone writes that. Show it with an example instead. Before you send it, check the company name: a wrong name ends many applications.'
        ]
      },
      {
        title: 'Job search as a plan, and the offer',
        minutes: 18,
        body: [
          'Looking for work goes better with a plan than with bursts of energy. Set a weekly goal you control, such as five good applications and two conversations with people who know the field.',
          { code: 'Company | Job     | Sent    | Contact | Next step\nLipa    | Cashier | 3 March | Ms. K.  | call 13 March' },
          'If you hear nothing after about ten days, send one short, polite question. Tell people you know that you are looking, because many jobs are filled before an ad is published.',
          'When you get an offer, ask about the pay (before or after tax), the working hours, the trial period, the type and length of the contract, and the start date. It is normal to ask for a day or two to think.',
          'Read the contract before you sign it, and do not start work without one. If something is not clear, ask for an explanation in writing or contact legal aid. You can find contacts on the Help page.'
        ]
      }
    ],

    'clear-communication': [
      {
        title: 'Feedback and bad news',
        minutes: 16,
        body: [
          'At work, you will have to tell someone that something is wrong. Talk about what happened, not about what the person is like.',
          { list: ['Situation: “In yesterday’s delivery…”', 'What happened: “…two boxes had no label.”', 'Effect: “The driver had to come back.”', 'Request: “Please check the labels before you close the truck.”'] },
          'Compare it with “You are always careless.” This sentence is about character, so the other person starts to defend themselves and nothing changes.',
          'Give bad news early and directly, in the first sentence. Then say what you suggest. When you receive feedback, listen to the end, ask for an example and say what you will change.'
        ]
      }
    ],

    'sales-conversations': [
      {
        title: 'From a conversation to a sale',
        minutes: 16,
        body: [
          'Here is a whole conversation in order: greet, ask, summarize, offer, answer doubts, agree on the next step.',
          { code: 'Seller:   What will you use the backpack for?\nCustomer: For work, I carry a laptop. It often rains.\nSeller:   So you need room for a laptop and\n          protection from rain?\nCustomer: Yes.\nSeller:   This one has a padded pocket and a rain\n          cover, for 89 KM. That one is 59 KM, but\n          has no cover. Which matters more to you?' },
          'Notice that the seller offers two options, not ten, and explains each with what the customer said. Too much choice makes people leave.',
          'When the customer is interested, suggest a next step: “Shall I take it to the till?” or “Shall I reserve it until Friday?” Offer something extra only if it really helps, such as a charger for a phone.'
        ]
      }
    ],

    planning: [
      {
        title: 'A schedule for a team',
        minutes: 18,
        body: [
          'Sooner or later, you will plan not only your own tasks but also a shift, an event or a small project. Start from the end and ask what has to be finished before each step can begin.',
          { code: 'Opening on Friday at 10:00\nThu  put goods on shelves   (needs: shelves, goods)\nWed  goods arrive           (needs: order)\nTue  build shelves          (needs: material)\nMon  order goods, buy material' },
          'Some steps can happen at the same time, and others must wait. If the goods arrive a day late, the opening is in danger. If the balloons arrive late, it is not. Watch the first kind every day.',
          'For each step, write who does it, by when and how you will know that it is finished. “Someone should call the supplier” means that nobody will.',
          'Leave a reserve before the deadline, and check the plan for five minutes every morning.'
        ]
      }
    ],

    'calm-under-pressure': [
      {
        title: 'Staying calm with an upset person',
        minutes: 16,
        body: [
          'When someone shouts, your body wants to shout back or leave. Speak a little slower and quieter than they do. People often follow the tone of the calmer person.',
          { list: ['1. Let them finish. Do not say “calm down”.', '2. Name what you hear: “You have waited for an hour and nobody told you why.”', '3. Say what you can do and when.', '4. Set a limit if there are insults: “I want to help you. I can do that if we speak without insults.”'] },
          'If you feel unsafe, move away and call a colleague, your manager or the police. No job requires you to accept threats.',
          'Afterwards, take two minutes before the next person. Drink some water, breathe out slowly and write down the facts. The next customer did nothing wrong.'
        ]
      }
    ],

    accuracy: [
      {
        title: 'Checking a document from work',
        minutes: 18,
        body: [
          'Here is how an experienced assistant checks an order before sending it. They do not read it once from top to bottom. They go through it several times, each time looking for one thing.',
          { code: 'Item     Qty   Price   Total\nPaper     10    6.00   60.00\nPens      50    0.80   40.00\nFolders   12    2.50   35.00   <- wrong\nTotal                 135.00' },
          { list: ['Round 1, calculation: 12 × 2.50 is 30.00, not 35.00. So the total should be 130.00.', 'Round 2, quantity: compare it with the request.', 'Round 3, details: name, address, date, order number.'] },
          'One wrong line makes the total wrong too. After you correct something, check everything that depends on it.',
          'When you type numbers, digits are easily swapped, such as 540 and 450. If two totals differ by a number you can divide by 9, look for swapped digits first: 540 − 450 = 90.'
        ]
      }
    ]
  };

  app.data.courses.forEach((course) => course.lessons.push(...jobLessons[course.id]));
})(window.ReSkill);
