import Link from "next/link"

export default function NotFound() {
  return (
    <section className="ll-container py-32">
      <p className="ll-frame-code text-muted">FR 404</p>
      <h1 className="mt-4 text-h1">This frame didn&rsquo;t develop.</h1>
      <p className="mt-4 max-w-xl text-lede text-ink-2">The page may have moved. The stories and the diary are still where you left them.</p>
      <div className="mt-10 flex flex-wrap gap-3">
        <Link href="/stories" className="ll-btn ll-btn-ink">See the stories</Link>
        <Link href="/availability" className="ll-btn ll-btn-line">Check your date</Link>
      </div>
    </section>
  )
}
