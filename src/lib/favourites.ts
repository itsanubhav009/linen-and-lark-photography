"use client"

import { createStore } from "./store"
import type { AlbumPhoto } from "./photo-types"

type Unlocked = { photos: AlbumPhoto[]; mode: "demo" | "supabase" } | null

const favStores = new Map<string, ReturnType<typeof createStore<string[]>>>()
const unlockStores = new Map<string, ReturnType<typeof createStore<Unlocked>>>()

/** Hearted photo keys for a gallery, kept in this browser. */
export function favStore(slug: string) {
  if (!favStores.has(slug)) favStores.set(slug, createStore<string[]>(`ll.favs.${slug}`, []))
  return favStores.get(slug)!
}
/** Unlocked gallery contents for this browser tab only (sessionStorage). */
export function unlockStore(slug: string) {
  if (!unlockStores.has(slug)) unlockStores.set(slug, createStore<Unlocked>(`ll.gallery.${slug}`, null, "session"))
  return unlockStores.get(slug)!
}
