import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, Search, X } from "lucide-react";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { tools } from "@/data/tools";
import { cn } from "@/lib/utils";
import { useCommandPaletteStore } from "@/stores/commandPaletteStore";

export function Navbar() {
  const { pathname } = useLocation();
  const openPalette = useCommandPaletteStore((state) => state.open);
  const [mobileOpen, setMobileOpen] = useState(false);

  const isToolsActive = pathname === "/tools" || pathname.startsWith("/category/");
  const isWorkflowsActive = pathname === "/workflows";
  const isBlogActive = pathname.startsWith("/blog");

  return (
    <header className="safe-area-inset-top sticky top-0 z-40 border-b border-[var(--color-border-primary)] bg-[var(--glass-nav)] backdrop-blur-xl">
      <nav
        aria-label="Primary"
        className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5 sm:px-8 lg:px-10"
      >
        {/* Left: Brand + quiet text nav */}
        <div className="flex items-center gap-7">
          <Link
            to="/"
            id="site-logo"
            aria-label="Go to Uploadless home"
            className="group flex shrink-0 items-center gap-2.5 text-[var(--color-text-primary)] transition-opacity md:hover:opacity-85"
          >
            <svg
              viewBox="0 0 32 32"
              className="h-6 w-6 shrink-0"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M5 5h22v14L19 27H5V5z"
                fill="var(--color-text-primary)"
              />
              <path
                d="M21 27l6-6v6h-6z"
                fill="var(--color-accent-brand)"
              />
              <path
                d="M11 11h10v6.5L17.5 21H11V11z"
                fill="var(--color-bg-primary)"
              />
            </svg>
            <span className="text-[15px] font-bold tracking-[-0.02em]">
              Uploadless
            </span>
          </Link>

          <div className="hidden items-center gap-5 md:flex">
            <Link
              to="/tools"
              className={cn(
                "text-[13px] font-medium transition-colors",
                isToolsActive
                  ? "text-[var(--color-accent-brand)]"
                  : "text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]",
              )}
            >
              Index
              <span className="ml-1.5 font-mono text-[11px] text-[var(--color-text-muted)]">
                {tools.length}
              </span>
            </Link>

            <Link
              to="/workflows"
              className={cn(
                "text-[13px] font-medium transition-colors",
                isWorkflowsActive
                  ? "text-[var(--color-accent-brand)]"
                  : "text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]",
              )}
            >
              Workflows
            </Link>

            <Link
              to="/blog"
              className={cn(
                "text-[13px] font-medium transition-colors",
                isBlogActive
                  ? "text-[var(--color-accent-brand)]"
                  : "text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]",
              )}
            >
              Notes
            </Link>
          </div>
        </div>

        {/* Right: Search trigger + Theme */}
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={openPalette}
            aria-label="Open quick tool search (Command K)"
            className="hidden h-9 w-56 items-center gap-2 rounded-lg border border-[var(--color-border-primary)] bg-[var(--color-bg-card)] px-3 text-left text-xs text-[var(--color-text-muted)] transition-colors sm:flex md:hover:border-[var(--color-border-hover)] md:hover:text-[var(--color-text-secondary)] lg:w-64"
          >
            <Search className="h-3.5 w-3.5 shrink-0 text-[var(--color-accent-brand)]" />
            <span className="flex-1 truncate">Search tools...</span>
            <span className="text-[11px] font-medium tracking-wide text-[var(--color-text-muted)]">
              Ctrl K
            </span>
          </button>

          <button
            type="button"
            onClick={openPalette}
            aria-label="Search tools"
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--color-border-primary)] bg-[var(--color-bg-card)] text-[var(--color-text-secondary)] sm:hidden"
          >
            <Search className="h-4 w-4" />
          </button>

          <ThemeToggle />

          <button
            type="button"
            onClick={() => setMobileOpen((open) => !open)}
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={mobileOpen}
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--color-border-primary)] bg-[var(--color-bg-card)] text-[var(--color-text-secondary)] md:hidden"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </nav>

      {mobileOpen ? (
        <div className="border-t border-[var(--color-border-primary)] bg-[var(--color-bg-primary)] px-5 py-3 md:hidden">
          <div className="flex flex-col divide-y divide-[var(--color-border-primary)]">
            <Link
              to="/tools"
              onClick={() => setMobileOpen(false)}
              className={cn(
                "flex items-center justify-between py-3 text-sm font-medium transition-colors",
                isToolsActive
                  ? "text-[var(--color-accent-brand)]"
                  : "text-[var(--color-text-primary)]",
              )}
            >
              <span>Index</span>
              <span className="font-mono text-xs text-[var(--color-text-muted)]">
                {tools.length}
              </span>
            </Link>
            <Link
              to="/workflows"
              onClick={() => setMobileOpen(false)}
              className={cn(
                "py-3 text-sm font-medium transition-colors",
                isWorkflowsActive
                  ? "text-[var(--color-accent-brand)]"
                  : "text-[var(--color-text-primary)]",
              )}
            >
              Workflows
            </Link>
            <Link
              to="/blog"
              onClick={() => setMobileOpen(false)}
              className={cn(
                "py-3 text-sm font-medium transition-colors",
                isBlogActive
                  ? "text-[var(--color-accent-brand)]"
                  : "text-[var(--color-text-primary)]",
              )}
            >
              Notes
            </Link>
          </div>
        </div>
      ) : null}
    </header>
  );
}
