import { GoogleGenAI } from "@google/genai";
import { createRateLimiter } from "@/features/chatbot/rate-limit";
import { MODEL, RATE_LIMIT } from "./config";
import type { ExtractDeps } from "./handler";
import { createGeminiReader, createGroqReader, type DocumentReader } from "./providers";

// One limiter per server instance; on serverless hosts the limit is per instance.
const limiter = createRateLimiter(RATE_LIMIT);

let cached: { signature: string; readers: DocumentReader[] } | undefined;

/** Groq first (fast, open models), Gemini as backup. Built from env on demand so a key added
 *  in the host's settings takes effect without a rebuild. Keys never leave this module. */
function getReaders(): DocumentReader[] {
  const groqKey = process.env.GROQ_API_KEY?.trim();
  const groqModel = process.env.GROQ_MODEL?.trim() || MODEL.groqDefault;
  const geminiKey = process.env.GEMINI_API_KEY?.trim();
  const geminiModel = process.env.GEMINI_MODEL?.trim() || MODEL.geminiDefault;
  const signature = [groqKey, groqModel, geminiKey, geminiModel].join("\u0000");
  if (cached?.signature !== signature) {
    const readers: DocumentReader[] = [];
    if (groqKey) readers.push(createGroqReader({ apiKey: groqKey, model: groqModel }));
    if (geminiKey) readers.push(createGeminiReader(new GoogleGenAI({ apiKey: geminiKey }), geminiModel));
    cached = { signature, readers };
  }
  return cached.readers;
}

export function getExtractDeps(): ExtractDeps {
  return {
    limiter,
    readers: getReaders(),
    onUpstreamError: ({ reader, name, status }) => {
      // Service, class and status only. Document content is never logged.
      console.error(`[extract] ${reader} failed: ${name}${status ? ` (${status})` : ""}`);
    },
  };
}
