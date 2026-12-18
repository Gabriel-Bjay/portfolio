import { checkExtraction, type CheckReport } from "./checks";
import { formatAmount, parseAmountInput } from "./format";
import { FIELD_KEYS, NUMBER_FIELDS, type Extraction, type FieldKey } from "./schema";

/** The form's state: everything as the text a person sees and types. */
export type DraftLine = { description: string; quantity: string; unitPrice: string; amount: string };
export type Draft = {
  documentType: Extraction["documentType"];
  fields: Record<FieldKey, string>;
  lines: DraftLine[];
};

const LINE_NUMBER_KEYS = ["quantity", "unitPrice", "amount"] as const;

function numberText(n: number | null, money: boolean): string {
  if (n === null) return "";
  return money ? formatAmount(n) : String(n);
}

export function toDraft(data: Extraction): Draft {
  const fields = Object.fromEntries(
    FIELD_KEYS.map((key) => {
      const value = data[key];
      if (typeof value === "number") return [key, numberText(value, key !== "taxRate")];
      return [key, value ?? ""];
    }),
  ) as Record<FieldKey, string>;
  return {
    documentType: data.documentType,
    fields,
    lines: data.lineItems.map((line) => ({
      description: line.description ?? "",
      quantity: numberText(line.quantity, false),
      unitPrice: numberText(line.unitPrice, false),
      amount: numberText(line.amount, true),
    })),
  };
}

const asNumber = (text: string) => {
  const n = parseAmountInput(text);
  return n === null || Number.isNaN(n) ? null : n;
};
const asText = (text: string) => (text.trim() === "" ? null : text.trim());

export function fromDraft(draft: Draft): Extraction {
  const { fields } = draft;
  return {
    documentType: draft.documentType,
    supplier: asText(fields.supplier),
    documentNumber: asText(fields.documentNumber),
    issueDate: asText(fields.issueDate),
    dueDate: asText(fields.dueDate),
    currency: asText(fields.currency)?.toUpperCase() ?? null,
    subtotal: asNumber(fields.subtotal),
    taxRate: asNumber(fields.taxRate),
    tax: asNumber(fields.tax),
    total: asNumber(fields.total),
    lineItems: draft.lines.map((line) => ({
      description: asText(line.description),
      quantity: asNumber(line.quantity),
      unitPrice: asNumber(line.unitPrice),
      amount: asNumber(line.amount),
    })),
  };
}

const NOT_A_NUMBER = "Not a number.";

/** Checks the form as typed. Text in a number box is reported as such, not as a missing value. */
export function checkDraft(draft: Draft): CheckReport {
  const report = checkExtraction(fromDraft(draft));
  let issues = report.issues;

  const fields = { ...report.fields };
  for (const key of FIELD_KEYS) {
    if (!NUMBER_FIELDS.has(key) || !Number.isNaN(parseAmountInput(draft.fields[key]))) continue;
    if (fields[key].status === "ok") issues += 1;
    fields[key] = { status: "check", note: NOT_A_NUMBER };
  }

  const lines = report.lines.map((note, i) => {
    const typedBadly = LINE_NUMBER_KEYS.some((key) => Number.isNaN(parseAmountInput(draft.lines[i][key])));
    if (!typedBadly) return note;
    if (note === null) issues += 1;
    return NOT_A_NUMBER;
  });

  return { fields, lines, issues };
}
