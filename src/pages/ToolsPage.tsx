import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowRight, ArrowUpRight, Search, Star, X } from "lucide-react";
import { AdSlot } from "@/components/monetization/AdSlot";
import { SeoHead } from "@/components/seo/SeoHead";
import { categories } from "@/data/categories";
import { getToolsByCategory, tools } from "@/data/tools";
import { getCategoryTone } from "@/lib/categoryTheme";
import { buildToolsIndexSeo } from "@/lib/seo";
import { cn } from "@/lib/utils";
import { useToolHistoryStore } from "@/stores/toolHistoryStore";

export function ToolsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const queryParam = searchParams.get("q") ?? "";
  const [query, setQuery] = useState(queryParam);
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const favorites = useToolHistoryStore((state) => state.favorites);
  const toggleFavorite = useToolHistoryStore((state) => state.toggleFavorite);
  const seoMetadata = buildToolsIndexSeo(tools, categories);

  useEffect(() => {
    setQuery(queryParam);
  }, [queryParam]);

  function updateQuery(nextQuery: string) {
    setQuery(nextQuery);
    const trimmed = nextQuery.trim();
    setSearchParams(trimmed ? { q: trimmed } : {}, { replace: true });
  }

  const groupedTools = useMemo(() => {
    const term = query.trim().toLowerCase();

    return categories
      .filter((category) => activeCategory === "all" || category.id === activeCategory)
      .map((category) => {
        const categoryTools = getToolsByCategory(category.id);
        const filteredTools = term
          ? categoryTools.filter((tool) => {
              const haystack = `${tool.name} ${tool.description} ${category.name}`.toLowerCase();
              return haystack.includes(term);
            })
          : categoryTools;

        return {
          category,
          tools: filteredTools,
        };
      })
      .filter((group) => group.tools.length > 0);
  }, [query, activeCategory]);

  const visibleToolCount = groupedTools.reduce((sum, group) => sum + group.tools.length, 0);

  return (
    <>
      <SeoHead metadata={seoMetadata} />

      <div className="mx-auto max-w-6xl px-5 pb-16 pt-10 sm:px-8 sm:pb-24 sm:pt-14 lg:px-10">
        {/* Editorial Header */}
        <header>
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-[var(--color-text-muted)]">
            Full Index · {tools.length} Local Tools ·{" "}
            <span className="text-[var(--color-sage)]">Zero Uploads</span>
          </p>

          <div className="mt-4 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <h1 className="home-hero-serif text-balance text-4xl font-medium leading-[1.04] tracking-[-0.025em] text-[var(--color-text-primary)] sm:text-5xl lg:text-6xl">
                Every tool,{" "}
                <em className="italic text-[var(--color-accent-brand)]">indexed.</em>
              </h1>
              <p className="mt-4 max-w-xl text-pretty text-[15px] leading-relaxed text-[var(--color-text-secondary)] sm:text-base">
                Browse or filter every client-side utility across {categories.length} domains.
                Nothing leaves your browser.
              </p>
            </div>

            {/* Clean inline search input */}
            <label
              htmlFor="all-tool-search"
              className="flex h-11 w-full items-center gap-2.5 rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-bg-card)] px-3.5 transition-colors focus-within:border-[var(--color-border-hover)] lg:max-w-xs"
            >
              <Search className="h-4 w-4 shrink-0 text-[var(--color-accent-brand)]" />
              <input
                id="all-tool-search"
                type="search"
                aria-label="Search all Uploadless tools"
                value={query}
                onChange={(event) => updateQuery(event.target.value)}
                placeholder="Filter by name or format..."
                className="w-full bg-transparent text-sm text-[var(--color-text-primary)] outline-none placeholder:text-[var(--color-text-muted)]"
              />
              {query ? (
                <button
                  type="button"
                  onClick={() => updateQuery("")}
                  aria-label="Clear search"
                  className="rounded p-0.5 text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              ) : null}
            </label>
          </div>

          {/* Underline category tabs */}
          <div className="mt-9 flex items-center justify-between gap-4 border-b border-[var(--color-border-primary)]">
            <div
              role="tablist"
              aria-label="Filter index by category"
              className="flex items-center gap-1 overflow-x-auto pb-px"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeCategory === "all"}
                onClick={() => setActiveCategory("all")}
                className={cn(
                  "shrink-0 border-b-2 px-3 py-2.5 text-[13px] font-semibold transition-colors",
                  activeCategory === "all"
                    ? "border-[var(--color-accent-brand)] text-[var(--color-text-primary)]"
                    : "border-transparent text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)]",
                )}
              >
                All
                <span className="ml-1.5 font-mono text-[10px] opacity-70">{tools.length}</span>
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
                      "inline-flex shrink-0 items-center gap-2 border-b-2 px-3 py-2.5 text-[13px] font-medium transition-colors",
                      isSelected
                        ? "border-[var(--color-accent-brand)] font-semibold text-[var(--color-text-primary)]"
                        : "border-transparent text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)]",
                    )}
                  >
                    <span
                      className="h-1.5 w-1.5 rounded-full"
                      style={{ backgroundColor: tone.dotColor }}
                      aria-hidden="true"
                    />
                    {cat.name.replace("Unit Converters", "Units").replace(" Tools", "")}
                    <span className="font-mono text-[10px] opacity-65">{cat.toolCount}</span>
                  </button>
                );
              })}
            </div>

            <span className="hidden shrink-0 pb-2.5 font-mono text-[11px] text-[var(--color-text-muted)] sm:inline">
              {visibleToolCount} showing
            </span>
          </div>
        </header>

        {/* Results */}
        {groupedTools.length === 0 ? (
          <section className="py-20 text-center">
            <p className="home-section-serif text-2xl text-[var(--color-text-primary)]">
              No tools matched “{query}”
            </p>
            <p className="mt-2 text-sm text-[var(--color-text-secondary)]">
              Try a shorter keyword or clear the filter to browse everything.
            </p>
            <button
              type="button"
              onClick={() => {
                updateQuery("");
                setActiveCategory("all");
              }}
              className="mt-5 inline-flex items-center gap-1.5 rounded-lg border border-[var(--color-border-primary)] bg-[var(--color-bg-card)] px-4 py-2 text-xs font-semibold text-[var(--color-text-primary)] hover:border-[var(--color-border-hover)]"
            >
              Reset filters
            </button>
          </section>
        ) : (
          <div className="mt-12 space-y-14">
            {groupedTools.map(({ category, tools: categoryTools }) => {
              const tone = getCategoryTone(category.id);

              return (
                <section key={category.id} aria-labelledby={`${category.id}-heading`}>
                  <div className="mb-5 flex items-baseline justify-between gap-4">
                    <div className="flex items-baseline gap-3">
                      <span
                        className="h-2 w-2 self-center rounded-full"
                        style={{ backgroundColor: tone.dotColor }}
                        aria-hidden="true"
                      />
                      <h2
                        id={`${category.id}-heading`}
                        className="home-section-serif text-2xl font-medium tracking-[-0.015em] text-[var(--color-text-primary)] sm:text-[1.85rem]"
                      >
                        {category.name}
                      </h2>
                      <span className="font-mono text-xs text-[var(--color-text-muted)]">
                        {String(categoryTools.length).padStart(2, "0")}
                      </span>
                    </div>

                    <Link
                      to={category.path}
                      className="group inline-flex items-center gap-1 text-xs font-semibold text-[var(--color-text-secondary)] transition-colors hover:text-[var(--color-accent-brand)]"
                    >
                      Open category
                      <ArrowRight className="h-3.5 w-3.5 transition-transform md:group-hover:translate-x-0.5" />
                    </Link>
                  </div>

                  {/* Architectural hairline grid */}
                  <div className="grid grid-cols-1 gap-px overflow-hidden rounded-2xl border border-[var(--color-border-primary)] bg-[var(--color-border-primary)] sm:grid-cols-2 lg:grid-cols-3">
                    {categoryTools.map((tool) => {
                      const Icon = tool.icon;
                      const pinned = favorites.includes(tool.id);

                      return (
                        <Link
                          key={tool.id}
                          id={`tool-${tool.id}`}
                          to={tool.path}
                          className="group flex flex-col justify-between bg-[var(--color-bg-card)] p-5 transition-colors hover:bg-[var(--color-bg-card-hover)]"
                        >
                          <div>
                            <div className="flex items-start justify-between gap-3">
                              <div
                                className={cn(
                                  "flex h-9 w-9 items-center justify-center rounded-lg border",
                                  tone.badgeClass,
                                )}
                              >
                                <Icon className="h-4 w-4" />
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

                            <h3 className="mt-4 text-[15px] font-bold tracking-[-0.01em] text-[var(--color-text-primary)] transition-colors group-hover:text-[var(--color-accent-brand)]">
                              {tool.name}
                            </h3>
                            <p className="mt-1 line-clamp-2 text-[13px] leading-relaxed text-[var(--color-text-secondary)]">
                              {tool.description}
                            </p>
                          </div>

                          <div className="mt-4 flex items-center justify-between">
                            <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--color-text-muted)]">
                              Local
                            </span>
                            <ArrowUpRight className="h-3.5 w-3.5 text-[var(--color-text-muted)] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--color-accent-brand)]" />
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                </section>
              );
            })}
          </div>
        )}

        <section className="mt-14">
          <AdSlot />
        </section>
      </div>
    </>
  );
}
