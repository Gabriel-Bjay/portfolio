import { describe, expect, it } from "vitest";
import { ACCEPTED_TYPES, LIMITS } from "./config";
import { SAMPLES } from "./samples";
import { EXTRACTION_JSON_SCHEMA, FIELD_KEYS, parseExtractRequest, parseExtraction } from "./schema";

describe("parseExtraction", () => {
  it("accepts both saved samples unchanged", () => {
    for (const sample of Object.values(SAMPLES)) {
      expect(parseExtraction(sample.extraction)).toEqual(sample.extraction);
    }
  });

  it("reads amounts a model returns as text", () => {
    const parsed = parseExtraction({ ...SAMPLES.invoice.extraction, total: "£1,224.00", tax: "n/a" });
    expect(parsed?.total).toBe(1224);
    expect(parsed?.tax).toBeNull();
  });

  it("turns blank text into null and cuts very long text", () => {
    const parsed = parseExtraction({ ...SAMPLES.invoice.extraction, supplier: "   ", documentNumber: "x".repeat(500) });
    expect(parsed?.supplier).toBeNull();
    expect(parsed?.documentNumber).toHaveLength(LIMITS.maxTextChars);
  });

  it("treats an unknown document type as an invoice", () => {
    expect(parseExtraction({ ...SAMPLES.invoice.extraction, documentType: "bill" })?.documentType).toBe("invoice");
  });

  it("keeps at most the line item limit", () => {
    const line = SAMPLES.invoice.extraction.lineItems[0];
    const parsed = parseExtraction({ ...SAMPLES.invoice.extraction, lineItems: Array(80).fill(line) });
    expect(parsed?.lineItems).toHaveLength(LIMITS.maxLineItems);
  });

  it("returns null for something that is not an extraction", () => {
    expect(parseExtraction("hello")).toBeNull();
    expect(parseExtraction({ supplier: "Only one field" })).toBeNull();
  });
});

describe("EXTRACTION_JSON_SCHEMA", () => {
  it("lists every field as required, as strict structured output needs", () => {
    expect([...EXTRACTION_JSON_SCHEMA.required].sort()).toEqual(
      [...Object.keys(EXTRACTION_JSON_SCHEMA.properties)].sort(),
    );
    expect(EXTRACTION_JSON_SCHEMA.required).toEqual(expect.arrayContaining([...FIELD_KEYS, "documentType", "lineItems"]));
    const line = EXTRACTION_JSON_SCHEMA.properties.lineItems.items;
    expect([...line.required].sort()).toEqual(Object.keys(line.properties).sort());
    expect(line.additionalProperties).toBe(false);
  });

  it("has the same keys as the saved samples", () => {
    expect(Object.keys(EXTRACTION_JSON_SCHEMA.properties).sort()).toEqual(
      Object.keys(SAMPLES.invoice.extraction).sort(),
    );
  });
});

describe("parseExtractRequest", () => {
  const image = Buffer.from("fake image bytes").toString("base64");

  it("accepts each allowed image type", () => {
    for (const mimeType of ACCEPTED_TYPES) {
      expect(parseExtractRequest({ mimeType, image }).ok).toBe(true);
    }
  });

  it("refuses PDFs and other types", () => {
    expect(parseExtractRequest({ mimeType: "application/pdf", image }).ok).toBe(false);
  });

  it("refuses a data URL or text that is not base64", () => {
    expect(parseExtractRequest({ mimeType: "image/png", image: `data:image/png;base64,${image}` }).ok).toBe(false);
    expect(parseExtractRequest({ mimeType: "image/png", image: "not base64!" }).ok).toBe(false);
  });

  it("refuses an image over the size limit without echoing it", () => {
    const result = parseExtractRequest({ mimeType: "image/png", image: "A".repeat(LIMITS.maxImageBytes * 2) });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(JSON.stringify(result.issues).length).toBeLessThan(500);
  });
});
