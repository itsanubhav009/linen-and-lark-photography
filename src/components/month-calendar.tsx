"use client"

import { useRef } from "react"
import { addDays, addMonths, dayState, formatLong, formatMonth, monthGrid, statusCopy, type DayState, type Status } from "@/lib/calendar"
import { dayMark, dayTone } from "./status-pill"

const weekdays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]

/** Same day n months away, clamped to the last day of a shorter month. */
function shiftMonth(iso: string, n: number) {
  const first = addMonths(iso, n)
  const daysInMonth = monthGrid(first).flat().filter(Boolean).length
  return first.slice(0, 8) + String(Math.min(Number(iso.slice(8)), daysInMonth)).padStart(2, "0")
}

/**
 * Month grid with roving focus: arrow keys move a day/week, PageUp/PageDown a month,
 * Home/End the week. Each day button names its date and status for screen readers.
 */
export function MonthCalendar({ month, onMonth, selected, focusDate, onFocusDate, onSelect, today, overrides, minMonth, maxMonth, testId = "calendar", renderBadge }: {
  month: string
  onMonth: (m: string) => void
  selected: string | null
  focusDate: string
  onFocusDate: (iso: string) => void
  onSelect: (iso: string, state: DayState) => void
  today: string
  overrides: Record<string, Status>
  minMonth: string
  maxMonth: string
  testId?: string
  renderBadge?: (iso: string) => React.ReactNode
}) {
  const grid = monthGrid(month)
  const ref = useRef<HTMLDivElement>(null)
  const canPrev = month > minMonth
  const canNext = month < maxMonth

  function move(to: string) {
    const target = to.slice(0, 8) + "01"
    if (target < minMonth || target > maxMonth) return
    if (target !== month) onMonth(target)
    onFocusDate(to)
    requestAnimationFrame(() => ref.current?.querySelector<HTMLButtonElement>(`[data-date="${to}"]`)?.focus())
  }

  function onKey(e: React.KeyboardEvent, iso: string) {
    const dow = (new Date(iso + "T00:00:00Z").getUTCDay() + 6) % 7
    const map: Record<string, () => string> = {
      ArrowLeft: () => addDays(iso, -1),
      ArrowRight: () => addDays(iso, 1),
      ArrowUp: () => addDays(iso, -7),
      ArrowDown: () => addDays(iso, 7),
      Home: () => addDays(iso, -dow),
      End: () => addDays(iso, 6 - dow),
      PageUp: () => shiftMonth(iso, -1),
      PageDown: () => shiftMonth(iso, 1),
    }
    const fn = map[e.key]
    if (!fn) return
    e.preventDefault()
    move(fn())
  }

  const focusInMonth = focusDate.slice(0, 7) === month.slice(0, 7) ? focusDate : (grid.flat().find((d) => d && d >= today) ?? month)

  return (
    <div ref={ref} data-testid={testId}>
      <div className="flex items-center justify-between gap-4">
        <h2 className="font-display text-h3" aria-live="polite" data-testid={`${testId}-month`}>{formatMonth(month)}</h2>
        <div className="flex gap-1">
          <button type="button" onClick={() => canPrev && onMonth(addMonths(month, -1))} aria-disabled={!canPrev} className="inline-flex size-11 items-center justify-center border border-line hover:border-ink aria-disabled:opacity-40" aria-label="Previous month" data-testid={`${testId}-prev`}>
            <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3 5 8l5 5" fill="none" stroke="currentColor" strokeWidth="1.4" /></svg>
          </button>
          <button type="button" onClick={() => canNext && onMonth(addMonths(month, 1))} aria-disabled={!canNext} className="inline-flex size-11 items-center justify-center border border-line hover:border-ink aria-disabled:opacity-40" aria-label="Next month" data-testid={`${testId}-next`}>
            <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="m6 3 5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.4" /></svg>
          </button>
        </div>
      </div>
      <table role="grid" className="mt-5 w-full table-fixed border-collapse" aria-label={formatMonth(month)}>
        <thead>
          <tr>
            {weekdays.map((w, i) => (
              <th key={w} scope="col" className={`pb-2 text-center text-[0.6875rem] font-medium uppercase tracking-[0.14em] ${i === 5 ? "text-ink" : "text-muted"}`}>
                <abbr title={w} className="no-underline">{w.slice(0, i === 5 ? 3 : 1)}<span className="hidden sm:inline">{i === 5 ? "" : w.slice(1)}</span></abbr>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {grid.map((week, wi) => (
            <tr key={wi}>
              {week.map((iso, di) => {
                if (!iso) return <td key={di} />
                const state = dayState(iso, today, overrides)
                const isSel = iso === selected
                const isToday = iso === today
                return (
                  <td key={iso} className="p-0.5" role="gridcell" aria-selected={isSel}>
                    <button
                      type="button"
                      data-date={iso}
                      data-state={state}
                      tabIndex={iso === focusInMonth ? 0 : -1}
                      aria-label={`${formatLong(iso)}: ${statusCopy[state].label}`}
                      aria-disabled={state === "past"}
                      onKeyDown={(e) => onKey(e, iso)}
                      onFocus={() => onFocusDate(iso)}
                      onClick={() => state !== "past" && onSelect(iso, state)}
                      className={`relative flex aspect-square w-full min-h-11 flex-col items-center justify-center text-[0.9375rem] tabular-nums transition-colors duration-150 ${
                        isSel ? "bg-ink text-paper no-underline hover:bg-ink" : dayTone[state]
                      } ${isToday && !isSel ? "ring-1 ring-inset ring-ink/40" : ""}`}
                    >
                      {Number(iso.slice(8))}
                      {state !== "past" && state !== "closed" && (
                        <span className={`mt-1 size-1 rounded-full ${isSel ? "bg-paper" : dayMark[state]}`} aria-hidden="true" />
                      )}
                      {renderBadge?.(iso)}
                    </button>
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs text-muted" aria-label="Key">
        {(["available", "limited", "booked"] as const).map((s) => (
          <li key={s} className="inline-flex items-center gap-2">
            <span className={`size-1.5 rounded-full ${dayMark[s]}`} aria-hidden="true" />
            {statusCopy[s].label}
          </li>
        ))}
      </ul>
    </div>
  )
}
