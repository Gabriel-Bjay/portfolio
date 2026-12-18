import { connection } from "next/server";
import { handleExtract, liveReading } from "@/features/extractor/handler";
import { getExtractDeps } from "@/features/extractor/server";

export async function POST(request: Request) {
  return handleExtract(request, getExtractDeps());
}

/** Lets the page say up front whether uploads can be read. Reveals only whether a key exists. */
export async function GET() {
  await connection(); // env is read per request, not frozen at build time
  return Response.json({ live: liveReading(getExtractDeps()) }, { headers: { "Cache-Control": "no-store" } });
}
