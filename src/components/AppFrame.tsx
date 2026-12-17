import type { ReactNode } from "react";

/** A browser-style window around a product preview, so visitors picture the tool in use. */
export function AppFrame({
  address,
  badge,
  children,
  className = "",
}: {
  /** Shown in the address bar, e.g. a file name or a web address. */
  address?: string;
  badge?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`overflow-hidden rounded-xl border border-line bg-surface shadow-frame ${className}`}>
      <div className="flex items-center gap-3 border-b border-line bg-surface-2 px-4 py-2">
        <span className="flex gap-1.5" aria-hidden="true">
          <span className="size-2.5 rounded-full bg-line-strong" />
          <span className="size-2.5 rounded-full bg-line-strong" />
          <span className="size-2.5 rounded-full bg-line-strong" />
        </span>
        {address ? (
          <span className="min-w-0 truncate rounded-md border border-line bg-surface px-2 py-0.5 font-mono text-xs text-muted">
            {address}
          </span>
        ) : null}
        {badge ? <span className="ml-auto shrink-0">{badge}</span> : null}
      </div>
      {children}
    </div>
  );
}

export function Pill({ children, tone = "accent" }: { children: ReactNode; tone?: "accent" | "success" }) {
  const colours = tone === "success" ? "bg-success-soft text-success" : "bg-accent-soft text-accent-soft-fg";
  return <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${colours}`}>{children}</span>;
}
