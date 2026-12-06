import type { DayState } from "@/lib/calendar"
import { statusCopy } from "@/lib/calendar"

const tone: Record<DayState, string> = {
  available: "bg-olive-wash text-olive-ink",
  limited: "bg-amber-wash text-amber",
  booked: "bg-rust-wash text-rust",
  past: "bg-paper-3 text-muted",
  closed: "bg-paper-3 text-muted",
}
const dot: Record<DayState, string> = {
  available: "bg-olive-ink",
  limited: "bg-amber",
  booked: "bg-rust",
  past: "bg-muted",
  closed: "bg-muted",
}

export function StatusPill({ state, className = "" }: { state: DayState; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2 px-2.5 py-1 text-xs font-semibold uppercase tracking-[0.12em] ${tone[state]} ${className}`} data-testid="status-pill" data-state={state}>
      <span className={`size-1.5 rounded-full ${dot[state]}`} aria-hidden="true" />
      {statusCopy[state].label}
    </span>
  )
}

export const dayTone = {
  available: "text-ink hover:bg-olive-wash",
  limited: "text-ink hover:bg-amber-wash",
  booked: "text-muted line-through decoration-rust/70 hover:bg-rust-wash",
  past: "text-[#9b998f] cursor-not-allowed",
  closed: "text-[#9b998f]",
} as const
export const dayMark = dot
