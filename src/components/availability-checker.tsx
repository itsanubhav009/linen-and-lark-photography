"use client"

import { useRef, useState } from "react"
import { useSearchParams } from "next/navigation"
import { addDays, addMonths, dayState, isValidISO, type DayState } from "@/lib/calendar"
import { overrideStore } from "@/lib/overrides"
import { useToday } from "@/lib/store"
import { MonthCalendar } from "./month-calendar"
import { AvailabilityResult } from "./availability-result"

export function AvailabilityChecker() {
  const today = useToday()
  const params = useSearchParams()
  const initial = params.get("date")
  if (!today) return <CheckerSkeleton />
  return <Checker today={today} initial={isValidISO(initial) ? initial : null} />
}

function Checker({ today, initial }: { today: string; initial: string | null }) {
  const overrides = overrideStore.useValue()
  const [selected, setSelected] = useState<string | null>(initial)
  const [month, setMonth] = useState((initial ?? today).slice(0, 8) + "01")
  const [focusDate, setFocusDate] = useState(initial ?? today)
  const resultRef = useRef<HTMLDivElement>(null)
  const minMonth = today.slice(0, 8) + "01"
  const maxMonth = addMonths(today, 24)
  const max = addDays(today, 730)

  function pick(iso: string) {
    setSelected(iso)
    setFocusDate(iso)
    setMonth(iso.slice(0, 8) + "01")
    const url = new URL(window.location.href)
    url.searchParams.set("date", iso)
    window.history.replaceState(null, "", url)
    if (window.matchMedia("(max-width: 1023px)").matches) {
      const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches
      requestAnimationFrame(() => resultRef.current?.scrollIntoView({ behavior: smooth ? "smooth" : "auto", block: "start" }))
    }
  }

  const state: DayState | null = selected ? dayState(selected, today, overrides) : null

  return (
    <div className="grid gap-10 lg:grid-cols-[minmax(0,26rem)_minmax(0,1fr)] lg:gap-16">
      <div>
        <label htmlFor="date-input" className="ll-label text-muted">Type a date</label>
        <input
          id="date-input"
          type="date"
          min={today}
          max={max}
          value={selected ?? ""}
          onChange={(e) => isValidISO(e.target.value) && pick(e.target.value)}
          className="ll-input mt-2"
          data-testid="date-input"
        />
        <p className="mt-8 ll-label text-muted">Or pick from the diary</p>
        <div className="mt-3">
          <MonthCalendar
            month={month}
            onMonth={setMonth}
            selected={selected}
            focusDate={focusDate}
            onFocusDate={setFocusDate}
            onSelect={(iso) => pick(iso)}
            today={today}
            overrides={overrides}
            minMonth={minMonth}
            maxMonth={maxMonth}
          />
        </div>
      </div>
      <div ref={resultRef} className="scroll-mt-24 border-t border-line pt-8 lg:border-l lg:border-t-0 lg:pl-16 lg:pt-0">
        {selected && state ? (
          <AvailabilityResult iso={selected} state={state} today={today} overrides={overrides} onPick={pick} />
        ) : (
          <div data-testid="availability-empty">
            <p className="ll-label text-olive-ink">Instant answer</p>
            <p className="mt-4 font-display text-h2">Pick your date.</p>
            <p className="mt-3 max-w-prose text-ink-2">The diary is live, so you&rsquo;ll see straight away whether it&rsquo;s free, has one slot left or is already taken. No email needed to look.</p>
          </div>
        )}
      </div>
    </div>
  )
}

export function CheckerSkeleton() {
  return (
    <div className="grid gap-10 lg:grid-cols-[minmax(0,26rem)_minmax(0,1fr)] lg:gap-16" aria-busy="true" aria-label="Loading the diary">
      <div>
        <div className="h-3 w-24 bg-paper-3" />
        <div className="mt-2 h-12 bg-paper-2" />
        <div className="mt-8 h-3 w-36 bg-paper-3" />
        <div className="mt-3 aspect-[7/7.4] bg-paper-2" />
      </div>
      <div className="border-t border-line pt-8 lg:border-l lg:border-t-0 lg:pl-16 lg:pt-0">
        <div className="h-3 w-28 bg-paper-3" />
        <div className="mt-4 h-12 w-2/3 bg-paper-2" />
      </div>
    </div>
  )
}
