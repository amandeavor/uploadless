import { Suspense, useEffect, useMemo, useState } from "react";
import { useParams, Link } from "react-router-dom";
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  Link2,
  Loader2,
  ShieldCheck,
  Star,
  Upload,
} from "lucide-react";
import { AdSlot } from "@/components/monetization/AdSlot";
import { SupportBanner } from "@/components/monetization/SupportBanner";
import { SeoHead } from "@/components/seo/SeoHead";
import { ToolSeoContent } from "@/components/seo/ToolSeoContent";
import { getToolById, getToolsByCategory } from "@/data/tools";
import { getCategoryById } from "@/data/categories";
import { getCategoryTone } from "@/lib/categoryTheme";
import { buildNotFoundSeo, buildToolSeo } from "@/lib/seo";
import { cn } from "@/lib/utils";
import { useToolHistoryStore } from "@/stores/toolHistoryStore";
import { ToolErrorBoundary } from "@/components/ToolErrorBoundary";
import toolRegistry from "@/tools";

function ToolLoader() {
  return (
    <div className="flex min-h-[280px] flex-col items-center justify-center gap-3 rounded-2xl border border-[var(--color-border-primary)] bg-[var(--color-bg-card)]/60">
      <Loader2 className="h-5 w-5 animate-spin text-[var(--color-accent-brand)]" />
      <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--color-text-muted)]">
        Loading workspace…
      </p>
    </div>
  );
}

function ToolPlaceholder() {
  return (
    <div className="flex min-h-[320px] flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--color-border-hover)] bg-[var(--color-bg-card)]/50 p-10 text-center">
      <Upload className="mb-3 h-7 w-7 text-[var(--color-text-muted)]" />
      <p className="home-section-serif text-xl text-[var(--color-text-primary)]">
        Coming soon
      </p>
      <p className="mt-1.5 text-sm text-[var(--color-text-secondary)]">
        This local utility is currently being built. Check back soon.
      </p>
    </div>
  );
}

export function ToolPage() {
  const { toolId } = useParams<{ toolId: string }>();
  const [copied, setCopied] = useState(false);

  const tool = toolId ? getToolById(toolId) : undefined;
  const category = tool ? getCategoryById(tool.categoryId) : undefined;
  const ToolComponent = toolId ? toolRegistry[toolId] ?? null : null;
  const recordRecent = useToolHistoryStore((state) => state.recordRecent);
  const toggleFavorite = useToolHistoryStore((state) => state.toggleFavorite);
  const isPinned = useToolHistoryStore((state) =>
    tool ? state.favorites.includes(tool.id) : false,
  );

  const relatedTools = useMemo(() => {
    if (!tool) return [];
    return getToolsByCategory(tool.categoryId)
      .filter((item) => item.id !== tool.id)
      .slice(0, 5);
  }, [tool]);

  useEffect(() => {
    if (tool) {
      recordRecent(tool.id);
    }
    window.scrollTo({ top: 0 });
  }, [tool, recordRecent]);

  function handleCopyLink() {
    if (typeof window === "undefined" || !navigator.clipboard) return;
    navigator.clipboard.writeText(window.location.href).then(() => {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    });
  }

  const pagePath = tool ? tool.path : `/tool/${toolId ?? ""}`;
  const seoMetadata = useMemo(
    () => (tool ? buildToolSeo(tool, category) : buildNotFoundSeo(pagePath)),
    [tool, category, pagePath],
  );

  if (!tool) {
    return (
      <>
        <SeoHead metadata={seoMetadata} />

        <div className="mx-auto max-w-3xl px-5 py-24 text-center sm:px-8">
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--color-text-muted)]">
            404 · Not Found
          </p>
          <h1 className="home-hero-serif mt-3 text-4xl font-medium text-[var(--color-text-primary)]">
            Tool not found
          </h1>
          <p className="mt-3 text-sm text-[var(--color-text-secondary)]">
            That utility may have been renamed or moved.
          </p>
          <Link
            to="/tools"
            className="mt-7 inline-flex items-center gap-2 text-sm font-semibold text-[var(--color-text-primary)] transition-colors hover:text-[var(--color-accent-brand)]"
          >
            <ArrowLeft className="h-4 w-4" />
            Browse all tools
          </Link>
        </div>
      </>
    );
  }

  const Icon = tool.icon;
  const tone = getCategoryTone(tool.categoryId);

  return (
    <>
      <SeoHead metadata={seoMetadata} />

      <div className="mx-auto max-w-6xl px-5 pb-20 pt-8 sm:px-8 sm:pb-24 sm:pt-12 lg:px-10">
        {/* Top bar: breadcrumb + quick actions */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          {category ? (
            <nav aria-label="Breadcrumb">
              <ol className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--color-text-muted)]">
                <li>
                  <Link
                    to="/tools"
                    className="transition-colors hover:text-[var(--color-accent-brand)]"
                  >
                    Index
                  </Link>
                </li>
                <li aria-hidden="true" className="text-[var(--color-border-hover)]">
                  /
                </li>
                <li>
                  <Link
                    to={category.path}
                    className="transition-colors hover:text-[var(--color-accent-brand)]"
                  >
                    {category.name}
                  </Link>
                </li>
              </ol>
            </nav>
          ) : (
            <span />
          )}

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopyLink}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[var(--color-border-primary)] bg-[var(--color-bg-card)] px-2.5 text-[11px] font-medium text-[var(--color-text-secondary)] transition-colors hover:border-[var(--color-border-hover)] hover:text-[var(--color-text-primary)]"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[var(--color-sage)]" />
                  Copied
                </>
              ) : (
                <>
                  <Link2 className="h-3.5 w-3.5" />
                  Share
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => toggleFavorite(tool.id)}
              aria-pressed={isPinned}
              className={cn(
                "inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-[11px] font-semibold transition-colors",
                isPinned
                  ? "border-[var(--color-accent-soft-border)] bg-[var(--color-accent-soft)] text-[var(--color-accent-brand)]"
                  : "border-[var(--color-border-primary)] bg-[var(--color-bg-card)] text-[var(--color-text-secondary)] hover:border-[var(--color-border-hover)] hover:text-[var(--color-text-primary)]",
              )}
            >
              <Star className="h-3.5 w-3.5" fill={isPinned ? "currentColor" : "none"} />
              {isPinned ? "Pinned" : "Pin"}
            </button>
          </div>
        </div>

        {/* Main layout: focused workspace + quiet related rail on desktop */}
        <div className="mt-7 grid grid-cols-1 gap-10 xl:grid-cols-[minmax(0,1fr)_16.5rem] xl:gap-12">
          <article className="min-w-0">
            {/* Editorial Tool Masthead */}
            <header className="flex items-start gap-4 border-b border-[var(--color-border-primary)] pb-7">
              <div
                className={cn(
                  "mt-1 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border sm:h-12 sm:w-12",
                  tone.badgeClass,
                )}
              >
                <Icon className="h-5 w-5" />
              </div>

              <div className="min-w-0 flex-1">
                <h1 className="home-hero-serif text-balance text-3xl font-medium leading-[1.08] tracking-[-0.02em] text-[var(--color-text-primary)] sm:text-4xl">
                  {tool.name}
                </h1>
                <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--color-text-secondary)] sm:text-[15px]">
                  {tool.description}
                </p>
              </div>
            </header>

            {/* Live Tool Workspace */}
            <section
              className="mt-7 sm:mt-8"
              aria-label={`${tool.name} workspace`}
              aria-live="polite"
            >
              <ToolErrorBoundary resetKey={tool.id}>
                {ToolComponent ? (
                  <Suspense fallback={<ToolLoader />}>
                    <ToolComponent />
                  </Suspense>
                ) : (
                  <ToolPlaceholder />
                )}
              </ToolErrorBoundary>
            </section>

            {/* Quiet local privacy note */}
            <div className="mt-7 flex items-center gap-2.5 border-l-2 border-[var(--color-sage)] pl-4">
              <ShieldCheck className="h-4 w-4 shrink-0 text-[var(--color-sage)]" />
              <p className="text-xs leading-relaxed text-[var(--color-text-secondary)]">
                <span className="font-semibold text-[var(--color-sage)]">On-device:</span>{" "}
                Files are processed locally inside your browser and never leave your machine.
              </p>
            </div>

            {/* SEO reference content */}
            <div className="mt-12 border-t border-[var(--color-border-primary)] pt-8">
              <ToolSeoContent
                toolName={tool.name}
                categoryName={category?.name ?? "Utilities"}
                categoryPath={category?.path ?? "/tools"}
                toolDescription={tool.description}
              />
            </div>

            <AdSlot className="mt-8" />
            <SupportBanner className="mt-6" compact />
          </article>

          {/* Quiet Right Rail: Sibling Tools */}
          {relatedTools.length > 0 && category ? (
            <aside className="xl:block">
              <div className="border-t border-[var(--color-border-primary)] pt-8 xl:sticky xl:top-24 xl:border-l xl:border-t-0 xl:pl-8 xl:pt-0">
                <div className="flex items-baseline justify-between gap-2">
                  <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--color-text-muted)]">
                    More in {category.name.replace(" Tools", "")}
                  </p>
                </div>

                <ul className="mt-4 divide-y divide-[var(--color-border-primary)] border-y border-[var(--color-border-primary)]">
                  {relatedTools.map((item) => {
                    const ItemIcon = item.icon;
                    return (
                      <li key={item.id}>
                        <Link
                          to={item.path}
                          className="group flex items-center gap-3 py-3 transition-colors"
                        >
                          <ItemIcon className="h-4 w-4 shrink-0 text-[var(--color-text-muted)] transition-colors group-hover:text-[var(--color-accent-brand)]" />
                          <span className="min-w-0 flex-1 truncate text-[13px] font-medium text-[var(--color-text-secondary)] transition-colors group-hover:text-[var(--color-text-primary)]">
                            {item.name}
                          </span>
                          <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[var(--color-text-muted)] opacity-60 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--color-accent-brand)] group-hover:opacity-100" />
                        </Link>
                      </li>
                    );
                  })}
                </ul>

                <Link
                  to={category.path}
                  className="mt-4 inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--color-text-muted)] transition-colors hover:text-[var(--color-accent-brand)]"
                >
                  All {category.toolCount} tools →
                </Link>
              </div>
            </aside>
          ) : null}
        </div>
      </div>
    </>
  );
}
