import "server-only"
import type { SupabaseClient } from "@supabase/supabase-js"

/**
 * Supabase adapter for real client galleries and enquiries.
 * On only when SUPABASE_URL + SUPABASE_ANON_KEY + SUPABASE_SERVICE_ROLE_KEY are set.
 * Schema: supabase/schema.sql. Without keys the site runs on seed data.
 */
const url = process.env.SUPABASE_URL
const anon = process.env.SUPABASE_ANON_KEY
const service = process.env.SUPABASE_SERVICE_ROLE_KEY
export const bucket = process.env.SUPABASE_GALLERY_BUCKET || "galleries"

export const supabaseEnabled = () => Boolean(url && anon && service)

// The SDK is imported only when keys are set, so demo-mode functions stay small and cold-start fast.
let admin: SupabaseClient | null = null
export async function supabaseAdmin() {
  if (!supabaseEnabled()) return null
  if (!admin) {
    const { createClient } = await import("@supabase/supabase-js")
    admin = createClient(url!, service!, { auth: { persistSession: false, autoRefreshToken: false } })
  }
  return admin
}
/** A fresh anon client per request, used only to check a gallery password with Supabase Auth. */
export async function supabaseAnon() {
  if (!supabaseEnabled()) return null
  const { createClient } = await import("@supabase/supabase-js")
  return createClient(url!, anon!, { auth: { persistSession: false, autoRefreshToken: false } })
}

export type RealPhoto = { key: string; src: string; width: number; height: number; alt: string }

/**
 * Checks the password against the gallery's Supabase Auth user, then returns
 * signed URLs (1 hour) for the photos listed in gallery_photos.
 */
export async function unlockRealGallery(slug: string, password: string): Promise<RealPhoto[] | "not-found" | "wrong-password"> {
  const db = (await supabaseAdmin())!
  const { data: gallery } = await db.from("galleries").select("access_email").eq("slug", slug).maybeSingle()
  if (!gallery) return "not-found"
  const { error } = await (await supabaseAnon())!.auth.signInWithPassword({ email: gallery.access_email, password })
  if (error) return "wrong-password"
  const { data: rows, error: rowsError } = await db.from("gallery_photos").select("path, width, height, alt").eq("slug", slug).order("position")
  if (rowsError || !rows?.length) return []
  const { data: signed } = await db.storage.from(bucket).createSignedUrls(rows.map((r) => r.path), 3600)
  return rows.flatMap((r, i) => {
    const s = signed?.[i]?.signedUrl
    return s ? [{ key: r.path.split("/").pop()!.replace(/\.[a-z]+$/i, ""), src: s, width: r.width, height: r.height, alt: r.alt ?? "" }] : []
  })
}
