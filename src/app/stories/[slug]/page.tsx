import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { notFound } from "next/navigation"
import { Strip } from "@/components/strip"
import { StoryAlbum } from "@/components/album"
import { getStory, stories, storyPhotos } from "@/lib/stories"
import { photo } from "@/lib/photos"
import { toAlbum } from "@/lib/photo-types"
import { packages } from "@/lib/packages"

export function generateStaticParams() {
  return stories.map((s) => ({ slug: s.slug }))
}

export async function generateMetadata({ params }: PageProps<"/stories/[slug]">): Promise<Metadata> {
  const s = getStory((await params).slug)
  if (!s) return {}
  return {
    title: `${s.couple}: ${s.title}`,
    description: `${s.couple}'s wedding in ${s.place}, ${s.month}, told in order from the first quiet hour to the last light.`,
    alternates: { canonical: `/stories/${s.slug}` },
  }
}

export default async function StoryPage({ params }: PageProps<"/stories/[slug]">) {
  const s = getStory((await params).slug)
  if (!s) notFound()
  const hero = photo(s.hero)
  const i = stories.indexOf(s)
  const next = stories[(i + 1) % stories.length]
  const pkg = packages.find((p) => p.id === s.facts.package)!

  return (
    <article>
      <div className="relative h-[62svh] max-h-[46rem] min-h-[22rem] bg-ink">
        <Image src={hero.src} alt={hero.alt} fill sizes="100vw" quality={70} loading="eager" fetchPriority="high" className="object-cover" style={{ objectPosition: s.heroPosition }} />
      </div>
      <header className="ll-container grid gap-8 pt-12 md:grid-cols-12 md:pt-16">
        <div className="md:col-span-8">
          <p className="ll-frame-code text-muted">Story {String(i + 1).padStart(2, "0")} · {s.place} · {s.month}</p>
          <h1 className="mt-4 text-h1">{s.couple}</h1>
          <p className="mt-3 font-display text-h3 italic text-olive-ink">{s.title}</p>
          <div className="mt-8 max-w-2xl space-y-5 text-lede text-ink-2">
            {s.intro.map((p) => <p key={p.slice(0, 20)}>{p}</p>)}
          </div>
        </div>
        <aside className="md:col-span-4 md:pt-10">
          <dl className="grid grid-cols-2 gap-x-6 gap-y-5 border-t border-ink pt-5 text-sm">
            <div><dt className="text-muted">Package</dt><dd className="mt-1">{pkg.name}</dd></div>
            <div><dt className="text-muted">Coverage</dt><dd className="mt-1">{s.facts.coverage}</dd></div>
            <div><dt className="text-muted">Guests</dt><dd className="mt-1">{s.facts.guests}</dd></div>
            <div><dt className="text-muted">Photographers</dt><dd className="mt-1">{s.facts.photographers}</dd></div>
            <div className="col-span-2"><dt className="text-muted">35mm film</dt><dd className="mt-1">{s.facts.film ? "Three rolls alongside digital" : "Digital only"}</dd></div>
          </dl>
          <p className="mt-6 text-xs text-muted">Sample story: names and details are fictional.</p>
        </aside>
      </header>

      <section aria-labelledby="day-h" className="mt-20 border-y border-line bg-paper-2 py-14 md:mt-28 md:py-20">
        <div className="ll-container">
          <Strip label="The day, in order" header={<h2 id="day-h" className="text-h2">The day, in order</h2>}>
            {s.day.map((m) => {
              const p = photo(m.photo)
              const w = Math.round((p.width / p.height) * 100) / 100
              return (
                <li key={m.time + m.photo} className="w-auto">
                  <figure>
                    <div className="relative h-[19rem] bg-paper-3 md:h-[26rem]" style={{ aspectRatio: `${w}` }}>
                      <Image src={p.src} alt={p.alt} fill sizes={`${Math.round(w * 26 * 16)}px`} quality={70} className="object-cover" />
                    </div>
                    <figcaption className="mt-3 flex max-w-[min(100%,24rem)] gap-3 text-sm">
                      <span className="ll-frame-code pt-0.5 text-olive-ink tabular-nums">{m.time}</span>
                      <span className="text-ink-2">{m.caption}</span>
                    </figcaption>
                  </figure>
                </li>
              )
            })}
          </Strip>
        </div>
      </section>

      <section aria-labelledby="album-h" className="ll-container mt-20 md:mt-28">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 id="album-h" className="text-h2">The album</h2>
          <p className="text-sm text-muted">{s.album.length} photographs · tap to view full screen</p>
        </div>
        <div className="mt-8">
          <StoryAlbum photos={storyPhotos(s).map(toAlbum)} />
        </div>
      </section>

      <section className="ll-container mt-24 grid gap-6 border-t border-ink pt-10 md:grid-cols-2 md:items-end">
        <div>
          <p className="ll-label text-olive-ink">Planning something similar?</p>
          <p className="mt-3 font-display text-h2">Check your date in a second.</p>
          <Link href="/availability" className="ll-btn ll-btn-ink mt-6">Check availability</Link>
        </div>
        <Link href={`/stories/${next.slug}`} className="group block md:text-right">
          <span className="ll-frame-code text-muted">Next story</span>
          <span className="mt-2 block font-display text-h3 group-hover:italic">{next.couple}</span>
          <span className="block text-sm text-ink-2">{next.title}</span>
        </Link>
      </section>
    </article>
  )
}
