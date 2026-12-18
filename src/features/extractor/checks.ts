import { MONEY_TOLERANCE } from "./config";
import { formatAmount, isIsoDate } from "./format";
import { FIELD_KEYS, type Extraction, type FieldKey } from "./schema";

/**
 * Checks the extracted data against itself: dates, currency code, and whether the amounts add
 * up. These checks, not the model's own opinion, decide which fields get "Please check", so a
 * misread digit is caught the same way a careful bookkeeper would catch it.
 */

export type FieldCheck = { status: "ok" | "check"; note?: string };

export type CheckReport = {
  fields: Record<FieldKey, FieldCheck>;
  /** One note per line item, or null when the line is fine. */
  lines: (string | null)[];
  /** Fields and lines that need a look. 0 means everything checks out. */
  issues: number;
};

const REQUIRED: ReadonlySet<FieldKey> = new Set(["supplier", "documentNumber", "issueDate", "currency", "total"]);

const differs = (a: number, b: number) => Math.abs(a - b) > MONEY_TOLERANCE;

export function checkExtraction(data: Extraction): CheckReport {
  const fields = Object.fromEntries(FIELD_KEYS.map((key) => [key, { status: "ok" }])) as Record<FieldKey, FieldCheck>;
  const flag = (key: FieldKey, note: string) => {
    // The first problem found is the one shown; later checks build on earlier fields.
    if (fields[key].status === "ok") fields[key] = { status: "check", note };
  };

  for (const key of REQUIRED) {
    if (data[key] === null) flag(key, "Not found on the document.");
  }

  for (const key of ["issueDate", "dueDate"] as const) {
    const value = data[key];
    if (value !== null && !isIsoDate(value)) flag(key, "Not a valid date. Use YYYY-MM-DD.");
  }
  if (data.issueDate && data.dueDate && isIsoDate(data.issueDate) && isIsoDate(data.dueDate)) {
    if (data.dueDate < data.issueDate) flag("dueDate", "Due date is before the invoice date.");
  }

  if (data.currency !== null && !/^[A-Z]{3}$/.test(data.currency)) {
    flag("currency", "Use a 3-letter currency code, like GBP or KES.");
  }

  const lines = data.lineItems.map((line) => {
    if (line.quantity === null || line.unitPrice === null || line.amount === null) return null;
    const expected = line.quantity * line.unitPrice;
    return differs(expected, line.amount) ? `Quantity × unit price is ${formatAmount(expected)}.` : null;
  });

  const amounts = data.lineItems.map((line) => line.amount);
  if (data.subtotal !== null && amounts.length > 0 && amounts.every((a) => a !== null)) {
    const sum = amounts.reduce<number>((acc, a) => acc + (a ?? 0), 0);
    if (differs(sum, data.subtotal)) flag("subtotal", `Line items add up to ${formatAmount(sum)}.`);
  }

  if (data.subtotal !== null && data.taxRate !== null && data.tax !== null) {
    const expected = (data.subtotal * data.taxRate) / 100;
    if (differs(expected, data.tax)) flag("tax", `${data.taxRate}% of the subtotal is ${formatAmount(expected)}.`);
  }

  if (data.subtotal !== null && data.total !== null) {
    const expected = data.subtotal + (data.tax ?? 0);
    if (differs(expected, data.total)) {
      flag("total", data.tax === null ? `Subtotal is ${formatAmount(expected)}.` : `Subtotal plus tax is ${formatAmount(expected)}.`);
    }
  }

  const issues =
    FIELD_KEYS.filter((key) => fields[key].status === "check").length + lines.filter((note) => note !== null).length;
  return { fields, lines, issues };
}
