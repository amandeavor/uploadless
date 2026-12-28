import { useEffect, useState } from "react";
import { Pause, Play, RotateCcw } from "lucide-react";

const MODES = [
  { id: "focus", label: "Focus", seconds: 25 * 60 },
  { id: "short", label: "Short Break", seconds: 5 * 60 },
  { id: "long", label: "Long Break", seconds: 15 * 60 },
] as const;

type ModeId = (typeof MODES)[number]["id"];

export default function PomodoroTimer() {
  const [mode, setMode] = useState<ModeId>("focus");
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [sessions, setSessions] = useState(0);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          if (mode === "focus") setSessions((s) => s + 1);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running, mode]);

  const switchMode = (next: ModeId) => {
    const target = MODES.find((m) => m.id === next)!;
    setRunning(false);
    setMode(next);
    setSecondsLeft(target.seconds);
  };

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const secs = String(secondsLeft % 60).padStart(2, "0");
  const total = MODES.find((m) => m.id === mode)!.seconds;
  const pct = ((total - secondsLeft) / total) * 100;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap justify-center gap-2">
        {MODES.map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => switchMode(m.id)}
            className={`rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
              mode === m.id
                ? "bg-[var(--color-accent-brand)] text-white"
                : "border border-[var(--color-border-primary)] bg-[var(--color-bg-card)] text-[var(--color-text-secondary)]"
            }`}
          >
            {m.label}
          </button>
        ))}
      </div>

      <div className="rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-bg-card)] p-8 text-center">
        <p className="font-mono text-6xl font-bold tracking-tight text-[var(--color-text-primary)] sm:text-7xl">
          {mins}:{secs}
        </p>
        <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--color-text-muted)]">
          Completed focus sessions: {sessions}
        </p>

        <div className="mx-auto mt-5 h-1.5 max-w-sm overflow-hidden rounded-full bg-[var(--color-bg-primary)]">
          <div
            className="h-full bg-[var(--color-accent-brand)] transition-all duration-500"
            style={{ width: `${pct}%` }}
          />
        </div>

        <div className="mt-6 flex justify-center gap-3">
          <button
            type="button"
            onClick={() => setRunning((r) => !r)}
            className="inline-flex h-11 items-center gap-2 rounded-lg bg-[var(--color-accent-brand)] px-6 text-xs font-semibold text-white"
          >
            {running ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            {running ? "Pause" : "Start"}
          </button>
          <button
            type="button"
            onClick={() => switchMode(mode)}
            aria-label="Reset timer"
            className="inline-flex h-11 items-center gap-2 rounded-lg border border-[var(--color-border-primary)] bg-[var(--color-bg-primary)] px-4 text-xs font-semibold text-[var(--color-text-primary)]"
          >
            <RotateCcw className="h-4 w-4" />
            Reset
          </button>
        </div>
      </div>
    </div>
  );
}
