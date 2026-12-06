import Link from "next/link"
import { nav, studio } from "@/lib/site"
import { Wordmark } from "./wordmark"

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-line bg-paper-2">
      <div className="ll-container grid gap-12 py-16 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Wordmark className="text-[1.75rem]" />
          <p className="mt-4 max-w-sm text-ink-2">Wedding photography from {studio.base}. {studio.travel}.</p>
          <Link href="/availability" className="ll-btn ll-btn-line mt-6">Check your date</Link>
        </div>
        <div>
          <h2 className="ll-label font-sans text-muted">Pages</h2>
          <ul className="mt-4 space-y-1">
            {[...nav, { href: "/enquire", label: "Enquire" }].map((n) => (
              <li key={n.href}><Link href={n.href} className="inline-flex min-h-11 items-center hover:underline">{n.label}</Link></li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="ll-label font-sans text-muted">Contact</h2>
          <ul className="mt-4 space-y-1">
            <li><a href={`mailto:${studio.email}`} className="inline-flex min-h-11 items-center hover:underline">{studio.email}</a></li>
            <li><a href={studio.phoneHref} className="inline-flex min-h-11 items-center hover:underline">{studio.phoneDisplay}</a></li>
            <li className="flex min-h-11 items-center text-ink-2">{studio.hours}</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-line">
        <div className="ll-container flex flex-col gap-2 py-6 text-sm text-muted md:flex-row md:items-center md:justify-between">
          <p>
            Linen &amp; Lark is a Boolean Works product ·{" "}
            <a href="https://booleanworks.com" className="ll-link">booleanworks.com</a>
          </p>
          <p>Business details shown are sample content.</p>
        </div>
      </div>
    </footer>
  )
}
