import { z } from "zod";
import { ACCEPTED_TYPES, LIMITS } from "./config";

/** Accepts a number, or a string like "£1,224.00" that a model sometimes returns, as a number.
 *  Anything unreadable becomes null so the checks flag it, rather than failing the whole read. */
const amount = z.union([z.number(), z.string(), z.null()]).transform((value): number | null => {
  if (value === null) return null;
  if (typeof value === "number") return Number.isFinite(value) ? value : null;
  const cleaned = value.replace(/[^\d.-]/g, "");
  if (cleaned === "" || cleaned === "-" || cleaned === ".") return null;
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : null;
});

/** Empty strings become null, and long ones are cut, so one odd field cannot fail the read. */
const text = z.union([z.string(), z.null()]).transform((value): string | null => {
  const trimmed = value?.trim() ?? "";
  return trimmed === "" ? null : trimmed.slice(0, LIMITS.maxTextChars);
});

const lineItemSchema = z.object({
  description: text,
  quantity: amount,
  unitPrice: amount,
  amount: amount,
});

/** What the model must return, and what the form edits. Every field is present; a field the
 *  document does not show is null. */
export const extractionSchema = z.object({
  documentType: z.enum(["invoice", "receipt"]).catch("invoice"),
  supplier: text,
  documentNumber: text,
  issueDate: text,
  dueDate: text,
  currency: text,
  subtotal: amount,
  taxRate: amount,
  tax: amount,
  total: amount,
  lineItems: z.array(lineItemSchema).transform((items) => items.slice(0, LIMITS.maxLineItems)),
});

export type Extraction = z.output<typeof extractionSchema>;
export type LineItem = Extraction["lineItems"][number];

/** The header fields a person sees and edits, in display order. */
export const FIELD_KEYS = [
  "supplier",
  "documentNumber",
  "issueDate",
  "dueDate",
  "currency",
  "subtotal",
  "taxRate",
  "tax",
  "total",
] as const;
export type FieldKey = (typeof FIELD_KEYS)[number];

export const NUMBER_FIELDS: ReadonlySet<FieldKey> = new Set(["subtotal", "taxRate", "tax", "total"]);

const nullableString = { type: ["string", "null"] } as const;
const nullableNumber = { type: ["number", "null"] } as const;

/**
 * The same shape as extractionSchema, as JSON Schema for the model's structured output.
 * Written out by hand because strict mode needs every key listed in `required` and
 * `additionalProperties: false` on every object; schema.test.ts checks the two agree.
 */
export const EXTRACTION_JSON_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["documentType", ...FIELD_KEYS, "lineItems"],
  properties: {
    documentType: { type: "string", enum: ["invoice", "receipt"] },
    supplier: { ...nullableString, description: "Business that issued the document or was paid." },
    documentNumber: { ...nullableString, description: "Invoice number, receipt number or transaction ID." },
    issueDate: { ...nullableString, description: "Date the document was issued, as YYYY-MM-DD." },
    dueDate: { ...nullableString, description: "Payment due date as YYYY-MM-DD, or null if none." },
    currency: { ...nullableString, description: "ISO 4217 code, e.g. GBP, USD, KES." },
    subtotal: { ...nullableNumber, description: "Total before tax." },
    taxRate: { ...nullableNumber, description: "Tax rate in percent, e.g. 20 for 20% VAT." },
    tax: { ...nullableNumber, description: "Tax amount." },
    total: { ...nullableNumber, description: "Amount due or paid, including tax." },
    lineItems: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["description", "quantity", "unitPrice", "amount"],
        properties: {
          description: nullableString,
          quantity: nullableNumber,
          unitPrice: nullableNumber,
          amount: nullableNumber,
        },
      },
    },
  },
} as const;

/** POST /api/extract body. The image is base64 without a data: prefix. */
export const extractRequestSchema = z.object({
  mimeType: z.enum(ACCEPTED_TYPES),
  image: z
    .string()
    .min(1)
    .max(Math.ceil((LIMITS.maxImageBytes * 4) / 3) + 4)
    .regex(/^[A-Za-z0-9+/]+={0,2}$/, "Image must be base64"),
});

export type ExtractRequest = z.infer<typeof extractRequestSchema>;

export type ParseResult<T> = { ok: true; data: T } | { ok: false; issues: { path: string; message: string }[] };

/** Validates an already-parsed JSON body. Issue messages describe limits, never echo input. */
export function parseExtractRequest(input: unknown): ParseResult<ExtractRequest> {
  const result = extractRequestSchema.safeParse(input);
  if (result.success) return { ok: true, data: result.data };
  return {
    ok: false,
    issues: result.error.issues.slice(0, 5).map((issue) => ({
      path: issue.path.join(".") || "(body)",
      message: issue.message,
    })),
  };
}

/** Reads a model's answer. Null when it is not the expected shape at all. */
export function parseExtraction(input: unknown): Extraction | null {
  const result = extractionSchema.safeParse(input);
  return result.success ? result.data : null;
}
