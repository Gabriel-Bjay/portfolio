import Link from "next/link";
import { AppFrame, Pill } from "@/components/AppFrame";
import { buttonPrimaryClass, buttonSecondaryClass } from "@/components/buttons";
import {
  ArrowRightIcon,
  ChartIcon,
  ChatIcon,
  CheckIcon,
  ChevronDownIcon,
  DocumentIcon,
  ExternalIcon,
  SourceIcon,
} from "@/components/icons";
import { faqs, services, site, steps, work, type ServiceIcon } from "@/lib/site";

const SERVICE_ICONS: Record<ServiceIcon, typeof ChatIcon> = {
  chat: ChatIcon,
  document: DocumentIcon,
  chart: ChartIcon,
};

function SectionIntro({ id, title, text }: { id: string; title: string; text: string }) {
  return (
    <div className="max-w-2xl space-y-2">
      <h2 id={id} className="text-3xl font-bold tracking-tight sm:text-4xl">
        {title}
      </h2>
      <p className="text-muted">{text}</p>
    </div>
  );
}

/** Three small previews of the demos. The businesses match the ones on the demo pages. */
function HeroPreviews() {
  return (
    <div className="flex flex-col gap-4" aria-hidden="true">
      <AppFrame address="help.maplelane.example" badge={<Pill>AI chat</Pill>}>
        <div className="flex flex-col gap-3 p-4 text-sm">
          <p className="max-w-xs self-end rounded-lg border border-line bg-surface-2 px-3 py-2">
            Can I have a dog in my apartment?
          </p>
          <div className="max-w-sm self-start rounded-lg bg-accent-soft px-3 py-2">
            <p>Yes. Up to two pets per apartment, with a refundable $300 pet deposit.</p>
            <p className="mt-1 flex items-center gap-1 text-xs font-medium text-accent-soft-fg">
              <SourceIcon size={14} /> Source: Pet policy
            </p>
          </div>
        </div>
      </AppFrame>

      <div className="hidden gap-4 sm:grid sm:grid-cols-2">
        <AppFrame badge={<Pill tone="success">Extracted</Pill>}>
          <dl className="m-3 space-y-1.5 rounded-lg border border-line bg-surface-2 p-2 text-xs">
            {[
              ["Supplier", "Northgate Fuel"],
              ["Invoice", "NGF-2026-8842"],
              ["Total", "£1,224.00"],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between gap-2 rounded-md bg-accent-soft px-2 py-1">
                <dt className="font-medium text-accent-soft-fg">{k}</dt>
                <dd className="truncate font-mono">{v}</dd>
              </div>
            ))}
          </dl>
        </AppFrame>

        <AppFrame badge={<Pill>Sales</Pill>}>
          <div className="space-y-2 p-3">
            <div className="flex items-baseline justify-between text-xs">
              <span className="text-muted">Revenue, 90 days</span>
              <span className="font-semibold text-success">+12%</span>
            </div>
            <div className="flex h-16 items-end gap-1.5">
              {[45, 60, 52, 75, 90].map((h, i) => (
                <span
                  key={h}
                  className={`flex-1 rounded-sm ${i > 2 ? "bg-accent" : "bg-accent-soft"}`}
                  style={{ height: `${h}%` }}
                />
              ))}
            </div>
            <p className="text-xs text-muted">Fridays bring 23% of weekly sales.</p>
          </div>
        </AppFrame>
      </div>
    </div>
  );
}

export default function Home() {
  return (
    <main id="main" className="flex-1">
      <section className="border-b border-line">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:py-24">
          <div className="space-y-6">
            <h1 className="text-4xl font-bold tracking-tight text-balance sm:text-5xl sm:leading-[1.15]">
              AI assistants and dashboards that save your team hours every week
            </h1>
            <p className="max-w-xl text-lg text-muted text-pretty">
              I build them for small businesses. Try the live demos below. They work right now.
            </p>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Link href="#services" className={buttonPrimaryClass}>
                Try the demos
              </Link>
              <Link href="#work" className={buttonSecondaryClass}>
                See my work
              </Link>
            </div>
          </div>
          <HeroPreviews />
        </div>
      </section>

      <section aria-labelledby="services-title" id="services" className="scroll-mt-16 border-b border-line bg-surface-2">
        <div className="mx-auto max-w-6xl space-y-10 px-4 py-16 sm:px-6">
          <SectionIntro
            id="services-title"
            title="Interactive demos you can test right now"
            text="Each tool is built to fit how your business already works. Pick one and try it with sample data."
          />
          <ul className="grid gap-6 md:grid-cols-3">
            {services.map((s) => {
              const Icon = SERVICE_ICONS[s.icon];
              return (
                <li key={s.name} className="flex flex-col rounded-xl border border-line bg-surface p-6">
                  <span className="flex size-10 items-center justify-center rounded-lg bg-accent-soft text-accent">
                    <Icon size={22} />
                  </span>
                  <h3 className="mt-4 text-xl font-semibold">{s.name}</h3>
                  <p className="mt-2 text-muted">{s.pitch}</p>
                  <ul className="mt-4 flex-1 space-y-2 text-sm">
                    {s.points.map((p) => (
                      <li key={p} className="flex gap-2">
                        <CheckIcon size={18} className="mt-0.5 shrink-0 text-accent" />
                        <span>{p}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-6 border-t border-line pt-4">
                    {s.demoHref ? (
                      <Link
                        href={s.demoHref}
                        className="inline-flex items-center gap-1.5 text-sm font-semibold text-accent hover:text-accent-hover"
                      >
                        Try the live demo <ArrowRightIcon size={18} />
                      </Link>
                    ) : (
                      <span className="text-sm font-medium text-muted">Live demo coming soon</span>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <section aria-labelledby="work-title" id="work" className="scroll-mt-16 border-b border-line">
        <div className="mx-auto max-w-6xl space-y-10 px-4 py-16 sm:px-6">
          <SectionIntro
            id="work-title"
            title="Real projects"
            text="Full web applications I designed, built and host. Open them and click around."
          />
          <ul className="grid gap-8 md:grid-cols-2">
            {work.map((w) => (
              <li key={w.name} className="flex flex-col rounded-xl border border-line bg-surface p-6">
                <AppFrame address={new URL(w.liveUrl).host}>
                  <ul className="space-y-2 p-4 text-sm">
                    {w.points.map((p) => (
                      <li key={p} className="flex gap-2">
                        <CheckIcon size={18} className="mt-0.5 shrink-0 text-accent" />
                        <span>{p}</span>
                      </li>
                    ))}
                  </ul>
                </AppFrame>
                <h3 className="mt-6 text-xl font-semibold">{w.name}</h3>
                <p className="mt-2 flex-1 text-muted">{w.summary}</p>
                <p className="mt-3 text-sm text-muted">Built with {w.stack}</p>
                <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 border-t border-line pt-4 text-sm font-semibold">
                  <a href={w.liveUrl} className="inline-flex items-center gap-1.5 text-accent hover:text-accent-hover">
                    Open the live app <ExternalIcon size={16} />
                  </a>
                  <a href={w.codeUrl} className="inline-flex items-center gap-1.5 text-accent hover:text-accent-hover">
                    See the code <ExternalIcon size={16} />
                  </a>
                </div>
              </li>
            ))}
          </ul>
          <p className="text-sm text-muted">
            These run on free hosting, so the first load can take up to a minute while the server wakes up.
          </p>
        </div>
      </section>

      <section aria-labelledby="how-title" id="how-i-work" className="scroll-mt-16 border-b border-line bg-surface-2">
        <div className="mx-auto max-w-6xl space-y-10 px-4 py-16 sm:px-6">
          <SectionIntro
            id="how-title"
            title="How I work"
            text="A straightforward process with clear milestones and no technical guesswork."
          />
          <ol className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((s, i) => (
              <li key={s.title} className="rounded-xl border border-line bg-surface p-6">
                <span className="flex size-8 items-center justify-center rounded-full bg-accent-soft text-sm font-semibold text-accent-soft-fg">
                  {i + 1}
                </span>
                <h3 className="mt-4 text-lg font-semibold">{s.title}</h3>
                <p className="mt-2 text-sm text-muted">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section aria-labelledby="faq-title" id="faq" className="scroll-mt-16 border-b border-line">
        <div className="mx-auto max-w-3xl space-y-10 px-4 py-16 sm:px-6">
          <SectionIntro
            id="faq-title"
            title="FAQ"
            text="Common questions from small business owners before starting a project."
          />
          <div className="divide-y divide-line overflow-hidden rounded-xl border border-line">
            {faqs.map((f, i) => (
              <details key={f.q} open={i === 0} className="group">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-5 text-left font-semibold hover:bg-surface-2 [&::-webkit-details-marker]:hidden">
                  {f.q}
                  <ChevronDownIcon className="shrink-0 text-muted transition-transform group-open:rotate-180" />
                </summary>
                <p className="px-5 pb-5 text-muted">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section aria-labelledby="hire-title" className="bg-accent-soft">
        <div className="mx-auto flex max-w-3xl flex-col items-center gap-5 px-4 py-16 text-center sm:px-6">
          <h2 id="hire-title" className="text-3xl font-bold tracking-tight text-balance sm:text-4xl">
            Have a project like this?
          </h2>
          <p className="max-w-xl text-lg text-muted text-pretty">
            Tell me what takes up your team&apos;s time each week and we will map out a simple, reliable tool.
          </p>
          <a href={site.fiverrUrl} className={buttonPrimaryClass}>
            Hire me on Fiverr
          </a>
        </div>
      </section>

      {/* On phones the main action stays one tap away. Sticky (not fixed) so it stops above the footer. */}
      <div className="no-print sticky bottom-0 z-20 border-t border-line bg-surface p-3 sm:hidden">
        <a href={site.fiverrUrl} className={`${buttonPrimaryClass} w-full`}>
          Hire me on Fiverr
        </a>
      </div>
    </main>
  );
}
