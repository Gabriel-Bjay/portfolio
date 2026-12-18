import { site } from "@/lib/site";

export function SiteFooter() {
  return (
    <footer className="no-print border-t border-line bg-surface">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="space-y-1 text-sm">
          <p>
            {site.name}, {site.location}. Working with clients worldwide.
          </p>
          <p className="text-muted">All demo businesses are fictional.</p>
        </div>
        <ul className="flex items-center gap-6 text-sm font-semibold">
          <li>
            <a href={site.githubUrl} className="text-accent hover:text-accent-hover">
              GitHub
            </a>
          </li>
          <li>
            <a href={site.cvUrl} className="text-accent hover:text-accent-hover">
              CV
            </a>
          </li>
          <li>
            <a href={site.fiverrUrl} className="text-accent hover:text-accent-hover">
              Fiverr
            </a>
          </li>
        </ul>
      </div>
    </footer>
  );
}
