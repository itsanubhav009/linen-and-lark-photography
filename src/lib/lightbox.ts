"use client"

import type { AlbumPhoto } from "./photo-types"
import { optimised } from "./photo-types"

const heart = `<svg aria-hidden="true" class="pswp__icn" viewBox="0 0 32 32" width="32" height="32"><path class="ll-heart" d="M16 26.5s-9.5-5.6-9.5-12.1A5.4 5.4 0 0 1 16 11a5.4 5.4 0 0 1 9.5 3.4c0 6.5-9.5 12.1-9.5 12.1Z"/></svg>`

/**
 * Opens PhotoSwipe (loaded on demand). With `fav`, adds a heart button to the toolbar
 * that toggles the current photo's favourite state.
 */
export async function openLightbox(items: AlbumPhoto[], index: number, fav?: { isFav: (key: string) => boolean; toggle: (key: string) => void }) {
  const { default: PhotoSwipe } = await import("photoswipe")
  const pswp = new PhotoSwipe({
    dataSource: items.map((p) => ({ src: optimised(p.src), width: p.width, height: p.height, alt: p.alt, key: p.key })),
    index,
    bgOpacity: 0.96,
    showHideAnimationType: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "none" : "fade",
    closeTitle: "Close",
    zoomTitle: "Zoom",
    arrowPrevTitle: "Previous photo",
    arrowNextTitle: "Next photo",
    errorMsg: "This photo couldn't be loaded.",
    paddingFn: (viewport) => (viewport.x < 768 ? { top: 56, bottom: 24, left: 0, right: 0 } : { top: 64, bottom: 40, left: 72, right: 72 }),
  })
  if (fav) {
    pswp.on("uiRegister", () => {
      pswp.ui?.registerElement({
        name: "ll-fav",
        order: 9,
        isButton: true,
        html: heart,
        onInit: (el, p) => {
          el.setAttribute("data-testid", "lightbox-fav")
          const sync = () => {
            const key = items[p.currIndex]?.key
            const on = !!key && fav.isFav(key)
            el.classList.toggle("is-fav", on)
            el.setAttribute("aria-pressed", String(on))
            el.setAttribute("aria-label", on ? "Remove from favourites" : "Add to favourites")
            el.title = on ? "Remove from favourites" : "Add to favourites"
          }
          p.on("change", sync)
          el.addEventListener("click", () => requestAnimationFrame(sync))
          sync()
        },
        onClick: (_e, _el, p) => {
          const key = items[p.currIndex]?.key
          if (key) fav.toggle(key)
        },
      })
    })
  }
  pswp.init()
  return pswp
}
