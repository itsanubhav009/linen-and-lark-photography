import type { Metadata } from "next"
import { Suspense } from "react"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ClientGallery, GallerySkeleton } from "@/components/client-gallery"
import { galleries, getGallery } from "@/lib/galleries"

export function generateStaticParams() {
  return galleries.map((g) => ({ slug: g.slug }))
}

export async function generateMetadata({ params }: PageProps<"/galleries/[slug]">): Promise<Metadata> {
  const g = getGallery((await params).slug)
  if (!g) return {}
  return { title: `${g.couple}: private gallery`, description: `Private wedding gallery for ${g.couple}.`, alternates: { canonical: `/galleries/${g.slug}` } }
}

export default async function GalleryPage({ params }: PageProps<"/galleries/[slug]">) {
  const g = getGallery((await params).slug)
  if (!g) notFound()
  return (
    <div className="ll-container pb-24">
      <header className="flex flex-wrap items-end justify-between gap-4 pb-8 pt-12 md:pt-16">
        <div>
          <p className="ll-label text-olive-ink">Private gallery</p>
          <h1 className="mt-3 text-h1">{g.couple}</h1>
          <p className="mt-2 text-ink-2">{g.dateLabel} · {g.venue}</p>
        </div>
        <Link href="/galleries" className="ll-link inline-flex min-h-11 items-center text-sm">All galleries</Link>
      </header>
      <Suspense fallback={<GallerySkeleton />}>
        <ClientGallery info={{ slug: g.slug, couple: g.couple, dateLabel: g.dateLabel, venue: g.venue, count: g.photos.length }} />
      </Suspense>
    </div>
  )
}
