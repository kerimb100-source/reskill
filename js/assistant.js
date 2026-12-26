/**
 * ASSISTANT: gives the first answer to every question for support. There are two of them:
 *
 *   1. AI          Google Gemini, a real AI model with a free plan. It works only when an admin has saved an API key
 *                  on the Admin page. The question is then sent over the internet to Google.
 *   2. Automatic   Always works, also offline. It is NOT AI: it compares the words of the question
 *                  with the frequent questions and the lessons, and shows the best match.
 *
 * If the AI cannot answer (no key, no internet, free limit used up), the automatic one does.
 *
 * WARNING: the key is in this browser, so a technical person who uses it can read it.
 * That is fine for a demo on your own computer. A real app keeps the key on a server.
 */
window.ReSkill = window.ReSkill || {};

(function (app) {
  'use strict';

  const { normalizeText } = app.utils;
  const { t } = app.i18n;

  // ---------- Does the user want a person? ----------

  const PERSON = /\b(human|real person|live person|admin|administrator|operator|support agent|covjek|covek|operater|stvarn\w* osob\w*|ziv\w* osob\w*|insan|yetkili|yonetici|temsilci|canli destek)/;
  const WISH = /\b(talk|speak|chat|want|need|connect|contact|transfer|give me|zelim|zelio|zeljela|hocu|htio|htjela|trebam|treba|razgovar|pricat|spoji|prebaci|kontakt|dajte|daj|moze li|istiyorum|isterim|konus|gorus|bagla|aktar|lazim)/;

  /** "I want to talk to a human" -> true. "How do I calm an angry person?" -> false. */
  function wantsPerson(text) {
    const words = normalizeText(text);
    return PERSON.test(words) && (WISH.test(words) || words.split(/\s+/).length <= 3);
  }

  // ---------- 1. The automatic assistant ----------

  // Words that say nothing about the topic, in all three languages.
  const COMMON_WORDS = new Set((
    'the and for you your are can how what why when where who which does did this that with not have has from into about will would should could there then them they '
    + 'please help want need know tell some any get got was were been but out one use make '
    + 'kako sta sto zasto gdje kada kad koji koja koje koji ima imam li ili ali sam smo ste nije nisam jesu ovo ono ovaj ova moj moja moje moju mogu moze moram treba trebam '
    + 'zelim hocu molim pomoc pomozite znam zna sve svi bih bio biti samo ako kod pri mene meni nesto neki neka jedan radi radim uradim '
    + 'nasil neden nerede hangi icin ile var yok bir ben benim bana ama veya gibi daha cok olan olarak mi mu bunu sonra once lutfen yardim istiyorum yapmaliyim yapabilirim nedir'
  ).split(' '));

  /**
   * The important words of a text, cut to five letters. Endings change in Bosnian and
   * Turkish, and this way "lozinka", "lozinku" and "lozinke" are the same word.
   */
  function getWords(text) {
    const words = normalizeText(text).split(/[^\p{L}\d]+/u).filter((word) => (word.length > 2 || word === 'cv') && !COMMON_WORDS.has(word));
    return new Set(words.map((word) => word.slice(0, 5)));
  }

  /** Everything the assistant can answer with: { title, text } to search in, and the answer. */
  function createTopics() {
    const { faq, guides, steps } = app.data.help;
    const answers = [...guides, ...faq].map(({ question, keywords, answer, link }) => ({
      title: `${question} ${keywords}`, text: answer, answer, link, weight: 1
    }));
    const firstSteps = steps.map(({ title, text }) => ({
      title, text, answer: text, link: { href: '#/help', label: t('Help after losing a job') }, weight: 0.8
    }));
    const lessons = app.data.courses.flatMap((course) => course.lessons.map((lesson, index) => ({
      title: lesson.title,
      text: `${course.title} ${course.summary} ${JSON.stringify(lesson.body)}`,
      answer: t('This lesson explains it. Read it, and then try the task in it.'),
      link: { href: `#/courses/${course.id}/${index + 1}`, label: `${course.title}: ${lesson.title}` },
      weight: 0.7
    })));
    return [...answers, ...firstSteps, ...lessons].map((item) => ({ ...item, titleWords: getWords(item.title), textWords: getWords(item.text) }));
  }

  let topics = null; // created at the first question, because it takes a moment

  /** Rare words are worth more: "password" says more about the question than "lesson". */
  function getWordValue(word) {
    const count = topics.filter(({ titleWords, textWords }) => titleWords.has(word) || textWords.has(word)).length;
    return count === 0 ? 0 : Math.log(1 + topics.length / count);
  }

  const MIN_SCORE = 5; // found by trying real questions: lower gives wrong answers

  /** A word in the title counts three times. Returns the best topic, or null if nothing fits. */
  function findTopic(text) {
    topics = topics || createTopics();
    const words = [...getWords(text)].map((word) => ({ word, value: getWordValue(word) }));
    const results = topics.map((topic) => ({
      topic,
      score: topic.weight * words.reduce((total, { word, value }) => {
        if (topic.titleWords.has(word)) return total + value * 3;
        return topic.textWords.has(word) ? total + value : total;
      }, 0)
    }));
    const best = results.reduce((winner, result) => (result.score > winner.score ? result : winner));
    return best.score >= MIN_SCORE ? best.topic : null;
  }

  /** The lesson from which the question was asked. The topic is for example 'excel/3'. */
  function getLesson(topic) {
    const [courseId, lessonNumber] = topic.split('/');
    const course = app.utils.findById(app.data.courses, courseId);
    return course && course.lessons[lessonNumber - 1];
  }

  /** Returns { text, link? } */
  function answerAutomatically(question) {
    const { text } = question.messages[question.messages.length - 1];
    if (question.topic === 'ideas') {
      return { text: t('Thank you for helping us make ReSkill better. I cannot change the app, so choose “Talk to a person” and the admin will read your message.') };
    }

    const found = findTopic(text);
    if (found) return { text: found.answer, link: found.link };

    const lesson = getLesson(question.topic);
    if (lesson) {
      return {
        text: t('If you are stuck on the task, press “Check my work” in the lesson. You will see which part is missing and get a hint. If that does not help, choose “Talk to a person”.'),
        link: { href: `#/courses/${question.topic}`, label: lesson.title }
      };
    }
    return { text: t('I did not find an answer to that. Try to ask with other words, or choose “Talk to a person”.') };
  }

  // ---------- 2. The AI assistant ----------

  const API_URL = 'https://generativelanguage.googleapis.com/v1beta/models';
  // Both are free, with a limit on the number of questions. The first is fast, but sometimes busy; then we ask the second.
  const MODELS = ['gemini-3.5-flash-lite', 'gemini-3.6-flash'];
  const WAIT_SECONDS = 25; // for one model
  const PERSON_SIGN = 'TALK_TO_PERSON'; // the AI writes this when the user asks for a person

  const hasAI = () => Boolean(app.store.getAiKey());

  const createHeaders = (key) => ({ 'content-type': 'application/json', 'x-goog-api-key': key });

  /** What the AI must know about the app. Names, emails and progress of users are never sent. */
  function createInstructions(question) {
    const { faq, guides, steps, offices, legal } = app.data.help;
    const courses = app.data.courses.map((course) => `- ${course.title}: ${course.lessons.map((lesson) => lesson.title).join('; ')}`);
    const lesson = getLesson(question.topic);
    return [
      'You are the support assistant of ReSkill, a free web app that helps people who lost their job learn new skills. Many users are stressed and new to computers.',
      'Answer in at most five short sentences of plain text, without Markdown. Be kind and practical. Give real advice in your own words, and do not only copy the information below.',
      'You do not know if the user is a man or a woman, so use polite, neutral words (in Bosnian "vi", in Turkish "siz").',
      `Use only the information below for facts about the app, deadlines and rights. If the answer is not there, say so and suggest the button "${t('Talk to a person')}". Never invent features, contacts or rules.`,
      'If the user is stuck on a task, explain the idea and give a hint, but do not write the finished solution. Never answer exam or project questions for them.',
      `If the user asks for a human, answer only with ${PERSON_SIGN}.`,
      'If the user may be in danger or thinks about suicide, tell them to call 124 or 112 right away and to talk to someone near them.',
      `FREQUENT QUESTIONS:\n${[...faq, ...guides].map((item) => `${item.question} ${item.answer}`).join('\n')}`,
      `FIRST STEPS AFTER LOSING A JOB:\n${steps.map((step) => `${step.title}: ${step.text}`).join('\n')}`,
      `CONTACTS:\n${JSON.stringify([...offices, ...legal])}`,
      `COURSES AND LESSONS:\n${courses.join('\n')}`,
      lesson ? `THE USER IS ASKING ABOUT THIS LESSON:\n${lesson.title}\n${JSON.stringify(lesson.body)}\nTask: ${lesson.practice ? lesson.practice.brief : ''}` : '',
      'IMPORTANT: write the whole answer in the language of the last message of the user, also when the information above is in another language.'
    ].join('\n\n');
  }

  /** Sends the conversation to one Gemini model and returns the text of the answer. Throws an error if it fails. */
  async function askModel(model, question) {
    const response = await fetch(`${API_URL}/${model}:generateContent`, {
      method: 'POST',
      headers: createHeaders(app.store.getAiKey()),
      signal: AbortSignal.timeout(WAIT_SECONDS * 1000),
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: createInstructions(question) }] },
        contents: question.messages.map(({ from, text }) => ({ role: from === 'user' ? 'user' : 'model', parts: [{ text }] })),
        generationConfig: { maxOutputTokens: 4000, thinkingConfig: { thinkingLevel: 'LOW' } } // short answers do not need long thinking
      })
    });
    if (!response.ok) throw new Error(`The AI service answered with the error ${response.status}.`);

    // Without "STOP" the answer is blocked or cut off. A blocked question has no candidates at all.
    const { candidates = [] } = await response.json();
    const isComplete = candidates.length > 0 && candidates[0].finishReason === 'STOP' && candidates[0].content;
    const parts = isComplete ? candidates[0].content.parts || [] : [];
    const text = parts.filter((part) => part.text && !part.thought).map((part) => part.text).join('').trim();
    if (!text) throw new Error('The AI did not give an answer.');
    return text;
  }

  /** Asks the first model, and the second one if the first fails. */
  async function askGemini(question) {
    try {
      return await askModel(MODELS[0], question);
    } catch (error) {
      return askModel(MODELS[1], question);
    }
  }

  /** Checks a key before it is saved. Reading the details of the model is not a question. Returns an error or ''. */
  async function checkKey(key) {
    try {
      const response = await fetch(`${API_URL}/${MODELS[0]}`, { headers: createHeaders(key), signal: AbortSignal.timeout(WAIT_SECONDS * 1000) });
      if (response.ok) return '';
      return [400, 401, 403].includes(response.status) ? 'This key is not accepted. Copy it again from Google AI Studio.' : 'The AI service has a problem. Try again later.';
    } catch (error) {
      return 'There is no connection to the AI service. Check your internet.';
    }
  }

  // ---------- The answer ----------

  /** Returns { text, link?, isAI } or { wantsPerson: true }. */
  async function answer(question) {
    if (wantsPerson(question.messages[question.messages.length - 1].text)) return { wantsPerson: true };
    if (hasAI()) {
      try {
        const text = await askGemini(question);
        return text.includes(PERSON_SIGN) ? { wantsPerson: true } : { text, isAI: true };
      } catch (error) {
        console.warn('ReSkill: the AI could not answer, so the automatic assistant does.', error);
      }
    }
    return { ...answerAutomatically(question), isAI: false };
  }

  app.assistant = { hasAI, checkKey, wantsPerson, answer };
})(window.ReSkill);
