import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { PageIntro } from "@/components/page-intro"
import { galleries } from "@/lib/galleries"
import { photo } from "@/lib/photos"

export const metadata: Metadata = {
  title: "Client galleries",
  description: "Private, password-protected wedding galleries: heart your favourites, download them as a zip and share a link with family.",
  alternates: { canonical: "/galleries" },
}

export default function GalleriesPage() {
  return (
    <>
      <PageIntro label="Client galleries" title={<>Your photographs, <em className="italic text-olive-ink">yours to use.</em></>} lede="Every couple gets a private gallery with its own password. Heart your favourites, download them as a zip and send family a link to your picks." />
      <section className="ll-container" aria-labelledby="g-h">
        <h2 id="g-h" className="sr-only">Sample galleries</h2>
        <ul className="grid gap-6 md:grid-cols-2">
          {galleries.map((g, i) => {
            const c = photo(g.cover)
            return (
              <li key={g.slug} className="border border-line bg-paper" data-testid="gallery-card">
                <div className="relative aspect-[3/2] bg-paper-3">
                  <Image src={c.src} alt={c.alt} fill sizes="(min-width: 768px) 50vw, 100vw" quality={70} loading={i === 0 ? "eager" : "lazy"} className="object-cover" />
                </div>
                <div className="p-6">
                  <p className="text-sm text-muted">{g.dateLabel} · {g.venue} · {g.photos.length} photographs</p>
                  <h3 className="mt-2 text-h3">{g.couple}</h3>
                  <p className="mt-4 inline-flex items-center gap-2 bg-olive-wash px-3 py-1.5 text-sm text-olive-ink">
                    Demo password: <code className="font-semibold">{g.demoPassword}</code>
                  </p>
                  <div className="mt-6">
                    <Link href={`/galleries/${g.slug}`} className="ll-btn ll-btn-ink">Open gallery</Link>
                  </div>
                </div>
              </li>
            )
          })}
        </ul>
      </section>
      <section className="ll-container mt-24 grid gap-10 md:grid-cols-3" aria-labelledby="how-g">
        <h2 id="how-g" className="sr-only">How galleries work</h2>
        {[
          ["Private by default", "Each gallery has its own password. Nothing is listed publicly or indexed by search engines."],
          ["Favourites that travel", "Heart photos on your phone, then download the selection as one zip, ready for prints or an album."],
          ["Share your picks", "Send family a link that opens straight onto your favourites (they'll still need the password)."],
        ].map(([t, d], i) => (
          <div key={t} className="border-t border-ink pt-5">
            <p className="ll-frame-code text-muted">{String(i + 1).padStart(2, "0")}</p>
            <h3 className="mt-2 text-h3">{t}</h3>
            <p className="mt-2 text-ink-2">{d}</p>
          </div>
        ))}
      </section>
    </>
  )
}
