import { describe, expect, it } from "vitest";
import { checkDraft, fromDraft, toDraft } from "./draft";
import { parseAmountInput } from "./format";
import { SAMPLES } from "./samples";

describe("toDraft and fromDraft", () => {
  it("round-trip both samples without changing the data", () => {
    for (const sample of Object.values(SAMPLES)) {
      expect(fromDraft(toDraft(sample.extraction))).toEqual(sample.extraction);
    }
  });

  it("shows money with two decimals and thousands separators", () => {
    const draft = toDraft(SAMPLES.invoice.extraction);
    expect(draft.fields.total).toBe("1,224.00");
    expect(draft.fields.taxRate).toBe("20");
    expect(draft.lines[1]).toEqual({ description: "AdBlue (litres)", quantity: "100", unitPrice: "0.9", amount: "90.00" });
  });

  it("upper-cases the currency a person types", () => {
    const draft = toDraft(SAMPLES.invoice.extraction);
    draft.fields.currency = "gbp";
    expect(fromDraft(draft).currency).toBe("GBP");
  });
});

describe("checkDraft", () => {
  it("clears the flag once the due date is corrected", () => {
    const draft = toDraft(SAMPLES.invoice.extraction);
    expect(checkDraft(draft).issues).toBe(1);
    draft.fields.dueDate = "2027-01-04";
    expect(checkDraft(draft).issues).toBe(0);
  });

  it("reports text in a number box as not a number", () => {
    const draft = toDraft({ ...SAMPLES.invoice.extraction, dueDate: "2027-01-04" });
    draft.fields.tax = "twenty";
    draft.lines[0].quantity = "lots";
    const report = checkDraft(draft);
    expect(report.fields.tax).toEqual({ status: "check", note: "Not a number." });
    expect(report.lines[0]).toBe("Not a number.");
    // The tax box, the line, and the total: with no readable tax, subtotal alone is not the total.
    expect(report.issues).toBe(3);
    expect(report.fields.total.status).toBe("check");
  });
});

describe("parseAmountInput", () => {
  it("reads common ways of writing money", () => {
    expect(parseAmountInput("1,224.00")).toBe(1224);
    expect(parseAmountInput("£ 30")).toBe(30);
    expect(parseAmountInput("")).toBeNull();
    expect(parseAmountInput("1.2.3")).toBeNaN();
  });
});
