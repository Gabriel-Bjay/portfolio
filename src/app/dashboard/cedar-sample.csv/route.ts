import { cedarCsv } from "@/features/dashboard/sample-cedar";

// Same generator as the Cedar & Co. sample in the demo, so the download matches what it shows.
// The data is fixed, so Next.js prerenders this once at build time.
export function GET() {
  return new Response(cedarCsv(), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="cedar-co-sample.csv"',
    },
  });
}
