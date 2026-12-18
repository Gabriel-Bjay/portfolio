import { describe, expect, it, vi } from "vitest";
import { fitWithin, sniffImageType } from "./image";
import { createGeminiReader, createGroqReader, UpstreamError, type GeminiJsonClient } from "./providers";
import { SAMPLES } from "./samples";
import { EXTRACTION_JSON_SCHEMA } from "./schema";

const input = { mimeType: "image/png" as const, base64: "iVBORw0KGgo=", signal: new AbortController().signal };

describe("createGroqReader", () => {
  it("sends the image and strict schema, and parses the answer", async () => {
    const fetchImpl = vi.fn(async () =>
      Response.json({ choices: [{ message: { content: JSON.stringify(SAMPLES.invoice.extraction) } }] }),
    );
    const reader = createGroqReader({ apiKey: "test-key", model: "test-model", fetchImpl });
    expect(await reader.read(input)).toEqual(SAMPLES.invoice.extraction);

    const [url, init] = fetchImpl.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("https://api.groq.com/openai/v1/chat/completions");
    expect(new Headers(init.headers).get("authorization")).toBe("Bearer test-key");
    const body = JSON.parse(String(init.body));
    expect(body.model).toBe("test-model");
    expect(body.response_format).toEqual({
      type: "json_schema",
      json_schema: { name: "document_data", strict: true, schema: EXTRACTION_JSON_SCHEMA },
    });
    expect(body.messages[0].content[1]).toEqual({ type: "image_url", image_url: { url: "data:image/png;base64,iVBORw0KGgo=" } });
  });

  it("rejects with the HTTP status on an error response", async () => {
    const reader = createGroqReader({ apiKey: "k", model: "m", fetchImpl: async () => new Response("", { status: 429 }) });
    await expect(reader.read(input)).rejects.toMatchObject({ name: "UpstreamError", status: 429 });
  });

  it("rejects when the answer has no content", async () => {
    const reader = createGroqReader({ apiKey: "k", model: "m", fetchImpl: async () => Response.json({ choices: [] }) });
    await expect(reader.read(input)).rejects.toBeInstanceOf(UpstreamError);
  });
});

describe("createGeminiReader", () => {
  it("asks for JSON in the schema and parses the answer", async () => {
    const generateContent = vi.fn(async () => ({ text: JSON.stringify(SAMPLES.receipt.extraction) }));
    const client: GeminiJsonClient = { models: { generateContent } };
    expect(await createGeminiReader(client, "gemini-test").read(input)).toEqual(SAMPLES.receipt.extraction);
    const params = (generateContent.mock.calls[0] as unknown as [Parameters<GeminiJsonClient["models"]["generateContent"]>[0]])[0];
    expect(params.model).toBe("gemini-test");
    expect(params.config?.responseMimeType).toBe("application/json");
    expect(params.config?.responseJsonSchema).toBe(EXTRACTION_JSON_SCHEMA);
  });

  it("rejects an empty answer", async () => {
    const client: GeminiJsonClient = { models: { generateContent: async () => ({ text: undefined }) } };
    await expect(createGeminiReader(client, "m").read(input)).rejects.toBeInstanceOf(UpstreamError);
  });
});

describe("sniffImageType", () => {
  it("recognises JPEG, PNG and WebP by their first bytes", () => {
    expect(sniffImageType(new Uint8Array([0xff, 0xd8, 0xff, 0xdb]))).toBe("image/jpeg");
    expect(sniffImageType(new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))).toBe("image/png");
    const webp = new Uint8Array([0x52, 0x49, 0x46, 0x46, 1, 2, 3, 4, 0x57, 0x45, 0x42, 0x50]);
    expect(sniffImageType(webp)).toBe("image/webp");
  });

  it("returns null for anything else", () => {
    expect(sniffImageType(new TextEncoder().encode("%PDF-1.7"))).toBeNull();
    expect(sniffImageType(new Uint8Array([]))).toBeNull();
  });
});

describe("fitWithin", () => {
  it("shrinks the longest side to the limit, keeping the shape", () => {
    expect(fitWithin(4000, 3000, 2000)).toEqual({ width: 2000, height: 1500 });
    expect(fitWithin(1000, 5000, 2000)).toEqual({ width: 400, height: 2000 });
  });

  it("never enlarges a small image", () => {
    expect(fitWithin(800, 600, 2000)).toEqual({ width: 800, height: 600 });
  });
});
