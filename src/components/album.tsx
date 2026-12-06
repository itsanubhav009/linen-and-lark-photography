"use client"

import Image from "next/image"
import { MasonryPhotoAlbum, type RenderImageContext, type RenderImageProps } from "react-photo-album"
import SSR from "react-photo-album/ssr"
import "react-photo-album/masonry.css"
import "photoswipe/style.css"
import type { AlbumPhoto } from "@/lib/photo-types"
import { openLightbox } from "@/lib/lightbox"

type P = AlbumPhoto & { [key: string]: unknown }

function renderImage({ alt = "", sizes }: RenderImageProps, { photo, width, height }: RenderImageContext<P>) {
  return (
    <div className="relative w-full bg-paper-3" style={{ aspectRatio: `${width} / ${height}` }}>
      <Image fill src={photo.src} alt={alt} sizes={sizes} quality={70} className="object-cover" />
    </div>
  )
}

const columns = (w: number) => (w < 560 ? 2 : w < 1000 ? 3 : 4)
const spacing = (w: number) => (w < 560 ? 6 : 12)

/** Server-rendered masonry album (story pages). Opens PhotoSwipe on click. */
export function StoryAlbum({ photos }: { photos: AlbumPhoto[] }) {
  return (
    <SSR breakpoints={[360, 560, 1000, 1200]}>
      <MasonryPhotoAlbum<P>
        photos={photos as P[]}
        columns={columns}
        spacing={spacing}
        sizes={{ size: "1200px", sizes: [{ viewport: "(max-width: 1279px)", size: "calc(100vw - 40px)" }] }}
        render={{ image: renderImage }}
        onClick={({ index }) => void openLightbox(photos, index)}
      />
    </SSR>
  )
}
