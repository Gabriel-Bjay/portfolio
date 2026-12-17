import { readFileSync } from "node:fs";
import path from "node:path";
import { API_DEFAULT_BUSINESS, type BusinessId } from "./businesses";

// Server-side only (node:fs). Literal paths under process.cwd() let the bundler's file tracing
// include the markdown in serverless builds.
const KNOWLEDGE_FILES: Record<BusinessId, string> = {
  "maple-lane": path.join(process.cwd(), "src/features/chatbot/knowledge/maple-lane.md"),
  "twiga-brew": path.join(process.cwd(), "src/features/chatbot/knowledge/twiga-brew.md"),
};

const cache = new Map<BusinessId, string>();

/** A demo business's knowledge base, read once per server instance. */
export function getKnowledge(id: BusinessId): string {
  let text = cache.get(id);
  if (text === undefined) {
    text = readFileSync(KNOWLEDGE_FILES[id], "utf8");
    cache.set(id, text);
  }
  return text;
}

/** The knowledge used when a request names no business (the widget's Twiga Brew Café). */
export function getDefaultKnowledge(): string {
  return getKnowledge(API_DEFAULT_BUSINESS);
}
