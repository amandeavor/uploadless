import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { SeoHead } from "@/components/seo/SeoHead";
import { categories } from "@/data/categories";
import { tools } from "@/data/tools";

export function AboutPage() {
  return (
    <>
      <SeoHead
        metadata={{
          title: "About Uploadless — Quiet Local Utility Workshop",
          description:
            "Learn about Uploadless, an independent browser-native utility suite built by Aman Awasthi (Amandeavor) for fast, private, zero-upload workflows.",
          keywords: ["About Uploadless", "Amandeavor", "Aman Awasthi", "private online tools"],
          path: "/about",
        }}
      />

      <div className="mx-auto max-w-4xl px-5 pb-20 pt-10 sm:px-8 sm:pb-28 sm:pt-14 lg:px-10">
        <header className="border-b border-[var(--color-border-primary)] pb-10">
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-[var(--color-text-muted)]">
            About · {tools.length} Tools · {categories.length} Categories
          </p>
          <h1 className="home-hero-serif mt-4 text-balance text-4xl font-medium leading-[1.04] tracking-[-0.025em] text-[var(--color-text-primary)] sm:text-5xl">
            Built to be calm, fast, and{" "}
            <em className="italic text-[var(--color-accent-brand)]">private.</em>
          </h1>
          <p className="mt-4 max-w-2xl text-pretty text-[15px] leading-relaxed text-[var(--color-text-secondary)] sm:text-base">
            Most free online utilities bury simple tasks under popups, wait queues, and server uploads.
            Uploadless takes the opposite approach: clean editorial layouts, instant local processing,
            and tools that keep working offline.
          </p>
        </header>

        <div className="divide-y divide-[var(--color-border-primary)]">
          <section className="py-8">
            <h2 className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--color-accent-brand)]">
              Stack
            </h2>
            <p className="mt-3 text-[15px] leading-[1.78] text-[var(--color-text-secondary)]">
              React 19, TypeScript, Vite 8, and Tailwind CSS 4, paired with focused client-side engines
              like <code className="font-mono text-xs">pdf-lib</code>,{" "}
              <code className="font-mono text-xs">jszip</code>,{" "}
              <code className="font-mono text-xs">pdfjs-dist</code>, Web Crypto, and HTML Canvas.
              Every tool route is lazy-loaded so the initial shell stays lightweight.
            </p>
          </section>

          <section className="py-8">
            <h2 className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--color-accent-brand)]">
              Creator
            </h2>
            <p className="mt-3 text-[15px] leading-[1.78] text-[var(--color-text-secondary)]">
              Uploadless is designed and developed by{" "}
              <a
                href="https://amandeavor.pages.dev/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-medium text-[var(--color-text-primary)] underline underline-offset-4 hover:text-[var(--color-accent-brand)]"
              >
                Aman Awasthi (Amandeavor)
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
              — a finance student and software builder focused on developer tools, browser-native
              applications, and open-source software.
            </p>
          </section>
        </div>

        <div className="mt-6 flex flex-wrap gap-4 border-t border-[var(--color-border-primary)] pt-8">
          <Link
            to="/workflows"
            className="inline-flex h-11 items-center gap-2 rounded-lg bg-[var(--color-accent-brand)] px-5 text-xs font-semibold text-white"
          >
            Try local Workflows
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
          <Link
            to="/privacy"
            className="inline-flex h-11 items-center gap-2 rounded-lg border border-[var(--color-border-primary)] bg-[var(--color-bg-card)] px-5 text-xs font-semibold text-[var(--color-text-primary)]"
          >
            Read Privacy Architecture
          </Link>
        </div>
      </div>
    </>
  );
}
