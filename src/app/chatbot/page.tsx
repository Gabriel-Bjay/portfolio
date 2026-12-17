import type { Metadata } from "next";
import { BUSINESS_IDS, type BusinessId } from "@/features/chatbot/businesses";
import { chunkKnowledge } from "@/features/chatbot/chunk";
import { ChatbotDemo } from "@/features/chatbot/ChatbotDemo";
import { getKnowledge } from "@/features/chatbot/default-knowledge";
import type { Section } from "@/features/chatbot/types";

export const metadata: Metadata = {
  title: "AI Support Assistant: live demo",
  description:
    "An AI support assistant that answers customers 24/7 from your own documents, shows the source of every answer, and adds to any website with one line of code. Try the live demo.",
};

const STEPS = [
  { title: "Add your FAQs, policies or manuals", text: "Paste them in or send the files. No special format needed." },
  { title: "Customers ask in their own words", text: "On your website, any time of day, in their own language." },
  {
    title: "Answers cite the exact section",
    text: "Every reply shows where it came from. If the answer isn't there, it says so and points to your team.",
  },
] as const;

function HowItWorks() {
  return (
    <section aria-labelledby="how-heading" className="space-y-4">
      <h2 id="how-heading" className="text-lg font-semibold">
        How it works
      </h2>
      <ol className="space-y-3">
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
          Your documents are split into short sections. For each question, a search step picks the sections that
          match, and only those go to the AI model, which must answer from them and cite them.
        </p>
        <p>
          If the documents don&apos;t cover a question, it says so honestly instead of guessing. If the AI service is
          unavailable, the demo still answers by showing the best-matching section.
        </p>
        <p>Built with Next.js, TypeScript and Google Gemini. Streaming replies, rate limiting and input checks included.</p>
      </div>
    </details>
  );
}

export default function ChatbotPage() {
  // Read from disk at build time; the knowledge bases are the same for every visitor.
  const sectionsByBusiness = Object.fromEntries(
    BUSINESS_IDS.map((id) => [id, chunkKnowledge(getKnowledge(id))]),
  ) as Record<BusinessId, Section[]>;

  return (
    <main id="main" className="mx-auto w-full max-w-6xl flex-1 px-4 pb-28 pt-10 sm:px-6 sm:pt-14">
      <div className="mb-8 max-w-2xl space-y-3">
        <p className="text-sm font-semibold text-accent">Live demo</p>
        <h1 className="text-4xl font-bold tracking-tight">AI Support Assistant</h1>
        <p className="text-lg text-muted">
          Answers your customers 24/7 using only your own documents, and shows the source of every answer.
        </p>
      </div>
      <ChatbotDemo sectionsByBusiness={sectionsByBusiness} howItWorks={<HowItWorks />} howBuilt={<HowBuilt />} />
    </main>
  );
}
