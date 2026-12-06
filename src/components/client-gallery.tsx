"use client"

import { useMemo, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { MasonryPhotoAlbum, type RenderImageContext, type RenderImageProps, type RenderPhotoContext } from "react-photo-album"
import "react-photo-album/masonry.css"
import "photoswipe/style.css"
import { toast } from "sonner"
import { ToggleGroup } from "radix-ui"
import type { AlbumPhoto } from "@/lib/photo-types"
import { openLightbox } from "@/lib/lightbox"
import { favStore, unlockStore } from "@/lib/favourites"
import { PasswordGate } from "./password-gate"

type P = AlbumPhoto & { [key: string]: unknown }
type View = "all" | "favs" | "picks"

export type GalleryInfo = { slug: string; couple: string; dateLabel: string; venue: string; count: number }

export function ClientGallery({ info }: { info: GalleryInfo }) {
  // Server snapshot is null, so the password gate is server-rendered (fast LCP); a tab
  // that already unlocked this gallery switches to the photos right after hydration.
  const unlocked = unlockStore(info.slug).useValue()
  if (!unlocked) return <PasswordGate slug={info.slug} couple={info.couple} onUnlock={(v) => unlockStore(info.slug).set(v)} />
  return <Unlocked info={info} photos={unlocked.photos} />
}

function Unlocked({ info, photos }: { info: GalleryInfo; photos: AlbumPhoto[] }) {
  const store = favStore(info.slug)
  const favs = store.useValue()
  const params = useSearchParams()
  const picks = useMemo(() => (params.get("picks") ?? "").split(",").filter((k) => photos.some((p) => p.key === k)), [params, photos])
  const [view, setView] = useState<View>(picks.length ? "picks" : "all")
  const [busy, setBusy] = useState(false)

  const favSet = new Set(favs)
  const shown = view === "favs" ? photos.filter((p) => favSet.has(p.key)) : view === "picks" ? photos.filter((p) => picks.includes(p.key)) : photos
  const toggle = (key: string) => store.set((prev) => (prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]))

  async function download() {
    const chosen = photos.filter((p) => favSet.has(p.key))
    if (!chosen.length) return
    setBusy(true)
    const run = (async () => {
      const { downloadZip } = await import("client-zip")
      const files = await Promise.all(
        chosen.map(async (p, i) => {
          const res = await fetch(p.src)
          if (!res.ok) throw new Error(`Couldn't fetch ${p.key}`)
          const ext = p.src.split("?")[0].split(".").pop() || "jpg"
          return { name: `${String(i + 1).padStart(2, "0")}-${p.key}.${ext}`, lastModified: new Date(), input: res }
        }),
      )
      const blob = await downloadZip(files).blob()
      const url = URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = `${info.slug}-favourites.zip`
      document.body.append(a)
      a.click()
      a.remove()
      setTimeout(() => URL.revokeObjectURL(url), 10_000)
      return chosen.length
    })()
    toast.promise(run, {
      loading: `Packing ${chosen.length} photo${chosen.length === 1 ? "" : "s"}…`,
      success: (n) => `Downloaded ${n} favourite${n === 1 ? "" : "s"} as a zip.`,
      error: "The download failed. Check your connection and try again.",
    })
    try {
      await run
    } finally {
      setBusy(false)
    }
  }

  async function share() {
    const url = new URL(`/galleries/${info.slug}`, window.location.origin)
    if (favs.length) url.searchParams.set("picks", favs.join(","))
    const text = favs.length ? `Our ${favs.length} favourites from ${info.couple}'s gallery` : `${info.couple}'s wedding gallery`
    if (navigator.share && window.matchMedia("(pointer: coarse)").matches) {
      try {
        await navigator.share({ title: text, url: url.toString() })
        return
      } catch {
        /* cancelled: fall through to copy */
      }
    }
    try {
      await navigator.clipboard.writeText(url.toString())
      toast.success("Link copied", { description: "Send it with the gallery password. Picks open on the shared view." })
    } catch {
      toast("Copy this link", { description: url.toString() })
    }
  }

  const renderImage = ({ alt = "", sizes }: RenderImageProps, { photo, width, height }: RenderImageContext<P>) => (
    <div className="relative w-full bg-paper-3" style={{ aspectRatio: `${width} / ${height}` }}>
      <Image fill src={photo.src} alt={alt} sizes={sizes} quality={70} className="object-cover" />
    </div>
  )
  const renderExtras = (_: object, { photo }: RenderPhotoContext<P>) => {
    const on = favSet.has(photo.key)
    return (
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation()
          toggle(photo.key)
        }}
        aria-pressed={on}
        aria-label={on ? `Remove from favourites: ${photo.alt}` : `Add to favourites: ${photo.alt}`}
        data-testid="fav-toggle"
        data-key={photo.key}
        className="on-photo absolute right-1.5 top-1.5 inline-flex size-11 items-center justify-center rounded-full bg-ink/35 text-paper transition-[background-color,transform] duration-150 hover:bg-ink/60 active:scale-90"
      >
        <svg viewBox="0 0 32 32" width="22" height="22" aria-hidden="true">
          <path d="M16 26.5s-9.5-5.6-9.5-12.1A5.4 5.4 0 0 1 16 11a5.4 5.4 0 0 1 9.5 3.4c0 6.5-9.5 12.1-9.5 12.1Z" fill={on ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.8" />
        </svg>
      </button>
    )
  }

  return (
    <div data-testid="gallery-unlocked">
      <div className="sticky top-16 z-30 -mx-5 border-b border-line bg-paper px-5 py-3 md:top-[4.5rem] md:-mx-10 md:px-10" data-testid="gallery-toolbar">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <ToggleGroup.Root type="single" value={view} onValueChange={(v) => v && setView(v as View)} aria-label="Show" className="flex">
            <ToggleGroup.Item value="all" className="min-h-11 border border-line px-4 text-sm data-[state=on]:border-ink data-[state=on]:bg-ink data-[state=on]:text-paper" data-testid="view-all">
              All <span className="tabular-nums opacity-70">{photos.length}</span>
            </ToggleGroup.Item>
            <ToggleGroup.Item value="favs" className="-ml-px min-h-11 border border-line px-4 text-sm data-[state=on]:border-ink data-[state=on]:bg-ink data-[state=on]:text-paper" data-testid="view-favs">
              Favourites <span className="tabular-nums opacity-70" data-testid="fav-count">{favs.length}</span>
            </ToggleGroup.Item>
            {picks.length > 0 && (
              <ToggleGroup.Item value="picks" className="-ml-px min-h-11 border border-line px-4 text-sm data-[state=on]:border-ink data-[state=on]:bg-ink data-[state=on]:text-paper" data-testid="view-picks">
                Shared picks <span className="tabular-nums opacity-70">{picks.length}</span>
              </ToggleGroup.Item>
            )}
          </ToggleGroup.Root>
          <div className="hidden gap-2 md:flex">
            <button type="button" onClick={share} className="ll-btn ll-btn-line min-h-11" data-testid="share">Share link</button>
            <button type="button" onClick={download} aria-disabled={!favs.length || busy} className="ll-btn ll-btn-ink min-h-11" data-testid="download">
              Download favourites (.zip)
            </button>
          </div>
        </div>
      </div>

      <div className="mt-6">
        {shown.length ? (
          <MasonryPhotoAlbum<P>
            photos={shown as P[]}
            columns={(w) => (w < 560 ? 2 : w < 1000 ? 3 : 4)}
            spacing={(w) => (w < 560 ? 6 : 12)}
            sizes={{ size: "1200px", sizes: [{ viewport: "(max-width: 1279px)", size: "calc(100vw - 40px)" }] }}
            render={{ image: renderImage, extras: renderExtras }}
            componentsProps={{ wrapper: { style: { position: "relative" } } }}
            onClick={({ index }) => void openLightbox(shown, index, { isFav: (k) => store.get().includes(k), toggle })}
          />
        ) : (
          <div className="mx-auto max-w-md py-20 text-center" data-testid="favs-empty">
            <p className="font-display text-h3">No favourites yet.</p>
            <p className="mt-3 text-ink-2">Tap the heart on any photo. Your picks stay in this browser, ready to download or share.</p>
            <button type="button" onClick={() => setView("all")} className="ll-btn ll-btn-line mt-6">Show all photos</button>
          </div>
        )}
      </div>

      <div className={`fixed inset-x-0 bottom-0 z-40 border-t border-line bg-paper px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 transition-transform duration-300 md:hidden ${favs.length ? "translate-y-0" : "translate-y-full"}`} aria-hidden={!favs.length} data-testid="fav-bar">
        <div className="flex items-center gap-2">
          <p className="mr-auto text-sm"><span className="font-semibold tabular-nums">{favs.length}</span> favourite{favs.length === 1 ? "" : "s"}</p>
          <button type="button" onClick={share} tabIndex={favs.length ? 0 : -1} className="ll-btn ll-btn-line min-h-11 px-4 text-sm">Share</button>
          <button type="button" onClick={download} tabIndex={favs.length ? 0 : -1} aria-disabled={busy} className="ll-btn ll-btn-ink min-h-11 px-4 text-sm" data-testid="download-mobile">Download .zip</button>
        </div>
      </div>
      <p className="mt-10 text-sm text-muted">
        Favourites are saved in this browser. <Link href="/galleries" className="ll-link">All galleries</Link>
      </p>
    </div>
  )
}

export function GallerySkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading gallery" className="mx-auto max-w-md py-16">
      <div className="h-8 w-2/3 bg-paper-2" />
      <div className="mt-6 h-12 bg-paper-2" />
      <div className="mt-3 h-12 bg-paper-3" />
    </div>
  )
}
