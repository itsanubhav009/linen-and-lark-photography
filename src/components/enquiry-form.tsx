"use client"

import { useRef, useState } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { Checkbox, Label, RadioGroup, Select } from "radix-ui"
import { toast } from "sonner"
import { addOns, gbp, packages, quote, type AddOnId, type PackageId } from "@/lib/packages"
import { addDays, dayState, formatLong, isValidISO, statusCopy } from "@/lib/calendar"
import { overrideStore } from "@/lib/overrides"
import { useToday } from "@/lib/store"
import { enquiryStore, newRef, type Enquiry } from "@/lib/enquiries"
import { StatusPill } from "./status-pill"

const guestOptions = ["Under 30", "30 to 80", "80 to 150", "150 or more"]
const heardOptions = ["Instagram", "A friend's wedding", "Venue recommendation", "Search engine", "Wedding directory", "Other"]
type Errors = Partial<Record<"names" | "email" | "venue" | "date", string>>

export function EnquiryForm() {
  const params = useSearchParams()
  const today = useToday()
  const overrides = overrideStore.useValue()
  const initialPkg = (packages.find((p) => p.id === params.get("package"))?.id ?? "the-day") as PackageId
  const initialAddons = (params.get("addons") ?? "").split(",").filter((a): a is AddOnId => addOns.some((x) => x.id === a))
  const waitlist = params.get("waitlist") === "1"

  const [date, setDate] = useState(isValidISO(params.get("date")) ? params.get("date")! : "")
  const [pkg, setPkg] = useState<PackageId>(initialPkg)
  const [chosen, setChosen] = useState<AddOnId[]>(initialAddons)
  const [guests, setGuests] = useState("")
  const [heard, setHeard] = useState("")
  const [errors, setErrors] = useState<Errors>({})
  const [busy, setBusy] = useState(false)
  const [sent, setSent] = useState<Enquiry | null>(null)
  const formRef = useRef<HTMLFormElement>(null)

  const q = quote(pkg, chosen)
  const state = date && today ? dayState(date, today, overrides) : null

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const v = (k: string) => String(f.get(k) ?? "").trim()
    const next: Errors = {}
    if (v("names").length < 2) next.names = "Add your names, e.g. Ellie & Marcus."
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v("email"))) next.email = "Add an email we can reply to."
    if (v("venue").length < 2) next.venue = "Add the venue, or the town or area if you're still looking."
    if (date && today && date < today) next.date = "That date has passed."
    setErrors(next)
    const first = Object.keys(next)[0]
    if (first) {
      formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus()
      return
    }
    const enquiry: Enquiry = {
      id: newRef(),
      createdAt: new Date().toISOString(),
      names: v("names"),
      email: v("email"),
      phone: v("phone"),
      date,
      dateState: state ?? "none",
      venue: v("venue"),
      guests,
      package: pkg,
      addons: q.addons,
      heardFrom: heard,
      message: (waitlist ? "[Waitlist] " : "") + v("message"),
      status: "new",
    }
    setBusy(true)
    try {
      const res = await fetch("/api/enquiries", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ...enquiry, website: v("website") }) })
      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        toast.error(data.error ?? "That didn't send. Try again or email us.")
        return
      }
      enquiryStore.set((prev) => [enquiry, ...prev])
      setSent(enquiry)
      window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" })
    } catch {
      toast.error("You seem to be offline. Your details are still here; try again in a moment.")
    } finally {
      setBusy(false)
    }
  }

  if (sent) return <Sent enquiry={sent} />

  return (
    <form ref={formRef} onSubmit={submit} noValidate className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-16" data-testid="enquiry-form">
      <div className="space-y-12">
        {waitlist && (
          <p className="border-l-2 border-amber bg-amber-wash px-4 py-3 text-sm text-ink" data-testid="waitlist-note">
            You&rsquo;re joining the waitlist for {date ? formatLong(date) : "your date"}. If it frees up, you&rsquo;ll hear first.
          </p>
        )}
        <fieldset className="space-y-5">
          <legend className="font-display text-h3">The two of you</legend>
          <Field id="names" label="Your names" error={errors.names}>
            <input id="names" name="names" autoComplete="name" placeholder="Ellie & Marcus" className="ll-input" aria-invalid={!!errors.names} aria-describedby={errors.names ? "names-error" : undefined} data-testid="f-names" />
          </Field>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field id="email" label="Email" error={errors.email}>
              <input id="email" name="email" type="email" autoComplete="email" className="ll-input" aria-invalid={!!errors.email} aria-describedby={errors.email ? "email-error" : undefined} data-testid="f-email" />
            </Field>
            <Field id="phone" label="Phone" hint="Optional">
              <input id="phone" name="phone" type="tel" autoComplete="tel" className="ll-input" />
            </Field>
          </div>
        </fieldset>

        <fieldset className="space-y-5">
          <legend className="font-display text-h3">The day</legend>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field id="date" label="Wedding date" hint="Leave blank if it isn't set yet" error={errors.date}>
              <input id="date" name="date" type="date" min={today ?? undefined} max={today ? addDays(today, 730) : undefined} value={date} onChange={(e) => setDate(e.target.value)} className="ll-input" aria-invalid={!!errors.date} data-testid="f-date" />
              {state && date && (
                <span className="mt-2 flex items-center gap-2 text-sm text-ink-2" data-testid="f-date-state">
                  <StatusPill state={state} /> {state === "limited" ? "Lead photographer only" : state === "booked" ? "We'll add you to the waitlist" : state === "available" ? "Both photographers free" : statusCopy[state].label}
                </span>
              )}
            </Field>
            <div>
              <Label.Root htmlFor="guests" className="text-sm font-medium">Guests</Label.Root>
              <SelectBox id="guests" value={guests} onChange={setGuests} options={guestOptions} placeholder="Roughly how many?" />
            </div>
          </div>
          <Field id="venue" label="Venue or area" error={errors.venue}>
            <input id="venue" name="venue" placeholder="A barn near Frome, or 'still looking in Somerset'" className="ll-input" aria-invalid={!!errors.venue} aria-describedby={errors.venue ? "venue-error" : undefined} data-testid="f-venue" />
          </Field>
        </fieldset>

        <fieldset>
          <legend className="font-display text-h3">Package</legend>
          <RadioGroup.Root value={pkg} onValueChange={(v) => setPkg(v as PackageId)} className="mt-5 grid gap-3 sm:grid-cols-3" aria-label="Package">
            {packages.map((p) => (
              <RadioGroup.Item key={p.id} value={p.id} className="group flex min-h-28 flex-col items-start border border-line bg-paper p-4 text-left transition-colors hover:border-ink data-[state=checked]:border-ink data-[state=checked]:bg-ink data-[state=checked]:text-paper" data-testid={`pkg-${p.id}`}>
                <span className="font-display text-xl">{p.name}</span>
                <span className="mt-1 text-sm opacity-80">{p.hours}</span>
                <span className="mt-auto pt-3 text-sm font-medium tabular-nums">{gbp(p.price)}</span>
              </RadioGroup.Item>
            ))}
          </RadioGroup.Root>
        </fieldset>

        <fieldset>
          <legend className="font-display text-h3">Add-ons</legend>
          <ul className="mt-5 divide-y divide-line border-y border-line">
            {addOns.map((a) => {
              const blocked = a.notWith?.includes(pkg)
              const on = chosen.includes(a.id) && !blocked
              return (
                <li key={a.id} className="flex items-start gap-4 py-3">
                  <Checkbox.Root
                    id={`addon-${a.id}`}
                    checked={on}
                    disabled={blocked}
                    onCheckedChange={(c) => setChosen((prev) => (c ? [...prev, a.id] : prev.filter((x) => x !== a.id)))}
                    className="mt-0.5 inline-flex size-6 flex-none items-center justify-center border border-ink-2 bg-paper data-[state=checked]:border-ink data-[state=checked]:bg-ink disabled:opacity-40"
                    data-testid={`addon-${a.id}`}
                  >
                    <Checkbox.Indicator>
                      <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="m3 7 3 3 5-6" fill="none" stroke="var(--ll-paper)" strokeWidth="1.8" /></svg>
                    </Checkbox.Indicator>
                  </Checkbox.Root>
                  <Label.Root htmlFor={`addon-${a.id}`} className={`flex-1 ${blocked ? "text-muted" : ""}`}>
                    <span className="flex flex-wrap justify-between gap-x-4">
                      <span className="font-medium">{a.name}</span>
                      <span className="tabular-nums">{blocked ? "Included" : `+${gbp(a.price)}`}</span>
                    </span>
                    <span className="block text-sm text-muted">{a.detail}</span>
                  </Label.Root>
                </li>
              )
            })}
          </ul>
        </fieldset>

        <fieldset className="space-y-5">
          <legend className="font-display text-h3">Anything else</legend>
          <div>
            <Label.Root htmlFor="heard" className="text-sm font-medium">How did you find us?</Label.Root>
            <SelectBox id="heard" value={heard} onChange={setHeard} options={heardOptions} placeholder="Choose one" />
          </div>
          <Field id="message" label="Tell us about the day" hint="Optional">
            <textarea id="message" name="message" rows={5} className="ll-input" placeholder="Timings, the people who matter, what you'd love us to catch." />
          </Field>
          <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
            <label htmlFor="website">Leave this empty</label>
            <input id="website" name="website" tabIndex={-1} autoComplete="off" />
          </div>
        </fieldset>
      </div>

      <aside className="lg:sticky lg:top-28 lg:self-start">
        <div className="border border-ink bg-paper p-6" data-testid="quote">
          <p className="ll-label text-muted">Your estimate</p>
          <dl className="mt-4 space-y-2 text-sm">
            <div className="flex justify-between gap-4"><dt>{packages.find((p) => p.id === pkg)!.name}</dt><dd className="tabular-nums">{gbp(q.base)}</dd></div>
            {q.addons.map((a) => {
              const x = addOns.find((o) => o.id === a)!
              return <div key={a} className="flex justify-between gap-4 text-ink-2"><dt>{x.name}</dt><dd className="tabular-nums">+{gbp(x.price)}</dd></div>
            })}
          </dl>
          <p className="mt-4 flex items-baseline justify-between border-t border-line pt-4">
            <span className="text-sm">Total</span>
            <span className="font-display text-3xl tabular-nums" data-testid="quote-total">{gbp(q.total)}</span>
          </p>
          <p className="mt-2 text-xs text-muted">25% retainer holds the date. No payment is taken here.</p>
          <button type="submit" aria-disabled={busy} className="ll-btn ll-btn-ink mt-6 w-full" data-testid="f-submit">{busy ? "Sending…" : waitlist ? "Join the waitlist" : "Send enquiry"}</button>
        </div>
      </aside>
    </form>
  )
}

function Field({ id, label, hint, error, children }: { id: string; label: string; hint?: string; error?: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <Label.Root htmlFor={id} className="text-sm font-medium">{label}</Label.Root>
        {hint && <span className="text-xs text-muted">{hint}</span>}
      </div>
      <div className="mt-2">{children}</div>
      {error && <p id={`${id}-error`} className="mt-2 text-sm text-rust" data-testid={`err-${id}`}>{error}</p>}
    </div>
  )
}

function SelectBox({ id, value, onChange, options, placeholder }: { id: string; value: string; onChange: (v: string) => void; options: string[]; placeholder: string }) {
  return (
    <Select.Root value={value || undefined} onValueChange={onChange}>
      <Select.Trigger id={id} className="ll-input mt-2 flex items-center justify-between text-left data-[placeholder]:text-muted" data-testid={`select-${id}`}>
        <Select.Value placeholder={placeholder} />
        <Select.Icon>
          <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="m2 4 4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.4" /></svg>
        </Select.Icon>
      </Select.Trigger>
      <Select.Portal>
        <Select.Content position="popper" sideOffset={4} className="z-50 min-w-[var(--radix-select-trigger-width)] border border-ink bg-paper shadow-lift">
          <Select.Viewport className="p-1">
            {options.map((o) => (
              <Select.Item key={o} value={o} className="flex min-h-11 cursor-pointer items-center px-3 text-sm outline-none data-[highlighted]:bg-paper-3">
                <Select.ItemText>{o}</Select.ItemText>
              </Select.Item>
            ))}
          </Select.Viewport>
        </Select.Content>
      </Select.Portal>
    </Select.Root>
  )
}

function Sent({ enquiry }: { enquiry: Enquiry }) {
  const p = packages.find((x) => x.id === enquiry.package)!
  return (
    <div className="mx-auto max-w-2xl animate-develop" data-testid="enquiry-sent" role="status">
      <p className="ll-label text-olive-ink">Enquiry {enquiry.id}</p>
      <h2 className="mt-3 font-display text-h1">Thank you, {enquiry.names.split(/\s*(?:&|and)\s*/)[0]}.</h2>
      <p className="mt-5 text-lede text-ink-2">
        We&rsquo;ve got your details{enquiry.date ? ` for ${formatLong(enquiry.date)}` : ""}. You&rsquo;ll hear back within one working day with a few questions and times for a call.
      </p>
      <dl className="mt-10 grid gap-x-8 gap-y-4 border-y border-line py-6 text-sm sm:grid-cols-2">
        <div><dt className="text-muted">Package</dt><dd className="mt-1">{p.name}</dd></div>
        <div><dt className="text-muted">Venue or area</dt><dd className="mt-1">{enquiry.venue}</dd></div>
        <div><dt className="text-muted">Reply to</dt><dd className="mt-1">{enquiry.email}</dd></div>
        <div><dt className="text-muted">Date status</dt><dd className="mt-1">{enquiry.dateState === "none" ? "Not set yet" : statusCopy[enquiry.dateState as keyof typeof statusCopy]?.label}</dd></div>
      </dl>
      <ol className="mt-10 space-y-4">
        {["We reply within a working day.", "A 20-minute call to hear about the day.", "We hold the date for 7 days while you decide."].map((s, i) => (
          <li key={s} className="flex gap-4"><span className="font-display text-xl text-olive-ink">{i + 1}</span><span className="pt-1">{s}</span></li>
        ))}
      </ol>
      <div className="mt-10 flex flex-wrap gap-3">
        <Link href="/stories" className="ll-btn ll-btn-ink">Read a wedding story</Link>
        <Link href="/admin" className="ll-btn ll-btn-line">See it in the admin view</Link>
      </div>
    </div>
  )
}
