import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { PageIntro } from "@/components/page-intro"
import { stories } from "@/lib/stories"
import { photo } from "@/lib/photos"

export const metadata: Metadata = {
  title: "Wedding stories",
  description: "Four whole wedding days told in order: a Cotswolds barn, a Devon cove, a London registry office and a Somerset garden.",
  alternates: { canonical: "/stories" },
}

export default function StoriesPage() {
  return (
    <>
      <PageIntro label="Wedding stories" title={<>Four days, <em className="italic text-olive-ink">start to finish.</em></>} lede="Each story runs in order, from the first quiet hour to the last light, with the timings of the day. Then the full album." />
      <ol className="ll-container space-y-20 md:space-y-28">
        {stories.map((s, i) => {
          const hero = photo(s.hero)
          const flip = i % 2 === 1
          return (
            <li key={s.slug}>
              <Link href={`/stories/${s.slug}`} className={`group grid items-end gap-6 md:grid-cols-12 md:gap-10`}>
                <div className={`relative aspect-[3/2] overflow-hidden bg-paper-3 md:col-span-8 ${flip ? "md:order-2" : ""}`}>
                  <Image src={hero.src} alt={hero.alt} fill sizes="(min-width: 768px) 66vw, 100vw" quality={70} loading={i === 0 ? "eager" : "lazy"} fetchPriority={i === 0 ? "high" : "auto"} className="object-cover transition-transform duration-[1400ms] ease-film group-hover:scale-[1.025]" />
                </div>
                <div className={`md:col-span-4 ${flip ? "md:order-1" : ""}`}>
                  <p className="ll-frame-code text-muted">Story {String(i + 1).padStart(2, "0")} · {s.month}</p>
                  <h2 className="mt-3 text-h2"><span className="group-hover:italic">{s.couple}</span></h2>
                  <p className="mt-2 text-lede text-ink-2">{s.title}</p>
                  <p className="mt-4 text-sm text-muted">{s.place} · {s.day.length} moments · {s.album.length} photographs</p>
                  <span className="ll-link mt-6 inline-flex min-h-11 items-center text-sm">Read the story</span>
                </div>
              </Link>
            </li>
          )
        })}
      </ol>
    </>
  )
}
