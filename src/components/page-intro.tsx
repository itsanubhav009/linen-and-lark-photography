export function PageIntro({ label, title, lede, children }: { label: string; title: React.ReactNode; lede?: React.ReactNode; children?: React.ReactNode }) {
  return (
    <header className="ll-container pb-12 pt-14 md:pb-16 md:pt-24">
      <p className="ll-label text-olive-ink">{label}</p>
      <h1 className="mt-4 max-w-4xl text-h1">{title}</h1>
      {lede && <p className="mt-6 max-w-2xl text-lede text-ink-2">{lede}</p>}
      {children}
    </header>
  )
}
