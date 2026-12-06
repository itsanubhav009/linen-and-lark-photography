import { photoList } from "./photos.data"
import type { Photo } from "./photo-types"

export const photos: Record<string, Photo> = Object.fromEntries(photoList.map((p) => [p.id, p]))
export function photo(id: string): Photo {
  const p = photos[id]
  if (!p) throw new Error(`Unknown photo ${id}`)
  return p
}
