import { photo } from "./photos"
import { toAlbum, type AlbumPhoto } from "./photo-types"

/**
 * Sample client galleries. Demo passwords are shown on /galleries; the server
 * only stores their SHA-256 hashes. Real galleries come from Supabase (see README).
 */
export type Gallery = {
  slug: string
  couple: string
  date: string
  dateLabel: string
  venue: string
  cover: string
  photos: string[]
  demoPassword: string
  passwordHash: string
}

export const galleries: Gallery[] = [
  {
    slug: "maya-and-theo",
    couple: "Maya & Theo",
    date: "2026-09-12",
    dateLabel: "12 September 2026",
    venue: "The Cotswolds",
    cover: "couple-field-golden-hour",
    photos: ["couple-field-golden-hour", "white-barn-ceremony-benches", "dress-on-barn-wall", "vows-silhouette-hillside", "rings-on-weathered-wood", "long-table-wildflowers", "couple-mountain-meadow-walk", "peony-bouquet-in-hand", "rings-in-palm", "veil-pinning-silhouette", "lace-dress-back-window"],
    demoPassword: "meadow",
    passwordHash: "6d02f7d61e02d070944a9a37856f43d78fb89f8adea6150cd2fdcb53d2a4cc4a", // gitleaks:allow (hash of the public demo password)
  },
  {
    slug: "priya-and-sam",
    couple: "Priya & Sam",
    date: "2026-06-20",
    dateLabel: "20 June 2026",
    venue: "South Devon coast",
    cover: "couple-rocky-shore-surf",
    photos: ["couple-rocky-shore-surf", "beach-arch-ocean", "beach-ceremony-canopy", "barefoot-shoreline-walk", "couple-clifftop-sea-walk", "aerial-couple-coastal-rocks", "couple-clifftop-ocean-haze", "couple-beach-walk-back", "rings-in-palm", "peony-bouquet-in-hand", "lace-dress-back-window", "veil-pinning-silhouette"],
    demoPassword: "saltwater",
    passwordHash: "cb1370f2c8e526205801eba8dab3cd750acb4a9d52501a00d5d227891a5b05a1", // gitleaks:allow (hash of the public demo password)
  },
]

export const getGallery = (slug: string) => galleries.find((g) => g.slug === slug)
export const galleryAlbum = (g: Gallery): AlbumPhoto[] => g.photos.map((id) => toAlbum(photo(id)))
