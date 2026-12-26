/**
 * DATA: "Try it now" tasks for the courses about people, goods and job search.
 * Same format as try-computer.js.
 */
window.ReSkill = window.ReSkill || {};

(function (app) {
  'use strict';

  /** The patterns are English, so the answer is prepared first. See js/i18n.js. */
  const toEnglish = (text) => app.i18n.toEnglish(text);

  const { minWords, maxWords, mentions, avoids } = app.checks;
  const { filled, words, matches, amount } = app.rules;
  const { range, areTexts, areNumbers, sameAs, usesFormula } = app.sheetTests;

  const emptyRows = (count, columns) => Array.from({ length: count }, () => Array(columns).fill(''));
  const countSentences = (text) => (text.match(/[.!?](\s|$)/g) || []).length;
  const hasNumber = (text) => /\d/.test(text);

  /** An open question starts with a question word and cannot be answered with yes or no. */
  const openQuestion = [
    mentions('Start with what, how, when, where, who or why', '^\\s*(and |so )?(what|how|when|where|who|why|which)\\b'),
    mentions('End with a question mark', '\\?\\s*$'),
    minWords(3)
  ];

  const tryTasks = {
    // =====================================================================
    'customer-support': {
      0: {
        type: 'talk',
        brief: 'Three customers call about a broken phone. Practice only one thing: repeat the problem in your own words before you solve it.',
        person: 'Customer',
        steps: [
          {
            says: 'I dropped my phone yesterday, and now the lower half of the screen does not react when I touch it.',
            checks: [
              mentions('Start by checking, for example “If I understood correctly…” or “So…”', '(understood|understand|so,? |you are saying|just to check|do you mean)'),
              mentions('Repeat what does not work: the screen or touch', '(screen|touch|react)'),
              avoids('Do not offer a solution yet', '(repair|replace|refund|new phone|send it|restart)')
            ],
            sample: 'If I understood correctly, the phone fell, and since then the bottom of the screen does not react?'
          },
          {
            says: 'Hello, my phone turns off by itself. Not always. Mostly when I am outside and it is cold.',
            checks: [
              mentions('Start by checking', '(understood|understand|so,? |you are saying|just to check|do you mean)'),
              mentions('Repeat what happens: it turns off', '(turns? off|shuts? (off|down)|switch(es)? off)'),
              mentions('Repeat when it happens: in the cold', '(cold|outside)'),
              avoids('Do not offer a solution yet', '(repair|replace|refund|new phone|send it|restart|new battery)')
            ],
            sample: 'So the phone turns off by itself, but mostly outside when it is cold?'
          },
          {
            says: 'People cannot hear me when I call them! But I can hear them just fine.',
            checks: [
              mentions('Start by checking', '(understood|understand|so,? |you are saying|just to check|do you mean)'),
              mentions('Repeat both sides: who can hear whom', 'hear[\\s\\S]*(but|and|while)[\\s\\S]*hear|hear[\\s\\S]*(but|and|while)'),
              avoids('Do not offer a solution yet', '(repair|replace|refund|new phone|send it|restart)')
            ],
            sample: 'Just to check: you can hear other people, but they cannot hear you?'
          }
        ],
        ending: 'Yes, exactly! Finally someone who listens.',
        done: 'Each time, you made sure that you were solving the right problem.'
      },
      1: {
        type: 'form',
        brief: 'Think of one difficult guest or customer. Write how that conversation would go with the sentences from this lesson.',
        fields: [
          { label: 'What happened?', kind: 'area', error: words(6, 'Describe the situation in at least six words.'), example: 'A guest waited an hour for his food because we lost the order.' },
          { label: 'What did the customer say?', error: words(3, 'Write the sentence you remember.'), example: 'This is the worst restaurant in town!' },
          { label: 'You acknowledge how they feel: “I understand that…”', error: matches(/(understand|sorry|frustrat|annoying|see that)/i, 'Name how they feel, for example “I understand that waiting is frustrating.”'), example: 'I understand that waiting for an hour is frustrating.' },
          { label: 'You say what you can do right now', error: words(5, 'Offer something concrete, in at least five words.'), example: 'I will bring you soup now, and your meal comes first.' },
          { label: 'You promise a time that you can keep', error: matches(/(\d|minute|hour|today|tomorrow|noon)/i, 'Give a time, for example “in ten minutes” or “by 3 p.m.”'), example: 'Your meal will be here in ten minutes.' }
        ],
        done: 'You wrote the conversation you wish you had had. Next time, the first sentence will come more easily.'
      },
      3: {
        type: 'order',
        brief: 'Put these three in order of urgency, with the most urgent at the top.',
        items: ['An online shop that is down for everyone', 'A product in the wrong color', 'A question about opening hours'],
        hint: 'Ask how many people have the problem and whether they can wait.',
        done: 'The shop comes first, because it stops everyone. The wrong product stops one customer. The question can be answered in a minute, but it does not block anyone.'
      },
      5: {
        type: 'form',
        brief: 'Choose a device at home. Write five questions that would help you find out over the phone why it does not turn on.',
        fields: [
          { label: 'The device', error: filled('Choose one, for example a washing machine or a lamp.'), example: 'Washing machine' },
          ...[
            ['Question 1: what exactly happens?', 'What happens when you press the button?'],
            ['Question 2: when did it last work?', 'When did it last work?'],
            ['Question 3: what has changed since then?', 'What has changed since then?'],
            ['Question 4: is it the device or the power?', 'Does another device work in the same socket?'],
            ['Question 5: what have they already tried?', 'What have you already tried?']
          ].map(([label, example], index) => ({
            label,
            error(value, values) {
              if (!/\?$/.test(value) || !minWords(3).test(value)) return 'Write a question of at least three words, with a question mark.';
              const earlier = values.slice(1, index + 1).map((text) => String(text).trim().toLowerCase());
              return earlier.includes(value.toLowerCase()) ? 'You already asked this. Write a different question.' : '';
            },
            example
          }))
        ],
        done: 'You go from general to specific, and nobody had to feel stupid.'
      }
    },

    // =====================================================================
    'social-media': {
      0: {
        type: 'write',
        brief: 'Choose a local shop you know. Describe its most typical customer in five sentences: name and age, where they live, what they do, when they have time, and what problem the shop solves for them.',
        label: 'The typical customer',
        checks: [
          { label: 'Five sentences', test: (text) => countSentences(text) >= 5 },
          { label: 'The age as a number', test: hasNumber },
          mentions('Where they live', '\\blives?\\b'),
          mentions('A problem or a need', '\\b(needs?|wants?|problem|looks? for|cannot|does not have|has no)\\b')
        ],
        hint: 'Describe one person, not a group: “Lejla is 34.”',
        solution: 'The shop is a hair salon. Lejla is 34 and works in an office until five. She lives ten minutes from the salon with her two children. She has time only in the evening. She needs a way to book when the salon is closed.'
      },
      1: {
        type: 'sheet',
        isWide: true,
        brief: 'Make a plan for two weeks, with three posts a week. For each post, write the date, the topic, the first sentence of the text and what is in the image. Repeat your three topics in the second week.',
        rows: [['Date', 'Topic', 'Text', 'Image'], ...emptyRows(6, 4)],
        open: ['A', 'B', 'C', 'D'].flatMap((column) => range(column, 2, 7)),
        checks: [
          { label: 'Six dates', test: (sheet) => range('A', 2, 7).every((cell) => sheet.typed(cell) !== '') },
          { label: 'Six topics, with no more than three different ones', test: (sheet) => areTexts(range('B', 2, 7))(sheet) && new Set(range('B', 2, 7).map((cell) => sheet.typed(cell).toLowerCase())).size <= 3 },
          { label: 'Six texts of at least three words', test: (sheet) => range('C', 2, 7).every((cell) => minWords(3).test(sheet.typed(cell))) },
          { label: 'Six images', test: areTexts(range('D', 2, 7)) }
        ],
        hint: 'Three topics could be: tip, product, behind the scenes. Use exactly the same words in the second week.',
        solution: {
          A2: '1 March', B2: 'Tip', C2: 'Keep your bread fresh longer', D2: 'Bread in a cloth',
          A3: '3 March', B3: 'Product', C3: 'New corn bread with seeds', D3: 'The bread, cut open',
          A4: '5 March', B4: 'Behind the scenes', C4: 'Emir starts at 3 a.m.', D4: 'Emir at the oven',
          A5: '8 March', B5: 'Tip', C5: 'What to do with old bread', D5: 'Toast with cheese',
          A6: '10 March', B6: 'Product', C6: 'Apple cake is back again', D6: 'A slice of cake',
          A7: '12 March', B7: 'Behind the scenes', C7: 'How we decorate a cake', D7: 'Hands with cream'
        }
      },
      2: {
        type: 'form',
        brief: 'Photograph one object near a window. Add the photo here, describe it for people who cannot see it, and write a post of three sentences with one request.',
        fields: [
          { label: 'Your photo', kind: 'photo', error: filled('Add a photo from your phone or computer. It stays in your browser.') },
          { label: 'Alternative text: what is in the picture?', error: words(4, 'Describe the picture in at least four words.'), example: 'A blue cup on a wooden table by the window' },
          {
            label: 'Your post',
            kind: 'area',
            error(value) {
              if (countSentences(value) !== 3) return 'Write exactly three sentences.';
              return /\b(write|send|message|order|visit|book|call|come|try|tell|share)\b/i.test(toEnglish(value)) ? '' : 'End with one request, such as “Send us a message”.';
            },
            example: 'You can start your morning with a cup that keeps coffee warm. It holds 300 ml and fits in every bag. Send us a message to order yours.'
          }
        ],
        done: 'Daylight, a description and one request: this post is ready to publish.'
      },
      3: {
        type: 'sheet',
        brief: 'A post reached 800 people and got 40 reactions. Calculate the engagement rate in percent with a formula.',
        rows: [['Reach', 800], ['Reactions', 40], ['Engagement rate (%)', '']],
        open: ['B3'],
        checks: [{ label: 'The engagement rate', cells: { B3: 5 } }],
        hint: 'Rate = reactions / reach × 100.',
        done: 'Out of every 100 people who saw the post, 5 reacted.',
        solution: { B3: '=B2/B1*100' }
      },
      4: {
        type: 'form',
        brief: 'Write a one-page agreement for an imaginary bakery.',
        fields: [
          { label: 'Goal: what should people do? Use a number.', error: (value) => (hasNumber(value) && minWords(4).test(value) ? '' : 'A goal you can measure needs a number, for example “ten more cake orders”, written as 10.'), example: '10 more cake orders a month through messages' },
          { label: 'Audience: who are they, and where do they live?', error: (value) => (/\beveryone\b/i.test(toEnglish(value)) ? 'A post for everyone usually reaches no one. Be more specific.' : words(5, 'Use at least five words.')(value)), example: 'Parents from the neighborhood who plan birthday parties' },
          { label: 'Limits: what may you never post?', error: words(3, 'Name at least one thing.'), example: 'Photos of children without permission from a parent' },
          { label: 'Approval: who says yes, and by when?', error: matches(/(\d|day|hour|monday|tuesday|wednesday|thursday|friday)/i, 'Say who approves the posts and by when.'), example: 'The owner approves the posts by Friday noon' },
          { label: 'Access: how do you get into the page?', error: (value) => (/password/i.test(toEnglish(value)) && !/(no|not|never|without)/i.test(toEnglish(value)) ? 'Never ask for the password. The owner can add you as an editor.' : matches(/(editor|role|add|invite)/i, 'The owner should add you as an editor.')(value)), example: 'The owner adds me as an editor and stays the owner' }
        ],
        done: 'You now have five answers that prevent most arguments with a client.'
      },
      5: {
        type: 'form',
        brief: 'Find a public complaint on the page of a local business and paste it here without the person’s surname. If you do not find one, use this one: “I ordered a birthday cake, and they wrote the wrong name on it. My son cried.” Write the reply you would have posted.',
        fields: [
          { label: 'The complaint', kind: 'area', error: words(5, 'Paste or type the complaint.'), example: 'I ordered a birthday cake, and they wrote the wrong name on it. My son cried.' },
          {
            label: 'Your public reply',
            kind: 'area',
            error(value) {
              if (!/thank/i.test(toEnglish(value))) return 'Start by thanking the person for telling you.';
              if (!/(sorry|apologi[sz]e)/i.test(toEnglish(value))) return 'Apologize for the experience.';
              if (!/(message|inbox|private|call us|write to us)/i.test(toEnglish(value))) return 'Move the details to private messages.';
              return /(your fault|you should have|not true|impossible|you are wrong)/i.test(toEnglish(value)) ? 'Do not argue in public.' : '';
            },
            example: 'Thank you for telling us. We are very sorry about the name on the cake and that your son was sad. Please send us a message with your order number, and we will make it right today.'
          }
        ],
        done: 'Thank, apologize, move the details to messages. Everyone who reads it sees how you treat customers.'
      },
      6: {
        type: 'sheet',
        brief: 'An ad cost 60 KM and brought 120 clicks and 10 orders. Calculate the cost per click and the cost per order with formulas.',
        rows: [['Cost of the ad (KM)', 60], ['Clicks', 120], ['Orders', 10], ['Cost per click', ''], ['Cost per order', '']],
        open: ['B4', 'B5'],
        checks: [
          { label: 'The cost per click', cells: { B4: 0.5 } },
          { label: 'The cost per order', cells: { B5: 6 } }
        ],
        hint: 'Divide the cost by the number of clicks, and then by the number of orders.',
        done: 'The ad pays off only if one order brings more than 6 KM of profit.',
        solution: { B4: '=B1/B2', B5: '=B1/B3' }
      }
    },

    // =====================================================================
    warehouse: {
      0: {
        type: 'sheet',
        brief: 'You are unpacking your shopping. Count what is in the bag, write it in column C, and calculate the difference (bag minus receipt) in column D. Use your own shopping and receipt if you have them.',
        notes: ['In the bag: milk, apple, bread, milk, eggs (box), apple, yogurt, apple, milk, yogurt, apple, yogurt, bread, apple'],
        rows: [
          ['Item', 'Receipt', 'In the bag', 'Difference'],
          ['Milk', 4, '', ''],
          ['Apples', 5, '', ''],
          ['Bread', 2, '', ''],
          ['Yogurt', 2, '', ''],
          ['Eggs (box)', 1, '', '']
        ],
        open: ['A', 'B', 'C', 'D'].flatMap((column) => range(column, 2, 6)),
        copyDown: [{ from: 'D2', to: 'D6' }],
        checks: [
          { label: 'You counted every item', test: areNumbers(range('C', 2, 6)) },
          {
            label: 'Your count is right',
            test(sheet) {
              const isExample = ['Milk', 'Apples', 'Bread', 'Yogurt', 'Eggs (box)'].every((name, index) => sheet.typed(`A${index + 2}`) === app.i18n.t(name));
              // We cannot check the user's own shopping, only the bag from the example.
              return !isExample || [3, 5, 2, 3, 1].every((count, index) => sheet.value(`C${index + 2}`) === count);
            }
          },
          { label: 'Column D calculates the difference', test: (sheet) => [2, 3, 4, 5, 6].every((row) => usesFormula(`D${row}`, /C\d/i)(sheet) && sameAs(`D${row}`, `=C${row}-B${row}`)(sheet)) }
        ],
        hint: 'Go through the bag once for each item. D2 is =C2-B2.',
        done: 'One milk is missing, and there is one yogurt too many. At work, you would write both on the delivery note while the driver is still there.',
        solution: { C2: '3', C3: '5', C4: '2', C5: '3', C6: '1', D2: '=C2-B2' }
      },
      1: {
        type: 'form',
        brief: 'Look in your pantry or fridge. Enter three foods with the date when they expire. Which one should be used first?',
        fields: [
          ...[1, 2, 3].flatMap((number) => [
            { label: `Food ${number}`, error: filled('Enter the name.'), example: ['Milk', 'Rice', 'Yogurt'][number - 1] },
            { label: `Food ${number}: expires on`, kind: 'date', error: filled('Enter the date on the package.'), example: ['2027-01-10', '2027-08-01', '2027-01-04'][number - 1] }
          ]),
          {
            label: 'Which one goes to the front of the shelf?',
            kind: 'select',
            options: ['Food 1', 'Food 2', 'Food 3'],
            error(value, values) {
              const dates = [values[1], values[3], values[5]];
              if (value === '' || dates.some((date) => !date)) return 'Enter all the dates, then choose one.';
              return dates[value] === [...dates].sort()[0] ? '' : 'Compare the dates again. What expires first leaves first.';
            },
            example: '2'
          },
          { label: 'I put it at the front', kind: 'tick', error: filled('Do it now, then tick the box.'), example: 'yes' }
        ],
        done: 'You just applied FEFO: first expired, first out.'
      },
      2: {
        type: 'sheet',
        brief: 'List what is on one shelf at home: item, location and quantity. Then count again and calculate the difference in E. You can do the second count now, or come back in seven days. Your table is saved.',
        rows: [['Item', 'Location', 'First count', 'Second count', 'Difference'], ...emptyRows(4, 5)],
        open: ['A', 'B', 'C', 'D', 'E'].flatMap((column) => range(column, 2, 5)),
        copyDown: [{ from: 'E2', to: 'E5' }],
        checks: [
          { label: 'Four items with a location', test: (sheet) => areTexts(range('A', 2, 5))(sheet) && range('B', 2, 5).every((cell) => sheet.typed(cell) !== '') },
          { label: 'The first count', test: areNumbers(range('C', 2, 5)) },
          { label: 'The second count', test: areNumbers(range('D', 2, 5)) },
          { label: 'Column E calculates the difference', test: (sheet) => [2, 3, 4, 5].every((row) => usesFormula(`E${row}`, /D\d/i)(sheet) && sameAs(`E${row}`, `=D${row}-C${row}`)(sheet)) }
        ],
        hint: 'E2 is =D2-C2, the second count minus the first. A location can be “Shelf 1, left”.',
        done: 'If something is missing, ask where it went before you change the number. That is what a warehouse does too.',
        solution: { A2: 'Coffee', B2: 'Shelf 1', C2: '3', D2: '2', A3: 'Rice', B3: 'Shelf 1', C3: '4', D3: '4', A4: 'Pasta', B4: 'Shelf 2', C4: '6', D4: '5', A5: 'Salt', B5: 'Shelf 2', C5: '1', D5: '1', E2: '=D2-C2' }
      },
      3: {
        type: 'form',
        brief: 'Look around the room you are in. Find one thing someone could trip over or get hurt by, remove it, and report it like a near miss at work.',
        fields: [
          { label: 'What did you find, and where?', error: words(3, 'Say what it is and where it is.'), example: 'A cable across the door' },
          { label: 'What could have happened?', error: words(3, 'Describe what could happen to someone.'), example: 'Someone could trip and fall' },
          { label: 'What did you do about it?', error: words(3, 'Describe what you did.'), example: 'I moved the cable behind the table' },
          { label: 'The danger is gone', kind: 'tick', error: filled('Remove it, then tick the box.'), example: 'yes' }
        ],
        done: 'You made the room safer and wrote your first near-miss report.'
      },
      5: {
        type: 'pick',
        brief: 'Pick these ten things from the kitchen. Take the right quantity from the shelves, then close the box. The app checks it like a colleague would. Then calculate your accuracy and correct any mistakes.',
        lines: [
          ['Black tea', 2], ['Sugar 1 kg', 1], ['Pasta, short', 3], ['Tomato sauce', 4], ['Rice 500 g', 2],
          ['Milk 1 l', 6], ['Olive oil', 1], ['Salt', 1], ['Beans, white', 3], ['Honey', 2]
        ],
        shelves: [
          'Black tea', 'Green tea', 'Sugar 1 kg', 'Powdered sugar', 'Pasta, long', 'Pasta, short', 'Tomato sauce',
          'Rice 500 g', 'Rice 1 kg', 'Milk 1 l', 'Olive oil', 'Salt', 'Beans, brown', 'Beans, white', 'Honey'
        ],
        hint: 'Similar names are next to each other. Accuracy = right lines / 10 × 100.'
      },
      6: {
        type: 'sheet',
        brief: 'Calculate the reorder point for coffee at your home. Write how much you use a day, how many days until you go shopping and a small reserve. Then write the formula.',
        rows: [['My coffee', 'Grams or cups'], ['Daily use', ''], ['Days until shopping', ''], ['Reserve', ''], ['Reorder point', '']],
        open: range('B', 2, 5),
        checks: [
          { label: 'Three numbers above zero', test: (sheet) => range('B', 2, 4).every((cell) => typeof sheet.value(cell) === 'number' && sheet.value(cell) > 0) },
          { label: 'B5 calculates the reorder point', test: (sheet) => usesFormula('B5', /B2/i)(sheet) && sameAs('B5', '=B2*B3+B4')(sheet) }
        ],
        hint: 'Reorder point = daily use × days + reserve.',
        done: 'When your coffee falls to this number, put it on the shopping list. Tea works the same way.',
        solution: { B2: '20', B3: '7', B4: '60', B5: '=B2*B3+B4' }
      }
    },

    // =====================================================================
    'cv-and-interview': {
      0: {
        type: 'write',
        brief: 'Write the profile for the top of your CV in two sentences: what you bring from your past work, and what job you are looking for.',
        label: 'Your profile',
        rows: 4,
        checks: [
          { label: 'Exactly two sentences', test: (text) => countSentences(text) === 2 },
          mentions('Your experience', '\\b(experience|years?|worked|work|skilled|trained)\\b'),
          mentions('The job you want', '\\b(looking for|want|seeking|would like|position|job)\\b'),
          minWords(15),
          maxWords(50)
        ],
        solution: 'I have six years of experience as a waiter, where I looked after 15 tables per shift and resolved complaints on my own. I am looking for a job in customer support.'
      },
      1: {
        type: 'form',
        brief: 'Take three duties from your last job and rewrite each one as a result, in one sentence. Use a number if you have one.',
        fields: [1, 2, 3].flatMap((number) => [
          { label: `Duty ${number}`, error: words(2, 'Write the duty the way you would normally say it.'), example: ['Served guests', 'Worked at the till', 'Trained new people'][number - 1] },
          {
            label: `Duty ${number} as a result`,
            error(value, values) {
              if (!minWords(5).test(value)) return 'Use at least five words: what you did, how much, and with what result.';
              if (/(responsible for|worked (as|at))/i.test(toEnglish(value))) return 'Start with what you did, for example “Handled” or “Trained”.';
              const isLast = number === 3;
              return isLast && ![values[1], values[3], value].some((text) => hasNumber(String(text))) ? 'Use a number in at least one of the three results.' : '';
            },
            example: ['Looked after 15 tables per shift', 'Handled up to 3,000 KM a day without differences', 'Trained four new colleagues in two years'][number - 1]
          }
        ]),
        done: 'Copy these three sentences into your CV. Use only numbers that you can explain.'
      },
      2: {
        type: 'speak',
        brief: 'Tell one example from your work out loud with the STAR method. Record yourself and listen to it. It must take two minutes or less.',
        prompts: ['Situation: where were you, and what was happening?', 'Task: what did you have to do?', 'Action: what exactly did you do?', 'Result: how did it end?'],
        min: 20,
        max: 120,
        times: 1,
        hint: 'Shorter than 20 seconds usually means that a part is missing. Longer than two minutes means too many details.',
        done: 'Listen to it once more. Can you hear all four parts?'
      },
      3: {
        type: 'write',
        brief: 'Write a thank-you message that you can adapt after every interview. Put square brackets where something changes, for example [name], [job] and [what I liked].',
        label: 'Your template',
        rows: 9,
        checks: [
          mentions('Thanks for the interview', '\\bthank'),
          { label: 'At least three different blanks in square brackets', test: (text) => new Set(text.toLowerCase().match(/\[[^\][]+\]/g) || []).size >= 3 },
          mentions('You are still interested', '\\b(look forward|looking forward|interested|glad|happy)\\b'),
          mentions('A polite ending', '\\b(regards|sincerely|best wishes)\\b'),
          maxWords(100)
        ],
        done: 'Copy it into your notes. After an interview, you only fill in the brackets, and it takes two minutes.',
        solution: 'Dear [name],\n\nThank you for the interview for the position of [job] today. I especially liked [what I liked]. After our talk, I am even more interested in the job.\n\nI look forward to your answer.\n\nKind regards,\n[my name and phone]'
      },
      4: {
        type: 'sheet',
        isWide: true,
        brief: 'Take one real job ad, for example from the Jobs page. Write what they ask for on the left and your proof on the right. Fill in at least four rows.',
        rows: [['They ask for', 'My proof'], ...emptyRows(5, 2)],
        open: [...range('A', 2, 6), ...range('B', 2, 6)],
        checks: [
          { label: 'Four things from the ad', test: areTexts(range('A', 2, 5)) },
          { label: 'A proof of at least four words for each', test: (sheet) => range('B', 2, 5).every((cell) => minWords(4).test(sheet.typed(cell))) },
          { label: 'At least one proof has a number', test: (sheet) => range('B', 2, 6).some((cell) => hasNumber(sheet.typed(cell))) }
        ],
        hint: 'If you have no proof for something, write what you are doing about it: “Taking an Excel course now”.',
        solution: { A2: 'Accuracy', B2: 'No differences at the till for a year', A3: 'Work with cash', B3: 'Handled 3,000 KM per shift', A4: 'English', B4: 'Served foreign guests every summer', A5: 'Excel', B5: 'Completed a course with a project' }
      },
      5: {
        type: 'write',
        brief: 'Write an application message for the ad from the previous lesson. Then read it aloud, and cut every sentence that would fit any job.',
        label: 'Your message',
        rows: 11,
        checks: [
          mentions('A greeting', '\\b(dear|hello|good (morning|afternoon|day))\\b'),
          mentions('Which job you are applying for', '\\b(apply|applying|application)\\b'),
          { label: 'At least one number as proof', test: hasNumber },
          mentions('When you are available or how to reach you', '(available|interview|phone|number|call|061|06\\d)'),
          avoids('No empty phrases, such as “hardworking” or “team player”', '(hardworking|hard-working|team player|communicative|highly motivated)'),
          minWords(40),
          maxWords(150)
        ],
        solution: 'Dear Ms. Hodzic,\n\nI am applying for the position of customer support agent. In six years as a waiter, I looked after 15 tables per shift and resolved complaints on my own. I have also completed a course in customer support.\n\nI would like to work for you because you train new colleagues. I can come to an interview any day after 2 p.m. My number is 061 000 000.\n\nKind regards,\nAmra Kovac'
      },
      6: {
        type: 'sheet',
        isWide: true,
        brief: 'Make your own table for tracking applications. Enter three jobs you could apply for this week. You can find some on the Jobs page.',
        rows: [['Company', 'Job', 'Send by', 'Contact', 'Next step'], ...emptyRows(3, 5)],
        open: ['A', 'B', 'C', 'D', 'E'].flatMap((column) => range(column, 2, 4)),
        checks: [
          { label: 'Three companies', test: areTexts(range('A', 2, 4)) },
          { label: 'Three jobs', test: areTexts(range('B', 2, 4)) },
          { label: 'A date for each', test: (sheet) => range('C', 2, 4).every((cell) => hasNumber(sheet.typed(cell))) },
          { label: 'The next step for each', test: (sheet) => range('E', 2, 4).every((cell) => minWords(2).test(sheet.typed(cell))) }
        ],
        hint: 'A next step says what you do: “adapt the CV” or “call on 13 March”. The contact can stay empty.',
        solution: { A2: 'Lipa Market', B2: 'Cashier', C2: '3 March', D2: 'Ms. Kovac', E2: 'adapt the CV', A3: 'Behar', B3: 'Support agent', C3: '4 March', E3: 'write the message', A4: 'Una Print', B4: 'Office assistant', C4: '5 March', E4: 'ask Lejla about them' }
      }
    },

    // =====================================================================
    'clear-communication': {
      0: {
        type: 'talk',
        brief: 'Your colleague has a problem. Ask two open questions before you give your own opinion.',
        person: 'Selma',
        steps: [
          { says: 'I have had enough. That machine is driving me crazy.', task: 'Your first open question', checks: openQuestion, sample: 'What happened with the machine?' },
          { says: 'It stopped three times this morning, and every time I had to start over.', task: 'Your second open question', checks: openQuestion, sample: 'When exactly does it stop?' },
          {
            says: 'Now that you ask… always when I put in the thick paper. The thin one is fine.',
            task: 'Now you may give your opinion or a suggestion',
            checks: [mentions('Use what she told you about the paper', '(paper|thick|thin)'), minWords(5)],
            sample: 'Maybe the setting is wrong for thick paper. Shall we look at it together?'
          }
        ],
        ending: 'You are right, I never changed the setting! Thanks for listening.',
        done: 'With an opinion at the start, you would never have heard about the thick paper. Try it in your next real conversation.'
      },
      1: {
        type: 'talk',
        brief: 'A new colleague asks you to explain one thing from your last job. Use no more than four sentences. Then check that he understood.',
        person: 'Dino, new colleague',
        steps: [
          {
            says: 'Hi! You did this job before. Can you explain one thing to me, step by step?',
            task: 'Explain it in no more than four sentences',
            checks: [
              { label: 'No more than four sentences', test: (text) => text !== '' && countSentences(text) <= 4 },
              minWords(15),
              mentions('Show the order with words such as first, then or after', '\\b(first|then|after|next|finally|when|before)\\b')
            ],
            sample: 'This is how you close the till. First, count the cash and write down the amount. Then compare it with the report. If there is a difference, call the manager before you leave.'
          },
          {
            says: 'OK, I think so…',
            task: 'Check that he understood, without asking “Is that clear?”',
            checks: [
              mentions('Ask what he will do, or ask him to repeat the steps', '(what|how|which|repeat|tell me|show me)'),
              avoids('A yes or no question does not show what he heard', '(is (that|it|this) clear|do you understand|did you understand|ok\\?)')
            ],
            sample: 'What will you do first?'
          }
        ],
        ending: 'First I… oh, wait. I would have forgotten the second step. Good that you asked!',
        done: 'His “I think so” hid a mistake. Your question found it.'
      },
      2: {
        type: 'form',
        brief: 'Think of something that bothers you at home or at work. Write it in the four steps.',
        fields: [
          { label: 'Situation: when and where?', error: words(2, 'Say when or where it was.'), example: 'Yesterday after lunch' },
          { label: 'What happened? Only what a camera would see.', error: (value) => (/\b(always|never|lazy|careless|selfish|stupid)\b/i.test(toEnglish(value)) ? 'Leave out words such as “always” or “lazy”. Describe one event.' : words(4, 'Describe it in at least four words.')(value)), example: 'the dishes stayed in the sink until the evening' },
          { label: 'Effect: what did it cause?', error: words(4, 'Say what it meant for you or others.'), example: 'I had to wash them before I could cook' },
          { label: 'Request: what would you like?', error: (value) => (/(please|could you|can you|i would like|let us)/i.test(toEnglish(value)) && minWords(3).test(value) ? '' : 'Ask for something concrete, for example “Please…” or “Could you…”.'), example: 'Please wash them right after lunch' }
        ],
        done: 'Read the four lines in a row, out loud. This is how you can say it today.'
      }
    },

    // =====================================================================
    'sales-conversations': {
      0: {
        type: 'form',
        brief: 'Choose one thing you own. Write down three features and turn each one into a benefit.',
        fields: [
          { label: 'The thing', error: filled('For example a backpack, a phone or a jacket.'), example: 'Backpack' },
          ...[1, 2, 3].flatMap((number) => [
            { label: `Feature ${number}: what does it have?`, error: filled('Name one feature.'), example: ['Waterproof fabric', 'A padded pocket', 'Weighs 600 grams'][number - 1] },
            {
              label: `Benefit ${number}: what does the customer get?`,
              error: (value) => (app.checks.mentions('', '\\b(you|your)\\b').test(value) && minWords(4).test(value) ? '' : 'Talk about the customer, with “you” or “your”, in at least four words.'),
              example: ['Your documents stay dry in the rain', 'Your laptop is safe if you drop the bag', 'You can carry it all day without pain'][number - 1]
            }
          ])
        ],
        done: 'Notice the difference: the feature describes the thing, and the benefit describes a better day.'
      },
      1: {
        type: 'talk',
        brief: 'You are selling a pen for 5 KM. A friend refuses three times. Answer each time with a question, not with pressure.',
        person: 'Friend',
        steps: [
          ['No, thanks. I have a pen.', 'What do you like about the one you have?'],
          ['It was cheap. Yours costs 5 KM, that is too much for a pen.', 'Compared to what? How often do you buy a new one?'],
          ['Every month, actually, they always dry out. But I still do not need this one.', 'What would a pen need to have so that you do not have to buy one every month?']
        ].map(([says, sample]) => ({
          says,
          checks: [
            mentions('Answer with a question', '\\?'),
            minWords(4),
            avoids('No pressure, and no lower price', '(you must|you have to buy|only today|last chance|discount|cheaper|buy it now)')
          ],
          sample
        })),
        ending: 'Hmm. One that lasts. Does yours? Then let me try it.',
        done: 'You did not convince him. Your questions helped him to find the reason himself.'
      },
      2: {
        type: 'talk',
        brief: 'Lead the whole conversation with someone who is buying shoes for a job where they stand all day. Write every sentence of the seller yourself.',
        person: 'Customer',
        steps: [
          { says: 'Hello.', task: 'Greet and ask what the shoes are for', checks: [mentions('A greeting', '\\b(hello|hi|good (morning|afternoon|day|evening)|welcome)\\b'), mentions('A question about the use', '(what|how|where)[\\s\\S]*\\?')], sample: 'Good afternoon! What will you use the shoes for?' },
          { says: 'For work. I am a cook, and I stand for ten hours. The floor is often wet.', task: 'Summarize what she needs', checks: [mentions('Standing for a long time', '(stand|hours|all day|comfortable|soft)'), mentions('The wet floor', '(wet|slip|water|dry|grip)'), mentions('Ask whether you understood', '\\?')], sample: 'So you need something soft for standing all day, with a sole that does not slip on a wet floor?' },
          { says: 'Yes, exactly.', task: 'Offer two options with prices and explain the difference', checks: [{ label: 'Two prices', test: (text) => (text.match(/\d+/g) || []).length >= 2 }, mentions('Let her choose with a question', '\\?')], sample: 'This pair has a thick sole with a very good grip, for 110 KM. That one is lighter and costs 75 KM, but it is not as soft. What matters more to you?' },
          { says: 'The soft ones. But they are quite expensive.', task: 'Answer the doubt', checks: [mentions('Connect the price with her needs', '(hours|day|back|feet|legs|slip|safe|wet|last|year|month|comfortable|soft)'), avoids('No pressure', '(only today|last chance|you must)')], sample: 'I understand. You wear them ten hours a day, so your feet and your back will feel the difference every evening.' },
          { says: 'That is true…', task: 'Suggest the next step', checks: [mentions('A simple question', '\\?'), mentions('Try on, pay or reserve', '(try|walk|till|take|reserve|size|wrap)')], sample: 'Would you like to try them on and walk around for a minute?' }
        ],
        ending: 'Oh, they feel great. I will take them!',
        done: 'Greet, ask, summarize, offer, answer the doubt, next step. You wrote all six parts yourself.'
      }
    },

    // =====================================================================
    planning: {
      0: {
        type: 'list',
        brief: 'Write down what you have to do this week, at least five tasks. Then put each one in a group.',
        itemName: 'Task',
        min: 5,
        max: 20,
        groups: ['Important, due soon', 'Important, not urgent', 'Urgent, less important', 'Neither'],
        example: ['Pay the electricity bill', 'Update my CV', 'Return the library book', 'Sort old photos', 'Call the employment office'],
        done: 'Start with the first group today. Then give every task in the second group a day in your calendar.'
      },
      1: {
        type: 'sheet',
        isWide: true,
        brief: 'Choose one large task you have been putting off, and write it in B1. Break it into at least four steps of an hour or less, and give each step a day.',
        rows: [['My task:', '', ''], ['Step', 'Minutes', 'Day'], ...emptyRows(6, 3)],
        open: ['B1', ...['A', 'B', 'C'].flatMap((column) => range(column, 3, 8))],
        checks: [
          { label: 'The task', test: (sheet) => minWords(2).test(sheet.typed('B1')) },
          { label: 'Four steps of at least two words', test: (sheet) => range('A', 3, 6).every((cell) => minWords(2).test(sheet.typed(cell))) },
          { label: 'No step is longer than 60 minutes', test: (sheet) => areNumbers(range('B', 3, 6))(sheet) && range('B', 3, 8).every((cell) => sheet.typed(cell) === '' || (sheet.value(cell) > 0 && sheet.value(cell) <= 60)) },
          { label: 'A day for each step', test: (sheet) => range('C', 3, 6).every((cell) => sheet.typed(cell) !== '') }
        ],
        hint: 'If a step takes longer than an hour, divide it into two.',
        done: 'You no longer have to start the large task. You only have to start the first step.',
        solution: { B1: 'Apply for a job', A3: 'Read the ad', B3: '15', C3: 'Monday', A4: 'Adapt the CV', B4: '60', C4: 'Tuesday', A5: 'Write the message', B5: '45', C5: 'Wednesday', A6: 'Check and send', B6: '20', C6: 'Thursday' }
      },
      2: {
        type: 'sheet',
        isWide: true,
        brief: 'Plan a family lunch for ten people backwards. Row 2 is the lunch itself. Below it, write what must be finished before, from the latest step to the earliest. For each step, write who does it and which step it waits for.',
        rows: [['Time', 'Step', 'Who', 'Waits for'], ['13:00', 'Lunch starts', 'Everyone', 'Table, food'], ...emptyRows(5, 4)],
        open: ['A', 'B', 'C', 'D'].flatMap((column) => range(column, 3, 7)),
        checks: [
          { label: 'Four steps with a time such as 10:30', test: (sheet) => range('A', 3, 6).every((cell) => /^\d{1,2}:\d{2}$/.test(sheet.typed(cell))) && range('B', 3, 6).every((cell) => minWords(2).test(sheet.typed(cell))) },
          {
            label: 'The times go backwards from 13:00',
            test(sheet) {
              const minutes = range('A', 2, 6).map((cell) => {
                const [hours, rest] = sheet.typed(cell).split(':').map(Number);
                return hours * 60 + rest;
              });
              return minutes.every((time, index) => index === 0 || time <= minutes[index - 1]);
            }
          },
          { label: 'A person for each step, not “someone”', test: (sheet) => range('C', 3, 6).every((cell) => sheet.typed(cell) !== '' && !/^(someone|somebody|anyone)$/i.test(toEnglish(sheet.typed(cell)))) },
          { label: 'At least two steps wait for another one', test: (sheet) => range('D', 3, 7).filter((cell) => sheet.typed(cell) !== '').length >= 2 }
        ],
        hint: 'Start with what happens right before lunch, for example setting the table at 12:30.',
        done: 'Look at column D. The steps that others wait for are the ones you check first in the morning.',
        solution: { A3: '12:30', B3: 'Set the table', C3: 'Dino', D3: 'Clean plates', A4: '10:30', B4: 'Roast in the oven', C4: 'Amra', D4: 'Meat, free oven', A5: '9:45', B5: 'Bake the cake', C5: 'Lejla', D5: 'Ingredients', A6: '8:00', B6: 'Buy the ingredients', C6: 'Emir' }
      }
    },

    // =====================================================================
    'calm-under-pressure': {
      0: {
        type: 'breathe',
        brief: 'Imagine you are in a hurry right now. Take one slow breath with the circle. Then name your next step and write down whether it helped.',
        done: 'It took ten seconds. You can do this at work without anyone noticing.'
      },
      1: {
        type: 'form',
        brief: 'Think of one stressful day at work. Answer the three questions in one sentence each. Only you can see this.',
        fields: [
          ['What happened?', 'Two colleagues were sick, and we had a full restaurant.'],
          ['What did I do well?', 'I told the guests honestly how long they would wait.'],
          ['What will I do differently?', 'I will ask for help earlier.']
        ].map(([label, example]) => ({
          label,
          error: (value) => (minWords(4).test(value) && countSentences(value) <= 1 ? '' : 'Write one sentence of at least four words.'),
          example
        })),
        done: 'Three short answers, and the day is finished. Stop here and do something nice.'
      },
      2: {
        type: 'speak',
        brief: 'Say the sentence about limits out loud three times, slowly and quietly, until it sounds natural. Record each time. A slow, calm voice needs at least four seconds.',
        prompts: ['“I want to help you. I can do that if we speak without insults.”'],
        min: 4,
        max: 15,
        times: 3,
        hint: 'If you are faster than four seconds, slow down and leave a short pause between the two sentences.',
        done: 'Your voice now knows the sentence. When someone shouts, you will not have to search for words.'
      }
    },

    // =====================================================================
    accuracy: {
      0: {
        type: 'sheet',
        brief: 'Take a shopping receipt and add it up yourself. Type the items and prices, or use this example. Write the total from the receipt in B7, your own total with a formula in B8, and the difference in B9.',
        rows: [
          ['Item', 'KM'],
          ['Bread', 3.6],
          ['Milk', 6.3],
          ['Cheese', 12.8],
          ['Coffee', 9.9],
          ['Eggs', 4],
          ['Printed on the receipt', 36.9],
          ['My total', ''],
          ['Difference', '']
        ],
        open: [...range('A', 2, 6), ...range('B', 2, 9)],
        checks: [
          { label: 'Prices for the items and the printed total', test: areNumbers(['B2', 'B3', 'B7']) },
          { label: 'B8 adds up the prices', test: (sheet) => usesFormula('B8', /B2/i)(sheet) && sameAs('B8', '=SUM(B2:B6)')(sheet) },
          { label: 'B9 calculates the difference', test: (sheet) => usesFormula('B9', /B8/i)(sheet) && (sameAs('B9', '=B7-B8')(sheet) || sameAs('B9', '=B8-B7')(sheet)) }
        ],
        hint: 'B8 is =SUM(B2:B6), and B9 is =B7-B8.',
        done: 'In the example, the printed total is 0.30 KM too high. It is a small amount, but at work such a difference must be explained.',
        solution: { B8: '=SUM(B2:B6)', B9: '=B7-B8' }
      },
      1: {
        type: 'list',
        brief: 'Write a checklist of five to seven steps for a job you do often. Then use it once: do the job, and tick off each step.',
        itemName: 'Step',
        min: 5,
        max: 7,
        example: ['Turn off the stove', 'Close the windows', 'Take the keys', 'Turn off the lights', 'Lock the door'],
        done: 'Was a step missing, or in the wrong place? Good checklists are corrected after the first use.'
      },
      2: {
        type: 'form',
        brief: 'Check this bill in rounds, like in the lesson: the calculation of every line, then the total, then the date and the name.',
        notes: [
          'Bill 317 for: Lipa Bakery Ltd. · Date: 30 February 2026',
          'Napkins: 20 × 1.50 = 30.00',
          'Cups: 100 × 0.30 = 30.00',
          'Boxes: 40 × 0.90 = 36.00',
          'Bags: 200 × 0.15 = 35.00',
          'Tape: 5 × 2.40 = 12.00',
          'Total: 143.00 · Please pay: Lipa Bakery Ltd.',
          'Your order was sent by: Lippa Bakery Ltd., 24 February 2026'
        ],
        fields: [
          { label: 'Round 1: which line is calculated wrong?', kind: 'select', options: ['Napkins', 'Cups', 'Boxes', 'Bags', 'Tape'], error: matches(/^3$/, 'Calculate every line again: quantity × price.'), example: '3' },
          { label: 'What is the right amount for that line?', kind: 'number', error: (value) => (Number(value) === 30 ? '' : 'Multiply the quantity by the price.'), example: '30' },
          { label: 'Round 2: what is the right total of the bill?', kind: 'number', error: (value) => (Number(value) === 138 ? '' : 'Add up all five lines with the corrected amount.'), example: '138' },
          { label: 'Round 3: what is wrong with the date?', error: matches(/(30|february|28|exist|no such|29)/i, 'Look at the day and the month. How many days does the month have?'), example: 'February does not have 30 days' },
          { label: 'Round 4: where is the name spelled wrong?', kind: 'select', options: ['In the first line', 'After “Please pay”', 'After “Your order was sent by”', 'Nowhere'], error: matches(/^2$/, 'Read the name letter by letter in all three places.'), example: '2' }
        ],
        done: 'Four rounds, four mistakes. If you had read the bill once from top to bottom, you would probably have missed the name.'
      }
    }
  };

  app.addTryTasks(tryTasks);
})(window.ReSkill);
