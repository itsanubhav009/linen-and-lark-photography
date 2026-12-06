import Link from "next/link"
import { Slideshow, type Slide } from "@/components/slideshow"
import { Strip } from "@/components/strip"
import { StoryCard } from "@/components/story-card"
import { QuickCheck } from "@/components/quick-check"
import { ReviewsWidget } from "@/components/reviews-widget"
import { stories } from "@/lib/stories"
import { faqs, gbp, packages } from "@/lib/packages"
import { photo } from "@/lib/photos"

const slideIds: [string, string][] = [
  ["couple-field-golden-hour", "Top field · The Cotswolds · September"],
  ["couple-clifftop-ocean-haze", "Headland · South Devon · June"],
  ["couple-concrete-wall-walk", "Hackney · London · March"],
  ["white-barn-ceremony-benches", "Before the guests · The Cotswolds"],
  ["couple-rocky-shore-surf", "Last light · South Devon"],
]
const slides: Slide[] = slideIds.map(([id, caption]) => {
  const p = photo(id)
  return { key: id, src: p.src, alt: p.alt, caption }
})

const steps = [
  { t: "Check your date", d: "The diary on this site is live. You'll know in a second whether your day is free." },
  { t: "A 20-minute call", d: "We hear how the day will run and who matters most. No hard sell, ever." },
  { t: "Hold the date", d: "A 25% retainer and a short contract. The balance is due a month before." },
  { t: "Your gallery", d: "A sneak peek within days, then a private gallery to heart, download and share." },
]

export default function Home() {
  return (
    <>
      <Slideshow slides={slides}>
        <p className="ll-label text-olive-ink md:text-paper/85">Wedding photography · Bath &amp; the South West</p>
        <h1 className="mt-4 max-w-4xl text-display text-ink md:text-paper">
          Honest pictures of <em className="italic text-olive-ink md:text-paper">the whole day.</em>
        </h1>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/availability" className="ll-btn bg-ink text-paper hover:bg-[#2a2a27] md:bg-paper md:text-ink md:hover:bg-white">Check your date</Link>
          <Link href="/stories" className="ll-btn border border-ink text-ink hover:bg-ink hover:text-paper md:border-paper/60 md:text-paper md:hover:bg-paper/10 md:hover:text-paper">See the stories</Link>
        </div>
      </Slideshow>

      <section className="ll-container grid gap-10 py-24 md:grid-cols-[1.5fr_1fr] md:py-32" aria-labelledby="approach">
        <h2 id="approach" className="sr-only">How we photograph</h2>
        <p className="font-display text-h2 leading-[1.18]">
          We photograph weddings the way they actually happen: <em className="italic text-olive-ink">in order,</em> without stopping the day to stage it, in colour and in black and white.
        </p>
        <ul className="space-y-6 self-end border-t border-line pt-6 text-ink-2">
          <li><span className="font-medium text-ink">Documentary, not directed.</span> Ten minutes of portraits, then we disappear.</li>
          <li><span className="font-medium text-ink">Film alongside digital.</span> Three rolls of 35mm on request.</li>
          <li><span className="font-medium text-ink">Galleries you can use.</span> Favourites, zip downloads and a link for your family.</li>
        </ul>
      </section>

      <section aria-labelledby="stories-h" className="border-y border-line bg-paper-2 py-20 md:py-24">
        <div className="ll-container">
          <Strip
            label="Wedding stories"
            header={
              <div>
                <p className="ll-label text-olive-ink">Wedding stories</p>
                <h2 id="stories-h" className="mt-3 text-h2">Whole days, told in order.</h2>
                <Link href="/stories" className="ll-link mt-2 inline-flex min-h-11 items-center text-sm">All stories</Link>
              </div>
            }
          >
            {stories.map((s, i) => (
              <li key={s.slug} className="w-[78vw] max-w-[22rem]">
                <StoryCard story={s} index={i} />
              </li>
            ))}
          </Strip>
        </div>
      </section>

      <section aria-labelledby="check-h" className="ll-container py-24 md:py-32">
        <p className="ll-label text-olive-ink">Availability</p>
        <h2 id="check-h" className="mt-3 max-w-2xl text-h2">Is your date still free?</h2>
        <div className="mt-10">
          <QuickCheck />
        </div>
      </section>

      <section aria-labelledby="how-h" className="bg-ink py-24 text-paper md:py-28">
        <div className="ll-container">
          <h2 id="how-h" className="text-h2">How booking works</h2>
          <ol className="mt-12 grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((s, i) => (
              <li key={s.t} className="border-t border-paper/25 pt-5">
                <p className="ll-frame-code text-paper/70">Step {String(i + 1).padStart(2, "0")}</p>
                <h3 className="mt-3 text-h3">{s.t}</h3>
                <p className="mt-2 text-paper/80">{s.d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section aria-labelledby="pk-h" className="ll-container grid gap-10 py-24 md:grid-cols-[1fr_1.4fr] md:py-32">
        <div>
          <p className="ll-label text-olive-ink">Packages</p>
          <h2 id="pk-h" className="mt-3 text-h2">From {gbp(packages[0].price)}.</h2>
          <p className="mt-4 max-w-md text-ink-2">Every package includes a planning call, full-resolution files and a private gallery.</p>
          <Link href="/packages" className="ll-btn ll-btn-line mt-8">Compare packages</Link>
        </div>
        <ul className="divide-y divide-line border-y border-line">
          {packages.map((p) => (
            <li key={p.id}>
              <Link href={`/packages`} className="group flex items-baseline justify-between gap-6 py-6">
                <span>
                  <span className="block font-display text-2xl group-hover:italic">{p.name}</span>
                  <span className="mt-1 block text-sm text-muted">{p.hours} · {p.best}</span>
                </span>
                <span className="font-display text-2xl tabular-nums">{gbp(p.price)}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="faq-h" className="ll-container grid gap-10 pb-8 md:grid-cols-[1fr_1.4fr]">
        <div>
          <h2 id="faq-h" className="text-h2">Questions couples ask</h2>
          <div className="mt-8"><ReviewsWidget /></div>
        </div>
        <div className="divide-y divide-line border-y border-line">
          {faqs.map((f) => (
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
