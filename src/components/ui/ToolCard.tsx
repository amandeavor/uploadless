import { memo, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import type { Tool } from "@/types";
import { ArrowUpRight, Star } from "lucide-react";
import { getCategoryTone } from "@/lib/categoryTheme";
import { cn, isSafeInternalPath } from "@/lib/utils";
import { useToolHistoryStore } from "@/stores/toolHistoryStore";

interface ToolCardProps {
  tool: Tool;
}

function ToolCardComponent({ tool }: ToolCardProps) {
  const navigate = useNavigate();
  const Icon = tool.icon;
  const tone = getCategoryTone(tool.categoryId);
  const pinned = useToolHistoryStore((state) => state.favorites.includes(tool.id));
  const toggleFavorite = useToolHistoryStore((state) => state.toggleFavorite);
  const navigateTimerRef = useRef<number | null>(null);
  const [isNavigating, setIsNavigating] = useState(false);

  useEffect(() => {
    return () => {
      if (navigateTimerRef.current !== null) {
        window.clearTimeout(navigateTimerRef.current);
      }
    };
  }, []);

  function handleOpen() {
    if (isNavigating) return;
    if (!isSafeInternalPath(tool.path)) return;
    setIsNavigating(true);
    navigateTimerRef.current = window.setTimeout(() => {
      navigate(tool.path);
    }, 60);
  }

  return (
    <div
      id={`tool-${tool.id}`}
      onClick={handleOpen}
      role="button"
      tabIndex={0}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          handleOpen();
        }
      }}
      className={cn(
        "group relative flex h-full min-h-[168px] cursor-pointer flex-col justify-between overflow-hidden rounded-2xl border p-4 sm:min-h-[184px] sm:p-5",
        "border-[var(--color-border-primary)] bg-[var(--color-bg-card)]",
        "transition-[border-color,background-color] duration-200",
        "md:hover:border-[var(--color-border-hover)] md:hover:bg-[var(--color-bg-card-hover)]",
      )}
    >
      {/* Subtle mineral top hairline on hover */}
      <div
        className={cn(
          "pointer-events-none absolute inset-x-4 top-0 h-[1.5px] bg-gradient-to-r from-transparent to-transparent opacity-0 transition-opacity duration-200 md:group-hover:opacity-100",
          tone.accentLine,
        )}
      />

      <div className="relative z-[1]">
        <div className="flex items-start justify-between gap-3">
          <div
            className={cn(
              "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition-transform duration-200 md:group-hover:-translate-y-0.5",
              tone.badgeClass,
            )}
          >
            <Icon className="h-[18px] w-[18px]" />
          </div>

          <button
            type="button"
            aria-label={pinned ? `Unpin ${tool.name}` : `Pin ${tool.name}`}
            aria-pressed={pinned}
            onClick={(event) => {
              event.stopPropagation();
              toggleFavorite(tool.id);
            }}
            className={cn(
              "rounded-lg border p-1.5 transition-colors",
              pinned
                ? "border-[var(--color-accent-soft-border)] bg-[var(--color-accent-soft)] text-[var(--color-accent-brand)]"
                : "border-transparent text-[var(--color-text-muted)] opacity-60 hover:border-[var(--color-border-primary)] hover:bg-[var(--color-bg-primary)] hover:text-[var(--color-text-primary)] hover:opacity-100",
            )}
          >
            <Star
              className="h-3.5 w-3.5"
              fill={pinned ? "currentColor" : "none"}
            />
          </button>
        </div>

        <h3 className="mt-3.5 text-[15px] font-bold tracking-tight text-[var(--color-text-primary)] sm:text-base">
          {tool.name}
        </h3>
        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[var(--color-text-secondary)] sm:text-[13px]">
          {tool.description}
        </p>
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-[var(--color-border-primary)]/70 pt-3">
        <span className="font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-[var(--color-text-muted)]">
          Local
        </span>
        <span
          className={cn(
            "inline-flex items-center gap-1 text-xs font-semibold text-[var(--color-text-secondary)] transition-colors md:group-hover:text-[var(--color-accent-brand)]",
          )}
        >
          Open
          <ArrowUpRight className="h-3.5 w-3.5 transition-transform md:group-hover:translate-x-0.5 md:group-hover:-translate-y-0.5" />
        </span>
      </div>
    </div>
  );
}

export const ToolCard = memo(ToolCardComponent);
