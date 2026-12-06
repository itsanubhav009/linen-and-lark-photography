import { createHash, timingSafeEqual } from "node:crypto"
import { z } from "zod"
import { getGallery, galleryAlbum } from "@/lib/galleries"
import { clientIp, limited } from "@/lib/server/rate-limit"
import { supabaseEnabled, unlockRealGallery } from "@/lib/server/supabase"

/**
 * Unlocks a client gallery.
 *  - Supabase keys set: checks the password with Supabase Auth and returns signed storage URLs.
 *  - No keys: checks against the seeded gallery's SHA-256 hash and returns the sample photos.
 */
const body = z.object({ password: z.string().min(1).max(200) })

function matches(password: string, hashHex: string) {
  const a = createHash("sha256").update(password.trim().toLowerCase()).digest()
  const b = Buffer.from(hashHex, "hex")
  return a.length === b.length && timingSafeEqual(a, b)
}

export async function POST(req: Request, ctx: RouteContext<"/api/galleries/[slug]/unlock">) {
  const { slug } = await ctx.params
  if (limited(`unlock:${clientIp(req)}:${slug}`, 10, 10 * 60_000)) {
    return Response.json({ error: "Too many attempts. Wait ten minutes and try again." }, { status: 429 })
  }
  const parsed = body.safeParse(await req.json().catch(() => null))
  if (!parsed.success) return Response.json({ error: "Enter the gallery password." }, { status: 400 })

  if (supabaseEnabled()) {
    const result = await unlockRealGallery(slug, parsed.data.password)
    if (result === "not-found") return Response.json({ error: "We couldn't find that gallery." }, { status: 404 })
    if (result === "wrong-password") return Response.json({ error: "That password doesn't match this gallery." }, { status: 401 })
    return Response.json({ mode: "supabase", photos: result })
  }

  const gallery = getGallery(slug)
  if (!gallery) return Response.json({ error: "We couldn't find that gallery." }, { status: 404 })
  if (!matches(parsed.data.password, gallery.passwordHash)) {
    return Response.json({ error: "That password doesn't match this gallery." }, { status: 401 })
  }
  return Response.json({ mode: "demo", photos: galleryAlbum(gallery) })
}
