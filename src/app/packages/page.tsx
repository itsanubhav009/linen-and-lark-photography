import type { Metadata } from "next"
import Link from "next/link"
import { PageIntro } from "@/components/page-intro"
import { addOns, comparison, faqs, gbp, packages } from "@/lib/packages"

export const metadata: Metadata = {
  title: "Packages",
  description: "Three wedding photography packages from £1,450, compared side by side, with add-ons for albums, film and a second photographer.",
  alternates: { canonical: "/packages" },
}

function Cell({ v }: { v: string | boolean }) {
  if (v === true) return <span className="inline-flex items-center gap-2"><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="m3 8.5 3 3 7-7" fill="none" stroke="currentColor" strokeWidth="1.6" /></svg><span className="sr-only">Included</span></span>
  if (v === false) return <span className="text-muted"><span aria-hidden="true">—</span><span className="sr-only">Not included</span></span>
  return <>{v}</>
}

export default function PackagesPage() {
  return (
    <>
      <PageIntro label="Packages" title={<>Three ways to <em className="italic text-olive-ink">tell it.</em></>} lede="Every package includes a planning call, a private online gallery with favourites and downloads, and full-resolution files. Prices are in pounds and include VAT." />

      {/* Cards: the main view on mobile, a summary on desktop */}
      <section aria-labelledby="pk-cards" className="ll-container">
        <h2 id="pk-cards" className="sr-only">Packages</h2>
        <ul className="grid gap-4 md:grid-cols-3">
          {packages.map((p, i) => (
            <li key={p.id} className={`flex flex-col border p-6 md:p-8 ${i === 1 ? "border-ink bg-ink text-paper" : "border-line bg-paper"}`} data-testid={`package-${p.id}`}>
              <p className={`ll-label ${i === 1 ? "text-paper/70" : "text-muted"}`}>{p.best}</p>
              <h3 className="mt-3 text-h2">{p.name}</h3>
              <p className={`mt-3 ${i === 1 ? "text-paper/85" : "text-ink-2"}`}>{p.pitch}</p>
              <p className="mt-8 font-display text-[2.75rem] leading-none tabular-nums">{gbp(p.price)}</p>
              <p className={`mt-2 text-sm ${i === 1 ? "text-paper/70" : "text-muted"}`}>{p.hours} of coverage</p>
              <ul className={`mt-6 space-y-2 border-t pt-6 text-sm md:hidden ${i === 1 ? "border-paper/20" : "border-line"}`}>
                {comparison.map((row) => (
                  <li key={row.label} className="flex justify-between gap-4">
                    <span className={i === 1 ? "text-paper/75" : "text-muted"}>{row.label}</span>
                    <span className="text-right"><Cell v={row.values[p.id]} /></span>
                  </li>
                ))}
              </ul>
              <Link href={`/enquire?package=${p.id}`} className={`ll-btn mt-8 ${i === 1 ? "ll-btn-paper" : "ll-btn-ink"}`}>Enquire about {p.name}</Link>
            </li>
          ))}
        </ul>
      </section>

      {/* Comparison table: desktop */}
      <section aria-labelledby="pk-compare" className="ll-container mt-20 hidden md:block">
        <h2 id="pk-compare" className="text-h2">Side by side</h2>
        <table className="mt-8 w-full border-collapse text-left">
          <caption className="sr-only">What each package includes</caption>
          <thead>
            <tr className="border-b border-ink">
              <th scope="col" className="w-[34%] py-4 text-sm font-medium text-muted">Included</th>
              {packages.map((p) => <th key={p.id} scope="col" className="py-4 font-display text-xl font-normal">{p.name}</th>)}
            </tr>
          </thead>
          <tbody>
            {comparison.map((row) => (
              <tr key={row.label} className="border-b border-line">
                <th scope="row" className="py-4 pr-6 text-sm font-normal text-ink-2">{row.label}</th>
                {packages.map((p) => <td key={p.id} className="py-4 pr-6"><Cell v={row.values[p.id]} /></td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section aria-labelledby="pk-addons" className="ll-container mt-24 grid gap-10 md:grid-cols-[1fr_2fr]">
        <div>
          <h2 id="pk-addons" className="text-h2">Add-ons</h2>
          <p className="mt-4 text-ink-2">Add any of these to a package. Pick them on the enquiry form and the estimate updates as you go.</p>
        </div>
        <ul className="divide-y divide-line border-y border-line">
          {addOns.map((a) => (
            <li key={a.id} className="flex flex-col gap-1 py-5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-8">
              <div>
                <h3 className="font-sans text-base font-medium">{a.name}</h3>
                <p className="mt-1 text-sm text-muted">{a.detail}{a.notWith ? " Already part of The Whole Story." : ""}</p>
              </div>
              <p className="font-display text-xl tabular-nums">+{gbp(a.price)}</p>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="pk-faq" className="ll-container mt-24 grid gap-10 md:grid-cols-[1fr_2fr]">
        <h2 id="pk-faq" className="text-h2">Booking questions</h2>
        <div className="divide-y divide-line border-y border-line">
          {faqs.slice(1, 6).map((f) => (
            <details key={f.q} className="group py-2">
              <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-6 font-medium [&::-webkit-details-marker]:hidden">
                {f.q}
                <span className="text-xl transition-transform duration-200 group-open:rotate-45" aria-hidden="true">+</span>
              </summary>
              <p className="pb-4 pr-8 text-ink-2">{f.a}</p>
            </details>
          ))}
        </div>
      </section>
    </>
  )
}
