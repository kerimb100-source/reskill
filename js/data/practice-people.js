/**
 * DATA: lesson practice for the courses about people, goods and job search,
 * one per lesson, in the same order. Same format as practice-computer.js.
 *
 * In conversations, the first option is the right one. The app shows it in a different place each time.
 */
window.ReSkill = window.ReSkill || {};

(function (app) {
  'use strict';

  const { minWords, maxWords, mentions, avoids } = app.checks;

  const practice = {
    // =====================================================================
    'customer-support': [
      {
        type: 'chat',
        brief: 'A customer calls the phone shop. Follow the order from the lesson: greet, listen, check that you understood, solve, confirm.',
        person: 'Mrs. Petrović',
        steps: [
          {
            says: 'Hello, I got my package today, but something is wrong with it.',
            options: [
              ['Good morning, thank you for calling. What exactly is wrong?', ''],
              ['I will send you a new one right away.', 'You do not know the problem yet. She says: “A new what?”'],
              ['Packages are handled by the courier, not by us.', 'She feels turned away before she has even explained the problem.']
            ]
          },
          {
            says: 'The phone is here, but I cannot charge it. There is nothing in the box to charge it with.',
            options: [
              ['If I understood correctly, the phone arrived but the charger is missing?', ''],
              ['So the phone is broken?', 'She says: “No, I did not say that.” Repeat only what she told you.'],
              ['Did you look properly?', 'She is offended. The question sounds as if it were her fault.']
            ]
          },
          {
            says: 'Yes, exactly.',
            options: [
              ['I am ordering a charger for you now. It takes a moment, please stay on the line.', ''],
              ['OK.', 'Silence. She does not know whether you are doing anything.'],
              ['You can buy one in any shop.', 'She paid for a charger. This does not solve her problem.']
            ]
          },
          {
            says: 'All right, I am waiting.',
            options: [
              ['The charger will arrive on Thursday, free of charge. Can I help you with anything else?', ''],
              ['Done. Goodbye.', 'She does not know when it arrives or whether she has to pay.']
            ]
          }
        ],
        ending: 'No, that is all. Thank you, you were very kind!',
        done: 'The sentence “If I understood correctly…” took five seconds and kept you from solving the wrong problem.'
      },
      {
        type: 'chat',
        brief: 'Mr. Delić is angry. Acknowledge how he feels, then offer what you can really do.',
        person: 'Mr. Delić',
        steps: [
          {
            says: 'This is the third time I am calling! Nobody there knows how to do their job!',
            options: [
              ['I understand that calling a third time is frustrating. I will take care of it now. What happened?', ''],
              ['Please calm down.', 'He gets louder: “Do not tell me to calm down!”'],
              ['I was not here the last two times.', 'He says: “I do not care who was there!” You defended yourself and did not help him.']
            ]
          },
          {
            says: 'My washing machine was supposed to be repaired on Monday. Nobody came, and nobody called.',
            options: [
              ['I am sorry that you waited for nothing. I will call the technician now and find out the first free time.', ''],
              ['The technician will surely come today.', 'You do not know that. If he does not come, there will be a fourth call.'],
              ['We have a lot of customers.', 'It may be true, but it sounds as if he were not important.']
            ]
          },
          {
            says: 'And when will I hear from you? Next week?',
            options: [
              ['I will call you by 3 p.m. today, even if I do not have the final time yet.', ''],
              ['As soon as possible.', 'He asks: “And when is that?” He has heard this twice already.']
            ]
          }
        ],
        ending: 'Fine. Until three, then. Thank you for at least telling me something concrete.',
        done: 'Now the most important part: at 3 p.m. you really call.'
      },
      {
        type: 'write',
        brief: 'Ms. Kovač writes: “My order 3315 is five days late. Where is it?” You know that the package was sent today and arrives on Friday. Reply in no more than six sentences.',
        label: 'Your reply',
        checks: [
          mentions('Greets Ms. Kovač by name', '(hello|dear|good (morning|afternoon|day))[^\\n]*kova[cč]'),
          mentions('Mentions the order number', '3315'),
          mentions('Says when it arrives', 'friday'),
          mentions('Apologizes for the delay', '(sorry|apologi[sz]e)'),
          { label: 'No more than six sentences', test: (text) => text.trim() !== '' && (text.match(/[.!?](\s|$)/g) || []).length <= 7 },
          minWords(20)
        ],
        hint: 'Answer her question in the first sentence, then say what happens next. “Ms.” does not count as a sentence.',
        solution: 'Dear Ms. Kovač,\n\nYour order 3315 was sent today and will arrive on Friday. I am sorry that you had to wait five days longer than we promised. You will get a text message on the morning of the delivery. If the package does not arrive by Friday evening, reply to this email and I will call the courier myself.\n\nKind regards,\nAmra Hodzic'
      },
      {
        type: 'order',
        brief: 'Five tickets are waiting. Put them in order, with the most urgent at the top.',
        items: [
          'Nobody can pay in the online shop',
          'One company cannot log in and cannot work',
          'A customer got the wrong color and needs the item next week',
          'A customer asks about the opening hours for the holidays',
          'A customer suggests a new color for the logo'
        ],
        hint: 'How many people are affected, and does it completely stop someone’s work?'
      },
      {
        type: 'write',
        brief: 'Your shift ends. The payment page is still slow, and the technicians are working on it. You promised to call Mr. Hadžić by 10 a.m. tomorrow. Ticket 88 waits for a photo from the customer. Write the handover for Lejla, who takes over.',
        label: 'Your handover note',
        checks: [
          mentions('The open problem with payments', 'payment'),
          mentions('The promise to Mr. Hadžić', 'had[zž]i[cć]'),
          mentions('The time of the promise', '\\b10(:00)?\\b'),
          mentions('Ticket 88 and what it waits for', '88[\\s\\S]*photo|photo[\\s\\S]*88'),
          mentions('Who takes over', 'lejla'),
          avoids('Facts only, no opinions about customers', '(annoying|difficult|rude|stupid|boring)')
        ],
        solution: 'Handover for Lejla:\n1. Open: the payment page is slow. The technicians are working on it.\n2. Promise: call Mr. Hadžić by 10 a.m. tomorrow about his order.\n3. Waiting: ticket 88, the customer has to send a photo of the damage.'
      },
      {
        type: 'chat',
        brief: 'A customer says that the internet is not working. Find the cause with questions from general to specific.',
        person: 'Mr. Babić',
        steps: [
          {
            says: 'My internet is not working!',
            options: [
              ['Let us check it together. Does it fail on all devices, or only on one?', ''],
              ['I will send a technician.', 'The technician comes in three days and finds out that one device had a wrong setting.'],
              ['Did you pay the bill?', 'He is offended, and you still know nothing about the problem.']
            ]
          },
          {
            says: 'Wait… My phone works. Only the laptop does not.',
            options: [
              ['So the connection is fine, and the problem is in the laptop. When did it last work, and what has changed since?', ''],
              ['Then restart the router, the phone and the laptop.', 'If it works after three changes, you will not know which one helped. The phone also shows that the router is fine.'],
              ['Then buy a new laptop.', 'That is an expensive guess.']
            ]
          },
          {
            says: 'It worked yesterday. My son was playing on it last night.',
            options: [
              ['Please look at the bottom right of the screen. Do you see a small airplane or a Wi-Fi symbol?', ''],
              ['Open Settings, go to Network, turn off airplane mode, choose your Wi-Fi and enter the password.', 'Too much at once. He asks: “Open what?” Give one step and wait.'],
              ['Children always break something.', 'It does not help, and it can insult him.']
            ]
          },
          {
            says: 'There is a small airplane.',
            options: [
              ['Airplane mode is on. Please click the airplane once. What do you see now?', ''],
              ['Oh, that is easy.', 'It may be easy for you. He still does not know what to do.']
            ]
          }
        ],
        ending: 'The Wi-Fi is back, and the page is opening! Thank you!',
        done: 'With the first question, you ruled out half of the possible causes.'
      },
      {
        type: 'write',
        brief: 'Mr. Tomić wants his money back for headphones he bought 90 days ago. The limit for a return is 30 days, but the two-year warranty still covers a repair. Write a clear and polite no.',
        label: 'Your reply',
        checks: [
          mentions('Greets Mr. Tomić', 'tomi[cć]'),
          mentions('Says no clearly', '(cannot|can not|can\'t|unable|not possible)'),
          mentions('Gives the reason: 30 days', '30\\s*days'),
          mentions('Offers a repair', '(repair|warranty)'),
          mentions('Ends with a question or the next step', '(\\?|please (send|bring|reply|write|call))'),
          minWords(25)
        ],
        hint: 'No, the reason, what is possible, and what he should do next.',
        solution: 'Dear Mr. Tomić,\n\nI cannot refund the headphones, because returns are possible for 30 days and you bought them 90 days ago. They are still under warranty, so I can offer you a free repair. Would you like me to send you a label for the package?\n\nKind regards,\nAmra Hodzic'
      }
    ],

    // =====================================================================
    'social-media': [
      {
        type: 'match',
        brief: 'A hair salon has three typical customers. Which message is for whom?',
        groups: ['Lejla, 34, works until 5 p.m.', 'Dino, 20, a student', 'Mrs. Marić, 68'],
        items: [
          ['Book online, even at midnight', 0],
          ['20% off with a student card', 1],
          ['Call us, and we will find a quiet morning time for you', 2],
          ['Open until 8 p.m. on Thursdays', 0],
          ['The entrance has no stairs, and there is a seat by the door', 2],
          ['A quick haircut between two lectures', 1]
        ],
        hint: 'What problem does each person have: time, money or comfort?'
      },
      {
        type: 'match',
        brief: 'The bakery posts three times a week. Put six ideas in the plan for two weeks.',
        groups: ['Monday: a tip', 'Wednesday: a product', 'Friday: behind the scenes'],
        items: [
          ['How to keep bread fresh for three days', 0],
          ['Our baker Emir starts work at 3 a.m.', 2],
          ['New: corn bread with seeds, 3 KM', 1],
          ['A video of how we decorate a wedding cake', 2],
          ['What to do with yesterday’s bread', 0],
          ['Apple cake is back until the end of October', 1]
        ],
        done: 'You now have two weeks of posts. You can write and photograph all of them in one afternoon.'
      },
      {
        type: 'write',
        brief: 'The bakery starts taking cake orders through messages, and pickup is possible until 8 p.m. Write a post of about three sentences.',
        label: 'Your post',
        rows: 5,
        checks: [
          avoids('Does not start with the name of the company', '^\\s*(our|we|lipa)\\b'),
          mentions('Mentions cakes', 'cake'),
          mentions('Says until when pickup is possible', '\\b(8|20)(:00)?\\b'),
          mentions('Has a request, such as write or order', '\\b(write|send|message|order|visit|book)\\b'),
          maxWords(50)
        ],
        hint: 'Start with what the customer gets, for example “You can…”.',
        solution: 'You can order a birthday cake from your couch. Pick it up after work, any day until 8 p.m. Send us a message with the date and the flavor.'
      },
      {
        type: 'sheet',
        brief: 'Compare four posts. In D2, calculate the engagement rate in percent, and copy the formula down. In B7, find the highest rate with MAX.',
        rows: [
          ['Post', 'Reach', 'Reactions', 'Rate (%)'],
          ['Bread tip', 800, 40, ''],
          ['Price list', 1500, 30, ''],
          ['Baker at 3 a.m.', 600, 54, ''],
          ['Holiday hours', 1000, 25, ''],
          ['', '', '', ''],
          ['Best rate', '', '', '']
        ],
        open: ['D2', 'D3', 'D4', 'D5', 'B7'],
        copyDown: [{ from: 'D2', to: 'D5' }],
        checks: [
          { label: 'The rate of the first post', cells: { D2: 5 } },
          { label: 'The rates of the other posts', cells: { D3: 2, D4: 9, D5: 2.5 } },
          { label: 'The best rate with MAX', cells: { B7: 9 }, uses: /MAX\(/i }
        ],
        hint: 'Engagement rate = reactions / reach × 100. In a spreadsheet, × is written as *.',
        done: 'The post with the smallest reach was the most interesting to the people who saw it. Show more of the people behind the shop.',
        solution: { D2: '=C2/B2*100', B7: '=MAX(D2:D5)' }
      },
      {
        type: 'spot',
        brief: 'A colleague wrote this agreement with a client. Select every line that will cause trouble.',
        lines: [
          ['Goal: ten more cake orders a month through messages'],
          ['Audience: everyone', 'A post for everyone usually reaches no one.'],
          ['Limits: no photos of children without permission'],
          ['Approval: someone will look at the posts', 'It does not say who or by when.'],
          ['Access: the client sends us the password by email', 'The client should add you as an editor and stay the owner.'],
          ['Report: one page on the first Monday of the month']
        ],
        hint: 'Look for a line without a person, a line that is too general and a line that is not safe.'
      },
      {
        type: 'chat',
        brief: 'You manage the bakery’s page. Reply to the comments under today’s post. Everyone can see them.',
        person: 'Comments',
        steps: [
          {
            says: 'Sara: “How much is the apple cake?”',
            options: [
              ['Hello Sara! A slice is 4.50 KM, and a whole cake is 36 KM. You can order in a message.', ''],
              ['Check the price list.', 'Sara does not come back. Three other people who wanted to know the price also give up.'],
              ['Sent you a message!', 'Only Sara sees the price. Everyone else who wanted to know has to ask again.']
            ]
          },
          {
            says: 'Adnan: “I ordered bread and got yesterday’s. Shame on you!”',
            options: [
              ['Thank you for telling us, Adnan. We are sorry about the bread. Please send us a message with the time of your visit, and we will make it right.', ''],
              ['That is impossible, we bake every day.', 'Adnan posts a photo. Now 40 people are reading the argument.'],
              ['Delete the comment.', 'Adnan has a screenshot. His next post is about how you delete criticism.']
            ]
          },
          {
            says: 'A stranger posts the home address and phone number of your colleague.',
            options: [
              ['Remove the comment and tell the owner.', ''],
              ['Leave it, because deleting comments is wrong.', 'Criticism stays, but private data must be removed at once.'],
              ['Reply: “Please do not do that.”', 'The address stays visible to everyone.']
            ]
          }
        ],
        ending: 'All comments are answered.',
        done: 'You answered in public what everyone may know, moved the complaint to messages and removed only what was harmful.'
      },
      {
        type: 'sheet',
        brief: 'You tested two ads. Use formulas for the cost per click, the cost per order and the profit after paying for the ad. One order brings the bakery 8 KM of profit.',
        rows: [
          ['', 'Photo of the cake', 'Photo of the baker'],
          ['Cost (KM)', 60, 60],
          ['Clicks', 200, 120],
          ['Orders', 6, 12],
          ['Cost per click', '', ''],
          ['Cost per order', '', ''],
          ['Profit after the ad', '', '']
        ],
        open: ['B5', 'C5', 'B6', 'C6', 'B7', 'C7'],
        checks: [
          { label: 'Cost per click', cells: { B5: 0.3, C5: 0.5 } },
          { label: 'Cost per order', cells: { B6: 10, C6: 5 } },
          { label: 'Profit after the ad', cells: { B7: -12, C7: 36 } }
        ],
        hint: 'Profit after the ad = orders × 8 − cost.',
        done: 'The ad with the cheaper clicks lost 12 KM. The one with the more expensive clicks earned 36 KM. Always look at orders, not at clicks.',
        solution: { B5: '=B2/B3', C5: '=C2/C3', B6: '=B2/B4', C6: '=C2/C4', B7: '=B4*8-B2', C7: '=C4*8-C2' }
      }
    ],

    // =====================================================================
    warehouse: [
      {
        type: 'spot',
        brief: 'A delivery has arrived. Compare what the delivery note says with what you counted, and select every line that does not match.',
        lines: [
          ['Coffee 500 g: note 20, counted 20'],
          ['Tea, green: note 15, counted 13', 'Two boxes are missing.'],
          ['Sugar 1 kg: note 40, counted 40'],
          ['Milk 1 l, 3.2% fat: note 24, counted 24 with 0.5% fat', 'The quantity is right, but it is the wrong product.'],
          ['Cups, white: note 12, counted 14', 'Two too many is also a difference that must be recorded.'],
          ['Spoons: note 50, counted 50']
        ],
        hint: 'Compare the product too, not only the number. Too many is also a difference.'
      },
      {
        type: 'order',
        brief: 'It is 2 March 2026. Put the boxes of yogurt in the order in which they should leave the warehouse (FEFO).',
        items: [
          'Received 1 March, expires 9 March',
          'Received 20 February, expires 12 March',
          'Received 25 February, expires 15 March',
          'Received 27 February, expires 21 March',
          'Received 18 February, expires 30 March'
        ],
        hint: 'For food, look at the date when it expires, not at the date when it arrived.',
        done: 'With FIFO, the box from 18 February would have left first, and the one that expires on 9 March would have been thrown away.'
      },
      {
        type: 'sheet',
        brief: 'You counted one shelf. Calculate the difference (shelf minus system) in D2 and copy it down. In E2, write a formula that shows Check if there is a difference and OK if there is none, and copy it down.',
        rows: [
          ['Item', 'System', 'Shelf', 'Difference', 'Status'],
          ['Coffee', 120, 117, '', ''],
          ['Tea', 45, 45, '', ''],
          ['Sugar', 60, 62, '', ''],
          ['Cups', 200, 200, '', '']
        ],
        open: ['D2', 'D3', 'D4', 'D5', 'E2', 'E3', 'E4', 'E5'],
        copyDown: [{ from: 'D2', to: 'D5' }, { from: 'E2', to: 'E5' }],
        checks: [
          { label: 'The differences', cells: { D2: -3, D3: 0, D4: 2, D5: 0 } },
          { label: 'Coffee and sugar show Check', cells: { E2: 'Check', E4: 'Check' }, uses: /IF\(/i },
          { label: 'Tea and cups show OK', cells: { E3: 'OK', E5: 'OK' }, uses: /IF\(/i }
        ],
        hint: 'For the status, use =IF(D2=0,"OK","Check").',
        solution: { D2: '=C2-B2', E2: '=IF(D2=0,"OK","Check")' }
      },
      {
        type: 'spot',
        brief: 'You walk through the warehouse at the start of your shift. Select everything that is dangerous.',
        lines: [
          ['Pallets are stacked in front of the emergency exit.', 'Exits must always be clear.'],
          ['The aisle A is swept and empty.'],
          ['A new colleague without a licence is driving the forklift.', 'Only a trained and authorized person may drive it.'],
          ['There is oil on the floor. Everyone walks around it.', 'It must be marked, reported and cleaned.'],
          ['Two people are carrying a heavy box together.'],
          ['A box almost fell yesterday. Nobody reported it, because nothing happened.', 'A near miss must be reported before someone is hurt.'],
          ['All workers are wearing safety shoes.']
        ]
      },
      {
        type: 'write',
        brief: 'Today is 5 May. A delivery arrived with note 5120: 5 of 50 boxes of paper are wet. You took photos, and the driver signed. The wet boxes are in zone D-02. Write the damage report.',
        label: 'Your report',
        rows: 5,
        checks: [
          mentions('The date', '\\b5\\.?\\s*(may|5\\b)|may\\s*5'),
          mentions('The number of the delivery note', '5120'),
          mentions('How many boxes of how many', '\\b(5|five)\\s*(out\\s*)?of\\s*(the\\s*)?50'),
          mentions('What is wrong', '(wet|water)'),
          mentions('The proof: photos and signature', 'photo[\\s\\S]*sign|sign[\\s\\S]*photo'),
          mentions('Where the goods are now', 'D-?02'),
          avoids('No guesses about who is to blame', '(careless|fault|blame|stupid)')
        ],
        solution: '5 May, note 5120: 5 of 50 boxes of paper are wet.\nPhotos taken, driver signed.\nThe damaged boxes are in zone D-02.'
      },
      {
        type: 'spot',
        brief: 'Your pick list says: 1) A-03-2, code 4417, blue pens. 2) A-05-1, code 4471, paper A4. 3) B-01-3, code 2208, tape 50 mm. Select the three shelves you take the goods from. Be careful, similar goods are close to each other.',
        lines: [
          ['A-03-2 · code 4417 · pens, blue', 'Line 1 of the list.'],
          ['A-03-3 · code 4471 · pens, black'],
          ['A-05-1 · code 4471 · paper A4', 'Line 2 of the list.'],
          ['A-05-2 · code 4477 · paper A3'],
          ['B-01-3 · code 2208 · tape 50 mm', 'Line 3 of the list.'],
          ['B-01-3 · code 2280 · tape 25 mm']
        ],
        hint: 'All three must match: the location, the code and the description.',
        done: 'One shelf even had a wrong code on its label: 4471 on the black pens. You would report that.'
      },
      {
        type: 'sheet',
        brief: 'Calculate the reorder point in E2 and copy it down. In F2, write a formula that shows Order if the stock is at or below the reorder point, and OK if it is not. Copy that down too.',
        rows: [
          ['Item', 'Daily use', 'Delivery days', 'Reserve', 'Reorder point', 'Order now?', 'Stock'],
          ['Flour', 10, 5, 20, '', '', 65],
          ['Sugar', 4, 5, 10, '', '', 48],
          ['Oil', 6, 3, 12, '', '', 30],
          ['Salt', 1, 10, 5, '', '', 22]
        ],
        open: ['E2', 'E3', 'E4', 'E5', 'F2', 'F3', 'F4', 'F5'],
        copyDown: [{ from: 'E2', to: 'E5' }, { from: 'F2', to: 'F5' }],
        checks: [
          { label: 'The reorder points', cells: { E2: 70, E3: 30, E4: 30, E5: 15 } },
          { label: 'Flour and oil show Order', cells: { F2: 'Order', F4: 'Order' }, uses: /IF\(/i },
          { label: 'Sugar and salt show OK', cells: { F3: 'OK', F5: 'OK' }, uses: /IF\(/i }
        ],
        hint: 'Reorder point = daily use × delivery days + reserve. “At or below” is written as <=.',
        done: 'There are 30 pieces of oil, exactly the reorder point. If you wait one more day, you start using the reserve.',
        solution: { E2: '=B2*C2+D2', F2: '=IF(G2<=E2,"Order","OK")' }
      }
    ],

    // =====================================================================
    'cv-and-interview': [
      {
        type: 'order',
        brief: 'Put the parts of a CV in the right order, from the top of the page to the bottom.',
        items: [
          'Amra Hodžić, 061 000 000, amra.hodzic@example.com',
          'Profile: a waiter with eight years of experience who is looking for a job in customer support',
          'Skills: resolving complaints, English, Excel',
          'Experience: Restaurant Behar, 2020–2026',
          'Experience: Café Central, 2018–2020',
          'Education and courses: ReSkill, Customer support'
        ],
        hint: 'Who you are and what you can do comes first. Work experience starts with the newest job.'
      },
      {
        type: 'write',
        brief: 'Three duties from an old CV: “served guests”, “worked at the till”, “trained new people”. Rewrite them as three results, each on its own line, starting with a verb and with at least two numbers in total.',
        label: 'Three results',
        rows: 5,
        checks: [
          { label: 'Three lines', test: (text) => text.split('\n').filter((line) => line.trim() !== '').length === 3 },
          { label: 'Every line has at least five words', test: (text) => text.trim() !== '' && text.split('\n').filter((line) => line.trim() !== '').every((line) => line.trim().split(/\s+/).length >= 5) },
          { label: 'At least two numbers', test: (text) => (text.match(/\d[\d.,]*/g) || []).length >= 2 },
          mentions('Uses strong verbs, such as handled, trained, resolved', '\\b(handled|trained|resolved|managed|looked after|organi[sz]ed|led|improved|reduced|served|prepared|checked)\\b'),
          avoids('Does not say “was responsible for” or “worked as”', '(responsible for|worked (as|at))')
        ],
        hint: 'Ask: how many, how often, and with what result?',
        done: 'In your own CV, use only numbers that are true and that you can explain.',
        solution: 'Looked after 15 tables per shift and resolved complaints independently\nHandled up to 3,000 KM in cash a day with no differences\nTrained four new colleagues in two years'
      },
      {
        type: 'chat',
        brief: 'You are in an interview for customer support. Your last employer closed the plant.',
        person: 'Ms. Hodžić, employer',
        steps: [
          {
            says: 'Welcome! Why did you leave your last job?',
            options: [
              ['The plant closed in March. I used the time to learn Excel and the basics of customer support.', ''],
              ['The management ruined the company.', 'She writes something down. Criticism of a former employer makes her wonder what you will say about her.'],
              ['I would rather not talk about it.', 'She imagines something worse than the truth.']
            ]
          },
          {
            says: 'Can you tell me about a difficult situation at work?',
            options: [
              ['A machine stopped before a big delivery. I had to keep the order on time, so I moved two people to another line. We delivered the same day.', ''],
              ['I am good under pressure.', 'She asks for an example. A claim without a story does not stay in her memory.'],
              ['There was always something. Once a machine stopped, another time someone was sick, and then…', 'After two minutes, she does not know what you actually did.']
            ]
          },
          {
            says: 'Do you know our program for tickets?',
            options: [
              ['Not yet. I learned how tickets work in my course, and I would go through your guide in the first week.', ''],
              ['Yes, of course.', 'She asks which version you used. Now you have a problem.'],
              ['No.', 'It is honest, but it ends the conversation. Add how you would learn it.']
            ]
          },
          {
            says: 'Do you have any questions for me?',
            options: [
              ['Yes. What does the first week look like for a new colleague?', ''],
              ['No, everything is clear.', 'It sounds as if you were not really interested.'],
              ['What does your company do, actually?', 'You should have found that out the day before.']
            ]
          }
        ],
        ending: 'A good question! In the first week, you listen to calls with a colleague. We will let you know by Friday.',
        done: 'The second answer followed STAR: situation, task, action, result, in four short parts.'
      },
      {
        type: 'write',
        brief: 'You had an interview with Ms. Hodžić today for the job in customer support. You liked how they train new colleagues. Write a short thank-you message.',
        label: 'Your message',
        rows: 6,
        checks: [
          mentions('Greets Ms. Hodžić', 'hod[zž]i[cć]'),
          mentions('Thanks her for the interview', 'thank'),
          mentions('Names the job', 'customer support'),
          mentions('Mentions something from the conversation', '(train|new colleague|first week)'),
          maxWords(60)
        ],
        solution: 'Dear Ms. Hodžić,\n\nThank you for the interview for the job in customer support today. I especially liked how you train new colleagues, and I would be glad to join your team.\n\nKind regards,\nAmra Kovac'
      },
      {
        type: 'match',
        brief: 'An ad asks for three things. Match every sentence from the CV with what it proves.',
        groups: ['Accuracy with cash', 'Working with customers', 'Does not help here'],
        items: [
          ['Handled up to 3,000 KM per shift with no differences for a year', 0],
          ['Looked after 15 tables per shift', 1],
          ['Likes cooking and hiking', 2],
          ['Checked the daily report of two tills', 0],
          ['Resolved complaints without calling the manager', 1],
          ['Won a school race in 2009', 2]
        ],
        done: 'Now you know the order: proof for the ad goes to the top, and what does not help is left out.'
      },
      {
        type: 'spot',
        brief: 'Amra applies to Lipa Market for a job as a cashier. Select every sentence that she should remove or correct.',
        lines: [
          ['Dear Ms. Kovač,'],
          ['I am applying for the job of cashier at Bingo Shop.', 'It is the wrong company. This mistake ends many applications.'],
          ['I am hardworking, communicative and a team player.', 'Everyone writes that. An example would prove it.'],
          ['In six years as a waiter, I handled up to 3,000 KM a day with no differences.'],
          ['I need this job because I have loans.', 'It says what she needs, not what she brings.'],
          ['I would like to work for you because the shop is close to my home, so I can take early shifts.'],
          ['I can come to an interview any day after 2 p.m. My number is 061 000 000.']
        ],
        hint: 'Which sentence is wrong, which would fit any job, and which does not help the employer decide?'
      },
      {
        type: 'fields',
        brief: 'Today is 23 March. This is your table of applications. Use the filter and the sort to decide what to do today.',
        table: {
          head: ['Company', 'Job', 'Days since sent', 'Status'],
          filterColumn: 3,
          rows: [
            ['Lipa Market', 'Cashier', 12, 'No reply'],
            ['Behar', 'Support agent', 3, 'No reply'],
            ['Una Print', 'Office assistant', 15, 'Rejected'],
            ['Dom Invest', 'Receptionist', 9, 'Interview'],
            ['Vrelo', 'Warehouse worker', 6, 'No reply'],
            ['Astra', 'Office assistant', 20, 'Offer']
          ]
        },
        questions: [
          { label: 'How many companies have not replied yet?', answer: 3, hint: 'Filter the status “No reply”.' },
          { label: 'To which company do you send a polite question today?', options: ['Lipa Market', 'Behar', 'Vrelo', 'Una Print'], answer: 0, hint: 'You ask once, after about ten days without a reply.' },
          { label: 'Astra wants you to start tomorrow and sign the contract later. What do you do?', options: ['Start tomorrow', 'Ask for the contract first', 'Refuse the offer', 'Ask for more money and start'], answer: 1, hint: 'What does the lesson say about starting work without a contract?' }
        ]
      }
    ],

    // =====================================================================
    'clear-communication': [
      {
        type: 'match',
        brief: 'A colleague says that the delivery “was a disaster”. Which questions are open, and which are closed?',
        groups: ['Open: to understand', 'Closed: to confirm'],
        items: [
          ['What happened when the truck arrived?', 0],
          ['So two pallets were missing?', 1],
          ['How did the driver react?', 0],
          ['Did he sign the note?', 1],
          ['When did you notice it, and what did you do then?', 0],
          ['Is it solved now?', 1]
        ],
        done: 'Good conversations start with the first kind and end with the second.'
      },
      {
        type: 'order',
        brief: 'You tell a colleague about a late delivery. Start with the news, then say what to do, then give the reason. End by checking that you were understood.',
        items: [
          'The delivery is late. It arrives at 2 p.m., not at 10.',
          'Until then, please prepare the shelves in row B.',
          'The truck had a breakdown near Doboj.',
          'What will you do first?'
        ],
        hint: 'Which sentence does your colleague need to hear if there is time for only one?'
      },
      {
        type: 'write',
        brief: 'Your colleague Selma came 20 minutes late yesterday and the day before. You had to serve all the customers alone, and the queue reached the door. Give her feedback in four steps.',
        label: 'What you say to Selma',
        checks: [
          mentions('Situation: when it was', '(yesterday|two days|last two|morning|shift)'),
          mentions('What happened: 20 minutes', '(20|twenty) minutes'),
          mentions('Effect on you or the customers', '(alone|queue|customers|wait)'),
          mentions('A clear request', '(please|could you|can you|i would like you)'),
          avoids('No judgment of character', '\\b(always|never|lazy|careless|irresponsible)\\b')
        ],
        solution: 'Selma, yesterday and the day before, you came 20 minutes after the start of the shift. I was alone, and the queue reached the door. Please come on time, or call me by 7:30 if you will be late.'
      }
    ],

    // =====================================================================
    'sales-conversations': [
      {
        type: 'match',
        brief: 'What does the product have, and what does the customer get from it?',
        groups: ['Feature', 'Benefit'],
        items: [
          ['5,000 mAh battery', 0],
          ['Lasts a whole working day without charging', 1],
          ['Waterproof fabric', 0],
          ['Your documents stay dry in the rain', 1],
          ['1.2 kg', 0],
          ['Your shoulders do not hurt after an hour of walking', 1]
        ],
        done: 'Read them in pairs. Every feature has a benefit next to it, and the customer buys the second one.'
      },
      {
        type: 'chat',
        brief: 'A customer is looking at a vacuum cleaner for 240 KM. Answer his doubts without pressure.',
        person: 'Customer',
        steps: [
          {
            says: 'It is nice, but it is too expensive.',
            options: [
              ['I understand. What matters most to you in a vacuum cleaner?', ''],
              ['It is not expensive at all.', 'He feels that he has to defend himself, and he takes a step back.'],
              ['I will give you 20% off.', 'You lowered the price before you knew what the problem was.']
            ]
          },
          {
            says: 'I have a dog. The old one was always full of hair, and I had to replace the bags all the time.',
            options: [
              ['This one has no bags, so you will not have to buy them anymore. You empty it in a few seconds.', ''],
              ['It has 750 watts and a HEPA filter.', 'He nods politely. You named features, but he does not know what they mean for him.'],
              ['You will never see dog hair again!', 'You promised too much. He will be back in a week.']
            ]
          },
          {
            says: 'Hmm. I have to think about it.',
            options: [
              ['Of course. I will write down the model for you. If you have a question, I am here until six.', ''],
              ['The price is only for today!', 'It is not true, and he can feel it. He leaves and does not come back.'],
              ['What is there to think about?', 'He feels pushed and leaves.']
            ]
          }
        ],
        ending: 'Thank you. I like that you did not push me. I will come on Saturday with my wife.',
        done: '“Too expensive” meant “I am tired of buying bags”. You found that out with one question.'
      },
      {
        type: 'chat',
        brief: 'A customer walks into the shoe shop. Lead the conversation from the question to the next step.',
        person: 'Customer',
        steps: [
          {
            says: 'Hello, I need shoes.',
            options: [
              ['Good afternoon! What will you use them for?', ''],
              ['These are the most popular ones.', 'She looks at them politely. You do not know yet what she needs.'],
              ['What size?', 'You will need the size too, but first find out what kind of shoes.']
            ]
          },
          {
            says: 'For work. I am a nurse, and I am on my feet for twelve hours.',
            options: [
              ['So you need a soft sole for standing all day, and something that is easy to clean?', ''],
              ['Nurses always buy white ones.', 'You assumed something and did not check what matters to her.'],
              ['Here are ten models.', 'She looks at the row of boxes and says that she will come another time.']
            ]
          },
          {
            says: 'Yes, exactly!',
            options: [
              ['This pair has a thick, soft sole, for 110 KM. This one is lighter and costs 75 KM, but the sole is thinner. What matters more to you?', ''],
              ['Take the ones for 110 KM. They are the best.', 'She asks why. Explain with what she told you, and let her choose.']
            ]
          },
          {
            says: 'The softer ones feel great.',
            options: [
              ['Would you like to walk around the shop in them for a minute? If they fit, I will take them to the till.', ''],
              ['Would you like a handbag with them?', 'It has nothing to do with what she needs.'],
              ['Are you sure? They are not cheap.', 'You gave her a doubt that she did not have.']
            ]
          }
        ],
        ending: 'They fit perfectly. I will take them!',
        done: 'You asked, summarized, offered two options and suggested the next step, without pressure.'
      }
    ],

    // =====================================================================
    planning: [
      {
        type: 'match',
        brief: 'It is Monday morning. Sort the tasks of an office assistant.',
        groups: ['Do it first', 'Put it in the calendar', 'Do it quickly or ask for help', 'Leave it for the end'],
        items: [
          ['Send the offer that the customer needs by noon', 0],
          ['Learn the new program before it starts in two months', 1],
          ['A colleague needs the parking list right now', 2],
          ['Choose a new picture for the desktop', 3],
          ['The payment system is down, and wages are due today', 0],
          ['Prepare the annual report, due in five weeks', 1]
        ],
        hint: 'Ask two questions: is it important, and is it due soon?',
        done: 'The second group is the one people forget. If it is not in the calendar, it will end up in the first group.'
      },
      {
        type: 'order',
        brief: 'The ad closes on Friday. Put the steps in order. The first one is for Monday, the last one for Friday morning.',
        items: [
          'Read the ad and underline what it asks for',
          'Adapt the CV to the ad',
          'Write the message',
          'Ask a friend to read everything, and correct it',
          'Send it and write down the date'
        ],
        hint: 'Which step needs the result of another one?',
        done: 'Each step takes an hour or less, and Thursday is the reserve for corrections.'
      },
      {
        type: 'fields',
        brief: 'You are planning a family lunch for ten people at 13:00. The roast needs 2 hours in the oven and then 30 minutes to rest. The oven needs 15 minutes to heat up. The cake needs the same oven for 45 minutes, and it must cool for an hour. Plan backwards.',
        questions: [
          { label: 'When must the roast go into the oven, at the latest?', options: ['10:00', '10:30', '11:00', '11:30'], answer: 1, hint: '13:00 minus 30 minutes of rest, minus 2 hours.' },
          { label: 'The cake is baked before the roast. When must it go into the oven, at the latest?', options: ['9:15', '9:45', '10:15', '10:30'], answer: 1, hint: 'The oven must be free when the roast goes in. The cake needs 45 minutes.' },
          { label: 'When do you turn the oven on?', options: ['9:00', '9:30', '9:45', '10:15'], answer: 1, hint: 'Heating takes 15 minutes, and the cake goes in first.' },
          { label: 'Which delay puts the lunch in danger?', options: ['The flowers arrive at 12:00', 'The cake goes in half an hour late', 'Your cousin brings the juice at 12:30'], answer: 1, hint: 'Which step is something else waiting for?' }
        ],
        done: 'The cake is the first step, although it is eaten last. You see that only when you plan backwards.'
      }
    ],

    // =====================================================================
    'calm-under-pressure': [
      {
        type: 'chat',
        brief: 'It is Friday evening, and you are the only one at the counter. Before each answer, take one slow breath. There is no timer.',
        person: 'At the counter',
        steps: [
          {
            says: 'Two people speak at once. Man: “My bill, please!” Woman: “Excuse me, I have been waiting!” The phone rings.',
            options: [
              ['Good evening. First I will make the bill, and then I will come to you, madam.', ''],
              ['You pick up the phone, type the bill and nod to the woman.', 'The bill has a mistake, the caller has to repeat everything, and the woman thinks you ignored her.'],
              ['Just a moment, everyone, I cannot do everything!', 'Nobody knows who is next, so everyone keeps asking.']
            ]
          },
          {
            says: 'The man pays. The phone rings again, and the woman looks at you.',
            options: [
              ['Thank you for waiting. What can I do for you? I will call that number back in five minutes.', ''],
              ['Wait, I have to answer this.', 'She was next. Now she waits a second time and gets angry.']
            ]
          },
          {
            says: 'Your colleague calls from the kitchen: “Where is the order for table 5?”',
            options: [
              ['I am finishing here, and then I will bring it to you. One minute.', ''],
              ['Do it yourself!', 'Now you also have an argument with a colleague.'],
              ['You run to the kitchen in the middle of the sentence.', 'The woman is left alone at the counter, and you have started a third thing.']
            ]
          }
        ],
        ending: 'The woman smiles: “You handle this well.” The queue is gone.',
        done: 'You did not work faster. You finished one thing at a time and told the others when it was their turn.'
      },
      {
        type: 'match',
        brief: 'After a hard shift, a waiter wrote this in his notebook. Which question does each sentence answer?',
        groups: ['What happened?', 'What did I do well?', 'What will I do differently?'],
        items: [
          ['A group of twelve came without a reservation.', 0],
          ['I told the other tables right away that they would wait longer.', 1],
          ['Next time, I will ask for help after five minutes, not after thirty.', 2],
          ['I mixed up two orders at about eight o’clock.', 0],
          ['I will repeat each order aloud before I leave the table.', 2],
          ['I stayed polite, even when I was tired.', 1]
        ],
        done: 'Now write one sentence for each question about your own last hard day. Then close the notebook.'
      },
      {
        type: 'chat',
        brief: 'You work at the reception of a clinic. A man is shouting. Stay calmer than he is.',
        person: 'Mr. Zukić',
        steps: [
          {
            says: 'I HAVE BEEN SITTING HERE FOR AN HOUR! DOES ANYONE WORK HERE?!',
            options: [
              ['You have been waiting for an hour, and nobody told you why. I will find out right now.', ''],
              ['Calm down, please.', 'He shouts louder: “I AM CALM!”'],
              ['DO NOT SHOUT AT ME!', 'Now two people are shouting, and the whole waiting room is watching.']
            ]
          },
          {
            says: 'Well, find out, then! What is taking so long?',
            options: [
              ['There was an emergency. You are next, in about 15 minutes. Would you like some water while you wait?', ''],
              ['It will not be long.', 'He heard that an hour ago. Give him the reason and a time.'],
              ['Everyone here is waiting.', 'It is true, but he hears that his problem does not matter.']
            ]
          },
          {
            says: 'Fifteen minutes! You are all useless idiots!',
            options: [
              ['I want to help you. I can do that if we speak without insults.', ''],
              ['You are the idiot.', 'You can now lose your job because of his bad day.'],
              ['You say nothing and look at the screen.', 'He takes it as a sign that he can continue.']
            ]
          }
        ],
        ending: 'He breathes out. “All right. I am sorry. My wife is in there, and I am worried.”',
        done: 'Behind the anger was fear. If he had threatened you, the right step would have been to move away and call for help.'
      }
    ],

    // =====================================================================
    accuracy: [
      {
        type: 'spot',
        brief: 'Check this receipt line by line. Select everything that cannot be right.',
        lines: [
          ['Bread: 2 × 1.80 = 3.60'],
          ['Milk: 3 × 2.10 = 6.30'],
          ['Coffee: 1 × 125.00 = 125.00', 'A decimal point is in the wrong place. It should probably be 12.50.'],
          ['Cheese: 2 × 6.40 = 12.60', '2 × 6.40 is 12.80.'],
          ['Eggs: 10 × 0.40 = 4.00'],
          ['Date: 31 April 2026', 'April has 30 days.']
        ],
        hint: 'Go through it three times: the calculation, then whether the prices make sense, then the date.'
      },
      {
        type: 'spot',
        brief: 'A colleague wrote a checklist for closing the shop. Select every step that cannot simply be ticked off.',
        lines: [
          ['Count the cash and write down the amount'],
          ['Be careful', 'It does not say what to do, so you cannot tick it off.'],
          ['Turn off the oven'],
          ['Think about everything important', 'It is not a step. What is important should be on the list.'],
          ['Lock the back door'],
          ['The shop should look nice', 'Say what must be done, for example “Sweep the floor”.'],
          ['Turn on the alarm']
        ],
        hint: 'Would two people agree on whether the step is done?'
      },
      {
        type: 'sheet',
        brief: 'Column D is what the supplier wrote. In E2, calculate the right total for the line, and copy it down. In F2, calculate the difference (D minus E), and copy that down too. Put the right total of the order in E6.',
        rows: [
          ['Item', 'Qty', 'Price', 'Supplier', 'Our check', 'Difference'],
          ['Paper', 10, 6, 60, '', ''],
          ['Pens', 50, 0.8, 40, '', ''],
          ['Folders', 12, 4.5, 45, '', ''],
          ['Staplers', 4, 9, 36, '', ''],
          ['Total', '', '', 181, '', '']
        ],
        open: ['E2', 'E3', 'E4', 'E5', 'E6', 'F2', 'F3', 'F4', 'F5'],
        copyDown: [{ from: 'E2', to: 'E5' }, { from: 'F2', to: 'F5' }],
        checks: [
          { label: 'The right total for every line', cells: { E2: 60, E3: 40, E4: 54, E5: 36 } },
          { label: 'The differences', cells: { F2: 0, F3: 0, F4: -9, F5: 0 } },
          { label: 'The right total of the order', cells: { E6: 190 } }
        ],
        hint: 'E2 is quantity × price. E6 adds up the column with SUM.',
        done: 'The difference is 9, a number you can divide by 9. Someone typed 45 where 54 should be: two swapped digits.',
        solution: { E2: '=B2*C2', F2: '=D2-E2', E6: '=SUM(E2:E5)' }
      }
    ]
  };

  Object.entries(practice).forEach(([courseId, items]) => {
    const course = app.data.courses.find((item) => item.id === courseId);
    items.forEach((item, index) => { course.lessons[index].practice = item; });
  });
})(window.ReSkill);
