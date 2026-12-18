// The limiter is the chat's: the same sliding window, just a separate instance and limit.
import { clientKey, type RateLimiter } from "@/features/chatbot/rate-limit";
import { LIMITS, MODEL } from "./config";
import { sniffImageType } from "./image";
import type { DocumentReader } from "./providers";
import { parseExtraction, parseExtractRequest, type Extraction } from "./schema";

export type ExtractDeps = {
  limiter: RateLimiter;
  /** Tried in order until one gives a usable answer. Empty when no AI key is configured. */
  readers: DocumentReader[];
  /** Called with the service name, error class and HTTP status only, never with content. */
  onUpstreamError?: (info: { reader: string; name: string; status?: number }) => void;
};

export type ExtractResponse = { extraction: Extraction; reader: DocumentReader["name"] };

export const MESSAGES = {
  rateLimited: "Too many documents in a minute. Please wait a moment and try again.",
  off: "Reading your own files is switched off on this copy of the demo. Try a sample document.",
  tooLarge: "That image is too large. Try a smaller photo or a screenshot of the page.",
  badJson: "Request body must be valid JSON.",
  invalid: "Invalid request.",
  notImage: "That file is not a JPG, PNG or WebP image.",
  notDocument: "This doesn't look like an invoice or receipt. Try a clearer photo, or a sample.",
  failed: "The document couldn't be read right now. Please try again, or try a sample.",
} as const;

function json(status: number, body: unknown, extra: HeadersInit = {}): Response {
  return Response.json(body, { status, headers: { "Cache-Control": "no-store", ...extra } });
}

/** Whether uploads can be read live. Reveals only that a key exists, never the key. */
export function liveReading(deps: Pick<ExtractDeps, "readers">): boolean {
  return deps.readers.length > 0;
}

function describeError(error: unknown): { name: string; status?: number } {
  const status = typeof error === "object" && error !== null && "status" in error ? Number(error.status) : undefined;
  return { name: error instanceof Error ? error.name : "UnknownError", status: Number.isFinite(status) ? status : undefined };
}

/** True when the model found nothing that makes it a document: its sign that the image is
 *  something else. */
function isEmpty(data: Extraction): boolean {
  return (
    data.supplier === null &&
    data.documentNumber === null &&
    data.issueDate === null &&
    data.total === null &&
    data.lineItems.length === 0
  );
}

/** POST /api/extract. Pure of Next.js so it can be unit-tested with plain Requests. */
export async function handleExtract(request: Request, deps: ExtractDeps): Promise<Response> {
  const verdict = deps.limiter.check(clientKey(request.headers));
  if (!verdict.allowed) {
    return json(429, { error: MESSAGES.rateLimited }, { "Retry-After": String(verdict.retryAfterSeconds) });
  }
  if (!liveReading(deps)) return json(503, { error: MESSAGES.off });

  if (Number(request.headers.get("content-length")) > LIMITS.maxBodyChars) return json(413, { error: MESSAGES.tooLarge });
  let text: string;
  try {
    text = await request.text();
  } catch {
    return json(400, { error: MESSAGES.badJson });
  }
  if (text.length > LIMITS.maxBodyChars) return json(413, { error: MESSAGES.tooLarge });
  let body: unknown;
  try {
    body = JSON.parse(text);
  } catch {
    return json(400, { error: MESSAGES.badJson });
  }

  const parsed = parseExtractRequest(body);
  if (!parsed.ok) return json(400, { error: MESSAGES.invalid, issues: parsed.issues });
  const { mimeType, image } = parsed.data;

  const bytes = Buffer.from(image, "base64");
  if (bytes.byteLength > LIMITS.maxImageBytes) return json(413, { error: MESSAGES.tooLarge });
  if (sniffImageType(bytes) !== mimeType) return json(400, { error: MESSAGES.notImage });

  for (const reader of deps.readers) {
    const signal = AbortSignal.any([request.signal, AbortSignal.timeout(MODEL.timeoutMs)]);
    try {
      const extraction = parseExtraction(await reader.read({ mimeType, base64: image, signal }));
      if (!extraction) {
        deps.onUpstreamError?.({ reader: reader.name, name: "UnexpectedShape" });
        continue;
      }
      if (isEmpty(extraction)) return json(422, { error: MESSAGES.notDocument });
      return json(200, { extraction, reader: reader.name } satisfies ExtractResponse);
    } catch (error) {
      if (request.signal.aborted) return json(499, { error: MESSAGES.failed });
      deps.onUpstreamError?.({ reader: reader.name, ...describeError(error) });
    }
  }
  return json(502, { error: MESSAGES.failed });
}
