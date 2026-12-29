import { Link } from "react-router-dom";

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="safe-area-inset-bottom border-t border-[var(--color-border-primary)] bg-[var(--color-bg-primary)]">
      <div className="mx-auto max-w-6xl px-5 py-10 sm:px-8 lg:px-10">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
          <div className="flex flex-col gap-1.5">
            <span className="text-sm font-bold tracking-[-0.02em] text-[var(--color-text-primary)]">
              Uploadless
            </span>
            <p className="text-xs text-[var(--color-text-muted)]">
              Client-side browser utilities. Files never leave your device. Developed by{" "}
              <a
                href="https://amandeavor.pages.dev/"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-[var(--color-text-secondary)] underline decoration-[var(--color-border-hover)] underline-offset-4 transition-colors hover:text-[var(--color-accent-brand)] hover:decoration-[var(--color-accent-brand)]"
              >
                Amandeavor
              </a>
              .
            </p>
          </div>

          <nav
            className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-[var(--color-text-secondary)]"
            aria-label="Footer links"
          >
            <Link to="/tools" className="transition-colors hover:text-[var(--color-accent-brand)]">
              Full Index
            </Link>
            <Link to="/workflows" className="transition-colors hover:text-[var(--color-accent-brand)]">
              Workflows
            </Link>
            <Link to="/blog" className="transition-colors hover:text-[var(--color-accent-brand)]">
              Notes
            </Link>
            <Link to="/about" className="transition-colors hover:text-[var(--color-accent-brand)]">
              About
            </Link>
            <Link to="/privacy" className="transition-colors hover:text-[var(--color-accent-brand)]">
              Privacy
            </Link>
            <span className="font-mono text-[11px] text-[var(--color-text-muted)]">
              © {currentYear}
            </span>
          </nav>
        </div>
      </div>
    </footer>
  );
}
