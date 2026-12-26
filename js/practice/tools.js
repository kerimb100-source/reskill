/**
 * PRACTICE TOOLS: the interactive part of a lesson.
 *
 *   code    HTML and CSS editor with a live result
 *   sheet   spreadsheet with working formulas
 *   chat    conversation with a customer, colleague or employer
 *   match   put each item in the right group
 *   order   put steps in the right order
 *   spot    find the mistakes in a document
 *   fields  questions about a table that can be sorted and filtered
 *   write   text with a list of requirements
 *
 * More tools (forms, folders, speaking...) are in life-tools.js.
 *
 * Every tool is an object with the same functions, so course-practice.js can use
 * any of them in the same way:
 *   start(practice)                   -> the answer before the user does anything
 *   html(practice, answer)            -> HTML of the tool
 *   update(practice, answer, element) -> a new answer after a click or typing,
 *                                        or null if the element does not change it
 *   check(practice, answer)           -> [{ label, isMet }]
 *   refresh(root, practice, answer)   -> optional, updates results while typing
 *   redraws                           -> true if the tool must be drawn again after a change
 * One lesson can show two practices, so every id on the page contains practice.key.
 */
window.ReSkill = window.ReSkill || {};

(function (app) {
  'use strict';

  const { escapeHtml } = app.utils;

  /** Requirements for texts and code: js/data/checks.js creates them. */
  function runChecks(checks, text) {
    return checks.map((check) => ({ label: check.label, isMet: check.test(text) }));
  }

  // ---------- Code ----------

  /** Elements that never have a closing tag. */
  const VOID_TAGS = ['area', 'br', 'col', 'hr', 'img', 'input', 'link', 'meta', 'source', 'wbr'];

  /**
   * A small validator: checks that every opened tag is closed in the right order.
   * It puts opened tags on a pile, and every closing tag must match the top one.
   */
  function findTagProblems(text) {
    const problems = [];
    const opened = [];
    const getLine = (position) => text.slice(0, position).split('\n').length;
    // Comments are replaced with spaces, so that the line numbers stay the same.
    const visible = text.replace(/<!--[\s\S]*?-->/g, (comment) => comment.replace(/[^\n]/g, ' '));

    for (const match of visible.matchAll(/<(\/?)([a-z][a-z0-9]*)\b[^<>]*>/gi)) {
      const name = match[2].toLowerCase();
      const isClosing = match[1] === '/';
      if (!isClosing && !VOID_TAGS.includes(name)) opened.push({ name, line: getLine(match.index) });
      if (isClosing) {
        const place = opened.map((tag) => tag.name).lastIndexOf(name);
        if (place === -1) problems.push(`Line ${getLine(match.index)}: </${name}> closes an element that was never opened.`);
        // Everything above it on the pile was left open.
        else opened.splice(place).slice(1).forEach((tag) => problems.push(`Line ${tag.line}: <${tag.name}> is not closed.`));
      }
    }
    opened.forEach((tag) => problems.push(`Line ${tag.line}: <${tag.name}> is not closed.`));
    return problems;
  }

  function validatorHtml(text) {
    const problems = findTagProblems(text);
    if (problems.length === 0) return '<p class="is-right">Validator: no problems found.</p>';
    return `<p class="is-wrong">Validator: problems found.</p><ul class="project__notes">${problems.map((problem) => `<li>${escapeHtml(problem)}</li>`).join('')}</ul>`;
  }

  const code = {
    start: (practice) => ({ text: practice.start, isWide: false }),

    html(practice, answer) {
      const sizeButton = (label, isWide) => `
        <button class="practice__chip" type="button" data-wide="${isWide}" data-key="wide-${isWide}" aria-pressed="${answer.isWide === isWide}">${label}</button>`;
      return `
        <div class="practice__code">
          <label class="practice__label" for="practice-code-${practice.key}">Your code</label>
          <textarea class="input project__code" id="practice-code-${practice.key}" data-code data-key="code" rows="14" spellcheck="false" autocapitalize="off">${escapeHtml(answer.text)}</textarea>
          ${practice.validator ? `<div class="practice__validator" role="status">${validatorHtml(answer.text)}</div>` : ''}
          <div class="practice__bar">
            <p class="practice__label">Result</p>
            <div class="practice__chips" role="group" aria-label="Screen size of the result">${sizeButton('Phone', false)}${sizeButton('Laptop', true)}</div>
          </div>
          <div class="practice__screen${answer.isWide ? ' is-wide' : ''}">
            <iframe sandbox="" title="Result of your code" srcdoc="${escapeHtml(answer.text)}"></iframe>
          </div>
        </div>`;
    },

    update(practice, answer, element) {
      if (element.matches('[data-code]')) {
        const wasBroken = answer.wasBroken || (Boolean(practice.validator) && findTagProblems(element.value).length > 0);
        return { ...answer, text: element.value, wasBroken };
      }
      if (element.matches('[data-wide]')) return { ...answer, isWide: element.dataset.wide === 'true' };
      return null;
    },

    refresh(root, practice, answer) {
      const screen = root.querySelector('.practice__screen');
      const frame = screen.querySelector('iframe');
      if (frame.srcdoc !== answer.text) frame.srcdoc = answer.text;
      screen.classList.toggle('is-wide', answer.isWide);
      root.querySelectorAll('[data-wide]').forEach((button) => {
        button.setAttribute('aria-pressed', String(button.dataset.wide === String(answer.isWide)));
      });
      // The laptop is 1000 px wide, so it is made smaller to fit into the lesson.
      screen.style.setProperty('--scale', screen.clientWidth / 1000);
      if (practice.validator) root.querySelector('.practice__validator').innerHTML = validatorHtml(answer.text);
    },

    check(practice, answer) {
      const results = runChecks(practice.checks, answer.text);
      if (!practice.validator) return results;
      return [
        { label: 'You broke the page, and the validator found it', isMet: Boolean(answer.wasBroken) },
        { label: 'The validator finds no problems now', isMet: findTagProblems(answer.text).length === 0 },
        ...results
      ];
    }
  };

  // ---------- Write ----------

  const write = {
    start: (practice) => practice.start || '',

    html(practice, answer) {
      return `
        <label class="practice__label" for="practice-text-${practice.key}">${escapeHtml(practice.label)}</label>
        <textarea class="input" id="practice-text-${practice.key}" data-text data-key="text" rows="${practice.rows || 7}">${escapeHtml(answer)}</textarea>
        <ul class="project__checks">${practice.checks.map((check) => `<li>${escapeHtml(check.label)}</li>`).join('')}</ul>
        <p class="form__hint">Write in the language that you chose for the app or in English, because the check looks for certain words and facts.</p>`;
    },

    update: (practice, answer, element) => (element.matches('[data-text]') ? element.value : null),
    check: (practice, answer) => runChecks(practice.checks, answer)
  };

  // ---------- Spreadsheet ----------

  /** practice.rows is easier to write, but formulas need { A1: value }. Adds what the user typed. */
  function getCells(practice, answer) {
    const cells = {};
    practice.rows.forEach((row, rowIndex) => row.forEach((value, columnIndex) => {
      cells[app.formulas.toAddress({ column: columnIndex + 1, row: rowIndex + 1 })] = value;
    }));
    return { ...cells, ...answer };
  }

  /** The text shown in a cell. "17%" stays "17%", although its value is 0.17. */
  function showCell(cells, address) {
    const typed = String(cells[address] ?? '').trim();
    if (/^[\d.,]+%$/.test(typed)) return typed;
    return app.formulas.formatValue(app.formulas.getSafeValue(cells, address));
  }

  /** The options of the filter: every different value in the column, without the heading. */
  function filterOptions(practice, answer) {
    const cells = getCells(practice, answer);
    const values = practice.rows.slice(1).map((row, index) => String(cells[`${practice.filterColumn}${index + 2}`] || '').trim());
    const names = [...new Set(values.filter(Boolean).map((value) => value.toLowerCase()))].map((name) => values.find((value) => value.toLowerCase() === name));
    const current = answer.filter || '';
    return ['', ...names].map((name) => `<option value="${escapeHtml(name)}" ${name === current ? 'selected' : ''}>${escapeHtml(name || 'Show all')}</option>`).join('');
  }

  const sheet = {
    redraws: false,
    start: () => ({}), // only the cells the user has changed

    html(practice, answer) {
      const cells = getCells(practice, answer);
      const columnCount = Math.max(...practice.rows.map((row) => row.length));
      const columns = Array.from({ length: columnCount }, (item, index) => index + 1);

      const cellHtml = (address) => {
        const value = app.formulas.getSafeValue(cells, address);
        const text = escapeHtml(showCell(cells, address));
        const numberClass = typeof value === 'number' ? ' class="is-number"' : '';
        if (!practice.open.includes(address)) return `<td${numberClass}>${text}</td>`;
        return `<td class="is-open"><input type="text" value="${text}" data-cell="${address}" data-key="${address}" aria-label="Cell ${address}" autocomplete="off" autocapitalize="off" spellcheck="false"></td>`;
      };

      const rows = practice.rows.map((row, rowIndex) => `
          <tr><th scope="row">${rowIndex + 1}</th>${columns.map((column) => cellHtml(app.formulas.toAddress({ column, row: rowIndex + 1 }))).join('')}</tr>`);
      const copyButtons = (practice.copyDown || []).map(({ from, to }, index) => (
        `<button class="button button--secondary" type="button" data-copy="${index}" data-key="copy-${index}">Copy ${from} down to ${to}</button>`));

      return `
        <p class="practice__formula">Click a yellow cell and type. Formulas start with =</p>
        ${practice.filterColumn ? `<div class="practice__controls"><label>Filter by column ${practice.filterColumn} <select class="input" data-filter data-key="filter">${filterOptions(practice, answer)}</select></label></div>` : ''}
        <div class="table-scroll" tabindex="0" role="region" aria-label="Practice spreadsheet">
          <table class="sheet${practice.isWide ? ' is-wide' : ''}">
            <thead><tr><td></td>${columns.map((column) => `<th scope="col">${String.fromCharCode(64 + column)}</th>`).join('')}</tr></thead>
            <tbody>${rows.join('')}</tbody>
          </table>
        </div>
        ${copyButtons.length > 0 ? `<div class="practice__chips">${copyButtons.join('')}</div>` : ''}`;
    },

    update(practice, answer, element) {
      if (element.matches('[data-filter]')) return { ...answer, filter: element.value };
      if (element.matches('[data-cell]')) {
        const { cell } = element.dataset;
        const result = { ...answer, [cell]: element.value };
        // A changed value could disappear behind the filter, so the filter is turned off.
        if (cell.startsWith(practice.filterColumn)) result.filter = '';
        // Remembered for the task "change one amount and watch the total".
        const hasFormula = Object.keys(answer).some((key) => key !== cell && String(answer[key]).startsWith('='));
        if (hasFormula && typeof app.formulas.getSafeValue(result, cell) === 'number' && !element.value.startsWith('=')) result.changedAfterFormula = true;
        return result;
      }

      if (element.matches('[data-copy]')) {
        const { from, to } = practice.copyDown[element.dataset.copy];
        const start = app.formulas.parseAddress(from);
        const lastRow = app.formulas.parseAddress(to).row;
        const result = { ...answer };
        for (let row = start.row + 1; row <= lastRow; row += 1) {
          result[app.formulas.toAddress({ column: start.column, row })] = app.formulas.shiftFormula(answer[from] || '', row - start.row);
        }
        return result;
      }
      return null;
    },

    /** Like Excel: the active cell shows the formula, all others show the result. */
    refresh(root, practice, answer) {
      const cells = getCells(practice, answer);
      root.querySelectorAll('[data-cell]').forEach((input) => {
        const { cell } = input.dataset;
        const typed = String(cells[cell] ?? '');
        const isActive = input === document.activeElement;
        const isNumber = typeof app.formulas.getSafeValue(cells, cell) === 'number';
        const shown = isActive ? typed.replace(/^'/, '') : showCell(cells, cell);
        if (input.value !== shown) input.value = shown;
        input.classList.toggle('is-number', isNumber);
        if (isActive) {
          root.querySelector('.practice__formula').textContent = typed.trim().startsWith('=')
            ? `${cell}:  ${typed}  →  ${showCell(cells, cell)}`
            : `${cell}:  ${shown || 'empty'}`;
        }
      });
      if (practice.filterColumn) root.querySelector('[data-filter]').innerHTML = filterOptions(practice, answer);

      // Locked cells can contain formulas too.
      root.querySelectorAll('tbody tr').forEach((row, rowIndex) => {
        if (practice.filterColumn && rowIndex > 0) {
          const value = String(cells[`${practice.filterColumn}${rowIndex + 1}`] || '').trim();
          row.hidden = Boolean(answer.filter) && value.toLowerCase() !== answer.filter.toLowerCase();
        }
        [...row.querySelectorAll('td')].forEach((cell, columnIndex) => {
          if (!cell.querySelector('input')) cell.textContent = showCell(cells, app.formulas.toAddress({ column: columnIndex + 1, row: rowIndex + 1 }));
        });
      });
    },

    /**
     * A check has a label and one or more of these:
     *   cells: { E2: 42 }   the values that must be in the cells
     *   formula: { cell, sameAs }   the cell must give the same result as this formula.
     *                               Used when the user can change the numbers.
     *   uses: /SUM\(/i      what must be part of the formula
     *   plain: true         a typed value is enough, no formula is needed
     *   changed: 'C2'       the user must have changed this cell
     *   test: (sheet) =>    our own question, used when people type their own data (try-rules.js)
     */
    check(practice, answer) {
      const cells = getCells(practice, answer);
      const table = {
        answer,
        typed: (address) => String(cells[address] ?? '').trim(),
        value: (address) => app.formulas.getSafeValue(cells, address),
        calculate: (ownFormula) => app.formulas.getSafeValue({ ...cells, X1: ownFormula }, 'X1')
      };

      return practice.checks.map(({ label, cells: wantedCells, formula, uses, plain, changed, test }) => {
        if (test) return { label, isMet: Boolean(test(table)) };
        if (changed) {
          return { label, isMet: changed in answer && !practice.rows.flat().map(String).includes(answer[changed]) };
        }

        // X1 is an empty cell outside the table. It calculates our own formula with the user's numbers.
        const expected = formula
          ? { [formula.cell]: table.calculate(formula.sameAs) }
          : wantedCells;

        const isMet = Object.entries(expected).every(([address, wanted]) => {
          const value = app.formulas.getSafeValue(cells, address);
          const typed = String(cells[address] ?? '').trim();
          const isRight = typeof wanted === 'number'
            ? typeof value === 'number' && Math.abs(value - wanted) < 0.005
            : String(value).toLowerCase() === wanted.toLowerCase();
          return isRight && (plain || typed.startsWith('=')) && (!uses || uses.test(typed));
        });
        return { label, isMet };
      });
    }
  };

  // ---------- Conversation ----------

  /**
   * practice.steps = [{ says, options: [[text, reaction], ...] }]
   * The first option in the data is the right one. On the screen, its place
   * changes from step to step.
   */
  function getOptions(step, stepIndex) {
    const options = step.options.map(([text, reaction], index) => ({ text, reaction, index }));
    const shift = (stepIndex + 1) % options.length;
    return [...options.slice(shift), ...options.slice(0, shift)];
  }

  const chat = {
    redraws: true,
    start: () => ({ step: 0, tried: [] }), // tried = wrong options chosen in this step

    html(practice, answer) {
      const bubble = (who, text, className) => `
        <li class="chat__message ${className}"><span class="chat__name">${escapeHtml(who)}</span>${escapeHtml(text)}</li>`;
      const messages = practice.steps.slice(0, answer.step).map((step) => (
        bubble(practice.person, step.says, 'chat__message--other') + bubble('You', step.options[0][0], 'chat__message--me')));

      const current = practice.steps[answer.step];
      if (!current) {
        messages.push(bubble(practice.person, practice.ending, 'chat__message--other'));
        return `<ol class="chat" role="log" aria-label="Conversation">${messages.join('')}</ol>`;
      }

      const lastWrong = current.options[answer.tried[answer.tried.length - 1]];
      const buttons = getOptions(current, answer.step).map(({ text, index }) => `
          <button class="chat__option" type="button" data-option="${index}" data-key="option-${index}" ${answer.tried.includes(index) ? 'disabled' : ''}>${escapeHtml(text)}</button>`);
      return `
        <ol class="chat" role="log" aria-label="Conversation">${messages.join('')}${bubble(practice.person, current.says, 'chat__message--other')}</ol>
        ${lastWrong ? `<p class="chat__reaction" role="status">${escapeHtml(lastWrong[1])}</p>` : ''}
        <div class="chat__options" role="group" aria-label="What do you answer?">${buttons.join('')}</div>`;
    },

    update(practice, answer, element) {
      if (!element.matches('[data-option]')) return null;
      const option = Number(element.dataset.option);
      if (option === 0) return { step: answer.step + 1, tried: [] };
      return { ...answer, tried: [...answer.tried, option] };
    },

    check: (practice, answer) => [{ label: 'You finished the conversation', isMet: answer.step >= practice.steps.length }]
  };

  // ---------- Match ----------

  /** practice.items = [[text, index of the right group], ...] */
  const match = {
    start: () => [], // the chosen group for each item

    html(practice, answer) {
      return practice.items.map(([text], itemIndex) => `
        <fieldset class="match">
          <legend>${escapeHtml(text)}</legend>
          <div class="practice__chips">
            ${practice.groups.map((group, groupIndex) => `
              <label class="practice__chip">
                <input type="radio" name="match-${practice.key}-${itemIndex}" value="${groupIndex}" data-item="${itemIndex}" ${answer[itemIndex] === groupIndex ? 'checked' : ''}>${escapeHtml(group)}
              </label>`).join('')}
          </div>
        </fieldset>`).join('');
    },

    update(practice, answer, element) {
      if (!element.matches('[data-item]')) return null;
      const result = [...answer];
      result[element.dataset.item] = Number(element.value);
      return result;
    },

    check: (practice, answer) => practice.items.map(([text, group], index) => ({ label: text, isMet: answer[index] === group }))
  };

  // ---------- Order ----------

  /** practice.items are written in the right order. The answer is a list of their indexes. */
  const order = {
    redraws: true,

    /**
     * Mixed, but the same every time: 1, 3, 5, 0, 2, 4. It must not be random,
     * because start() runs again on every click until the first change is saved.
     */
    start(practice) {
      const indexes = practice.items.map((item, index) => index);
      return [...indexes.filter((index) => index % 2 === 1), ...indexes.filter((index) => index % 2 === 0)];
    },

    html(practice, answer) {
      return `<ol class="order">${answer.map((itemIndex, place) => `
        <li class="order__item">
          <span class="order__number">${place + 1}</span>
          <span class="order__text">${escapeHtml(practice.items[itemIndex])}</span>
          <button class="order__button" type="button" data-move="-1" data-place="${place}" data-key="up-${itemIndex}" aria-label="Move up: ${escapeHtml(practice.items[itemIndex])}">↑</button>
          <button class="order__button" type="button" data-move="1" data-place="${place}" data-key="down-${itemIndex}" aria-label="Move down: ${escapeHtml(practice.items[itemIndex])}">↓</button>
        </li>`).join('')}</ol>`;
    },

    update(practice, answer, element) {
      if (!element.matches('[data-move]')) return null;
      const from = Number(element.dataset.place);
      const to = from + Number(element.dataset.move);
      if (to < 0 || to >= answer.length) return null;
      const result = [...answer];
      [result[from], result[to]] = [result[to], result[from]]; // swap two items
      return result;
    },

    check: (practice, answer) => answer.map((itemIndex, place) => ({ label: `Place ${place + 1}: ${practice.items[itemIndex]}`, isMet: itemIndex === place }))
  };

  // ---------- Spot ----------

  /** practice.lines = [[text], [text, why it is wrong], ...] */
  const spot = {
    redraws: true,
    start: () => [], // indexes of the selected lines

    html(practice, answer) {
      return `<ul class="spot">${practice.lines.map(([text], index) => `
        <li><button class="spot__line" type="button" data-line="${index}" data-key="line-${index}" aria-pressed="${answer.includes(index)}">${escapeHtml(text)}</button></li>`).join('')}</ul>`;
    },

    update(practice, answer, element) {
      if (!element.matches('[data-line]')) return null;
      const line = Number(element.dataset.line);
      return answer.includes(line) ? answer.filter((index) => index !== line) : [...answer, line];
    },

    /** Explains what was found, but only says how many lines are still missing. */
    check(practice, answer) {
      const results = [];
      let missing = 0;
      practice.lines.forEach(([text, reason], index) => {
        const isSelected = answer.includes(index);
        if (reason && isSelected) results.push({ label: `${text} ${reason}`, isMet: true });
        if (!reason && isSelected) results.push({ label: `This one should not be selected: ${text}`, isMet: false });
        if (reason && !isSelected) missing += 1;
      });
      if (missing > 0) results.push({ label: `Still to find: ${missing}`, isMet: false });
      return results;
    }
  };

  // ---------- Questions about a table ----------

  /** Returns the rows after the filter and the sort chosen by the user. */
  function getVisibleRows({ table }, { sort, filter }) {
    const rows = table.rows.filter((row) => !filter || row[table.filterColumn] === filter);
    if (sort === '') return rows;
    const column = Number(sort);
    return [...rows].sort((a, b) => (typeof a[column] === 'number' ? b[column] - a[column] : a[column].localeCompare(b[column])));
  }

  /** practice.questions = [{ label, answer, hint, options? }]. With options, answer is an index. */
  const fields = {
    redraws: false,
    start: () => ({ values: [], sort: '', filter: '' }),

    html(practice, answer) {
      const { table } = practice;
      let tableHtml = '';
      if (table) {
        const option = (value, label, current) => `<option value="${escapeHtml(value)}" ${String(value) === current ? 'selected' : ''}>${escapeHtml(label)}</option>`;
        const filters = [...new Set(table.rows.map((row) => row[table.filterColumn]))];
        tableHtml = `
          <div class="practice__controls">
            <label>Sort by <select class="input" data-control="sort" data-key="sort">${option('', 'Original order', answer.sort)}${table.head.map((name, index) => option(index, name, answer.sort)).join('')}</select></label>
            <label>${escapeHtml(table.head[table.filterColumn])} <select class="input" data-control="filter" data-key="filter">${option('', 'Show all', answer.filter)}${filters.map((name) => option(name, name, answer.filter)).join('')}</select></label>
          </div>
          <div class="table-scroll" tabindex="0" role="region" aria-label="Practice table">
            <table class="table">
              <thead><tr>${table.head.map((name) => `<th scope="col">${escapeHtml(name)}</th>`).join('')}</tr></thead>
              <tbody>${getVisibleRows(practice, answer).map((row) => `<tr>${row.map((cell) => `<td>${escapeHtml(cell)}</td>`).join('')}</tr>`).join('')}</tbody>
            </table>
          </div>`;
      }

      const questions = practice.questions.map((question, index) => {
        const value = answer.values[index] ?? '';
        const field = question.options
          ? `<select class="input" id="field-${practice.key}-${index}" data-field="${index}" data-key="field-${index}"><option value="">Choose…</option>${question.options.map((text, i) => `<option value="${i}" ${value === String(i) ? 'selected' : ''}>${escapeHtml(text)}</option>`).join('')}</select>`
          : `<input class="input project__number" type="number" step="any" id="field-${practice.key}-${index}" data-field="${index}" data-key="field-${index}" value="${escapeHtml(value)}">`;
        return `<div class="practice__question"><label for="field-${practice.key}-${index}">${escapeHtml(question.label)}</label>${field}</div>`;
      });
      return tableHtml + questions.join('');
    },

    update(practice, answer, element) {
      if (element.matches('[data-control]')) return { ...answer, [element.dataset.control]: element.value };
      if (!element.matches('[data-field]')) return null;
      const values = [...answer.values];
      values[element.dataset.field] = element.value;
      return { ...answer, values };
    },

    refresh(root, practice, answer) {
      const body = root.querySelector('tbody');
      if (body) body.innerHTML = getVisibleRows(practice, answer).map((row) => `<tr>${row.map((cell) => `<td>${escapeHtml(cell)}</td>`).join('')}</tr>`).join('');
    },

    check: (practice, answer) => practice.questions.map((question, index) => {
      const value = answer.values[index] ?? '';
      const isMet = value !== '' && Math.abs(Number(value) - question.answer) < 0.005;
      return { label: isMet ? question.label : `${question.label} Hint: ${question.hint}`, isMet };
    })
  };

  app.practiceTools = { code, sheet, chat, match, order, spot, fields, write };
})(window.ReSkill);
