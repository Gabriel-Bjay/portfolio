import { describe, expect, it, vi } from "vitest";
import { createRateLimiter } from "@/features/chatbot/rate-limit";
import { LIMITS, RATE_LIMIT } from "./config";
import { handleExtract, liveReading, MESSAGES, type ExtractDeps } from "./handler";
import { UpstreamError, type DocumentReader } from "./providers";
import { SAMPLES } from "./samples";

const PNG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 13]).toString("base64");
const JPEG = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0, 16]).toString("base64");

function reader(name: DocumentReader["name"], result: () => Promise<unknown>): DocumentReader & { calls: number } {
  const r = {
    name,
    calls: 0,
    read: async () => {
      r.calls += 1;
      return result();
    },
  };
  return r;
}

function makeDeps(overrides: Partial<ExtractDeps> = {}): ExtractDeps {
  return {
    limiter: createRateLimiter({ ...RATE_LIMIT }),
    readers: [reader("groq", async () => SAMPLES.invoice.extraction)],
    ...overrides,
  };
}

let counter = 0;
function post(body: unknown): Request {
  counter += 1;
  return new Request("http://localhost/api/extract", {
    method: "POST",
    headers: { "content-type": "application/json", "x-forwarded-for": `198.51.100.${counter % 250}` },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}

describe("handleExtract", () => {
  it("returns the reading from the first service", async () => {
    const res = await handleExtract(post({ mimeType: "image/png", image: PNG }), makeDeps());
    expect(res.status).toBe(200);
    expect(res.headers.get("cache-control")).toBe("no-store");
    expect(await res.json()).toEqual({ extraction: SAMPLES.invoice.extraction, reader: "groq" });
  });

  it("falls back to the next service when the first fails, and logs no content", async () => {
    const onUpstreamError = vi.fn();
    const groq = reader("groq", async () => {
      throw new UpstreamError("Groq request failed", 429);
    });
    const gemini = reader("gemini", async () => SAMPLES.receipt.extraction);
    const res = await handleExtract(post({ mimeType: "image/jpeg", image: JPEG }), makeDeps({ readers: [groq, gemini], onUpstreamError }));
    expect(await res.json()).toMatchObject({ reader: "gemini" });
    expect(onUpstreamError).toHaveBeenCalledWith({ reader: "groq", name: "UpstreamError", status: 429 });
  });

  it("moves on when a service answers in the wrong shape", async () => {
    const groq = reader("groq", async () => "not json at all");
    const gemini = reader("gemini", async () => SAMPLES.invoice.extraction);
    const res = await handleExtract(post({ mimeType: "image/png", image: PNG }), makeDeps({ readers: [groq, gemini] }));
    expect(res.status).toBe(200);
    expect(gemini.calls).toBe(1);
  });

  it("returns 502 with a friendly message when every service fails", async () => {
    const failing = reader("groq", async () => {
      throw new Error("boom");
    });
    const res = await handleExtract(post({ mimeType: "image/png", image: PNG }), makeDeps({ readers: [failing] }));
    expect(res.status).toBe(502);
    expect(await res.json()).toEqual({ error: MESSAGES.failed });
  });

  it("says so when the image is not a document", async () => {
    const empty = { ...SAMPLES.receipt.extraction, supplier: null, documentNumber: null, issueDate: null, total: null };
    const res = await handleExtract(post({ mimeType: "image/png", image: PNG }), makeDeps({ readers: [reader("groq", async () => empty)] }));
    expect(res.status).toBe(422);
    expect(await res.json()).toEqual({ error: MESSAGES.notDocument });
  });

  it("returns 503 when no AI key is configured", async () => {
    const deps = makeDeps({ readers: [] });
    expect(liveReading(deps)).toBe(false);
    const res = await handleExtract(post({ mimeType: "image/png", image: PNG }), deps);
    expect(res.status).toBe(503);
    expect(await res.json()).toEqual({ error: MESSAGES.off });
  });

  it("refuses a file whose bytes do not match its declared type", async () => {
    const deps = makeDeps();
    const res = await handleExtract(post({ mimeType: "image/png", image: JPEG }), deps);
    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ error: MESSAGES.notImage });
    const notAnImage = Buffer.from("%PDF-1.7 hello").toString("base64");
    expect((await handleExtract(post({ mimeType: "image/jpeg", image: notAnImage }), deps)).status).toBe(400);
  });

  it("refuses bad JSON, bad fields and oversized bodies", async () => {
    const deps = makeDeps();
    expect((await handleExtract(post("{nope"), deps)).status).toBe(400);
    expect((await handleExtract(post({ mimeType: "application/pdf", image: PNG }), deps)).status).toBe(400);
    expect((await handleExtract(post("x".repeat(LIMITS.maxBodyChars + 1)), deps)).status).toBe(413);
  });

  it("rate limits each client", async () => {
    const deps = makeDeps();
    const request = () =>
      new Request("http://localhost/api/extract", {
        method: "POST",
        headers: { "x-forwarded-for": "203.0.113.9" },
        body: JSON.stringify({ mimeType: "image/png", image: PNG }),
      });
    for (let i = 0; i < RATE_LIMIT.limit; i++) expect((await handleExtract(request(), deps)).status).toBe(200);
    const blocked = await handleExtract(request(), deps);
    expect(blocked.status).toBe(429);
    expect(Number(blocked.headers.get("retry-after"))).toBeGreaterThan(0);
  });
});
