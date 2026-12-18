import type { Metadata } from "next";
import { ExtractorDemo } from "@/features/extractor/ExtractorDemo";

export const metadata: Metadata = {
  title: "Document Data Extractor: live demo",
  description:
    "Turn invoices and receipts into clean, checked data for your spreadsheet or system. Totals, tax and dates are checked automatically, so mistakes are caught before they reach your books. Try the live demo.",
};

const STEPS = [
  { title: "Send a photo or scan", text: "Supplier invoices, receipts, mobile money confirmations. From a phone or a scanner." },
  { title: "AI reads every field", text: "Supplier, number, dates, currency, tax, totals and each line item." },
  {
    title: "Checks catch mistakes",
    text: "Lines must add up, tax must match its rate, dates must make sense. Anything off is flagged for a quick look.",
  },
] as const;

function HowItWorks() {
  return (
    <section aria-labelledby="how-heading" className="space-y-4">
      <h2 id="how-heading" className="text-lg font-semibold">
        How it works
      </h2>
      <ol className="grid gap-3 md:grid-cols-3">
        {STEPS.map((step, i) => (
          <li key={step.title} className="flex gap-4 rounded-xl border border-line bg-surface p-4">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-accent-soft text-sm font-semibold text-accent-soft-fg">
              {i + 1}
            </span>
            <div>
              <p className="font-medium">{step.title}</p>
              <p className="mt-1 text-sm text-muted">{step.text}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

function HowBuilt() {
  return (
    <details className="group rounded-xl border border-line bg-surface">
      <summary className="cursor-pointer list-none px-4 py-3 font-semibold hover:bg-surface-2 [&::-webkit-details-marker]:hidden">
        How it&apos;s built <span className="font-normal text-muted">(for the technically curious)</span>
      </summary>
      <div className="space-y-3 px-4 pb-4 text-sm text-muted">
        <p>
          Images are shrunk in your browser, then read by an open vision model on Groq, with Google Gemini as a
          backup. The model must answer in a fixed JSON shape, which the server validates before anything reaches the
          page.
        </p>
        <p>
          The checks are plain code, not the AI&apos;s opinion of itself: line items must add up to the subtotal, tax
          must match its rate, the total must equal subtotal plus tax, and dates must be real and in order. The sample
          invoice&apos;s handwritten due date shows a misread being caught.
        </p>
        <p>
          CSV exports are safe to open in Excel: text that a spreadsheet would run as a formula is neutralised. Built
          with Next.js, TypeScript and Zod, with rate limiting and file type checks on the server.
        </p>
      </div>
    </details>
  );
}

export default function ExtractorPage() {
  return (
    <main id="main" className="mx-auto w-full max-w-6xl flex-1 space-y-12 px-4 pb-28 pt-10 sm:px-6 sm:pt-14">
      <div className="max-w-2xl space-y-3">
        <p className="text-sm font-semibold text-accent">Live demo</p>
        <h1 className="text-4xl font-bold tracking-tight">Document Data Extractor</h1>
        <p className="text-lg text-muted">
          Upload an invoice or receipt. Get clean, checked data you can send to your spreadsheet or system.
        </p>
      </div>
      <ExtractorDemo />
      <HowItWorks />
      <HowBuilt />
    </main>
  );
}
