// Spreadsheet apps run a cell that starts with one of these as a formula.
// Leading whitespace is skipped too, so the guard does not rely on input
// having been trimmed before it was saved.
const FORMULA_START = /^[\t\r\n]|^\s*[=+\-@]/;

// Excel needs the byte order mark to read the file as UTF-8.
const BOM = '\uFEFF';

/** Quotes one value, and makes text that looks like a formula show as text. */
function toCell(value) {
  let text = value == null ? '' : String(value);
  if (FORMULA_START.test(text)) text = `'${text}`;
  return `"${text.replaceAll('"', '""')}"`;
}

/**
 * Turns rows into a CSV file. Each column has a header and a function that
 * reads its value from a row.
 */
export function toCsv(columns, rows) {
  const lines = [
    columns.map((column) => toCell(column.header)),
    ...rows.map((row) => columns.map((column) => toCell(column.value(row)))),
  ];
  return BOM + lines.map((cells) => cells.join(',')).join('\r\n');
}
