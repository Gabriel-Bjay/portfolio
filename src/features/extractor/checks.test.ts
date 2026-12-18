import { describe, expect, it } from "vitest";
import { checkExtraction } from "./checks";
import { SAMPLES } from "./samples";
import type { Extraction } from "./schema";

const invoice = SAMPLES.invoice.extraction;
const fixed: Extraction = { ...invoice, dueDate: "2027-01-04" };

describe("checkExtraction", () => {
  it("passes a consistent invoice", () => {
    const report = checkExtraction(fixed);
    expect(report.issues).toBe(0);
    expect(report.lines).toEqual([null, null, null, null]);
  });

  it("catches the misread due date in the invoice sample, and nothing else", () => {
    const report = checkExtraction(invoice);
    expect(report.issues).toBe(1);
    expect(report.fields.dueDate).toEqual({ status: "check", note: "Due date is before the invoice date." });
  });

  it("passes the receipt sample, which has no tax, subtotal or lines", () => {
    expect(checkExtraction(SAMPLES.receipt.extraction).issues).toBe(0);
  });

  it("flags required fields that are missing", () => {
    const report = checkExtraction({ ...fixed, supplier: null, total: null });
    expect(report.fields.supplier.note).toBe("Not found on the document.");
    expect(report.fields.total.note).toBe("Not found on the document.");
    expect(report.fields.dueDate.status).toBe("ok");
  });

  it("does not require optional fields", () => {
    const report = checkExtraction({ ...fixed, dueDate: null, taxRate: null });
    expect(report.issues).toBe(0);
  });

  it("flags dates that are not real YYYY-MM-DD dates", () => {
    const report = checkExtraction({ ...fixed, issueDate: "04/12/2026", dueDate: "2027-02-30" });
    expect(report.fields.issueDate.note).toBe("Not a valid date. Use YYYY-MM-DD.");
    expect(report.fields.dueDate.note).toBe("Not a valid date. Use YYYY-MM-DD.");
  });

  it("flags a currency that is not a 3-letter code", () => {
    expect(checkExtraction({ ...fixed, currency: "£" }).fields.currency.status).toBe("check");
    expect(checkExtraction({ ...fixed, currency: "gbp" }).fields.currency.status).toBe("check");
  });

  it("flags a line whose quantity times price does not match its amount", () => {
    const lineItems = fixed.lineItems.map((line, i) => (i === 1 ? { ...line, amount: 9 } : line));
    const report = checkExtraction({ ...fixed, lineItems });
    expect(report.lines[1]).toBe("Quantity × unit price is 90.00.");
    // The subtotal no longer matches the lines either.
    expect(report.fields.subtotal.note).toBe("Line items add up to 939.00.");
  });

  it("flags tax that does not match the rate", () => {
    expect(checkExtraction({ ...fixed, tax: 240 }).fields.tax.note).toBe("20% of the subtotal is 204.00.");
  });

  it("flags a total that is not subtotal plus tax", () => {
    expect(checkExtraction({ ...fixed, total: 1242 }).fields.total.note).toBe("Subtotal plus tax is 1,224.00.");
  });

  it("allows a penny of rounding", () => {
    expect(checkExtraction({ ...fixed, total: 1224.01 }).issues).toBe(0);
  });

  it("skips the line sum when a line has no amount", () => {
    const lineItems = [...fixed.lineItems, { description: "Note", quantity: null, unitPrice: null, amount: null }];
    expect(checkExtraction({ ...fixed, lineItems }).fields.subtotal.status).toBe("ok");
  });
});
