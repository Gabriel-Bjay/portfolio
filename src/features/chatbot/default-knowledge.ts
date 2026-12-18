import { readFileSync } from "node:fs";
import path from "node:path";
import { API_DEFAULT_BUSINESS, type BusinessId } from "./businesses";

// Server-side only (node:fs). Each path is a literal under process.cwd() so the bundler's file
// tracing includes just these two markdown files. A lookup table of paths would make it trace
// the whole project.
function readKnowledgeFile(id: BusinessId): string {
  switch (id) {
    case "maple-lane":
      return readFileSync(path.join(process.cwd(), "src/features/chatbot/knowledge/maple-lane.md"), "utf8");
    case "twiga-brew":
      return readFileSync(path.join(process.cwd(), "src/features/chatbot/knowledge/twiga-brew.md"), "utf8");
  }
}

const cache = new Map<BusinessId, string>();

/** A demo business's knowledge base, read once per server instance. */
export function getKnowledge(id: BusinessId): string {
  let text = cache.get(id);
  if (text === undefined) {
    text = readKnowledgeFile(id);
    cache.set(id, text);
  }
  return text;
}

/** The knowledge used when a request names no business (the widget's Twiga Brew Café). */
export function getDefaultKnowledge(): string {
  return getKnowledge(API_DEFAULT_BUSINESS);
}
