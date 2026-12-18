import Link from "next/link";
import { MenuIcon } from "@/components/icons";
import { buttonPrimaryClass } from "@/components/buttons";
import { ThemeToggle } from "@/components/ThemeToggle";
import { navLinks, site } from "@/lib/site";

export function SiteHeader() {
  return (
    <header className="no-print sticky top-0 z-30 border-b border-line bg-surface">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-2 focus:z-40 focus:rounded focus:bg-accent focus:px-3 focus:py-2 focus:text-accent-fg"
      >
        Skip to content
      </a>
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-6 px-4 sm:px-6">
        <Link href="/" className="text-lg font-semibold tracking-tight">
          {site.name}
        </Link>

        <nav aria-label="Main" className="hidden md:block">
          <ul className="flex items-center gap-8 text-sm">
            {navLinks.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="text-muted transition-colors hover:text-fg">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          {/* Wrapped so "hidden" does not fight the button's own display class. */}
          <span className="hidden sm:block">
            <a href={site.fiverrUrl} className={buttonPrimaryClass}>
              Hire me on Fiverr
            </a>
          </span>
          {/* A native disclosure keeps the phone menu working without any client JavaScript. */}
          <details className="group relative md:hidden">
            <summary className="flex size-11 cursor-pointer list-none items-center justify-center rounded-lg border border-line text-fg hover:bg-surface-2 [&::-webkit-details-marker]:hidden">
              <MenuIcon />
              <span className="sr-only">Menu</span>
            </summary>
            <nav
              aria-label="Mobile"
              className="absolute right-0 top-13 w-56 rounded-xl border border-line bg-surface p-2 shadow-frame"
            >
              <ul>
                {navLinks.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className="block rounded-lg px-3 py-2.5 text-sm hover:bg-surface-2">
                      {l.label}
                    </Link>
                  </li>
                ))}
                <li className="sm:hidden">
                  <a href={site.fiverrUrl} className="block rounded-lg px-3 py-2.5 text-sm font-semibold text-accent">
                    Hire me on Fiverr
                  </a>
                </li>
              </ul>
            </nav>
          </details>
        </div>
      </div>
    </header>
  );
}
