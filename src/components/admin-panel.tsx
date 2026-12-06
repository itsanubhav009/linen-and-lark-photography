"use client"

import { useState } from "react"
import Link from "next/link"
import { Tabs } from "radix-ui"
import { toast } from "sonner"
import { enquiryStore, sampleEnquiries, statusStore, type EnquiryStatus } from "@/lib/enquiries"
import { overrideStore } from "@/lib/overrides"
import { favStore } from "@/lib/favourites"
import { useHydrated, useToday } from "@/lib/store"
import { addMonths, formatLong, formatShort, seededStatus, type Status } from "@/lib/calendar"
import { gbp, packages, quote } from "@/lib/packages"
import { MonthCalendar } from "./month-calendar"
import { StatusPill } from "./status-pill"

export type AdminGallery = { slug: string; couple: string; dateLabel: string; venue: string; count: number; demoPassword: string }

const statuses: EnquiryStatus[] = ["new", "replied", "booked", "declined"]
const statusTone: Record<EnquiryStatus, string> = { new: "bg-olive-wash text-olive-ink", replied: "bg-paper-3 text-ink-2", booked: "bg-ink text-paper", declined: "bg-rust-wash text-rust" }

export function AdminPanel({ galleries }: { galleries: AdminGallery[] }) {
  const hydrated = useHydrated()
  const local = enquiryStore.useValue()
  const statusMap = statusStore.useValue()
  const all = [...local, ...sampleEnquiries]
  const newCount = all.filter((e) => (statusMap[e.id] ?? e.status) === "new").length

  return (
    <Tabs.Root defaultValue="enquiries">
      <Tabs.List aria-label="Admin sections" className="flex gap-1 overflow-x-auto border-b border-line">
        {[
          ["enquiries", `Enquiries`, hydrated ? newCount : null],
          ["galleries", "Galleries", galleries.length],
          ["calendar", "Calendar", null],
        ].map(([v, label, n]) => (
          <Tabs.Trigger key={v as string} value={v as string} className="relative -mb-px inline-flex min-h-12 items-center gap-2 border-b-2 border-transparent px-4 text-[0.9375rem] text-ink-2 data-[state=active]:border-ink data-[state=active]:text-ink" data-testid={`tab-${v}`}>
            {label}
            {n !== null && <span className="min-w-6 rounded-full bg-paper-3 px-1.5 text-center text-xs tabular-nums">{n}</span>}
          </Tabs.Trigger>
        ))}
      </Tabs.List>

      <Tabs.Content value="enquiries" className="pt-8 outline-none">
        {!hydrated ? (
          <div className="h-96 bg-paper-2" aria-busy="true" />
        ) : (
          <ul className="space-y-3" data-testid="enquiry-list">
            {all.map((e) => {
              const st = statusMap[e.id] ?? e.status
              const q = quote(e.package, e.addons)
              return (
                <li key={e.id} className="border border-line bg-paper p-5 md:p-6" data-testid="enquiry-row">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <p className="text-xs text-muted">{e.id} · {formatShort(e.createdAt.slice(0, 10))}{e.sample ? " · sample" : ""}</p>
                      <h3 className="mt-1 font-display text-2xl">{e.names}</h3>
                      <p className="mt-1 text-sm text-ink-2">{e.date ? formatLong(e.date) : "Date not set"} · {e.venue}</p>
                    </div>
                    <label className="flex items-center gap-2 text-sm">
                      <span className="sr-only">Status for {e.names}</span>
                      <select
                        value={st}
                        onChange={(ev) => {
                          statusStore.set((m) => ({ ...m, [e.id]: ev.target.value as EnquiryStatus }))
                          toast.success(`${e.names}: marked ${ev.target.value}`)
                        }}
                        className={`min-h-11 cursor-pointer border-0 px-3 text-sm font-medium capitalize ${statusTone[st]}`}
                      >
                        {statuses.map((s) => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </label>
                  </div>
                  <dl className="mt-4 grid gap-x-6 gap-y-2 text-sm sm:grid-cols-4">
                    <div><dt className="text-muted">Package</dt><dd>{packages.find((p) => p.id === e.package)?.name}</dd></div>
                    <div><dt className="text-muted">Estimate</dt><dd className="tabular-nums">{gbp(q.total)}</dd></div>
                    <div><dt className="text-muted">Guests</dt><dd>{e.guests || "—"}</dd></div>
                    <div><dt className="text-muted">Contact</dt><dd className="break-all"><a href={`mailto:${e.email}`} className="ll-link">{e.email}</a></dd></div>
                  </dl>
                  {e.message && <p className="mt-4 border-l-2 border-line pl-4 text-sm text-ink-2">{e.message}</p>}
                </li>
              )
            })}
          </ul>
        )}
      </Tabs.Content>

      <Tabs.Content value="galleries" className="pt-8 outline-none">
        <ul className="grid gap-3 md:grid-cols-2">
          {galleries.map((g) => <GalleryRow key={g.slug} g={g} />)}
        </ul>
        <p className="mt-6 text-sm text-muted">Real galleries come from Supabase Storage when the keys are set (see README). Favourite counts are from this browser.</p>
      </Tabs.Content>

      <Tabs.Content value="calendar" className="pt-8 outline-none">
        <CalendarAdmin />
      </Tabs.Content>
    </Tabs.Root>
  )
}

function GalleryRow({ g }: { g: AdminGallery }) {
  const favs = favStore(g.slug).useValue()
  return (
    <li className="flex flex-col border border-line bg-paper p-5" data-testid="admin-gallery">
      <p className="text-xs text-muted">{g.dateLabel} · {g.venue}</p>
      <h3 className="mt-1 font-display text-2xl">{g.couple}</h3>
      <dl className="mt-4 grid grid-cols-3 gap-4 text-sm">
        <div><dt className="text-muted">Photos</dt><dd className="tabular-nums">{g.count}</dd></div>
        <div><dt className="text-muted">Favourites</dt><dd className="tabular-nums" data-testid="admin-fav-count">{favs.length}</dd></div>
        <div><dt className="text-muted">Password</dt><dd><code>{g.demoPassword}</code></dd></div>
      </dl>
      <Link href={`/galleries/${g.slug}`} className="ll-btn ll-btn-line mt-5 self-start">Open gallery</Link>
    </li>
  )
}

const cycle: Record<Status, Status> = { available: "limited", limited: "booked", booked: "available" }

function CalendarAdmin() {
  const today = useToday()
  const overrides = overrideStore.useValue()
  const [month, setMonth] = useState<string | null>(null)
  const [focus, setFocus] = useState<string | null>(null)
  if (!today) return <div className="h-[28rem] bg-paper-2" aria-busy="true" />
  const m = month ?? today.slice(0, 8) + "01"
  const changed = Object.keys(overrides).length
  return (
    <div className="grid gap-10 lg:grid-cols-[minmax(0,26rem)_1fr]">
      <MonthCalendar
        testId="admin-calendar"
        month={m}
        onMonth={setMonth}
        selected={null}
        focusDate={focus ?? today}
        onFocusDate={setFocus}
        today={today}
        overrides={overrides}
        minMonth={today.slice(0, 8) + "01"}
        maxMonth={addMonths(today, 24)}
        onSelect={(iso, state) => {
          if (state === "past" || state === "closed") return
          const next = cycle[state]
          overrideStore.set((o) => {
            const copy = { ...o }
            if (next === seededStatus(iso)) delete copy[iso]
            else copy[iso] = next
            return copy
          })
          toast(`${formatShort(iso)} is now ${next}`)
        }}
        renderBadge={(iso) => (overrides[iso] ? <span className="absolute right-1 top-1 size-1.5 rounded-full bg-ink/60" aria-hidden="true" /> : null)}
      />
      <div>
        <h3 className="font-display text-h3">Edit the diary</h3>
        <p className="mt-3 max-w-prose text-ink-2">Click a date to cycle it: available, limited, booked. Changes show straight away in the public availability checker in this browser. A small dot marks dates you&rsquo;ve changed.</p>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          {(["available", "limited", "booked"] as const).map((s) => <StatusPill key={s} state={s} />)}
        </div>
        <p className="mt-6 text-sm text-muted" data-testid="override-count">{changed} date{changed === 1 ? "" : "s"} changed</p>
        {changed > 0 && (
          <button type="button" className="ll-btn ll-btn-line mt-4" onClick={() => overrideStore.set({})}>Reset to the seeded diary</button>
        )}
      </div>
    </div>
  )
}
