"use client"

import { useRef } from "react"

/** Horizontally scrolling strip with snap, plus previous/next buttons on pointer devices. */
export function Strip({ label, header, children, className = "" }: { label: string; header?: React.ReactNode; children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLUListElement>(null)
  const scroll = (dir: 1 | -1) => {
    const el = ref.current
    if (!el) return
    const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches
    el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: smooth ? "smooth" : "auto" })
  }
  return (
    <div className={className}>
      <div className="mb-6 flex items-end justify-between gap-6">
        <div className="min-w-0">{header}</div>
        <div className="hidden flex-none gap-1 md:flex">
        <button type="button" onClick={() => scroll(-1)} className="inline-flex size-11 items-center justify-center border border-line hover:border-ink" aria-label={`Scroll ${label} back`}>
          <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3 5 8l5 5" fill="none" stroke="currentColor" strokeWidth="1.4" /></svg>
        </button>
        <button type="button" onClick={() => scroll(1)} className="inline-flex size-11 items-center justify-center border border-line hover:border-ink" aria-label={`Scroll ${label} forward`}>
          <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="m6 3 5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.4" /></svg>
        </button>
        </div>
      </div>
      <ul ref={ref} className="ll-strip" aria-label={label} tabIndex={0}>
        {children}
      </ul>
    </div>
  )
}
