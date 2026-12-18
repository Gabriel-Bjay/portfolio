import { describe, expect, it } from "vitest";
import { LIMITS } from "./config";
import { checkFile } from "./prepare-upload";

describe("checkFile", () => {
  it("accepts JPG, PNG and WebP images", () => {
    for (const type of ["image/jpeg", "image/png", "image/webp"]) {
      expect(checkFile({ name: "scan", type, size: 1_000 })).toBeNull();
    }
  });

  it("explains that PDFs need a screenshot for now", () => {
    expect(checkFile({ name: "invoice.pdf", type: "application/pdf", size: 1_000 })).toMatch(/screenshot/);
    expect(checkFile({ name: "INVOICE.PDF", type: "", size: 1_000 })).toMatch(/PDFs/);
  });

  it("refuses other types and very large files", () => {
    expect(checkFile({ name: "photo.heic", type: "image/heic", size: 1_000 })).toBe("Please choose a JPG, PNG or WebP image.");
    expect(checkFile({ name: "big.jpg", type: "image/jpeg", size: LIMITS.maxUploadBytes + 1 })).toMatch(/15 MB/);
  });
});
