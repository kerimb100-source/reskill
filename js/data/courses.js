/**
 * DATA: courses.
 *
 * Course:   { id, title, category, level, skill, summary, outcomes[], lessons[], questions[] }
 *           job-lessons.js, projects.js and question-bank.js add more to each course.
 * Lesson:   { title, minutes, body[], task }
 *           A body item is a paragraph (string), { list: [...] } or { code: '...' }.
 * Question: { question, options[], lesson (index), correct (index), explanation }
 *           "lesson" is the lesson to read again after a wrong answer.
 */
window.ReSkill = window.ReSkill || {};

(function (app) {
  'use strict';

  app.data = app.data || {};

  app.data.courses = [
    {
      id: 'digital-basics',
      title: 'Computers without fear',
      category: 'digital',
      level: 'beginner',
      skill: 'digital',
      summary: 'Files, email, online forms and safety. The things most jobs expect you to know but rarely explain.',
      outcomes: ['Store and find documents easily', 'Write a clear work email', 'Recognize online scams'],
      lessons: [
        {
          title: 'Files and folders',
          minutes: 12,
          body: [
            'A file is one document, picture or video. A folder is where you keep files together, like a binder on a shelf. Once you know where things are saved, half of computer work is done.',
            'A good file name tells you what is inside before you open it. Compare “Document1” with “CV_Amra_Hodzic_2026”. You will still find the second one a year from now.',
            { list: ['Ctrl + S saves the document.', 'Ctrl + C copies and Ctrl + V pastes.', 'Ctrl + Z undoes your last step if you make a mistake.'] }
          ]
        },
        {
          title: 'Writing a work email',
          minutes: 14,
          body: [
            'A work email has four parts: subject, greeting, message and signature. The subject should say what the email is about, for example “Application: customer support”.',
            'Use the first sentence to say why you are writing. If you attach a file, mention it in the text and check that it is really attached before you send.',
            { list: ['Keep paragraphs short, up to three sentences.', 'Do not write whole sentences in capital letters. It reads like shouting.', 'Use an address with your name, not a nickname.'] }
          ]
        },
        {
          title: 'Online forms and accounts',
          minutes: 12,
          body: [
            'Most job applications now use online forms. You must fill in the required fields, or the form will not be sent. The error message usually appears right below the field.',
            'If you need to write a longer text, write it in a separate document first and then paste it in. That way you lose nothing if the page closes.',
            'Use a different password for every important account. A long sentence that only you know is better than a short word with a number at the end. If passwords are hard to remember, use a password manager.'
          ]
        },
        {
          title: 'How to spot a scam',
          minutes: 13,
          body: [
            'Scammers often target people who are looking for work. A fake job ad usually offers unusually high pay for little work and pushes you to decide quickly.',
            { list: ['A serious employer does not ask for money to apply or to be trained.', 'Never send your card number, PIN or password.', 'Check the sender’s address letter by letter.', 'Look the company up and call the number on its official website.'] },
            'If you are not sure, stop. A good job will not disappear because you took an hour to check.'
          ]
        }
      ],
      questions: [
        { question: 'Which file name is best to send to an employer?', options: ['Document1', 'new new final', 'CV_Amra_Hodzic_2026', 'cv!!!'], lesson: 0, correct: 2, explanation: 'The name says what the document is and who it belongs to, so it is easy to find.' },
        { question: 'What does Ctrl + Z do?', options: ['Undoes the last step', 'Saves the document', 'Closes the program', 'Prints the page'], lesson: 0, correct: 0, explanation: 'Ctrl + Z undoes your last action. Ctrl + S saves the document.' },
        { question: 'An employer asks for 50 KM to cover “application costs”. What is it most likely to be?', options: ['Normal practice', 'A sign of a serious company', 'A tax', 'A scam'], lesson: 3, correct: 3, explanation: 'A serious employer does not charge you to apply for a job.' },
        { question: 'What should the subject of a work email contain?', options: ['Nothing', 'A short description of the topic', 'The whole message', 'Only “Hello”'], lesson: 1, correct: 1, explanation: 'A clear subject tells the reader right away what the email is about.' }
      ]
    },
    {
      id: 'web-basics',
      title: 'Your first web page',
      category: 'digital',
      level: 'intermediate',
      skill: 'web',
      summary: 'From an empty document to a tidy page that also works on a phone. No paid software needed.',
      outcomes: ['Write correct HTML', 'Style a page with CSS', 'Make a page work on phones'],
      lessons: [
        {
          title: 'HTML: the structure of a page',
          minutes: 18,
          body: [
            'HTML describes what each part of a page is: this is a heading, this is a paragraph, this is a link. It is written with tags, which usually come in pairs, one to open and one to close.',
            { code: '<h1>Lipa Bakery</h1>\n<p>Fresh bread every day from 6 a.m.</p>\n<a href="contact.html">Contact</a>' },
            'Headings go in order from h1 to h6. A page has one main h1 heading. This helps search engines and people who use screen readers.'
          ]
        },
        {
          title: 'CSS: colors, text and spacing',
          minutes: 20,
          body: [
            'CSS controls how a page looks. A rule has a selector, which says what it applies to, and properties inside curly brackets.',
            { code: 'h1 {\n  color: darkgreen;\n  font-size: 2rem;\n  margin-bottom: 1rem;\n}' },
            'Every element is a box: content, padding (inner space), border and margin (outer space). When something is in the wrong place, the cause is usually one of these four.'
          ]
        },
        {
          title: 'Layout with Flexbox and Grid',
          minutes: 22,
          body: [
            'Flexbox arranges items in one direction, in a row or a column. It is great for menus. Grid arranges items in rows and columns at the same time. It is great for cards.',
            { code: '.menu { display: flex; gap: 1rem; }\n\n.cards {\n  display: grid;\n  grid-template-columns: 1fr 1fr 1fr;\n  gap: 1rem;\n}' },
            'The gap property creates equal space between items, so you do not have to set a margin on each one.'
          ]
        },
        {
          title: 'A page that works on a phone',
          minutes: 18,
          body: [
            'A responsive page adapts to the width of the screen. Start with the phone layout, then add rules for larger screens with a media query.',
            { code: '.cards { display: grid; gap: 1rem; }\n\n@media (min-width: 768px) {\n  .cards { grid-template-columns: 1fr 1fr 1fr; }\n}' },
            'Buttons on a phone should be large enough for a finger, about 44 pixels high. Use max-width: 100% on images so they do not run off the screen.'
          ]
        }
      ],
      questions: [
        { question: 'What is HTML for?', options: ['Describing the structure of content', 'Choosing colors', 'Sending email', 'Storing passwords'], lesson: 0, correct: 0, explanation: 'HTML describes structure. CSS describes appearance.' },
        { question: 'Which property adds space inside an element, between its content and its border?', options: ['margin', 'gap', 'border', 'padding'], lesson: 1, correct: 3, explanation: 'Padding is inner space. Margin is outer space.' },
        { question: 'What is best for arranging items in rows and columns at the same time?', options: ['Color', 'Grid', 'An h1 heading', 'A link'], lesson: 2, correct: 1, explanation: 'Grid works in two dimensions, Flexbox in one.' },
        { question: 'What does @media (min-width: 768px) do?', options: ['Loads a video', 'Shrinks images', 'Applies styles on screens 768 px wide or more', 'Hides the page'], lesson: 3, correct: 2, explanation: 'The rules inside the block apply only when the screen is at least 768 pixels wide.' }
      ]
    },
    {
      id: 'excel',
      title: 'Everyday Excel',
      category: 'office',
      level: 'beginner',
      skill: 'excel',
      summary: 'Tables, formulas and filters with examples from real jobs: working hours, stock and expenses.',
      outcomes: ['Build a clear table', 'Calculate totals and averages with formulas', 'Filter and sort data'],
      lessons: [
        {
          title: 'Cells, rows and columns',
          minutes: 12,
          body: [
            'Every cell has an address, like a square on a chessboard. B3 means column B, row 3. Formulas use these addresses instead of numbers.',
            'A good table has one heading per column and one item per row. Do not leave empty rows in the middle, because Excel may think the table ends there.',
            'If you do not have Excel, you can follow this whole course in Google Sheets or LibreOffice Calc. Both are free.'
          ]
        },
        {
          title: 'Your first formulas',
          minutes: 15,
          body: [
            'A formula always starts with an equals sign. The most common functions are SUM for a total and AVERAGE for an average. A colon means “from – to”.',
            { code: '=SUM(C2:C6)\n=AVERAGE(C2:C6)\n=C2*1.17' },
            'When you change a number in the table, the formula calculates the new result for you. That is why you should never type a result by hand. In some languages, Excel translates the names of functions.'
          ]
        },
        {
          title: 'Sorting and filters',
          minutes: 12,
          body: [
            'Sorting changes the order, for example from the largest amount to the smallest. A filter temporarily hides the rows you do not need. The data stays safe.',
            'Before you sort, select the whole table, not just one column. Otherwise the amounts can get separated from their descriptions.',
            { list: ['Select the column headings.', 'On the Data tab, choose Filter.', 'Click the arrow in a heading and choose what you want to see.'] }
          ]
        },
        {
          title: 'Conditions: the IF function',
          minutes: 16,
          body: [
            'IF checks a condition and returns one value if it is true and another if it is false. Think of a warehouse rule: if stock is below 10, place an order.',
            { code: '=IF(B2<10,"Order","OK")' },
            'Depending on your regional settings, the parts of a formula are separated by a comma or a semicolon. If Excel shows an error, try the other one.'
          ]
        }
      ],
      questions: [
        { question: 'Which sign does every formula start with?', options: ['#', '=', '%', '@'], lesson: 1, correct: 1, explanation: 'The equals sign tells Excel to calculate something.' },
        { question: 'What does =SUM(C2:C6) calculate?', options: ['The average of two cells', 'Only C2 and C6', 'The total of all cells from C2 to C6', 'The number of rows'], lesson: 1, correct: 2, explanation: 'The colon marks the whole range from C2 to C6.' },
        { question: 'What does a filter do with the rows it does not show?', options: ['Hides them temporarily', 'Deletes them', 'Emails them', 'Locks them'], lesson: 2, correct: 0, explanation: 'The data stays in the table and comes back when you turn the filter off.' },
        { question: 'The stock in B2 is 4. What does =IF(B2<10,"Order","OK") return?', options: ['OK', '4', '10', 'Order'], lesson: 3, correct: 3, explanation: '4 is less than 10, so the condition is true and the first value is returned.' }
      ]
    },
    {
      id: 'bookkeeping',
      title: 'Bookkeeping from zero',
      category: 'office',
      level: 'intermediate',
      skill: 'bookkeeping',
      summary: 'Invoices, VAT and the balance sheet, explained through a small bakery. A solid base for an assistant job.',
      outcomes: ['Read an invoice and check the amounts', 'Tell assets from liabilities', 'Keep simple records'],
      lessons: [
        {
          title: 'What bookkeeping is for',
          minutes: 12,
          body: [
            'Bookkeeping records every business event that can be expressed in money. It tells a bakery owner how much they earned, who they owe and whether they can afford a new oven.',
            'Every record needs proof: an invoice, a bank statement or a contract. Bookkeepers say that there is no entry without a document.',
            'A bookkeeping assistant usually collects and checks these documents. That is why order and accuracy matter more than advanced math.'
          ]
        },
        {
          title: 'Invoices and VAT',
          minutes: 16,
          body: [
            'The net amount is the price without tax. VAT (value-added tax) is a percentage of the net amount and is added to it. The standard VAT rate in Bosnia and Herzegovina is 17%.',
            { code: 'Net amount:  100.00 KM\nVAT 17%:      17.00 KM\nTotal:       117.00 KM' },
            'If you only know the total, divide it by 1.17 to get the net amount. A common mistake is to subtract 17% from the total. That gives the wrong result.'
          ]
        },
        {
          title: 'Assets, liabilities and equity',
          minutes: 16,
          body: [
            'Assets are what a company has: money, equipment, stock. Liabilities are what it owes: loans, unpaid bills. Equity is what is left for the owner.',
            { code: 'Assets = Liabilities + Equity' },
            'A bakery has assets of 50,000 KM and a loan of 20,000 KM. Its equity is 30,000 KM. This equation must always be true. If it is not, there is an error somewhere.'
          ]
        },
        {
          title: 'Income, expenses and profit',
          minutes: 14,
          body: [
            'Income comes from selling goods or services. Expenses are the costs of running the business: materials, wages, rent. Profit is income minus expenses.',
            'Profit and money in the bank are not the same. A bakery can make a profit and still have an empty account if its customers have not paid their invoices yet.',
            'That is why someone has to track who has not paid and when each payment is due. Assistants are often given this task first.'
          ]
        }
      ],
      questions: [
        { question: 'The net amount is 200 KM and VAT is 17%. What is the total?', options: ['217 KM', '234 KM', '183 KM', '200 KM'], lesson: 1, correct: 1, explanation: '17% of 200 is 34, so the total is 234 KM.' },
        { question: 'Which of these is a liability?', options: ['A bank loan', 'A bread oven', 'Cash in the register', 'A stock of flour'], lesson: 2, correct: 0, explanation: 'A loan is a debt the company has to repay. The others are assets.' },
        { question: 'Assets are 50,000 KM and liabilities are 20,000 KM. What is the equity?', options: ['70,000 KM', '20,000 KM', '30,000 KM', '50,000 KM'], lesson: 2, correct: 2, explanation: 'Equity = assets − liabilities, so 30,000 KM.' },
        { question: 'What does every bookkeeping entry need?', options: ['A verbal agreement', 'The customer’s permission', 'A new cash register', 'A document that proves it'], lesson: 0, correct: 3, explanation: 'There is no entry without an invoice, statement or other document.' }
      ]
    },
    {
      id: 'customer-support',
      title: 'Customer support',
      category: 'customers',
      level: 'beginner',
      skill: 'support',
      summary: 'How to listen, understand and solve a problem by phone or in writing. A natural next step if you have worked with guests or shoppers.',
      outcomes: ['Guide a conversation step by step', 'Calm an unhappy customer', 'Write clear replies'],
      lessons: [
        {
          title: 'How a good conversation flows',
          minutes: 12,
          body: [
            'A good support conversation follows an order: greet, listen, check that you understood, solve the problem and confirm that it is solved.',
            'Most time is lost when someone solves the wrong problem. So repeat it in your own words: “If I understood correctly, the package arrived but the charger is missing?”',
            { list: ['Use the person’s name, but not in every sentence.', 'Say what you are doing while the customer waits.', 'At the end, ask whether they need anything else.'] }
          ]
        },
        {
          title: 'The unhappy customer',
          minutes: 15,
          body: [
            'An angry customer is rarely angry with you. They are angry about the situation. Let them finish, because interrupting only makes the conversation longer.',
            'First acknowledge how they feel, then offer a solution: “I understand that waiting for the third time is frustrating. Here is what I can do right now.”',
            'Do not promise what you cannot deliver. Saying “I will call you by 3 p.m.” and doing it is better than promising a miracle. If someone insults you, you may end the conversation according to company rules.'
          ]
        },
        {
          title: 'Support in writing',
          minutes: 13,
          body: [
            'In chat and email, the customer cannot hear your tone. Short sentences and concrete steps sound kinder than long apologies.',
            { list: ['First sentence: the answer to the question.', 'Then: the steps, one per line.', 'At the end: what happens next, and when.'] },
            'Ready-made replies save time, but always adapt them. Customers notice right away when a message was not written for them.'
          ]
        },
        {
          title: 'Tickets and priorities',
          minutes: 12,
          body: [
            'A ticket is the record of one problem: who reported it, what happened and what has been done so far. It lets a colleague continue where you stopped.',
            'Problems are not always solved in the order they arrive. A problem comes first if it affects more people or completely stops someone’s work.',
            'Write facts in your notes, not opinions. “Customer has not been able to log in since this morning” helps. “Customer is annoying” helps nobody.'
          ]
        }
      ],
      questions: [
        { question: 'Why do we repeat the problem in our own words?', options: ['To make the conversation longer', 'To check that we understood it', 'To make the customer give up', 'Because the law says so'], lesson: 0, correct: 1, explanation: 'It keeps us from spending time on the wrong problem.' },
        { question: 'What is the first step with an angry customer?', options: ['Explain that they are wrong', 'Hang up', 'Listen until they finish', 'Offer a discount'], lesson: 1, correct: 2, explanation: 'People accept a solution more easily once they feel heard.' },
        { question: 'Which problem has the highest priority?', options: ['The online shop is down for everyone', 'A question about opening hours', 'A product in the wrong color', 'A compliment'], lesson: 3, correct: 0, explanation: 'It affects every customer and completely stops sales.' },
        { question: 'Which ticket note is the most useful?', options: ['Customer is annoying', 'Something is broken', 'Fix later', 'Cannot log in since this morning, password changed yesterday'], lesson: 3, correct: 3, explanation: 'It contains facts that a colleague can work with.' }
      ]
    },
    {
      id: 'social-media',
      title: 'Social media for small business',
      category: 'customers',
      level: 'beginner',
      skill: 'social',
      summary: 'Plan posts, write good copy and read the results. You can offer these skills to a local shop right away.',
      outcomes: ['Create a weekly posting plan', 'Write posts that invite action', 'Read basic results'],
      lessons: [
        {
          title: 'Who you are talking to',
          minutes: 11,
          body: [
            'A post for everyone usually reaches no one. First describe one real person: how old they are, where they live and what problem the shop solves for them.',
            'For a hair salon, that could be Lejla, 34, a working mother who looks for appointments in the evening, when the salon is closed. Now you know she needs online booking, not another quote of the day.',
            'Choose the network where that person already spends time. One page you update regularly is worth more than four abandoned ones.'
          ]
        },
        {
          title: 'A posting plan',
          minutes: 13,
          body: [
            'A plan saves you from asking “what should I post today?” Choose three topics and repeat them, for example the product, the people behind the shop and a useful tip.',
            { list: ['Monday: a tip', 'Wednesday: a product or service', 'Friday: behind the scenes'] },
            'Prepare all three posts in one day. Three good posts a week is a pace you can keep even when the shop gets busy.'
          ]
        },
        {
          title: 'Text and photos',
          minutes: 14,
          body: [
            'The first sentence decides whether people keep reading. Start with what the customer gets, not with the company name.',
            'Compare “Our salon has been open since 2010” with “You can book an appointment even at midnight”. The second one tells customers what is in it for them.',
            'End with one clear request: book, write or visit. For photos, daylight near a window is better than flash. Describe the picture in its alternative text for people who cannot see it.'
          ]
        },
        {
          title: 'Reading the results',
          minutes: 12,
          body: [
            'Reach tells you how many people saw a post. Engagement tells you how many reacted. The engagement rate compares the two.',
            { code: 'Engagement rate = reactions / reach × 100\n50 / 1000 × 100 = 5%' },
            'What matters most to a shop owner is how many people came in or called. Always track that alongside the numbers from the network.'
          ]
        }
      ],
      questions: [
        { question: 'Reach is 1000 and there are 30 reactions. What is the engagement rate?', options: ['30%', '0.3%', '3%', '33%'], lesson: 3, correct: 2, explanation: '30 / 1000 × 100 = 3%.' },
        { question: 'How should a post begin?', options: ['With what the customer gets', 'With the company history', 'With ten hashtags', 'With an apology'], lesson: 2, correct: 0, explanation: 'The first sentence should answer “what is in it for me?”' },
        { question: 'What is best for a small shop with little time?', options: ['Five networks at once', 'One post a year', 'Only paid ads', 'One network, updated regularly'], lesson: 0, correct: 3, explanation: 'Regular posts on the right network are worth more than being everywhere.' },
        { question: 'What is alternative text for?', options: ['Decorating the post', 'Describing the image to people who cannot see it', 'Changing colors', 'Hiding the image'], lesson: 2, correct: 1, explanation: 'Screen readers read this text aloud.' }
      ]
    },
    {
      id: 'warehouse',
      title: 'The modern warehouse',
      category: 'logistics',
      level: 'beginner',
      skill: 'warehouse',
      summary: 'Receiving, tracking and shipping goods, plus the basics of safety. For anyone who wants steady work in logistics.',
      outcomes: ['Follow goods through a warehouse', 'Understand FIFO and stocktaking', 'Recognize risks at work'],
      lessons: [
        {
          title: 'How goods move through a warehouse',
          minutes: 12,
          body: [
            'Goods go through four steps: receiving, storage, picking and shipping. Picking means collecting the items for one order.',
            'When goods arrive, you compare them with the delivery note. If it says 20 and only 18 arrived, record the difference right away, while the driver is still there.',
            'Every mistake made at receiving travels further, and in the end the customer sees it. That makes receiving the most important place to check.'
          ]
        },
        {
          title: 'FIFO and labels',
          minutes: 13,
          body: [
            'FIFO means “first in, first out”. Older goods leave first. For food and medicine, the expiry date matters even more, so whatever expires first leaves first. That rule is called FEFO.',
            'Every location has a label, for example A-03-2: row A, rack 3, shelf 2. With a label like that, even a new worker can find goods without asking.',
            { list: ['Labels must face the aisle.', 'New goods go behind old goods.', 'Damaged goods are separated and marked.'] }
          ]
        },
        {
          title: 'Records and stocktaking',
          minutes: 13,
          body: [
            'A warehouse has two sets of numbers: what the system says and what is on the shelf. Stocktaking checks whether they match.',
            'A barcode scanner is faster and makes fewer mistakes, but only if every item is scanned when it moves, not “later, all at once”.',
            { code: 'In the system:   120\nOn the shelf:    117\nDifference:       -3' },
            'A difference is not an accusation. It is a signal to check receiving, shipping or damaged goods.'
          ]
        },
        {
          title: 'Safety before speed',
          minutes: 14,
          body: [
            'Lift with your knees, keep your back straight and hold the load close to your body. If you need to turn while carrying, move your feet instead of twisting.',
            { list: ['Aisles and emergency exits must always be clear.', 'Only a trained and authorized person may drive a forklift.', 'Safety shoes are not optional.', 'Report near misses too.'] },
            'This course covers the basics. Before you start real work, your employer must train you for your specific job.'
          ]
        }
      ],
      questions: [
        { question: 'What does FIFO mean?', options: ['First in, first out', 'The heaviest goes first', 'The most expensive goes last', 'First in, last out'], lesson: 1, correct: 0, explanation: 'Older goods leave first so they are not forgotten.' },
        { question: 'The delivery note says 20, but 18 items arrived. What do you do?', options: ['Nothing', 'Enter 20', 'Record the difference right away', 'Wait for stocktaking'], lesson: 0, correct: 2, explanation: 'A difference is easiest to resolve while the driver is still there.' },
        { question: 'Who may drive a forklift?', options: ['Anyone with a driving license', 'A trained and authorized person', 'The oldest worker', 'Whoever gets there first'], lesson: 3, correct: 1, explanation: 'It requires special training and authorization.' },
        { question: 'What is stocktaking for?', options: ['Cleaning shelves', 'Punishing workers', 'Ordering shoes', 'Comparing the system with the shelf'], lesson: 2, correct: 3, explanation: 'It reveals differences so that their cause can be found.' }
      ]
    },
    {
      id: 'cv-and-interview',
      title: 'CV and job interview',
      category: 'career',
      level: 'beginner',
      skill: 'cv',
      summary: 'How to present experience from another field, explain a career break and stay calm in an interview.',
      outcomes: ['Write a one-page CV', 'Turn past experience into new skills', 'Answer difficult questions with confidence'],
      lessons: [
        {
          title: 'A CV that gets read',
          minutes: 14,
          body: [
            'The person choosing candidates often reads many applications in a short time. Put the most important things in the top third of the page: who you are, what you can do and what you are looking for.',
            { list: ['Contact details', 'A short profile, two sentences', 'Skills that matter for this job', 'Work experience, newest first', 'Education and courses'] },
            'One page is enough for entry-level jobs. Save it as a PDF so it looks the same on every computer.'
          ]
        },
        {
          title: 'Translate your experience',
          minutes: 15,
          body: [
            'Experience from another field is not irrelevant. It is just written in the wrong language. Instead of listing duties, write what you achieved, with a number if you have one.',
            'Instead of “waiter, served guests”, write “looked after 15 tables per shift and resolved guest complaints independently”. That is already the language of customer support.',
            'Include only what is true and what you can explain in an interview.'
          ]
        },
        {
          title: 'Difficult questions',
          minutes: 15,
          body: [
            'For “Why did you lose your job?”, prepare a short, honest answer without criticizing your former employer: “The plant closed. I used the time to learn Excel and the basics of customer support.”',
            'Use the STAR method for examples: situation, task, action, result. It gives your story a beginning and an end and keeps it short.',
            'If you do not know something, say so and add how you would learn it. For entry-level jobs, employers do not expect you to know everything.'
          ]
        },
        {
          title: 'Interview day and after',
          minutes: 11,
          body: [
            'The day before, check the address or the link for the call. Read the job ad again and prepare two questions for the employer, such as what the first week looks like.',
            'After the interview, send a short thank-you message the same day or the next. Two sentences are enough.',
            'A rejection does not mean you are not good enough. Politely ask what you could improve. Keep a list of the jobs you applied for, so you know whom to contact.'
          ]
        }
      ],
      questions: [
        { question: 'What does STAR stand for?', options: ['A type of CV', 'Situation, task, action, result', 'A candidate score', 'A writing program'], lesson: 2, correct: 1, explanation: 'STAR helps you tell an example clearly and in order.' },
        { question: 'Which CV entry is the strongest?', options: ['Did various things', 'Serving', 'Good worker', 'Looked after 15 tables per shift and resolved complaints'], lesson: 1, correct: 3, explanation: 'It is specific and shows skills that are useful in other jobs.' },
        { question: 'Which format is safest for sending a CV?', options: ['PDF', 'A screenshot', 'A link to a folder', 'TXT'], lesson: 0, correct: 0, explanation: 'A PDF looks the same on every computer.' },
        { question: 'How should you answer a question about losing your job?', options: ['Blame your boss', 'Avoid the question', 'Briefly, honestly and with a focus on what you learned', 'Invent a reason'], lesson: 2, correct: 2, explanation: 'A short, honest answer builds trust and moves the conversation to the future.' }
      ]
    }
  ];
})(window.ReSkill);
