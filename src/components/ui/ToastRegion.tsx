import { Check } from "lucide-react";
import { useToastStore } from "@/stores/toastStore";

export function ToastRegion() {
  const message = useToastStore((state) => state.message);

  return (
    <div
      role="status"
      aria-live="polite"
      aria-atomic="true"
      className="pointer-events-none fixed bottom-4 left-1/2 z-[60] -translate-x-1/2"
    >
      {message ? (
        <div className="inline-flex items-center gap-2 rounded-full border border-[var(--color-sage)]/40 bg-[var(--color-bg-card)] px-4 py-2 text-xs font-medium text-[var(--color-text-primary)] shadow-lg">
          <Check className="h-3.5 w-3.5 text-[var(--color-sage)]" />
          <span>{message}</span>
        </div>
      ) : null}
    </div>
  );
}
