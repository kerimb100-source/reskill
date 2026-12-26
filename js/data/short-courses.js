/**
 * DATA: short courses for transferable skills.
 *
 * People usually bring these skills from an earlier job. Whoever does not have
 * them yet can learn them here, so every skill in js/data/skills.js has a course
 * and every route can be finished.
 *
 * Same format as js/data/courses.js, but with fewer lessons.
 */
window.ReSkill = window.ReSkill || {};

(function (app) {
  'use strict';

  const shortCourses = [
    {
      id: 'clear-communication',
      title: 'Clear communication',
      category: 'career',
      level: 'beginner',
      skill: 'communication',
      summary: 'Listen, ask and explain so that people understand you the first time. Useful in every job.',
      outcomes: ['Ask questions that get useful answers', 'Explain a task in a few sentences', 'Check that you were understood'],
      lessons: [
        {
          title: 'Listening and asking',
          minutes: 12,
          body: [
            'Good communication starts with listening. Let the other person finish, then ask about what is still unclear. People notice when you are only waiting for your turn to speak.',
            'An open question starts with what, how or when and gets you a full answer. A closed question gets a yes or a no. Use open questions to understand and closed ones to confirm.',
            { list: ['Open: “What happened before the machine stopped?”', 'Closed: “So it stopped at nine o’clock?”'] }
          ]
        },
        {
          title: 'Explaining so that people understand',
          minutes: 12,
          body: [
            'Say the most important thing first, then the details. “The delivery is late, it arrives at two” helps more than a long story that ends with the same fact.',
            'Use words the other person knows. If you need a technical term, explain it in one short sentence.',
            'At the end, check that you were understood. Instead of “Is that clear?”, ask “What will you do first?” The answer shows what the person really heard.'
          ]
        }
      ],
      questions: [
        { question: 'Which of these is an open question?', options: ['Did you call them?', 'Is it finished?', 'What happened after the call?', 'Was it Monday?'], lesson: 0, correct: 2, explanation: 'It starts with “what” and cannot be answered with only yes or no.' },
        { question: 'When is a closed question useful?', options: ['To confirm a fact', 'To hear the whole story', 'To avoid an answer', 'Never'], lesson: 0, correct: 0, explanation: 'Closed questions are good for confirming something you already know.' },
        { question: 'What should come first in an explanation?', options: ['The background', 'An apology', 'Every detail', 'The most important thing'], lesson: 1, correct: 3, explanation: 'The listener knows right away what it is about, and the details then make sense.' },
        { question: 'What is the best way to check that someone understood a task?', options: ['Ask “Is that clear?”', 'Ask what they will do first', 'Repeat it louder', 'Assume that they did'], lesson: 1, correct: 1, explanation: 'Many people say yes out of politeness. Describing the first step shows what they understood.' }
      ]
    },
    {
      id: 'sales-conversations',
      title: 'Honest sales conversations',
      category: 'customers',
      level: 'beginner',
      skill: 'sales',
      summary: 'Find out what a person needs and offer something that fits, without pressure or tricks.',
      outcomes: ['Find out what a customer needs', 'Describe a benefit, not just a feature', 'Respond calmly to doubts'],
      lessons: [
        {
          title: 'Needs before products',
          minutes: 12,
          body: [
            'A good sales conversation starts with a question, not with an offer. “What will you use it for?” tells you more than ten minutes of talking about the product.',
            'A feature says what a product has. A benefit says what the customer gets from it.',
            { list: ['Feature: “The battery has 5,000 mAh.”', 'Benefit: “It lasts a whole working day without charging.”'] }
          ]
        },
        {
          title: 'Doubts and the word no',
          minutes: 12,
          body: [
            'When a customer says “It is too expensive”, do not argue. Ask “Compared to what?” or “What matters most to you?” The doubt often hides a question you can answer.',
            'Never promise something the product cannot do. A disappointed customer returns the product and tells other people about it.',
            'Accept a no politely. “Thank you for your time, I am here if you need anything” leaves the door open.'
          ]
        }
      ],
      questions: [
        { question: 'How should a sales conversation begin?', options: ['With a discount', 'With a question about what the customer needs', 'With the most expensive product', 'With the history of the shop'], lesson: 0, correct: 1, explanation: 'You can only offer the right thing once you know what the person needs.' },
        { question: 'Which sentence describes a benefit?', options: ['The coat is made of nylon', 'The coat has four pockets', 'The coat is blue', 'The coat keeps you dry on your way to work'], lesson: 0, correct: 3, explanation: 'It says what the customer gets. The other sentences are features.' },
        { question: 'A customer says “It is too expensive”. What is the best response?', options: ['Ask what matters most to them', 'Tell them they are wrong', 'Walk away', 'Promise that the price will rise tomorrow'], lesson: 1, correct: 0, explanation: 'A question helps you find out what the doubt is really about.' },
        { question: 'What should you do if the product cannot do what the customer wants?', options: ['Say that it can', 'Change the subject', 'Say so honestly', 'Offer a longer warranty'], lesson: 1, correct: 2, explanation: 'An honest answer keeps the customer’s trust, even without a sale.' }
      ]
    },
    {
      id: 'planning',
      title: 'Planning your work',
      category: 'office',
      level: 'beginner',
      skill: 'organization',
      summary: 'Turn a pile of tasks into a clear day and finish what you promised on time.',
      outcomes: ['Decide what to do first', 'Break a large task into steps', 'Warn others about a delay in time'],
      lessons: [
        {
          title: 'What comes first',
          minutes: 12,
          body: [
            'Write down every task, because a list on paper is easier to handle than a list in your head. Then ask two questions about each one: is it important, and when is it due?',
            { list: ['Important and due soon: do it first.', 'Important but not urgent: put it in your calendar.', 'Urgent but less important: do it quickly or ask for help.', 'Neither: leave it for the end.'] },
            'Plan only part of your day. Something unexpected always happens, and a full plan falls apart at the first phone call.'
          ]
        },
        {
          title: 'Large tasks and deadlines',
          minutes: 12,
          body: [
            'A large task is hard to start because it is not clear where to begin. Break it into steps that take an hour or less. “Apply for a job” becomes: read the ad, adapt the CV, write the message, send it.',
            'Work backwards from the deadline. If the ad closes on Friday, the CV has to be ready on Wednesday, so that one day is left for corrections.',
            'If you see that you will be late, say so early and suggest a new time. A warning two days before is useful. An apology after the deadline is not.'
          ]
        }
      ],
      questions: [
        { question: 'What do you do first?', options: ['What is easiest', 'What arrived last', 'What is important and due soon', 'What you like most'], lesson: 0, correct: 2, explanation: 'Importance and deadline together decide the order.' },
        { question: 'Why should you not plan every minute of the day?', options: ['Something unexpected always comes up', 'Planning is not allowed', 'It looks bad', 'Tasks plan themselves'], lesson: 0, correct: 0, explanation: 'Free time in the plan absorbs surprises, so the rest does not fall apart.' },
        { question: 'How do you make a large task easier to start?', options: ['Wait for the deadline', 'Break it into small steps', 'Do it all at once', 'Give it a new name'], lesson: 1, correct: 1, explanation: 'A small first step is clear, so it is easier to begin.' },
        { question: 'You see on Monday that you will miss Friday’s deadline. What do you do?', options: ['Say nothing', 'Apologize on Saturday', 'Stop working on it', 'Say so on Monday and suggest a new time'], lesson: 1, correct: 3, explanation: 'An early warning gives other people time to adjust.' }
      ]
    },
    {
      id: 'calm-under-pressure',
      title: 'Calm under pressure',
      category: 'career',
      level: 'beginner',
      skill: 'pressure',
      summary: 'Simple habits for busy shifts, tense conversations and days when everything happens at once.',
      outcomes: ['Slow down before you react', 'Choose one next step in a rush', 'Recover after a hard day'],
      lessons: [
        {
          title: 'One thing at a time',
          minutes: 12,
          body: [
            'Under pressure we speak faster, listen less and make more mistakes. The first step is a short pause. One slow breath out before you answer is often enough.',
            'When everything arrives at once, say the next step out loud: “First I will finish this order, then I will come to you.” It calms you and the person who is waiting.',
            'Doing three things at the same time feels fast, but switching between them costs time. Finish one, then start the next.'
          ]
        },
        {
          title: 'After a hard day',
          minutes: 12,
          body: [
            'Pressure is easier to handle if you recover from it. Sleep, movement and a short walk after work are not a reward. They are part of being able to work tomorrow.',
            'After a difficult situation, ask three questions: what happened, what did I do well, and what will I do differently? Write short answers and stop there.',
            'If tension lasts for weeks or affects your sleep, talk to a doctor or a counselor. Asking for help early is sensible, not weak.'
          ]
        }
      ],
      questions: [
        { question: 'What is a good first step when you feel pressure?', options: ['Speak faster', 'Take a short pause', 'Start three tasks', 'Leave without a word'], lesson: 0, correct: 1, explanation: 'A pause gives you time to think before you react.' },
        { question: 'Why say your next step out loud?', options: ['To sound important', 'To make people leave', 'It is required by law', 'It calms you and the people who are waiting'], lesson: 0, correct: 3, explanation: 'Everyone knows what will happen next, including you.' },
        { question: 'What is useful after a difficult situation?', options: ['Three short questions about what happened', 'Blaming a colleague', 'Thinking about it all night', 'Pretending it did not happen'], lesson: 1, correct: 0, explanation: 'Short answers help you learn something and then let it go.' },
        { question: 'Stress has affected your sleep for weeks. What is the sensible thing to do?', options: ['Work longer', 'Hide it', 'Talk to a doctor or a counselor', 'Drink more coffee'], lesson: 1, correct: 2, explanation: 'Help works best when you ask for it early.' }
      ]
    },
    {
      id: 'accuracy',
      title: 'Accurate work',
      category: 'office',
      level: 'beginner',
      skill: 'accuracy',
      summary: 'Find mistakes before anyone else does, with checklists and a few simple ways to check your work.',
      outcomes: ['Use a checklist', 'Check numbers and names reliably', 'Report your own mistake properly'],
      lessons: [
        {
          title: 'Checking that really works',
          minutes: 12,
          body: [
            'We easily miss our own mistakes because we see what we meant to write. Take a short break before you check, or read the text out loud.',
            { list: ['Compare numbers one by one with the original.', 'Check names, dates and amounts separately, each in its own round.', 'Read a list from the bottom up, so your eyes do not skip lines.'] },
            'Ask whether the result makes sense. If one coffee costs 250 KM, you do not need a calculator to know that a decimal point is missing.'
          ]
        },
        {
          title: 'Checklists and mistakes',
          minutes: 12,
          body: [
            'Pilots and surgeons use checklists, although they know their work very well. A checklist does not replace knowledge. It protects you from forgetting something on a busy day.',
            'A good checklist is short, follows the order of the work and contains only steps that can be ticked off.',
            'When you make a mistake, report it right away: what happened, what it affects and what you suggest. A small mistake that someone hides usually becomes a large one.'
          ]
        }
      ],
      questions: [
        { question: 'Why do we miss our own mistakes?', options: ['We are lazy', 'We see what we meant to write', 'Screens are too small', 'Mistakes are rare'], lesson: 0, correct: 1, explanation: 'The brain fills in what it expects. A break or reading aloud helps.' },
        { question: 'What is the best way to check a list of names, dates and amounts?', options: ['Look at it quickly', 'Check only the first line', 'Check each type of data in its own round', 'Trust the computer'], lesson: 0, correct: 2, explanation: 'When you look for one thing at a time, you notice more.' },
        { question: 'What makes a good checklist?', options: ['Short steps that can be ticked off', 'Long explanations', 'As many pages as possible', 'Steps in random order'], lesson: 1, correct: 0, explanation: 'You can use a short checklist even when you are busy.' },
        { question: 'You notice that you sent the wrong amount. What do you do?', options: ['Hope nobody sees it', 'Delete the message', 'Wait for a complaint', 'Report it right away and suggest a correction'], lesson: 1, correct: 3, explanation: 'The sooner a mistake is reported, the easier it is to fix.' }
      ]
    }
  ];

  app.data.courses.push(...shortCourses);
})(window.ReSkill);
