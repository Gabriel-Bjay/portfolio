"use client";

import { useId, useMemo, useState, type ReactNode } from "react";
import { BUSINESS_IDS, BUSINESSES, PAGE_BUSINESS, type BusinessId } from "./businesses";
import { ChatPanel } from "./ChatPanel";
import { chunkKnowledge } from "./chunk";
import { CustomFaq } from "./CustomFaq";
import { KnowledgeViewer } from "./KnowledgeViewer";
import type { Section } from "./types";
import { WidgetLoader } from "./WidgetLoader";
import { WidgetSnippet } from "./WidgetSnippet";

type Props = {
  /** Server-rendered "How it works". */
  howItWorks: ReactNode;
  /** Server-rendered "How it's built". */
  howBuilt: ReactNode;
  sectionsByBusiness: Record<BusinessId, Section[]>;
};

/** Picks the demo business. Radio buttons, so arrow keys and screen readers work as expected. */
function BusinessSwitch({ value, onChange }: { value: BusinessId; onChange: (id: BusinessId) => void }) {
  const name = useId();
  return (
    <fieldset className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3">
      <legend className="sr-only">Demo business</legend>
      <span aria-hidden="true" className="text-sm font-medium text-muted">
        Fictional demo business:
      </span>
      <div className="flex flex-wrap gap-2">
        {BUSINESS_IDS.map((id) => (
          <label
            key={id}
            className="cursor-pointer rounded-full border border-line bg-surface px-3.5 py-1.5 text-sm transition-colors hover:border-accent has-[:checked]:border-accent has-[:checked]:bg-accent-soft has-[:checked]:font-medium has-[:checked]:text-accent-soft-fg has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent"
          >
            <input
              type="radio"
              name={name}
              value={id}
              checked={value === id}
              onChange={() => onChange(id)}
              className="sr-only"
            />
            {BUSINESSES[id].label}
            {BUSINESSES[id].languages ? " (English and Swahili)" : ""}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/** Holds the shared state: which business the chat answers for, or the visitor's own FAQ. */
export function ChatbotDemo({ howItWorks, howBuilt, sectionsByBusiness }: Props) {
  const [business, setBusiness] = useState<BusinessId>(PAGE_BUSINESS);
  const [faq, setFaq] = useState<string | null>(null);
  // Bumped on every change so the chat remounts and starts a fresh conversation.
  const [version, setVersion] = useState(0);
  const customSections = useMemo(() => (faq ? chunkKnowledge(faq) : null), [faq]);
  const demo = BUSINESSES[business];
  const sections = customSections ?? sectionsByBusiness[business];

  return (
    <div className="space-y-8">
      <WidgetLoader />
      <BusinessSwitch
        value={business}
        onChange={(id) => {
          setBusiness(id);
          setFaq(null);
          setVersion((v) => v + 1);
        }}
      />

      <div className="grid gap-8 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:gap-x-10">
        <div className="lg:sticky lg:top-24 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-start">
          <ChatPanel
            key={`${business}-${version}`}
            variant="page"
            title={faq ? "Your FAQ" : demo.chatTitle}
            subtitle={faq ? "Answering from the FAQ you pasted" : demo.subtitle}
            knowledge={faq}
            business={business}
            suggestions={faq ? [] : demo.suggestions}
            emptyText={faq ? "Your FAQ is loaded. Ask me anything it covers." : demo.greeting}
            className="h-[min(38rem,80dvh)] lg:h-[min(44rem,calc(100dvh-8rem))]"
          />
        </div>

        <div className="min-w-0 space-y-10 lg:col-start-1 lg:row-start-1">
          {howItWorks}
          <WidgetSnippet />
          {howBuilt}
        </div>

        <div className="min-w-0 space-y-10 lg:col-start-1">
          <KnowledgeViewer
            sections={sections}
            owner={faq ? "Your FAQ" : `${demo.name} (fictional demo business)`}
          />
          <CustomFaq
            active={faq}
            businessName={demo.name}
            sectionCount={customSections?.length ?? 0}
            onApply={(text) => {
              setFaq(text.trim());
              setVersion((v) => v + 1);
            }}
            onReset={() => {
              setFaq(null);
              setVersion((v) => v + 1);
            }}
          />
        </div>
      </div>
    </div>
  );
}
