"use client"

import { useState } from "react"
import Link from "next/link"
import { addDays, dayState, isValidISO } from "@/lib/calendar"
import { overrideStore } from "@/lib/overrides"
import { useToday } from "@/lib/store"
import { AvailabilityResult } from "./availability-result"

export function QuickCheck() {
  const today = useToday()
  const overrides = overrideStore.useValue()
  const [value, setValue] = useState("")
  const [checked, setChecked] = useState<string | null>(null)
  const state = checked && today ? dayState(checked, today, overrides) : null

  return (
    <div className="grid gap-10 md:grid-cols-[minmax(0,22rem)_minmax(0,1fr)] md:gap-16">
      <form
        onSubmit={(e) => {
          e.preventDefault()
          if (isValidISO(value)) setChecked(value)
        }}
        className="flex flex-col gap-3"
      >
        <label htmlFor="quick-date" className="ll-label text-muted">Wedding date</label>
        <input id="quick-date" type="date" required className="ll-input" min={today ?? undefined} max={today ? addDays(today, 730) : undefined} value={value} onChange={(e) => setValue(e.target.value)} data-testid="quick-date" />
        <button type="submit" className="ll-btn ll-btn-ink" data-testid="quick-check">Check availability</button>
        <Link href="/availability" className="ll-link self-start text-sm text-ink-2">Browse the full diary</Link>
      </form>
      <div className="min-h-[15rem]">
        {checked && state && today ? (
          <AvailabilityResult iso={checked} state={state} today={today} overrides={overrides} compact />
        ) : (
          <div>
            <p className="font-display text-h3 text-ink-2">An answer in a second, not a reply in a week.</p>
            <p className="mt-3 max-w-prose text-muted">Saturdays from May to September go first. Weekdays and winter dates are often still open.</p>
          </div>
        )}
      </div>
    </div>
  )
}
