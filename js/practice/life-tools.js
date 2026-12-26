/**
 * PRACTICE TOOLS, PART 2: tasks from real life, done inside the app.
 *
 *   form      fields with checks (dates, numbers, texts, ticks, a photo)
 *   talk      conversation where the user writes the answers
 *   speak     says something out loud, with a timer and an optional recording
 *   breathe   one slow breath before the next step
 *   folders   small file explorer
 *   document  shared document with access rights and a version history
 *   pick      collects an order from the shelves
 *   list      the user's own list, sorted into groups or ticked off
 *
 * They have the same functions as the tools in tools.js. Two things are new:
 *   update(..., save)  save(change) stores a result that arrives later (a photo, the end of a timer)
 *   checksItself       true if the tool needs no "Check my work" button
 */
window.ReSkill = window.ReSkill || {};

(function (app) {
  'use strict';

  const { escapeHtml, icon } = app.utils;

  // ---------- Form ----------

  /** field = { label, kind, error(value, values), example, options? }. error() returns '' if the value is fine. */
  const form = {
    start: () => [],

    html(practice, answer) {
      return practice.fields.map((field, index) => {
        const id = `form-${practice.key}-${index}`;
        const value = answer[index] ?? '';
        const common = `id="${id}" data-form="${index}" data-key="form-${index}" aria-describedby="${id}-error"`;
        const error = `<p class="field__error" id="${id}-error"></p>`;

        if (field.kind === 'tick') {
          return `<div><label class="practice__tick"><input type="checkbox" ${common} ${value ? 'checked' : ''}><span>${escapeHtml(field.label)}</span></label>${error}</div>`;
        }

        let input = `<input class="input" type="${field.kind || 'text'}" ${field.kind === 'number' ? 'step="any"' : ''} ${common} value="${escapeHtml(value)}">`;
        if (field.kind === 'area') input = `<textarea class="input" rows="3" ${common}>${escapeHtml(value)}</textarea>`;
        if (field.kind === 'select') {
          input = `<select class="input" ${common}><option value="">Choose…</option>${field.options.map((text, i) => `<option value="${i}" ${value === String(i) ? 'selected' : ''}>${escapeHtml(text)}</option>`).join('')}</select>`;
        }
        if (field.kind === 'photo') {
          input = `<input class="input" type="file" accept="image/*" ${common}><img class="practice__photo" src="${escapeHtml(value)}" alt="Your photo" ${value ? '' : 'hidden'}>`;
        }
        return `<div class="practice__question"><label for="${id}">${escapeHtml(field.label)}</label>${input}${error}</div>`;
      }).join('');
    },

    update(practice, answer, element, save) {
      if (!element.matches('[data-form]')) return null;
      const index = Number(element.dataset.form);
      const setValue = (oldAnswer, value) => {
        const result = [...oldAnswer];
        result[index] = value;
        return result;
      };

      if (element.type === 'file') {
        if (element.files[0]) shrinkPhoto(element.files[0], (photo) => save((current) => setValue(current, photo)));
        return null;
      }
      return setValue(answer, element.type === 'checkbox' ? element.checked && 'yes' : element.value);
    },

    refresh(root, practice, answer) {
      root.querySelectorAll('.practice__photo').forEach((image) => {
        const index = image.previousElementSibling.dataset.form;
        image.src = answer[index] || '';
        image.hidden = !answer[index];
      });
    },

    check: (practice, answer) => practice.fields.map((field, index) => {
      const error = field.error(String(answer[index] || '').trim(), answer);
      return { label: error || field.label, isMet: error === '' };
    }),

    /** Shows each error next to its field, like the other forms in the app. */
    mark(root, results) {
      results.forEach(({ label, isMet }, index) => {
        const field = root.querySelector(`[data-form="${index}"]`);
        field.setAttribute('aria-invalid', String(!isMet));
        document.getElementById(field.getAttribute('aria-describedby')).textContent = isMet ? '' : label;
      });
    }
  };

  /** Makes a photo small enough for localStorage (about 20 KB) and returns it as text. */
  function shrinkPhoto(file, whenReady) {
    const image = new Image();
    image.onload = () => {
      const scale = Math.min(1, 480 / Math.max(image.width, image.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(image.width * scale);
      canvas.height = Math.round(image.height * scale);
      canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(image.src);
      whenReady(canvas.toDataURL('image/jpeg', 0.7));
    };
    image.onerror = () => app.ui.showToast('This file could not be opened as a photo.');
    image.src = URL.createObjectURL(file);
  }

  // ---------- Talk ----------

  /** practice.steps = [{ says, checks, sample }] */
  const talk = {
    redraws: true,
    checksItself: true,
    start: () => ({ said: [], problems: [] }),

    html(practice, answer) {
      const bubble = (who, text, className) => `
        <li class="chat__message ${className}"><span class="chat__name">${escapeHtml(who)}</span>${escapeHtml(text)}</li>`;
      const messages = answer.said.map((text, index) => (
        bubble(practice.person, practice.steps[index].says, 'chat__message--other') + bubble('You', text, 'chat__message--me')));
      const step = practice.steps[answer.said.length];
      messages.push(bubble(practice.person, step ? step.says : practice.ending, 'chat__message--other'));

      const problems = answer.problems.length === 0 ? '' : `
        <div class="chat__reaction" role="status">
          <p>Before you send it:</p>
          <ul class="project__notes">${answer.problems.map((problem) => `<li>${escapeHtml(problem)}</li>`).join('')}</ul>
          <details class="project__sample"><summary>Show an example</summary><p>${escapeHtml(step.sample)}</p></details>
        </div>`;
      const field = !step ? '' : `
        <label class="practice__label" for="talk-${practice.key}">${escapeHtml(step.task || 'Your answer')}</label>
        <textarea class="input" id="talk-${practice.key}" rows="3" data-draft data-key="draft">${escapeHtml(answer.draft || '')}</textarea>
        ${problems}
        <div><button class="button button--primary" type="button" data-send data-key="send">Send</button></div>`;
      return `<ol class="chat" role="log" aria-label="Conversation">${messages.join('')}</ol>${field}`;
    },

    update(practice, answer, element, save) {
      if (element.matches('[data-draft]')) {
        save((current) => ({ ...current, draft: element.value }), false); // saved without drawing again
        return null;
      }
      if (!element.matches('[data-send]')) return null;
      const text = (answer.draft || '').trim();
      const problems = practice.steps[answer.said.length].checks.filter((check) => !check.test(text)).map((check) => check.label);
      if (problems.length > 0) return { ...answer, problems };
      return { said: [...answer.said, text], draft: '', problems: [] };
    },

    check: (practice, answer) => [{ label: 'You finished the conversation', isMet: answer.said.length >= practice.steps.length }]
  };

  // ---------- Speak ----------

  let recording = null; // { startedAt, timer, recorder, stream } while the user is speaking

  function stopRecording() {
    if (!recording) return 0;
    const seconds = Math.round((Date.now() - recording.startedAt) / 1000);
    clearInterval(recording.timer);
    if (recording.recorder) recording.recorder.stop();
    if (recording.stream) recording.stream.getTracks().forEach((track) => track.stop());
    recording = null;
    return seconds;
  }

  /** The recording is only played back. It is never saved or sent anywhere. */
  async function startRecording(root) {
    const status = root.querySelector('[data-speak-status]');
    const button = root.querySelector('[data-speak]');
    let stream = null;
    let recorder = null;
    button.disabled = true; // no second click while the browser asks for permission
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      recorder = new MediaRecorder(stream);
      const parts = [];
      recorder.ondataavailable = (event) => parts.push(event.data);
      recorder.onstop = () => {
        const player = root.querySelector('audio');
        player.src = URL.createObjectURL(new Blob(parts, { type: recorder.mimeType }));
        player.hidden = false;
      };
      recorder.start();
    } catch (error) {
      recorder = null; // no microphone or no permission: only the time is measured
    }

    const label = recorder ? 'Recording' : 'No microphone, only the time is measured';
    recording = { startedAt: Date.now(), recorder, stream };
    recording.timer = setInterval(() => {
      if (!button.isConnected) stopRecording(); // the user left the page
      else status.textContent = `${label}: ${Math.round((Date.now() - recording.startedAt) / 1000)} s`;
    }, 250);
    status.textContent = `${label}: 0 s`;
    button.textContent = 'Stop';
    button.disabled = false;
  }

  /** practice = { prompts, min, max, times }: how long one try must be (seconds) and how many are needed. */
  const speak = {
    start: () => [], // length of every try, in seconds

    html(practice, answer) {
      return `
        <ol class="project__notes">${practice.prompts.map((text) => `<li>${escapeHtml(text)}</li>`).join('')}</ol>
        <div class="practice__chips"><button class="button button--accent" type="button" data-speak data-key="speak">Start speaking</button></div>
        <p data-speak-status role="status">${answer.length > 0 ? `Your tries: ${answer.map((seconds) => `${seconds} s`).join(', ')}` : 'The browser may ask to use the microphone. The recording stays on this page and is deleted when you leave it.'}</p>
        <audio controls hidden></audio>`;
    },

    update(practice, answer, element) {
      if (!element.matches('[data-speak]')) return null;
      if (!recording) {
        startRecording(element.closest('.practice'));
        return null;
      }
      element.textContent = 'Start speaking';
      return [...answer, stopRecording()];
    },

    refresh(root, practice, answer) {
      if (!recording && answer.length > 0) {
        root.querySelector('[data-speak-status]').textContent = `Your tries: ${answer.map((seconds) => `${seconds} s`).join(', ')}`;
      }
    },

    check(practice, answer) {
      const good = answer.filter((seconds) => seconds >= practice.min && seconds <= practice.max).length;
      return [{ label: `${practice.times} good ${practice.times === 1 ? 'try' : 'tries'} between ${practice.min} and ${practice.max} seconds (you have ${good})`, isMet: good >= practice.times }];
    }
  };

  // ---------- Breathe ----------

  const BREATH_SECONDS = 10; // must match the animation in pages.css

  const breathe = {
    redraws: true,
    start: () => ({ isDone: false, next: '', helped: '' }),

    html(practice, answer) {
      if (!answer.isDone) {
        return `
          <div class="breathe" data-breathe-circle><span>Breathe in slowly, then out even more slowly</span></div>
          <div class="practice__chips"><button class="button button--accent" type="button" data-breathe data-key="breathe">Start one breath</button></div>`;
      }
      return `
        <div class="practice__question">
          <label for="breathe-next">Now name your next step: “First I will…”</label>
          <input class="input" id="breathe-next" type="text" data-breathe-text="next" data-key="next" value="${escapeHtml(answer.next)}">
        </div>
        <div class="practice__question">
          <label for="breathe-helped">Did it help? Write one sentence.</label>
          <input class="input" id="breathe-helped" type="text" data-breathe-text="helped" data-key="helped" value="${escapeHtml(answer.helped)}">
        </div>`;
    },

    update(practice, answer, element, save) {
      if (element.matches('[data-breathe]')) {
        const circle = element.closest('.practice').querySelector('[data-breathe-circle]');
        circle.classList.add('is-moving');
        element.disabled = true;
        setTimeout(() => { if (circle.isConnected) save((current) => ({ ...current, isDone: true })); }, BREATH_SECONDS * 1000);
        return null;
      }
      if (element.matches('[data-breathe-text]')) {
        save((current) => ({ ...current, [element.dataset.breatheText]: element.value }), false);
      }
      return null;
    },

    check: (practice, answer) => [
      { label: 'One slow breath', isMet: answer.isDone },
      { label: 'Your next step, in at least three words', isMet: app.checks.minWords(3).test(answer.next) },
      { label: 'One sentence about whether it helped', isMet: app.checks.minWords(2).test(answer.helped) }
    ]
  };

  // ---------- Folders ----------

  /** A folder is stored as its full path: 'Work', 'Work/CV'. */
  const folders = {
    redraws: true,
    start: () => ({ paths: [], open: '', problem: '' }),

    html(practice, answer) {
      const place = answer.open ? `${answer.open}/` : '';
      const inside = answer.paths.filter((path) => path.startsWith(place) && !path.slice(place.length).includes('/'));
      const parts = answer.open ? answer.open.split('/') : [];
      const crumbs = ['Documents', ...parts].map((name, index) => `
          <button class="text-link" type="button" data-open="${escapeHtml(parts.slice(0, index).join('/'))}" data-key="crumb-${index}">${escapeHtml(name)}</button>`).join(' <span aria-hidden="true">›</span> ');
      return `
        <div class="explorer">
          <p class="explorer__path">${crumbs}</p>
          <ul class="explorer__list">
            ${inside.map((path, index) => `
              <li class="explorer__folder">
                <button class="explorer__open" type="button" data-open="${escapeHtml(path)}" data-key="folder-${index}"><span aria-hidden="true">📁</span> ${escapeHtml(path.slice(place.length))}</button>
                <button class="order__button" type="button" data-delete="${escapeHtml(path)}" aria-label="Delete the folder ${escapeHtml(path.slice(place.length))}">${icon('close')}</button>
              </li>`).join('') || '<li class="form__hint">This folder is empty.</li>'}
          </ul>
        </div>
        <div class="practice__add">
          <label for="folder-name">Name of the new folder</label>
          <input class="input" id="folder-name" type="text" autocomplete="off" data-name data-enter="[data-create]" data-key="name">
          <button class="button button--secondary" type="button" data-create data-key="create">New folder</button>
        </div>
        <p class="field__error" role="alert">${escapeHtml(answer.problem)}</p>`;
    },

    update(practice, answer, element) {
      if (element.matches('[data-open]')) return { ...answer, open: element.dataset.open, problem: '' };
      if (element.matches('[data-delete]')) {
        const removed = element.dataset.delete;
        return { ...answer, paths: answer.paths.filter((path) => path !== removed && !path.startsWith(`${removed}/`)), problem: '' };
      }
      if (!element.matches('[data-create]')) return null;

      const name = element.closest('.practice').querySelector('[data-name]').value.trim();
      const path = answer.open ? `${answer.open}/${name}` : name;
      if (name === '') return { ...answer, problem: 'Enter a name for the folder.' };
      if (/[\\/:*?"<>|]/.test(name)) return { ...answer, problem: 'A folder name cannot contain \\ / : * ? " < > |' };
      if (answer.paths.some((other) => other.toLowerCase() === path.toLowerCase())) return { ...answer, problem: 'This folder already exists here.' };
      return { ...answer, paths: [...answer.paths, path], problem: '' };
    },

    check: (practice, answer) => practice.wanted.map((path) => ({
      label: `The folder ${path.replace(/\//g, ' › ')}`,
      isMet: answer.paths.some((other) => other.toLowerCase() === path.toLowerCase())
    }))
  };

  // ---------- Shared document ----------

  const ROLES = ['Viewer', 'Commenter', 'Editor'];

  const sharedDocument = {
    redraws: true,
    start: () => ({ draft: '', versions: [], people: [], isRestored: false }),

    html(practice, answer) {
      const current = answer.versions[answer.versions.length - 1];
      return `
        <div class="practice__question">
          <label for="document-text">Your document</label>
          <textarea class="input" id="document-text" rows="5" data-document data-key="document">${escapeHtml(answer.draft)}</textarea>
          <div><button class="button button--secondary" type="button" data-save-version data-key="save">Save this version</button></div>
        </div>
        <div class="practice__add">
          <label for="document-person">Share with (name or email)</label>
          <input class="input" id="document-person" type="text" autocomplete="off" data-person data-enter="[data-share]" data-key="person">
          <label class="visually-hidden" for="document-role">Access</label>
          <select class="input" id="document-role" data-role data-key="role">${ROLES.map((role) => `<option value="${role}">${role}</option>`).join('')}</select>
          <button class="button button--secondary" type="button" data-share data-key="share">Share</button>
        </div>
        ${answer.people.length > 0 ? `<ul class="project__notes">${answer.people.map(({ name, role }) => `<li>${escapeHtml(name)}: ${role.toLowerCase()}</li>`).join('')}</ul>` : ''}
        <h3>Version history</h3>
        ${answer.versions.length === 0 ? '<p class="form__hint">No versions yet.</p>' : `<ol class="order">${answer.versions.map((text, index) => `
          <li class="order__item">
            <span class="order__text">Version ${index + 1}: ${escapeHtml(text.slice(0, 60))}${text.length > 60 ? '…' : ''}</span>
            ${text === current ? '<span class="form__hint">Current</span>' : `<button class="button button--secondary" type="button" data-restore="${index}" data-key="restore-${index}">Restore</button>`}
          </li>`).join('')}</ol>`}`;
    },

    update(practice, answer, element, save) {
      if (element.matches('[data-document]')) {
        save((current) => ({ ...current, draft: element.value }), false);
        return null;
      }
      if (element.matches('[data-save-version]')) {
        const isNew = answer.draft.trim() !== '' && answer.draft !== answer.versions[answer.versions.length - 1];
        return isNew ? { ...answer, versions: [...answer.versions, answer.draft] } : null;
      }
      if (element.matches('[data-restore]')) {
        const text = answer.versions[element.dataset.restore];
        return { ...answer, draft: text, versions: [...answer.versions, text], isRestored: true };
      }
      if (element.matches('[data-share]')) {
        const root = element.closest('.practice');
        const name = root.querySelector('[data-person]').value.trim();
        const role = root.querySelector('[data-role]').value;
        return name ? { ...answer, people: [...answer.people, { name, role }] } : null;
      }
      return null;
    },

    check: (practice, answer) => [
      { label: 'You wrote a document and saved it', isMet: answer.versions.length > 0 },
      { label: 'You shared it with one person as a commenter', isMet: answer.people.some(({ role }) => role === 'Commenter') },
      { label: 'You changed a sentence and saved a second version', isMet: new Set(answer.versions).size > 1 },
      { label: 'You restored the old version', isMet: answer.isRestored }
    ]
  };

  // ---------- Pick ----------

  /** How many lines of the pick list are right at the moment. */
  const countRight = (practice, taken) => practice.lines.filter(([name, amount]) => (taken[name] || 0) === amount).length;

  /** practice = { lines: [[name, amount]], shelves: [name] } */
  const pick = {
    redraws: true,
    start: () => ({ taken: {}, firstTry: null, accuracy: '' }), // firstTry = right lines when the box was closed

    html(practice, answer) {
      const isClosed = answer.firstTry !== null;
      const shelves = practice.shelves.map((name, index) => `
          <li class="order__item">
            <span class="order__text">${escapeHtml(name)}</span>
            <button class="order__button" type="button" data-take="-1" data-name="${escapeHtml(name)}" data-key="less-${index}" aria-label="Put back one: ${escapeHtml(name)}">−</button>
            <output class="order__number" aria-label="In the box">${answer.taken[name] || 0}</output>
            <button class="order__button" type="button" data-take="1" data-name="${escapeHtml(name)}" data-key="more-${index}" aria-label="Take one: ${escapeHtml(name)}">+</button>
          </li>`);
      const lines = practice.lines.map(([name, amount]) => {
        const isRight = (answer.taken[name] || 0) === amount;
        return `<li>${escapeHtml(name)}: ${amount}${isClosed ? ` <strong class="${isRight ? 'is-right' : 'is-wrong'}">${isRight ? 'right' : 'check again'}</strong>` : ''}</li>`;
      });
      return `
        <div class="pick">
          <div><h3>Pick list</h3><ol class="project__notes">${lines.join('')}</ol></div>
          <div><h3>Kitchen shelves</h3><ul class="order">${shelves.join('')}</ul></div>
        </div>
        ${isClosed ? `
          <div class="practice__question">
            <label for="pick-accuracy">When you closed the box, ${answer.firstTry} of ${practice.lines.length} lines were right. What was your accuracy, in percent?</label>
            <input class="input project__number" id="pick-accuracy" type="number" data-accuracy data-key="accuracy" value="${escapeHtml(answer.accuracy)}">
          </div>` : '<div><button class="button button--accent" type="button" data-close-box data-key="close">Close the box</button></div>'}`;
    },

    update(practice, answer, element, save) {
      if (element.matches('[data-take]')) {
        const { name, take } = element.dataset;
        return { ...answer, taken: { ...answer.taken, [name]: Math.max(0, (answer.taken[name] || 0) + Number(take)) } };
      }
      if (element.matches('[data-close-box]')) return { ...answer, firstTry: countRight(practice, answer.taken) };
      if (element.matches('[data-accuracy]')) save((current) => ({ ...current, accuracy: element.value }), false);
      return null;
    },

    check(practice, answer) {
      const wanted = practice.lines.map(([name]) => name);
      const hasExtra = Object.entries(answer.taken).some(([name, amount]) => amount > 0 && !wanted.includes(name));
      return [
        { label: 'You closed the box', isMet: answer.firstTry !== null },
        { label: 'Accuracy = right lines / all lines × 100', isMet: answer.accuracy !== '' && Number(answer.accuracy) === (answer.firstTry / practice.lines.length) * 100 },
        { label: 'All lines are right now', isMet: countRight(practice, answer.taken) === practice.lines.length },
        { label: 'Nothing extra is in the box', isMet: !hasExtra }
      ];
    }
  };

  // ---------- List ----------

  /**
   * practice = { itemName, min, max, groups? }
   * With groups, every item goes into one of them. Without groups, the items are ticked off.
   */
  const list = {
    redraws: true,
    start: () => [], // [{ text, group }] or [{ text, isTicked }]

    html(practice, answer) {
      const items = answer.map((item, index) => {
        const remove = `<button class="order__button" type="button" data-remove="${index}" aria-label="Remove: ${escapeHtml(item.text)}">${icon('close')}</button>`;
        if (!practice.groups) {
          return `<li class="order__item"><label class="practice__tick order__text"><input type="checkbox" data-tick="${index}" data-key="tick-${index}" ${item.isTicked ? 'checked' : ''}><span>${escapeHtml(item.text)}</span></label>${remove}</li>`;
        }
        const chips = practice.groups.map((group, groupIndex) => `
            <button class="practice__chip" type="button" data-group="${groupIndex}" data-index="${index}" data-key="group-${index}-${groupIndex}" aria-pressed="${item.group === groupIndex}">${escapeHtml(group)}</button>`);
        return `<li class="match"><div class="practice__bar"><strong class="order__text">${escapeHtml(item.text)}</strong>${remove}</div><div class="practice__chips" role="group" aria-label="Group for ${escapeHtml(item.text)}">${chips.join('')}</div></li>`;
      });
      return `
        <div class="practice__add">
          <label for="list-text">${escapeHtml(practice.itemName)}</label>
          <input class="input" id="list-text" type="text" autocomplete="off" data-new data-enter="[data-add]" data-key="new">
          <button class="button button--secondary" type="button" data-add data-key="add">Add</button>
        </div>
        <ol class="order">${items.join('')}</ol>`;
    },

    update(practice, answer, element) {
      if (element.matches('[data-add]')) {
        const text = element.closest('.practice').querySelector('[data-new]').value.trim();
        return text ? [...answer, { text }] : null;
      }
      if (element.matches('[data-remove]')) return answer.filter((item, index) => index !== Number(element.dataset.remove));
      const change = (position, values) => answer.map((item, index) => (index === Number(position) ? { ...item, ...values } : item));
      if (element.matches('[data-group]')) return change(element.dataset.index, { group: Number(element.dataset.group) });
      if (element.matches('[data-tick]')) return change(element.dataset.tick, { isTicked: element.checked });
      return null;
    },

    check(practice, answer) {
      const isFinished = (item) => (practice.groups ? item.group !== undefined : item.isTicked);
      return [
        { label: `Between ${practice.min} and ${practice.max} items (you have ${answer.length})`, isMet: answer.length >= practice.min && answer.length <= practice.max },
        { label: practice.groups ? 'Every item is in a group' : 'You used the list once and ticked off every step', isMet: answer.length > 0 && answer.every(isFinished) },
        { label: 'Every item says what to do, in at least two words', isMet: answer.length > 0 && answer.every((item) => app.checks.minWords(2).test(item.text)) }
      ];
    }
  };

  Object.assign(app.practiceTools, { form, talk, speak, breathe, folders, document: sharedDocument, pick, list });
})(window.ReSkill);
