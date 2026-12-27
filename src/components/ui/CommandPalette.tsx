import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowUpRight, Clock, CornerDownLeft, Search, Star, X } from "lucide-react";
import { categories, getCategoryById } from "@/data/categories";
import { tools } from "@/data/tools";
import { getCategoryTone } from "@/lib/categoryTheme";
import { cn, isSafeInternalPath } from "@/lib/utils";
import { useCommandPaletteStore } from "@/stores/commandPaletteStore";
import { useToolHistoryStore } from "@/stores/toolHistoryStore";
import type { Tool } from "@/types";

interface PaletteSection {
  title: string;
  icon?: "star" | "clock";
  items: Tool[];
}

export function CommandPalette() {
  const { isOpen, close, toggle } = useCommandPaletteStore();
  const { favorites, recent, toggleFavorite } = useToolHistoryStore();
  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [activeIndex, setActiveIndex] = useState(0);

  // Global Cmd+K / Ctrl+K shortcut
  useEffect(() => {
    function handleGlobalKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        toggle();
      } else if (event.key === "Escape" && isOpen) {
        event.preventDefault();
        close();
      }
    }

    window.addEventListener("keydown", handleGlobalKeyDown);
    return () => window.removeEventListener("keydown", handleGlobalKeyDown);
  }, [isOpen, toggle, close]);

  // Reset & focus when opening
  useEffect(() => {
    if (!isOpen) return;
    setQuery("");
    setSelectedCategory("all");
    setActiveIndex(0);
    const frame = window.requestAnimationFrame(() => {
      inputRef.current?.focus();
    });
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.cancelAnimationFrame(frame);
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen]);

  const sections: PaletteSection[] = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    const pool =
      selectedCategory === "all"
        ? tools
        : tools.filter((t) => t.categoryId === selectedCategory);

    if (trimmed || selectedCategory !== "all") {
      const matched = trimmed
        ? pool.filter((tool) => {
            const cat = getCategoryById(tool.categoryId);
            const haystack =
              `${tool.name} ${tool.description} ${tool.id} ${cat?.name ?? ""}`.toLowerCase();
            return haystack.includes(trimmed);
          })
        : pool;

      return matched.length > 0
        ? [
            {
              title: trimmed
                ? `${matched.length} match${matched.length === 1 ? "" : "es"}`
                : `${getCategoryById(selectedCategory)?.name ?? "Tools"} (${matched.length})`,
              items: matched,
            },
          ]
        : [];
    }

    const byId = new Map(tools.map((t) => [t.id, t]));
    const result: PaletteSection[] = [];

    const favTools = favorites
      .map((id) => byId.get(id))
      .filter((t): t is Tool => Boolean(t));
    if (favTools.length > 0) {
      result.push({ title: "Pinned", icon: "star", items: favTools });
    }

    const recentTools = recent
      .filter((id) => !favorites.includes(id))
      .map((id) => byId.get(id))
      .filter((t): t is Tool => Boolean(t))
      .slice(0, 4);
    if (recentTools.length > 0) {
      result.push({ title: "Recent", icon: "clock", items: recentTools });
    }

    const shownIds = new Set([
      ...favTools.map((t) => t.id),
      ...recentTools.map((t) => t.id),
    ]);
    const remaining = tools.filter((t) => !shownIds.has(t.id));

    if (remaining.length > 0) {
      result.push({
        title: `All Tools (${tools.length})`,
        items: remaining,
      });
    }

    return result;
  }, [query, selectedCategory, favorites, recent]);

  const flatItems = useMemo(
    () => sections.flatMap((section) => section.items),
    [sections],
  );

  useEffect(() => {
    setActiveIndex(0);
  }, [query, selectedCategory]);

  function openTool(tool: Tool) {
    if (!isSafeInternalPath(tool.path)) return;
    close();
    navigate(tool.path);
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (flatItems.length === 0) return;

    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((prev) => (prev + 1) % flatItems.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((prev) => (prev - 1 + flatItems.length) % flatItems.length);
    } else if (event.key === "Enter") {
      event.preventDefault();
      const selected = flatItems[activeIndex];
      if (selected) openTool(selected);
    }
  }

  useEffect(() => {
    const activeEl = listRef.current?.querySelector<HTMLElement>(
      `[data-palette-index="${activeIndex}"]`,
    );
    activeEl?.scrollIntoView({ block: "nearest" });
  }, [activeIndex]);

  if (!isOpen) return null;

  let runningIndex = 0;

  return (
    <div
      className="fixed inset-0 z-[80] flex items-start justify-center bg-black/45 px-4 pt-[10vh] backdrop-blur-[3px] sm:pt-[13vh]"
      role="dialog"
      aria-modal="true"
      aria-label="Quick tool search"
      onClick={(event) => {
        if (event.target === event.currentTarget) close();
      }}
    >
      <div className="w-full max-w-[38rem] overflow-hidden rounded-2xl border border-[var(--color-border-hover)] bg-[var(--color-bg-card)] shadow-[0_28px_80px_-24px_rgba(0,0,0,0.6)]">
        {/* Search Input */}
        <div className="flex items-center gap-3 px-5 py-4">
          <Search className="h-[18px] w-[18px] shrink-0 text-[var(--color-accent-brand)]" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Jump to a tool, format, or category..."
            aria-label="Search tools"
            className="w-full bg-transparent text-[15px] font-medium text-[var(--color-text-primary)] outline-none placeholder:font-normal placeholder:text-[var(--color-text-muted)]"
          />
          {query ? (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search"
              className="rounded-md p-1 text-[var(--color-text-muted)] transition-colors hover:bg-[var(--color-bg-primary)] hover:text-[var(--color-text-primary)]"
            >
              <X className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={close}
              className="rounded-md border border-[var(--color-border-primary)] bg-[var(--color-bg-primary)] px-2 py-1 text-[10px] font-semibold tracking-[0.06em] text-[var(--color-text-muted)] transition-colors hover:text-[var(--color-text-primary)]"
            >
              ESC
            </button>
          )}
        </div>

        {/* Category filter bar */}
        <div className="flex items-center gap-1.5 overflow-x-auto border-y border-[var(--color-border-primary)] bg-[var(--color-bg-secondary)]/70 px-4 py-2">
          <button
            type="button"
            onClick={() => setSelectedCategory("all")}
            className={cn(
              "shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors",
              selectedCategory === "all"
                ? "bg-[var(--color-text-primary)] text-[var(--color-bg-primary)]"
                : "text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-card)] hover:text-[var(--color-text-primary)]",
            )}
          >
            All
          </button>
          {categories.map((cat) => {
            const active = selectedCategory === cat.id;
            const tone = getCategoryTone(cat.id);
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={cn(
                  "inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors",
                  active
                    ? "bg-[var(--color-text-primary)] font-semibold text-[var(--color-bg-primary)]"
                    : "text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-card)] hover:text-[var(--color-text-primary)]",
                )}
              >
                <span
                  className="h-1.5 w-1.5 rounded-full"
                  style={{
                    backgroundColor: active ? "currentColor" : tone.dotColor,
                  }}
                  aria-hidden="true"
                />
                {cat.name
                  .replace("Unit Converters", "Units")
                  .replace(" Tools", "")}
              </button>
            );
          })}
        </div>

        {/* Results */}
        <div ref={listRef} className="max-h-[52vh] overflow-y-auto px-2 py-2">
          {sections.length === 0 ? (
            <div className="px-6 py-14 text-center">
              <p className="home-section-serif text-xl text-[var(--color-text-primary)]">
                No matching tools
              </p>
              <p className="mt-1.5 text-xs text-[var(--color-text-muted)]">
                Nothing matched “{query}”. Try PDF, PNG, JSON, QR, or password.
              </p>
            </div>
          ) : (
            sections.map((section) => (
              <div key={section.title} className="mb-2 last:mb-0">
                <div className="flex items-center gap-1.5 px-3.5 pb-1.5 pt-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--color-text-muted)]">
                  {section.icon === "star" ? (
                    <Star className="h-3 w-3 text-[var(--color-accent-brand)]" />
                  ) : section.icon === "clock" ? (
                    <Clock className="h-3 w-3" />
                  ) : null}
                  {section.title}
                </div>

                <ul className="space-y-0.5">
                  {section.items.map((tool) => {
                    const index = runningIndex++;
                    const isActive = index === activeIndex;
                    const Icon = tool.icon;
                    const category = getCategoryById(tool.categoryId);
                    const tone = getCategoryTone(tool.categoryId);
                    const pinned = favorites.includes(tool.id);

                    return (
                      <li key={`${section.title}-${tool.id}`}>
                        <div
                          data-palette-index={index}
                          role="option"
                          aria-selected={isActive}
                          onMouseEnter={() => setActiveIndex(index)}
                          onClick={() => openTool(tool)}
                          className={cn(
                            "group flex cursor-pointer items-center gap-3.5 rounded-xl px-3.5 py-2.5 transition-colors",
                            isActive
                              ? "bg-[var(--color-bg-card-hover)] text-[var(--color-text-primary)]"
                              : "text-[var(--color-text-secondary)]",
                          )}
                        >
                          <div
                            className={cn(
                              "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border transition-colors",
                              tone.badgeClass,
                            )}
                          >
                            <Icon className="h-4 w-4" />
                          </div>

                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2">
                              <span
                                className={cn(
                                  "truncate text-sm font-semibold",
                                  isActive
                                    ? "text-[var(--color-accent-brand)]"
                                    : "text-[var(--color-text-primary)]",
                                )}
                              >
                                {tool.name}
                              </span>
                              {category && selectedCategory === "all" ? (
                                <span className="hidden shrink-0 text-[11px] text-[var(--color-text-muted)] sm:inline">
                                  · {category.name}
                                </span>
                              ) : null}
                            </div>
                            <p className="truncate text-xs text-[var(--color-text-muted)]">
                              {tool.description}
                            </p>
                          </div>

                          <button
                            type="button"
                            aria-label={
                              pinned
                                ? `Unpin ${tool.name}`
                                : `Pin ${tool.name}`
                            }
                            onClick={(event) => {
                              event.stopPropagation();
                              toggleFavorite(tool.id);
                            }}
                            className={cn(
                              "rounded-md p-1.5 transition-colors",
                              pinned
                                ? "text-[var(--color-accent-brand)]"
                                : "text-[var(--color-text-muted)] opacity-0 hover:text-[var(--color-text-primary)] group-hover:opacity-100",
                            )}
                          >
                            <Star
                              className="h-3.5 w-3.5"
                              fill={pinned ? "currentColor" : "none"}
                            />
                          </button>

                          {isActive ? (
                            <CornerDownLeft className="h-3.5 w-3.5 shrink-0 text-[var(--color-accent-brand)]" />
                          ) : (
                            <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[var(--color-text-muted)] opacity-0 group-hover:opacity-100" />
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-[var(--color-border-primary)] bg-[var(--color-bg-secondary)]/70 px-5 py-2.5 text-[11px] text-[var(--color-text-muted)]">
          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-1.5">
              <kbd className="rounded border border-[var(--color-border-primary)] bg-[var(--color-bg-card)] px-1.5 py-0.5 text-[10px] leading-none">
                ↑↓
              </kbd>
              Move
            </span>
            <span className="inline-flex items-center gap-1.5">
              <kbd className="rounded border border-[var(--color-border-primary)] bg-[var(--color-bg-card)] px-1.5 py-0.5 text-[10px] leading-none">
                ↵
              </kbd>
              Open
            </span>
          </div>
          <span className="inline-flex items-center gap-1.5 font-medium text-[var(--color-sage)]">
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--color-sage)]" />
            On-device
          </span>
        </div>
      </div>
    </div>
  );
}
