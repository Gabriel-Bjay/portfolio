import type { Extraction } from "./schema";

type Cell = string | number | null;

/** Quotes a cell when needed. Text that a spreadsheet would run as a formula (=, +, -, @) gets a
 *  leading apostrophe, so a hostile document cannot plant a formula in the user's sheet.
 *  Numbers are left as numbers so the sheet can add them up. */
function cell(value: Cell): string {
  if (value === null) return "";
  if (typeof value === "number") return String(value);
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return /[",\r\n]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
}

export function toCsv(rows: Cell[][]): string {
  return rows.map((row) => row.map(cell).join(",")).join("\r\n") + "\r\n";
}

export const DOCUMENT_HEADERS = [
  "Type",
  "Supplier",
  "Number",
  "Issue date",
  "Due date",
  "Currency",
  "Subtotal",
  "Tax rate %",
  "Tax",
  "Total",
  "Line items",
] as const;

function documentRow(data: Extraction): Cell[] {
  return [
    data.documentType,
    data.supplier,
    data.documentNumber,
    data.issueDate,
    data.dueDate,
    data.currency,
    data.subtotal,
    data.taxRate,
    data.tax,
    data.total,
    data.lineItems.length,
  ];
}

/** One row per document: what a bookkeeper pastes into a purchases sheet. */
export function documentsCsv(documents: Extraction[]): string {
  return toCsv([[...DOCUMENT_HEADERS], ...documents.map(documentRow)]);
}

export const LINE_HEADERS = ["Document number", "Description", "Quantity", "Unit price", "Amount"] as const;

/** One row per line item, tagged with its document number so rows from many documents can
 *  live in one sheet. */
export function lineItemsCsv(documents: Extraction[]): string {
  const rows = documents.flatMap((data) =>
    data.lineItems.map((line): Cell[] => [data.documentNumber, line.description, line.quantity, line.unitPrice, line.amount]),
  );
  return toCsv([[...LINE_HEADERS], ...rows]);
}
