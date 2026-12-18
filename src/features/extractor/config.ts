/** Limits shared by the API validation, the upload step and the tests. */
export const LIMITS = {
  /** Vercel Functions accept request bodies up to 4.5 MB. Images are shrunk in the browser
   *  first, so a real upload is far below this; the cap leaves room for JSON and base64. */
  maxBodyChars: 4_000_000,
  /** Decoded image bytes. Base64 adds a third, so this fits inside maxBodyChars. */
  maxImageBytes: 2_900_000,
  /** Longest side after shrinking in the browser. Enough for small print on an A4 scan. */
  maxImageSide: 2_000,
  /** Files above this are refused before reading, so a phone does not decode a huge photo. */
  maxUploadBytes: 15_000_000,
  maxLineItems: 50,
  maxTextChars: 200,
} as const;

export const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;
export type AcceptedType = (typeof ACCEPTED_TYPES)[number];

/** Reading a document costs far more than a chat reply, so the limit is tighter. */
export const RATE_LIMIT = { limit: 5, windowMs: 60_000 } as const;

export const MODEL = {
  /** Groq's image model, from its vision docs on 2026-12-17. Override with GROQ_MODEL. */
  groqDefault: "qwen/qwen3.8-27b",
  geminiDefault: "gemini-flash-latest",
  maxOutputTokens: 2_000,
  timeoutMs: 30_000,
} as const;

/** Amounts within this of each other count as equal, to allow for rounding on the document. */
export const MONEY_TOLERANCE = 0.02;
