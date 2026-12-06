export type Setting = "countryside" | "coastal" | "city" | "garden" | "any"
export type Photo = {
  id: string
  src: string
  width: number
  height: number
  alt: string
  setting: Setting
  subject: string
  credit: { name: string; url: string; page: string }
}
/** What a gallery or album needs to lay out and open a photo. */
export type AlbumPhoto = { key: string; src: string; width: number; height: number; alt: string }

export const toAlbum = (p: Photo): AlbumPhoto => ({ key: p.id, src: p.src, width: p.width, height: p.height, alt: p.alt })

/** Next image optimiser URL for the lightbox (1920 wide, quality 80). */
export const optimised = (src: string, w = 1920) => (src.startsWith("/") ? `/_next/image?url=${encodeURIComponent(src)}&w=${w}&q=80` : src)
