import { useNavigate } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { getCategoryTone } from "@/lib/categoryTheme";
import { cn } from "@/lib/utils";
import type { Category } from "@/types";

interface CategoryCardProps {
  category: Category;
}

export function CategoryCard({ category }: CategoryCardProps) {
  const navigate = useNavigate();
  const Icon = category.icon;
  const tone = getCategoryTone(category.id);

  return (
    <button
      id={`category-${category.id}`}
      type="button"
      onClick={() => navigate(category.path)}
      className="group relative flex h-full cursor-pointer flex-col items-start justify-between overflow-hidden rounded-2xl border border-[var(--color-border-primary)] bg-[var(--color-bg-card)] p-5 text-left transition-all duration-200 hover:border-[var(--color-border-hover)] hover:bg-[var(--color-bg-card-hover)]"
    >
      <div
        className={cn(
          "pointer-events-none absolute inset-x-4 top-0 h-[1.5px] bg-gradient-to-r from-transparent to-transparent opacity-0 transition-opacity duration-200 group-hover:opacity-100",
          tone.accentLine,
        )}
      />

      <div className="flex w-full items-start justify-between">
        <div
          className={cn(
            "flex h-11 w-11 items-center justify-center rounded-xl border",
            tone.badgeClass,
          )}
        >
          <Icon className="h-5 w-5" />
        </div>
        <span className="rounded-md border border-[var(--color-border-primary)] bg-[var(--color-bg-primary)] px-2 py-0.5 font-mono text-[11px] font-medium text-[var(--color-text-muted)]">
          {category.toolCount}
        </span>
      </div>

      <div className="mt-5 w-full">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-[15px] font-bold tracking-tight text-[var(--color-text-primary)]">
            {category.name}
          </h3>
          <ArrowUpRight className="h-4 w-4 shrink-0 text-[var(--color-text-muted)] transition-all group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--color-accent-brand)]" />
        </div>
        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[var(--color-text-secondary)]">
          {category.description}
        </p>
      </div>
    </button>
  );
}
