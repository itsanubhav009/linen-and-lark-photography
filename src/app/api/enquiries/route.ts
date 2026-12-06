import { z } from "zod"
import { clientIp, limited } from "@/lib/server/rate-limit"
import { supabaseAdmin } from "@/lib/server/supabase"

/**
 * Receives an enquiry. The demo keeps it in the visitor's browser (shown in /admin);
 * with Supabase keys set it is also inserted into the enquiries table.
 */
const schema = z.object({
  id: z.string().regex(/^LL-[A-Z0-9]{4}$/),
  names: z.string().trim().min(2).max(120),
  email: z.email().max(160),
  phone: z.string().max(40).optional().default(""),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).or(z.literal("")),
  dateState: z.string().max(20),
  venue: z.string().trim().min(2).max(200),
  guests: z.string().max(10),
  package: z.enum(["elopement", "the-day", "whole-story"]),
  addons: z.array(z.enum(["extra-hour", "second-shooter", "engagement", "album", "film", "slideshow"])).max(6),
  heardFrom: z.string().max(60),
  message: z.string().max(3000).optional().default(""),
  website: z.string().max(0).optional(), // honeypot
})

export async function POST(req: Request) {
  if (limited(`enquiry:${clientIp(req)}`, 8, 60 * 60_000)) {
    return Response.json({ error: "Too many enquiries from this connection. Try again later or email us." }, { status: 429 })
  }
  const parsed = schema.safeParse(await req.json().catch(() => null))
  if (!parsed.success) return Response.json({ error: "Some details are missing or invalid.", issues: parsed.error.issues.map((i) => i.path.join(".")) }, { status: 400 })
  const e = parsed.data

  const db = await supabaseAdmin()
  if (!db) return Response.json({ ok: true, stored: "browser" })

  const { error } = await db.from("enquiries").insert({
    id: e.id,
    names: e.names,
    email: e.email,
    phone: e.phone || null,
    wedding_date: e.date || null,
    date_state: e.dateState,
    venue: e.venue,
    guests: e.guests,
    package: e.package,
    addons: e.addons,
    heard_from: e.heardFrom,
    message: e.message,
  })
  if (error) {
    console.error("enquiry insert failed", error.message)
    // The visitor's copy is still saved in their browser; don't fail the enquiry.
    return Response.json({ ok: true, stored: "browser", warning: "database unavailable" })
  }
  return Response.json({ ok: true, stored: "supabase" })
}
