/**
 * Seeded availability. Deterministic per date so every visitor sees the same diary,
 * busier on Saturdays and in peak season, plus overrides set in /admin.
 */
export type Status = "available" | "limited" | "booked"
export type DayState = Status | "past" | "closed"

export const statusCopy: Record<DayState, { label: string; headline: string; body: string }> = {
  available: {
    label: "Available",
    headline: "Your date is free.",
    body: "Both photographers are free, so every package and add-on is open. Dates are held for 7 days once we've spoken.",
  },
  limited: {
    label: "Limited",
    headline: "One slot left.",
    body: "The lead photographer is free but the second shooter is booked elsewhere. Elopement and The Day are open; a second photographer would need confirming.",
  },
  booked: {
    label: "Booked",
    headline: "That date is taken.",
    body: "We're already photographing a wedding that day. Join the waitlist in case it changes, or check the dates either side.",
  },
  past: { label: "Past", headline: "That date has passed.", body: "Pick a date from today onwards." },
  closed: {
    label: "Not open yet",
    headline: "The diary isn't open that far ahead.",
    body: "We take bookings up to two years ahead. Send an enquiry and we'll hold your place in the queue.",
  },
}

export function parseISO(iso: string) {
  const [y, m, d] = iso.split("-").map(Number)
  return new Date(Date.UTC(y, m - 1, d))
}
export function toISO(d: Date) {
  return d.toISOString().slice(0, 10)
}
export function addDays(iso: string, n: number) {
  const d = parseISO(iso)
  d.setUTCDate(d.getUTCDate() + n)
  return toISO(d)
}
export function isValidISO(iso: string | null | undefined): iso is string {
  return !!iso && /^\d{4}-\d{2}-\d{2}$/.test(iso) && toISO(parseISO(iso)) === iso
}

function hash(s: string) {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return (h >>> 0) % 100
}

/** Fixed bookings so screenshots and tests have known answers every year. */
const fixedBooked = ["06-13", "06-20", "07-04", "07-18", "08-08", "08-22", "09-05", "09-12"]
const fixedLimited = ["06-27", "07-25", "09-19"]

export function seededStatus(iso: string): Status {
  const d = parseISO(iso)
  const md = iso.slice(5)
  if (fixedBooked.includes(md)) return "booked"
  if (fixedLimited.includes(md)) return "limited"
  const dow = d.getUTCDay() // 0 Sun .. 6 Sat
  const month = d.getUTCMonth() + 1
  const peak = month >= 5 && month <= 9
  const h = hash(iso)
  if (dow === 6) return h < (peak ? 62 : 30) ? "booked" : h < (peak ? 84 : 55) ? "limited" : "available"
  if (dow === 5 || dow === 0) return h < (peak ? 30 : 12) ? "booked" : h < (peak ? 52 : 26) ? "limited" : "available"
  return h < (peak ? 9 : 4) ? "booked" : h < (peak ? 20 : 10) ? "limited" : "available"
}

export function dayState(iso: string, today: string, overrides: Record<string, Status> = {}): DayState {
  if (iso < today) return "past"
  if (iso > addDays(today, 730)) return "closed"
  return overrides[iso] ?? seededStatus(iso)
}

/** Nearest open dates either side, for the "try these instead" suggestions. */
export function nearbyOpen(iso: string, today: string, overrides: Record<string, Status>, want = 3) {
  const out: { iso: string; state: Status }[] = []
  for (let i = 1; i <= 60 && out.length < want; i++) {
    for (const cand of [addDays(iso, -i), addDays(iso, i)]) {
      const s = dayState(cand, today, overrides)
      if ((s === "available" || s === "limited") && out.length < want) out.push({ iso: cand, state: s })
    }
  }
  return out.sort((a, b) => a.iso.localeCompare(b.iso))
}

const long = new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })
const short = new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" })
const monthFmt = new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric", timeZone: "UTC" })
export const formatLong = (iso: string) => long.format(parseISO(iso))
export const formatShort = (iso: string) => short.format(parseISO(iso))
export const formatMonth = (iso: string) => monthFmt.format(parseISO(iso))

/** Weeks (Mon-first) for the month containing `iso`, padded with nulls. */
export function monthGrid(iso: string): (string | null)[][] {
  const first = parseISO(iso.slice(0, 8) + "01")
  const lead = (first.getUTCDay() + 6) % 7
  const days: (string | null)[] = Array(lead).fill(null)
  const m = first.getUTCMonth()
  for (let d = new Date(first); d.getUTCMonth() === m; d.setUTCDate(d.getUTCDate() + 1)) days.push(toISO(d))
  while (days.length % 7) days.push(null)
  const weeks: (string | null)[][] = []
  for (let i = 0; i < days.length; i += 7) weeks.push(days.slice(i, i + 7))
  return weeks
}
export function addMonths(iso: string, n: number) {
  const d = parseISO(iso.slice(0, 8) + "01")
  d.setUTCMonth(d.getUTCMonth() + n)
  return toISO(d)
}
