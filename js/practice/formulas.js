/**
 * FORMULAS: a small calculator for the practice spreadsheets.
 *
 * It understands the formulas taught in the courses, for example
 *   =SUM(C2:C6)   =IF(B2<10,"Order","OK")   =E2*$H$1
 *
 * How it works:
 *   1. splitFormula() cuts the text into small pieces (tokens): SUM ( C2 : C6 )
 *   2. calculate() reads the pieces from left to right. Each function inside it
 *      handles one level: comparison -> plus/minus -> times/divide -> single value.
 *      That order is why 2+3*4 gives 14 and not 20.
 *
 * We do not use eval(), because it would run any code that the user types.
 */
window.ReSkill = window.ReSkill || {};

(function (app) {
  'use strict';

  /** Problems are thrown as errors with the same codes that Excel shows. */
  const fail = (code) => { throw new Error(code); };

  // ---------- Helpers for values ----------

  function toNumber(value) {
    if (value === '') return 0; // Excel treats an empty cell as 0
    const number = Number(value);
    return Number.isNaN(number) ? fail('#VALUE!') : number;
  }

  /** Text is compared without looking at capital letters, like in Excel. */
  function isSame(a, b) {
    return String(a).toLowerCase() === String(b).toLowerCase();
  }

  function compare(left, operator, right) {
    if (operator === '=') return isSame(left, right);
    if (operator === '<>') return !isSame(left, right);
    if (operator === '<') return left < right;
    if (operator === '>') return left > right;
    if (operator === '<=') return left <= right;
    return left >= right;
  }

  /** A condition for SUMIF and COUNTIF: "Food" or "<10". */
  function meetsCondition(value, condition) {
    const parts = String(condition).match(/^(<=|>=|<>|<|>|=)(.*)$/);
    if (!parts) return isSame(value, condition);
    const [, operator, limit] = parts;
    const isNumeric = limit !== '' && !Number.isNaN(Number(limit));
    if (!isNumeric) return compare(value, operator, limit);
    return typeof value === 'number' && compare(value, operator, Number(limit));
  }

  // ---------- Functions ----------
  // A range such as B2:C4 arrives as an array of rows: [[B2, C2], [B3, C3], [B4, C4]].

  const flatten = (args) => args.flat(Infinity);

  /** Like Excel, only real numbers count. Numbers stored as text are ignored. */
  const onlyNumbers = (args) => flatten(args).filter((value) => typeof value === 'number');

  const add = (numbers) => numbers.reduce((total, number) => total + number, 0);

  const functions = {
    SUM: (...args) => add(onlyNumbers(args)),
    COUNT: (...args) => onlyNumbers(args).length,
    MIN: (...args) => Math.min(...onlyNumbers(args)),
    MAX: (...args) => Math.max(...onlyNumbers(args)),
    AVERAGE: (...args) => {
      const numbers = onlyNumbers(args);
      return numbers.length > 0 ? add(numbers) / numbers.length : fail('#DIV/0!');
    },
    ROUND: (value, digits = 0) => Number(toNumber(value).toFixed(digits)),
    IF: (condition, whenTrue, whenFalse = false) => (condition ? whenTrue : whenFalse),
    COUNTIF: (range, condition) => flatten([range]).filter((value) => meetsCondition(value, condition)).length,
    SUMIF: (range, condition, sumRange = range) => {
      const amounts = flatten([sumRange]);
      return add(onlyNumbers(amounts.filter((amount, i) => meetsCondition(flatten([range])[i], condition))));
    },
    XLOOKUP: (wanted, searchRange, resultRange) => {
      const position = flatten([searchRange]).findIndex((value) => isSame(value, wanted));
      return position === -1 ? fail('#N/A') : flatten([resultRange])[position];
    },
    VLOOKUP: (wanted, table, column, isApproximate = true) => {
      if (isApproximate) fail('#N/A'); // the course teaches only the exact match (FALSE)
      const row = table.find((cells) => isSame(cells[0], wanted));
      return row ? row[column - 1] ?? fail('#REF!') : fail('#N/A');
    }
  };

  // ---------- Reading a formula ----------

  /** Example: 'SUM(C2:C6)' -> ['SUM', '(', 'C2', ':', 'C6', ')'] */
  function splitFormula(text) {
    const tokenPattern = /"[^"]*"|\$?[A-Z]+\$?\d+|\d+(?:\.\d+)?|[A-Z]+|<=|>=|<>|[-+*/=<>(),;:%]/gi;
    const tokens = text.match(tokenPattern) || [];
    const isEverythingRead = tokens.join('').replace(/\s/g, '') === text.replace(/\s/g, '');
    return isEverythingRead ? tokens : fail('#NAME?');
  }

  const isCell = (token) => /^\$?[A-Z]+\$?\d+$/i.test(token);

  /** 'B3' -> { column: 2, row: 3 } */
  function parseAddress(address) {
    const [, letter, row] = address.replace(/\$/g, '').toUpperCase().match(/^([A-Z]+)(\d+)$/);
    return { column: letter.charCodeAt(0) - 64, row: Number(row) }; // 'A' has the code 65
  }

  /** { column: 2, row: 3 } -> 'B3' */
  function toAddress({ column, row }) {
    return String.fromCharCode(64 + column) + row;
  }

  /** getValue(address) returns the value of another cell. */
  function calculate(text, getValue) {
    const tokens = splitFormula(text);
    let position = 0;

    const next = () => tokens[position];
    const take = () => { position += 1; return tokens[position - 1]; };
    const expect = (token) => { if (take() !== token) fail('#ERROR!'); };

    function readRange(first) {
      take(); // the colon
      const start = parseAddress(first);
      const end = isCell(next() || '') ? parseAddress(take()) : fail('#REF!');
      const rows = [];
      for (let row = start.row; row <= end.row; row += 1) {
        const cells = [];
        for (let column = start.column; column <= end.column; column += 1) cells.push(getValue(toAddress({ column, row })));
        rows.push(cells);
      }
      return rows;
    }

    function readFunction(name) {
      if (!functions[name]) fail('#NAME?');
      const args = [];
      expect('(');
      while (next() !== ')') {
        args.push(readComparison());
        // Excel uses a comma or a semicolon, depending on the settings.
        if (next() === ',' || next() === ';') take();
        else if (next() !== ')') fail('#ERROR!');
      }
      expect(')');
      return functions[name](...args);
    }

    function readSingleValue() {
      const token = take();
      if (token === undefined) fail('#ERROR!');
      if (token === '-') return -toNumber(readSingleValue());
      if (token === '(') {
        const value = readComparison();
        expect(')');
        return value;
      }
      if (token.startsWith('"')) return token.slice(1, -1);
      if (isCell(token)) return next() === ':' ? readRange(token) : getValue(toAddress(parseAddress(token)));
      if (/^\d/.test(token)) {
        if (next() !== '%') return Number(token);
        take();
        return Number(token) / 100;
      }
      const name = token.toUpperCase();
      if (name === 'TRUE' || name === 'FALSE') return name === 'TRUE';
      return /^[A-Z]+$/.test(name) ? readFunction(name) : fail('#ERROR!');
    }

    function readProduct() {
      let result = readSingleValue();
      while (next() === '*' || next() === '/') {
        const operator = take();
        const right = toNumber(readSingleValue());
        if (operator === '/' && right === 0) fail('#DIV/0!');
        result = operator === '*' ? toNumber(result) * right : toNumber(result) / right;
      }
      return result;
    }

    function readSum() {
      let result = readProduct();
      while (next() === '+' || next() === '-') {
        const sign = take() === '+' ? 1 : -1;
        result = toNumber(result) + sign * toNumber(readProduct());
      }
      return result;
    }

    function readComparison() {
      const left = readSum();
      if (!['=', '<>', '<', '>', '<=', '>='].includes(next())) return left;
      const operator = take();
      return compare(left, operator, readSum());
    }

    const result = readComparison();
    if (position < tokens.length) fail('#ERROR!'); // something was left over
    return Array.isArray(result) ? fail('#VALUE!') : result;
  }

  // ---------- Whole sheet ----------

  /** Turns what is typed in a cell into a value. A leading ' means "number stored as text". */
  function readPlainValue(typed) {
    if (typed.startsWith("'")) return typed.slice(1);
    const match = typed.trim().match(/^(-?\d+(?:[.,]\d+)?)(%?)$/);
    if (!match) return typed.trim();
    const number = Number(match[1].replace(',', '.'));
    return match[2] ? number / 100 : number;
  }

  /**
   * The value of one cell. cells = { A1: 'Price', B2: '=A2*2' }
   * "path" remembers which cells we are already calculating, so a formula
   * that refers to itself gives an error and not an endless loop.
   */
  function getCellValue(cells, address, path = []) {
    const typed = String(cells[address] ?? '');
    if (!typed.trim().startsWith('=')) return readPlainValue(typed);
    if (path.includes(address)) return fail('#CIRCULAR!');
    return calculate(typed.trim().slice(1), (other) => getCellValue(cells, other, [...path, address]));
  }

  /** Same as getCellValue, but returns the error code as text, ready to show in the cell. */
  function getSafeValue(cells, address) {
    try {
      return getCellValue(cells, address);
    } catch (error) {
      return error.message.startsWith('#') ? error.message : '#ERROR!';
    }
  }

  /** 0.1 + 0.2 gives 0.30000000000000004 in JavaScript, so results are rounded for display. */
  function formatValue(value) {
    if (typeof value === 'boolean') return value ? 'TRUE' : 'FALSE';
    return typeof value === 'number' ? String(Number(value.toFixed(4))) : value;
  }

  /**
   * Moves a formula down, like copying it in Excel.
   * Example: shiftFormula('=E2*$H$1', 1) -> '=E3*$H$1'
   */
  function shiftFormula(formula, rows) {
    return formula.replace(/"[^"]*"|(\$?[A-Z]+)(\$?)(\d+)/gi, (match, column, lock, row) => {
      if (!column || lock) return match; // text in quotes, or a locked row
      return column + (Number(row) + rows);
    });
  }

  app.formulas = { getSafeValue, formatValue, shiftFormula, toAddress, parseAddress };
})(window.ReSkill);
