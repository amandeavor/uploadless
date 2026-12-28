import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { AdSlot } from "@/components/monetization/AdSlot";
import { SupportBanner } from "@/components/monetization/SupportBanner";
import { SeoHead } from "@/components/seo/SeoHead";
import { categories } from "@/data/categories";
import { publishedBlogPosts } from "@/data/blogPosts";
import { getToolById, getToolsByCategory, tools } from "@/data/tools";
import { getCategoryTone } from "@/lib/categoryTheme";
import { buildHomeSeo } from "@/lib/seo";
import { cn } from "@/lib/utils";
import { useCommandPaletteStore } from "@/stores/commandPaletteStore";
import { useToolHistoryStore } from "@/stores/toolHistoryStore";
import type { Tool } from "@/types";
import { ArrowRight, ArrowUpRight, Search, Star } from "lucide-react";

const QUICK_JUMP_IDS = [
  "pdf-compressor",
  "png-to-jpg",
  "merge-pdf",
  "json-formatter",
  "password-generator",
] as const;

const FEATURED_TOOL_IDS = [
  "pdf-compressor",
  "png-to-jpg",
  "merge-pdf",
  "image-resizer",
  "video-compressor",
  "json-formatter",
  "password-generator",
  "qr-generator",
  "bmi-calculator",
  "background-remover",
  "case-converter",
  "loan-calculator",
] as const;

const MOST_USED_GROUPS = [
  {
    index: "01",
    heading: "PDF & Documents",
    note: "Shrinking, combining, and converting files for email and upload portals.",
    toolIds: ["pdf-compressor", "merge-pdf", "split-pdf", "pdf-to-word"],
  },
  {
    index: "02",
    heading: "Images & Photos",
    note: "Hitting strict KB limits, swapping formats, and cleaning backgrounds locally.",
    toolIds: ["image-compressor", "image-resizer", "heic-to-jpg", "background-remover"],
  },
  {
    index: "03",
    heading: "Dev & Security",
    note: "Inspecting payloads, tokens, hashes, and credentials without server uploads.",
    toolIds: ["json-formatter", "jwt-decoder", "hash-generator", "password-generator"],
  },
  {
    index: "04",
    heading: "Everyday Math",
    note: "Quick planning for investments, taxes, loans, and Unix timestamps.",
    toolIds: ["sip-calculator", "gst-calculator", "loan-calculator", "timestamp-converter"],
  },
] as const;

const quickJumpTools: Tool[] = QUICK_JUMP_IDS.map((id) => getToolById(id)).filter(
  (tool): tool is Tool => Boolean(tool),
);

const curatedTools: Tool[] = FEATURED_TOOL_IDS.map((id) => getToolById(id)).filter(
  (tool): tool is Tool => Boolean(tool),
);

export function HomePage() {
  const openPalette = useCommandPaletteStore((state) => state.open);
  const favorites = useToolHistoryStore((state) => state.favorites);
  const recent = useToolHistoryStore((state) => state.recent);
  const toggleFavorite = useToolHistoryStore((state) => state.toggleFavorite);
  const [activeCategory, setActiveCategory] = useState<string>("all");

  const totalTools = tools.length;
  const seoMetadata = useMemo(
    () => buildHomeSeo(totalTools, categories.length),
    [totalTools],
  );

  const savedTools = useMemo(() => {
    const orderedIds = [...favorites, ...recent.filter((id) => !favorites.includes(id))].slice(0, 4);
    return orderedIds
      .map((id) => getToolById(id))
      .filter((tool): tool is Tool => Boolean(tool));
  }, [favorites, recent]);

  const displayedTools = useMemo(() => {
    if (activeCategory === "all") return curatedTools;
    return getToolsByCategory(activeCategory).slice(0, 12);
  }, [activeCategory]);

  const activeCategoryMeta = categories.find((c) => c.id === activeCategory);
  const latestPosts = publishedBlogPosts.slice(0, 3);

  return (
    <>
      <SeoHead metadata={seoMetadata} />

      <div className="bg-[var(--color-bg-primary)]">
        {/* ── 01 / Editorial Masthead (full-viewport opening screen) ── */}
        <section className="mx-auto flex min-h-[calc(100svh-4rem)] max-w-6xl items-center px-5 py-12 sm:px-8 sm:py-16 lg:px-10 lg:py-20">
          <div className="grid w-full grid-cols-1 gap-12 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,0.85fr)] lg:items-center lg:gap-16">
            {/* Left: Type-driven editorial statement */}
            <div>
              <div className="inline-flex items-center gap-2.5 font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--color-text-muted)]">
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--color-sage)]" />
                <span>{totalTools} Local Tools</span>
                <span className="text-[var(--color-border-hover)]">·</span>
                <span>Zero Uploads</span>
              </div>

              <h1 className="home-hero-serif mt-6 text-balance text-[2.85rem] font-medium leading-[1.01] tracking-[-0.025em] text-[var(--color-text-primary)] sm:text-6xl lg:text-[4.65rem]">
                Tools that stay on{" "}
                <em className="italic text-[var(--color-accent-brand)]">your</em>{" "}
                machine.
              </h1>

              <p className="mt-6 max-w-[34rem] text-pretty text-[15px] leading-[1.68] text-[var(--color-text-secondary)] sm:text-[17px]">
                A quiet, open-source workshop for PDFs, images, media, data, and
                everyday math. Every file processes inside your browser — no
                accounts, no queues, no server storage.
              </p>

              <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-5">
                <button
                  type="button"
                  onClick={openPalette}
                  className="group flex h-12 w-full items-center gap-3 rounded-xl border border-[var(--color-border-hover)] bg-[var(--color-bg-card)] px-4 text-left text-sm text-[var(--color-text-secondary)] transition-colors sm:max-w-[21rem] md:hover:border-[var(--color-accent-brand)]/55 md:hover:text-[var(--color-text-primary)]"
                >
                  <Search className="h-4 w-4 shrink-0 text-[var(--color-accent-brand)]" />
                  <span className="flex-1 truncate">Find any tool...</span>
                  <span className="text-[11px] font-medium tracking-wide text-[var(--color-text-muted)]">
                    Ctrl K
                  </span>
                </button>

                <Link
                  to="/tools"
                  className="group inline-flex h-12 items-center justify-center gap-1.5 text-sm font-semibold text-[var(--color-text-primary)] transition-colors sm:justify-start md:hover:text-[var(--color-accent-brand)]"
                >
                  Full directory
                  <ArrowRight className="h-4 w-4 transition-transform md:group-hover:translate-x-0.5" />
                </Link>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-x-2 text-xs text-[var(--color-text-muted)]">
                <span>Developed by</span>
                <a
                  href="https://amandeavor.pages.dev/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-[var(--color-text-secondary)] underline decoration-[var(--color-border-hover)] underline-offset-4 transition-colors hover:text-[var(--color-accent-brand)] hover:decoration-[var(--color-accent-brand)]"
                >
                  Amandeavor
                </a>
              </div>
            </div>

            {/* Right: Tactile quick-jump desk specimen */}
            <aside
              aria-label="Quick launch tools"
              className="overflow-hidden rounded-2xl border border-[var(--color-border-primary)] bg-[var(--color-bg-card)]"
            >
              <div className="flex items-center justify-between border-b border-[var(--color-border-primary)] bg-[var(--color-bg-secondary)] px-5 py-3">
                <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--color-text-muted)]">
                  Quick Launch
                </span>
                <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--color-sage)]">
                  On-Device
                </span>
              </div>

              <ul className="divide-y divide-[var(--color-border-primary)]">
                {quickJumpTools.map((tool) => {
                  const tone = getCategoryTone(tool.categoryId);
                  return (
                    <li key={tool.id}>
                      <Link
                        to={tool.path}
                        className="group flex items-center gap-3.5 px-5 py-3.5 transition-colors hover:bg-[var(--color-bg-card-hover)]"
                      >
                        <span
                          className="h-2 w-2 shrink-0 rounded-full"
                          style={{ backgroundColor: tone.dotColor }}
                          aria-hidden="true"
                        />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-semibold text-[var(--color-text-primary)] transition-colors group-hover:text-[var(--color-accent-brand)]">
                            {tool.name}
                          </span>
                        </span>
                        <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[var(--color-text-muted)] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--color-accent-brand)]" />
                      </Link>
                    </li>
                  );
                })}
              </ul>

              <div className="flex items-center justify-between border-t border-[var(--color-border-primary)] px-5 py-3 font-mono text-[10px] text-[var(--color-text-muted)]">
                <span>WebAssembly · Canvas · Workers</span>
                <span>{categories.length} Domains</span>
              </div>
            </aside>
          </div>
        </section>

        {/* ── Optional Pinned & Recent Shelf ── */}
        {savedTools.length > 0 ? (
          <section className="mx-auto max-w-6xl px-5 pb-14 sm:px-8 sm:pb-16 lg:px-10">
            <div className="border-t border-[var(--color-border-primary)] pt-10">
              <div className="mb-5 flex items-baseline justify-between">
                <h2 className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--color-text-muted)]">
                  {favorites.length > 0 ? "Your Pinned & Recent" : "Recently Opened"}
                </h2>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {savedTools.map((tool) => {
                  const tone = getCategoryTone(tool.categoryId);
                  return (
                    <Link
                      key={tool.id}
                      to={tool.path}
                      className="group flex items-center gap-3 rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-bg-card)] px-4 py-3.5 transition-colors hover:border-[var(--color-border-hover)] hover:bg-[var(--color-bg-card-hover)]"
                    >
                      <span
                        className="h-2 w-2 shrink-0 rounded-full"
                        style={{ backgroundColor: tone.dotColor }}
                        aria-hidden="true"
                      />
                      <span className="truncate text-sm font-semibold text-[var(--color-text-primary)] group-hover:text-[var(--color-accent-brand)]">
                        {tool.name}
                      </span>
                      <ArrowUpRight className="ml-auto h-3.5 w-3.5 shrink-0 text-[var(--color-text-muted)] group-hover:text-[var(--color-accent-brand)]" />
                    </Link>
                  );
                })}
              </div>
            </div>
          </section>
        ) : null}

        {/* ── Most Used Tools (Everyday Essentials) ── */}
        <section className="mx-auto max-w-6xl px-5 pb-16 sm:px-8 sm:pb-20 lg:px-10">
          <div className="border-t border-[var(--color-border-primary)] pt-12 sm:pt-14">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--color-text-muted)]">
                  Most Used
                </p>
                <h2 className="home-section-serif mt-2 text-3xl font-medium tracking-[-0.02em] text-[var(--color-text-primary)] sm:text-4xl">
                  What people reach for most
                </h2>
              </div>
              <Link
                to="/workflows"
                className="group inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--color-text-secondary)] transition-colors hover:text-[var(--color-accent-brand)]"
              >
                Chain them in Workflows
                <ArrowRight className="h-4 w-4 transition-transform md:group-hover:translate-x-0.5" />
              </Link>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-px overflow-hidden rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-border-primary)] sm:grid-cols-2 lg:grid-cols-4">
              {MOST_USED_GROUPS.map((group) => (
                <div
                  key={group.index}
                  className="flex flex-col justify-between bg-[var(--color-bg-card)] p-5"
                >
                  <div>
                    <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--color-accent-brand)]">
                      {group.index}
                    </p>
                    <h3 className="mt-2 text-base font-semibold text-[var(--color-text-primary)]">
                      {group.heading}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-[var(--color-text-muted)]">
                      {group.note}
                    </p>
                  </div>

                  <ul className="mt-5 divide-y divide-[var(--color-border-primary)] border-t border-[var(--color-border-primary)]">
                    {group.toolIds.map((id) => {
                      const tool = getToolById(id);
                      if (!tool) return null;
                      return (
                        <li key={tool.id}>
                          <Link
                            to={tool.path}
                            className="group flex items-center justify-between gap-2 py-2.5 text-[13px] font-medium text-[var(--color-text-secondary)] transition-colors hover:text-[var(--color-text-primary)]"
                          >
                            <span className="truncate">{tool.name}</span>
                            <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[var(--color-text-muted)] transition-colors group-hover:text-[var(--color-accent-brand)]" />
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── 02 / Interactive Filterable Catalog Grid ── */}
        <section
          id="browse-categories"
          className="mx-auto max-w-6xl px-5 pb-16 sm:px-8 sm:pb-24 lg:px-10"
        >
          <div className="border-t border-[var(--color-border-primary)] pt-12 sm:pt-16">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--color-text-muted)]">
                  The Catalog
                </p>
                <h2 className="home-section-serif mt-2 text-3xl font-medium tracking-[-0.02em] text-[var(--color-text-primary)] sm:text-4xl">
                  Browse by craft
                </h2>
              </div>

              <Link
                to={activeCategoryMeta ? activeCategoryMeta.path : "/tools"}
                className="group inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--color-text-secondary)] transition-colors hover:text-[var(--color-accent-brand)]"
              >
                {activeCategoryMeta
                  ? `All ${activeCategoryMeta.toolCount} in ${activeCategoryMeta.name}`
                  : `View all ${totalTools} tools`}
                <ArrowRight className="h-4 w-4 transition-transform md:group-hover:translate-x-0.5" />
              </Link>
            </div>

            {/* Minimal underline tabs */}
            <div
              role="tablist"
              aria-label="Filter tools by category"
              className="mt-8 flex items-center gap-1 overflow-x-auto border-b border-[var(--color-border-primary)] pb-px"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeCategory === "all"}
                onClick={() => setActiveCategory("all")}
                className={cn(
                  "shrink-0 border-b-2 px-3.5 py-2.5 text-[13px] font-semibold transition-colors",
                  activeCategory === "all"
                    ? "border-[var(--color-accent-brand)] text-[var(--color-text-primary)]"
                    : "border-transparent text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)]",
                )}
              >
                Selected
              </button>
              {categories.map((cat) => {
                const isSelected = activeCategory === cat.id;
                const tone = getCategoryTone(cat.id);
                return (
                  <button
                    key={cat.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setActiveCategory(cat.id)}
                    className={cn(
                      "inline-flex shrink-0 items-center gap-2 border-b-2 px-3.5 py-2.5 text-[13px] font-medium transition-colors",
                      isSelected
                        ? "border-[var(--color-accent-brand)] font-semibold text-[var(--color-text-primary)]"
                        : "border-transparent text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)]",
                    )}
                  >
                    <span
                      className="h-1.5 w-1.5 rounded-full opacity-80"
                      style={{ backgroundColor: tone.dotColor }}
                      aria-hidden="true"
                    />
                    {cat.name}
                    <span className="font-mono text-[10px] opacity-65">
                      {cat.toolCount}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Clean architectural hairline grid */}
            <div className="mt-8 grid grid-cols-1 gap-px overflow-hidden rounded-2xl border border-[var(--color-border-primary)] bg-[var(--color-border-primary)] sm:grid-cols-2 lg:grid-cols-3">
              {displayedTools.map((tool) => {
                const Icon = tool.icon;
                const tone = getCategoryTone(tool.categoryId);
                const pinned = favorites.includes(tool.id);

                return (
                  <Link
                    key={tool.id}
                    id={`tool-${tool.id}`}
                    to={tool.path}
                    className="group relative flex flex-col justify-between bg-[var(--color-bg-card)] p-6 transition-colors hover:bg-[var(--color-bg-card-hover)]"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <div
                          className={cn(
                            "flex h-9 w-9 items-center justify-center rounded-lg border",
                            tone.badgeClass,
                          )}
                        >
                          <Icon className="h-[17px] w-[17px]" />
                        </div>

                        <button
                          type="button"
                          aria-label={pinned ? `Unpin ${tool.name}` : `Pin ${tool.name}`}
                          aria-pressed={pinned}
                          onClick={(event) => {
                            event.preventDefault();
                            event.stopPropagation();
                            toggleFavorite(tool.id);
                          }}
                          className={cn(
                            "rounded-md p-1.5 transition-colors",
                            pinned
                              ? "text-[var(--color-accent-brand)]"
                              : "text-[var(--color-text-muted)] opacity-0 hover:text-[var(--color-text-primary)] group-hover:opacity-100 focus:opacity-100",
                          )}
                        >
                          <Star
                            className="h-3.5 w-3.5"
                            fill={pinned ? "currentColor" : "none"}
                          />
                        </button>
                      </div>

                      <h3 className="mt-5 text-[15px] font-bold tracking-[-0.01em] text-[var(--color-text-primary)] transition-colors group-hover:text-[var(--color-accent-brand)]">
                        {tool.name}
                      </h3>
                      <p className="mt-1.5 line-clamp-2 text-[13px] leading-relaxed text-[var(--color-text-secondary)]">
                        {tool.description}
                      </p>
                    </div>

                    <div className="mt-5 flex items-center justify-between">
                      <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--color-text-muted)]">
                        Local
                      </span>
                      <ArrowUpRight className="h-4 w-4 text-[var(--color-text-muted)] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--color-accent-brand)]" />
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>

        {/* ── 03 / Writing & Notes ── */}
        {latestPosts.length > 0 ? (
          <section className="mx-auto max-w-6xl px-5 pb-16 sm:px-8 sm:pb-20 lg:px-10">
            <div className="border-t border-[var(--color-border-primary)] pt-12 sm:pt-16">
              <div className="mb-8 flex items-baseline justify-between gap-4">
                <div>
                  <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--color-text-muted)]">
                    Field Notes
                  </p>
                  <h2 className="home-section-serif mt-2 text-3xl font-medium tracking-[-0.02em] text-[var(--color-text-primary)] sm:text-4xl">
                    Practical guides
                  </h2>
                </div>
                <Link
                  to="/blog"
                  className="font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--color-text-muted)] transition-colors hover:text-[var(--color-accent-brand)]"
                >
                  All notes →
                </Link>
              </div>

              <div className="divide-y divide-[var(--color-border-primary)] border-y border-[var(--color-border-primary)]">
                {latestPosts.map((post) => (
                  <Link
                    key={post.slug}
                    to={`/blog/${post.slug}`}
                    className="group flex flex-col gap-1.5 py-5 transition-colors sm:flex-row sm:items-baseline sm:gap-8 md:-mx-3 md:rounded-lg md:px-3 md:hover:bg-[var(--color-bg-card)]/65"
                  >
                    <span className="shrink-0 font-mono text-xs text-[var(--color-text-muted)] sm:w-28">
                      {post.publishedAt}
                    </span>
                    <div className="min-w-0 flex-1">
                      <h3 className="text-base font-semibold tracking-[-0.01em] text-[var(--color-text-primary)] transition-colors group-hover:text-[var(--color-accent-brand)]">
                        {post.title}
                      </h3>
                      <p className="mt-1 line-clamp-1 text-sm text-[var(--color-text-secondary)]">
                        {post.description}
                      </p>
                    </div>
                    <span className="shrink-0 font-mono text-xs text-[var(--color-text-muted)]">
                      {post.readingMinutes} min
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        ) : null}

        {/* ── Quiet Monetization / Support Footer Area ── */}
        <section className="mx-auto max-w-6xl px-5 pb-16 sm:px-8 sm:pb-20 lg:px-10">
          <AdSlot />
          <SupportBanner className="mt-6" compact />
        </section>
      </div>
    </>
  );
}
