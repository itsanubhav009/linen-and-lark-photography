"use client"

import { useEffect, useRef, useState } from "react"
import Image from "next/image"
import { useReducedMotion } from "@/lib/store"

export type Slide = { key: string; src: string; alt: string; caption: string; position?: string }

const INTERVAL = 6500

/**
 * Full-bleed crossfade slideshow. Only the current and next images are mounted,
 * so the first paint downloads one photo. Auto-advance has a pause control and
 * never runs for reduced-motion visitors.
 */
export function Slideshow({ slides, children }: { slides: Slide[]; children?: React.ReactNode }) {
  const reduce = useReducedMotion()
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const [hold, setHold] = useState(false)
  const [mounted, setMounted] = useState<Set<number>>(() => new Set([0]))
  const root = useRef<HTMLDivElement>(null)
  const playing = !reduce && !paused && !hold

  const go = (i: number) => {
    const n = (i + slides.length) % slides.length
    setMounted((m) => new Set(m).add(n).add((n + 1) % slides.length))
    setIndex(n)
  }

  useEffect(() => {
    if (!playing) return
    const preload = setTimeout(() => setMounted((m) => new Set(m).add((index + 1) % slides.length)), INTERVAL - 2500)
    const t = setTimeout(() => go(index + 1), INTERVAL)
    return () => {
      clearTimeout(t)
      clearTimeout(preload)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing, index])

  return (
    <section
      ref={root}
      aria-roledescription="carousel"
      aria-label="Wedding photographs"
      className="relative md:h-[calc(100svh-4.5rem)] md:max-h-[60rem] md:min-h-[36rem]"
      onMouseEnter={() => setHold(true)}
      onMouseLeave={() => setHold(false)}
      onFocus={() => setHold(true)}
      onBlur={(e) => !root.current?.contains(e.relatedTarget as Node) && setHold(false)}
      data-testid="slideshow"
    >
      <div className="on-photo relative h-[58svh] min-h-[22rem] overflow-hidden bg-ink text-paper md:absolute md:inset-0 md:h-auto md:min-h-0">
        {slides.map((s, i) =>
          mounted.has(i) ? (
            <div
              key={s.key}
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${slides.length}`}
              aria-hidden={i !== index}
              className={`absolute inset-0 transition-opacity duration-[1400ms] ease-film ${i === index ? "opacity-100" : "opacity-0"}`}
            >
              <Image
                src={s.src}
                alt={s.alt}
                fill
                sizes="100vw"
                quality={70}
                loading={i === 0 ? "eager" : "lazy"}
                fetchPriority={i === 0 ? "high" : "auto"}
                className={`object-cover ${i === index && !reduce ? "animate-[drift_12s_linear_both]" : ""}`}
                style={{ objectPosition: s.position }}
              />
            </div>
          ) : null,
        )}
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgb(17_17_17/0)_55%,rgb(17_17_17/0.6)_100%)] md:bg-[linear-gradient(180deg,rgb(17_17_17/0.18)_0%,rgb(17_17_17/0)_30%,rgb(17_17_17/0.08)_50%,rgb(17_17_17/0.74)_100%)]" />
        <div className="absolute inset-x-0 bottom-0 z-10">
          <div className="ll-container pb-4 md:pb-12">
            <div className="flex items-end justify-between gap-6 md:border-t md:border-paper/30 md:pt-4">
              <p className="ll-frame-code min-h-8 max-w-[62%] text-paper/90" aria-live={playing ? "off" : "polite"}>
                <span className="tabular-nums">FR {String(index + 1).padStart(2, "0")}/{String(slides.length).padStart(2, "0")}</span>
                <span className="mx-2" aria-hidden="true">—</span>
                {slides[index].caption}
              </p>
              <div className="flex gap-1">
                <button type="button" onClick={() => go(index - 1)} className="inline-flex size-11 items-center justify-center border border-paper/40 hover:bg-paper/10" aria-label="Previous photo">
                  <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3 5 8l5 5" fill="none" stroke="currentColor" strokeWidth="1.4" /></svg>
                </button>
                {!reduce && (
                  <button type="button" onClick={() => setPaused((p) => !p)} className="inline-flex size-11 items-center justify-center border border-paper/40 hover:bg-paper/10" aria-label={paused ? "Play slideshow" : "Pause slideshow"} data-testid="slideshow-pause">
                    {paused ? (
                      <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M3 1.5v11l9-5.5z" fill="currentColor" /></svg>
                    ) : (
                      <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M3 1.5h3v11H3zM8 1.5h3v11H8z" fill="currentColor" /></svg>
                    )}
                  </button>
                )}
                <button type="button" onClick={() => go(index + 1)} className="inline-flex size-11 items-center justify-center border border-paper/40 hover:bg-paper/10" aria-label="Next photo" data-testid="slideshow-next">
                  <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="m6 3 5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.4" /></svg>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
      {/* Headline: on paper below the photo on phones, over the photo from md up */}
      <div className="md-on-photo relative z-10 md:absolute md:inset-x-0 md:bottom-36">
        <div className="ll-container pb-4 pt-9 md:py-0">{children}</div>
      </div>
    </section>
  )
}
