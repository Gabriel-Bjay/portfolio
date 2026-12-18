import type { GenerateContentParameters } from "@google/genai";
import { MODEL, type AcceptedType } from "./config";
import { EXTRACTION_PROMPT } from "./prompt";
import { EXTRACTION_JSON_SCHEMA } from "./schema";

export type ReadInput = { mimeType: AcceptedType; base64: string; signal: AbortSignal };

/** One AI service that can read a document image. `read` resolves to the model's parsed JSON
 *  (not yet validated) and rejects on any failure. */
export type DocumentReader = { name: "groq" | "gemini"; read: (input: ReadInput) => Promise<unknown> };

/** An error with the upstream HTTP status, so logs can say "429" without any message text. */
export class UpstreamError extends Error {
  constructor(
    message: string,
    readonly status?: number,
  ) {
    super(message);
    this.name = "UpstreamError";
  }
}

const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";

/** Groq has no SDK installed here; its API is OpenAI-compatible, so plain fetch is enough. */
export function createGroqReader({
  apiKey,
  model,
  fetchImpl = fetch,
}: {
  apiKey: string;
  model: string;
  fetchImpl?: typeof fetch;
}): DocumentReader {
  return {
    name: "groq",
    async read({ mimeType, base64, signal }) {
      const response = await fetchImpl(GROQ_URL, {
        method: "POST",
        signal,
        headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          model,
          temperature: 0,
          max_completion_tokens: MODEL.maxOutputTokens,
          response_format: {
            type: "json_schema",
            json_schema: { name: "document_data", strict: true, schema: EXTRACTION_JSON_SCHEMA },
          },
          messages: [
            {
              role: "user",
              content: [
                { type: "text", text: EXTRACTION_PROMPT },
                { type: "image_url", image_url: { url: `data:${mimeType};base64,${base64}` } },
              ],
            },
          ],
        }),
      });
      if (!response.ok) throw new UpstreamError("Groq request failed", response.status);
      const body: unknown = await response.json();
      const content =
        typeof body === "object" && body !== null && "choices" in body && Array.isArray(body.choices)
          ? (body.choices[0] as { message?: { content?: unknown } } | undefined)?.message?.content
          : undefined;
      if (typeof content !== "string") throw new UpstreamError("Groq returned no content");
      return JSON.parse(content);
    },
  };
}

/** The slice of the Gemini SDK used here, so tests can pass a fake. A real `GoogleGenAI`
 *  instance satisfies it. */
export type GeminiJsonClient = {
  models: { generateContent: (params: GenerateContentParameters) => Promise<{ text?: string }> };
};

export function createGeminiReader(client: GeminiJsonClient, model: string): DocumentReader {
  return {
    name: "gemini",
    async read({ mimeType, base64, signal }) {
      const response = await client.models.generateContent({
        model,
        contents: [{ role: "user", parts: [{ text: EXTRACTION_PROMPT }, { inlineData: { mimeType, data: base64 } }] }],
        config: {
          responseMimeType: "application/json",
          responseJsonSchema: EXTRACTION_JSON_SCHEMA,
          temperature: 0,
          maxOutputTokens: MODEL.maxOutputTokens,
          // Thinking would spend the output budget and add latency on a copy-the-values task.
          thinkingConfig: { thinkingBudget: 0 },
          // One attempt: the handler moves on or reports the failure rather than waiting.
          httpOptions: { retryOptions: { attempts: 1 } },
          abortSignal: signal,
        },
      });
      if (!response.text) throw new UpstreamError("Gemini returned no content");
      return JSON.parse(response.text);
    },
  };
}
