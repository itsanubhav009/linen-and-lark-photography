import type { Metadata } from "next"
import { AdminPanel } from "@/components/admin-panel"
import { galleries } from "@/lib/galleries"

export const metadata: Metadata = {
  title: "Studio admin",
  description: "Enquiries, client galleries and the availability diary.",
  alternates: { canonical: "/admin" },
}

export default function AdminPage() {
  return (
    <div className="ll-container pb-10">
      <header className="pb-8 pt-12 md:pt-16">
        <p className="ll-label text-olive-ink">Studio admin · demo</p>
        <h1 className="mt-3 text-h1">The studio desk</h1>
        <p className="mt-3 max-w-2xl text-ink-2">Enquiries from this site, client galleries and the diary. In the demo, everything you do is saved in this browser only.</p>
      </header>
      <AdminPanel galleries={galleries.map((g) => ({ slug: g.slug, couple: g.couple, dateLabel: g.dateLabel, venue: g.venue, count: g.photos.length, demoPassword: g.demoPassword }))} />
    </div>
  )
}
