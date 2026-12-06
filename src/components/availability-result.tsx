"use client"

import Link from "next/link"
import { AnimatePresence, m, LazyMotion, domAnimation } from "motion/react"
import { formatLong, formatShort, nearbyOpen, statusCopy, type DayState, type Status } from "@/lib/calendar"
import { useReducedMotion } from "@/lib/store"
import { StatusPill } from "./status-pill"

export function AvailabilityResult({ iso, state, today, overrides, onPick, compact = false }: {
  iso: string
  state: DayState
  today: string
  overrides: Record<string, Status>
  onPick?: (iso: string) => void
  compact?: boolean
}) {
  const reduce = useReducedMotion()
  const copy = statusCopy[state]
  const open = state === "available" || state === "limited"
  const nearby = state === "booked" ? nearbyOpen(iso, today, overrides, 4) : []
  return (
    <LazyMotion features={domAnimation} strict>
      <div aria-live="polite" aria-atomic="true">
        <AnimatePresence mode="wait" initial={false}>
          <m.div
            key={iso + state}
            initial={reduce ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? undefined : { opacity: 0, y: -6 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            data-testid="availability-result"
            data-state={state}
          >
            <div className="flex flex-wrap items-center gap-3">
              <StatusPill state={state} />
              <span className="text-sm text-muted">{formatLong(iso)}</span>
            </div>
            <p className={`mt-4 font-display ${compact ? "text-h3" : "text-h2"}`}>{copy.headline}</p>
            <p className="mt-3 max-w-prose text-ink-2">{copy.body}</p>
            {open && (
              <Link href={`/enquire?date=${iso}`} className="ll-btn ll-btn-ink mt-6" data-testid="enquire-for-date">
                Enquire for {formatShort(iso)}
              </Link>
            )}
            {state === "booked" && (
              <>
                {nearby.length > 0 && (
                  <div className="mt-6">
                    <p className="ll-label text-muted">Open nearby</p>
                    <ul className="mt-3 flex flex-wrap gap-2">
                      {nearby.map((n) => (
                        <li key={n.iso}>
                          {onPick ? (
                            <button type="button" onClick={() => onPick(n.iso)} className="inline-flex min-h-11 items-center gap-2 border border-line bg-paper px-3 text-sm hover:border-ink">
                              {formatShort(n.iso)}
                              <span className={`size-1.5 rounded-full ${n.state === "available" ? "bg-olive-ink" : "bg-amber"}`} aria-hidden="true" />
                              <span className="sr-only">{statusCopy[n.state].label}</span>
                            </button>
                          ) : (
                            <Link href={`/availability?date=${n.iso}`} className="inline-flex min-h-11 items-center border border-line bg-paper px-3 text-sm hover:border-ink">{formatShort(n.iso)}</Link>
                          )}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                <Link href={`/enquire?date=${iso}&waitlist=1`} className="ll-btn ll-btn-line mt-6">Join the waitlist</Link>
              </>
            )}
            {state === "closed" && <Link href={`/enquire?date=${iso}`} className="ll-btn ll-btn-line mt-6">Send an early enquiry</Link>}
          </m.div>
        </AnimatePresence>
      </div>
    </LazyMotion>
  )
}
