import { addDays, seededStatus } from "../src/lib/calendar"

export function todayISO() {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`
}
/** A fixed booked date (4 July next year) — always 7–19 months ahead. */
export function bookedDate() {
  return `${new Date().getFullYear() + 1}-07-04`
}
/** First seeded-available weekday at least 60 days out. */
export function availableDate() {
  let d = addDays(todayISO(), 60)
  while (seededStatus(d) !== "available") d = addDays(d, 1)
  return d
}
