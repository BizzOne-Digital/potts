type Cell = string | number | null | undefined;

/** Quotes a cell and neutralises spreadsheet formulas coming from public form input. */
export function csvCell(value: Cell) {
  let text = value === null || value === undefined ? "" : String(value);
  if (typeof value === "string" && /^[\s]*[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return `"${text.replace(/"/g, '""')}"`;
}

export function toCsv(rows: Cell[][]) {
  return rows.map((row) => row.map(csvCell).join(",")).join("\r\n");
}
