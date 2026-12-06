"use client"

import { useState } from "react"
import { Label } from "radix-ui"
import type { AlbumPhoto } from "@/lib/photo-types"

export function PasswordGate({ slug, couple, onUnlock }: { slug: string; couple: string; onUnlock: (v: { photos: AlbumPhoto[]; mode: "demo" | "supabase" }) => void }) {
  const [password, setPassword] = useState("")
  const [show, setShow] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!password.trim()) {
      setError("Enter the password from your gallery email.")
      return
    }
    setBusy(true)
    setError(null)
    try {
      const res = await fetch(`/api/galleries/${slug}/unlock`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ password }) })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        setError(data.error ?? "Something went wrong. Try again in a moment.")
        return
      }
      onUnlock({ photos: data.photos, mode: data.mode })
    } catch {
      setError("You seem to be offline. Check your connection and try again.")
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={submit} noValidate className="max-w-md border-t border-line py-10" data-testid="password-gate" aria-label={`Unlock ${couple}\u2019s gallery`}>
      <h2 className="font-display text-h3">Enter your password</h2>
      <p className="mt-3 text-ink-2">It&rsquo;s in the email we sent with your gallery link. Once you&rsquo;re in, heart your favourites and download them as a zip.</p>
      <Label.Root htmlFor="gallery-password" className="mt-8 block text-sm font-medium">Gallery password</Label.Root>
      <div className="relative mt-2">
        <input
          id="gallery-password"
          name="password"
          type={show ? "text" : "password"}
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          aria-invalid={!!error}
          aria-describedby={error ? "gallery-error" : undefined}
          className="ll-input pr-20"
          data-testid="gallery-password"
        />
        <button type="button" onClick={() => setShow((s) => !s)} className="absolute inset-y-0 right-0 min-w-16 px-3 text-sm text-ink-2 hover:text-ink" aria-pressed={show}>
          {show ? "Hide" : "Show"}
        </button>
      </div>
      {error && <p id="gallery-error" role="alert" className="mt-2 text-sm text-rust" data-testid="gallery-error">{error}</p>}
      <button type="submit" aria-disabled={busy} className="ll-btn ll-btn-ink mt-6 w-full" data-testid="gallery-unlock">{busy ? "Opening…" : "Open gallery"}</button>
    </form>
  )
}
