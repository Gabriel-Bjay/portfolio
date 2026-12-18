import { describe, expect, it } from "vitest";
import { documentsCsv, lineItemsCsv, toCsv } from "./csv";
import { SAMPLES } from "./samples";

describe("toCsv", () => {
  it("quotes commas, quotes and line breaks", () => {
    expect(toCsv([["a,b", 'say "hi"', "two\nlines"]])).toBe('"a,b","say ""hi""","two\nlines"\r\n');
  });

  it("neutralises text that a spreadsheet would run as a formula", () => {
    expect(toCsv([["=HYPERLINK(\"x\")", "+1", "-2", "@SUM(A1)"]])).toBe(
      `"'=HYPERLINK(""x"")",'+1,'-2,'@SUM(A1)\r\n`,
    );
  });

  it("leaves numbers, including negative ones, as numbers", () => {
    expect(toCsv([[-12.5, 0, null]])).toBe("-12.5,0,\r\n");
  });
});

describe("documentsCsv", () => {
  it("writes one row per document under the headers", () => {
    const csv = documentsCsv([SAMPLES.invoice.extraction, SAMPLES.receipt.extraction]);
    expect(csv.split("\r\n")).toEqual([
      "Type,Supplier,Number,Issue date,Due date,Currency,Subtotal,Tax rate %,Tax,Total,Line items",
      "invoice,Northgate Fuel Supplies Ltd,NGF-2026-8842,2026-12-04,2026-01-04,GBP,1020,20,204,1224,4",
      "receipt,Mama Njeri Groceries,QK72H9XB4P,2026-12-12,,KES,,,,2350,0",
      "",
    ]);
  });
});

describe("lineItemsCsv", () => {
  it("tags each line with its document number", () => {
    const rows = lineItemsCsv([SAMPLES.invoice.extraction]).split("\r\n");
    expect(rows[0]).toBe("Document number,Description,Quantity,Unit price,Amount");
    expect(rows[1]).toBe('NGF-2026-8842,"Diesel, bulk delivery (litres)",600,1.35,810');
    expect(rows).toHaveLength(6);
  });
});
