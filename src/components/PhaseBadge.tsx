import type { FairPhase } from "@/lib/api";

const styles: Record<FairPhase, { label: string; className: string }> = {
  HAPPENING_NOW: { label: "Happening now", className: "bg-emerald-600 text-white" },
  UPCOMING: { label: "Upcoming", className: "bg-card text-foreground" },
  ENDED: { label: "Ended", className: "bg-zinc-600 text-white" },
  POSTPONED: { label: "Postponed", className: "bg-amber-500 text-black" },
  CANCELLED: { label: "Cancelled", className: "bg-red-600 text-white" },
  CLOSED: { label: "Closed", className: "bg-zinc-700 text-white" },
};

/** Small pill showing a fair's current state. The live dot pulses while it is happening. */
export function PhaseBadge({ phase, className = "" }: { phase: FairPhase; className?: string }) {
  const s = styles[phase];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold shadow-sm ${s.className} ${className}`}
    >
      {phase === "HAPPENING_NOW" ? (
        <span className="relative flex h-2 w-2" aria-hidden>
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-white opacity-75" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-white" />
        </span>
      ) : null}
      {s.label}
    </span>
  );
}
