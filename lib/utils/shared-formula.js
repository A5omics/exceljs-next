const colCache = require('./col-cache');

const sheetRx = /[a-z_\-0-9]*!(?=[a-z0-9_$]{2})/iy;
const sheetCharsRx = /[a-z_\-0-9]*/iy;
const nameRx = /[a-z0-9_$]{2,}/iy;
const CRrx = /^([$])?([a-z]+)([$])?([1-9][0-9]*)$/i;

// [exceljs-hardened] VULN-09: Excel itself caps a formula at 8192 characters, so no valid file is
// affected: longer formulas are returned unchanged, not slid.
const MAX_FORMULA_LENGTH = 8192;

function matchEnd(rx, text, index) {
  rx.lastIndex = index;
  return rx.test(text) ? rx.lastIndex : -1;
}

function slideName(name, offset, to) {
  const match = CRrx.exec(name);
  if (!match) {
    return name;
  }
  const [, colDollar, colName, rowDollar, rowStr] = match;
  const colStr = colName.toUpperCase();
  if (colStr.length > 3 || (colStr.length === 3 && colStr > 'XFD')) {
    // > XFD is the highest col number in excel 2007 and beyond, so this is a named range
    return name;
  }
  let col = colCache.l2n(colStr);
  let row = parseInt(rowStr, 10);
  if (!colDollar) {
    col += to.col - offset.col;
  }
  if (!rowDollar) {
    row += to.row - offset.row;
  }
  return (colDollar || '') + colCache.n2l(col) + (rowDollar || '') + row;
}

function slideFormula(formula, fromCell, toCell) {
  if (typeof formula === 'string' && formula.length > MAX_FORMULA_LENGTH) {
    return formula;
  }
  const offset = colCache.decode(fromCell);
  const to = colCache.decode(toCell);
  let result = '';
  let copied = 0;
  let index = 0;
  // CVE-2026-128345: when no sheet prefix starts at a character, none starts in the rest of that run
  // either. Remembering where the run ends keeps the scan linear.
  let noSheetBefore = 0;
  while (index < formula.length) {
    let nameStart = index;
    if (index >= noSheetBefore) {
      const sheetEnd = matchEnd(sheetRx, formula, index);
      if (sheetEnd === -1) {
        noSheetBefore = matchEnd(sheetCharsRx, formula, index);
      } else {
        nameStart = sheetEnd;
      }
    }
    const nameEnd = matchEnd(nameRx, formula, nameStart);
    if (nameEnd === -1) {
      index++;
    } else {
      if (formula[nameEnd] !== '(') {
        const name = formula.slice(nameStart, nameEnd);
        result += formula.slice(copied, nameStart) + slideName(name, offset, to);
        copied = nameEnd;
      }
      index = nameEnd;
    }
  }
  return result + formula.slice(copied);
}

module.exports = {
  slideFormula,
};
