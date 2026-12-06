"use client"

import { useState } from "react"
import Link from "next/link"
import { Dialog } from "radix-ui"
import { NavLinks } from "./nav-links"
import { Wordmark } from "./wordmark"
import { studio } from "@/lib/site"

export function MobileMenu({ items }: { items: readonly { href: string; label: string }[] }) {
  const [open, setOpen] = useState(false)
  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger className="inline-flex min-h-11 min-w-11 items-center justify-center gap-2 px-2 text-sm font-medium lg:hidden" data-testid="menu-open">
        <span>Menu</span>
        <svg width="18" height="10" viewBox="0 0 18 10" aria-hidden="true"><path d="M0 1h18M0 9h18" stroke="currentColor" strokeWidth="1.25" /></svg>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-ink/30" />
        <Dialog.Content className="fixed inset-0 z-50 flex flex-col bg-paper data-[state=open]:animate-develop">
          <div className="ll-container flex h-16 items-center justify-between">
            <Wordmark />
            <Dialog.Close className="inline-flex min-h-11 min-w-11 items-center justify-center text-sm font-medium" data-testid="menu-close">Close</Dialog.Close>
          </div>
          <Dialog.Title className="sr-only">Menu</Dialog.Title>
          <Dialog.Description className="sr-only">Site pages</Dialog.Description>
          <nav aria-label="Mobile" className="ll-container mt-6 flex flex-col">
            <NavLinks items={[{ href: "/", label: "Home" }, ...items]} onNavigate={() => setOpen(false)} large />
          </nav>
          <div className="ll-container mt-auto pb-10">
            <Link href="/availability" onClick={() => setOpen(false)} className="ll-btn ll-btn-ink w-full">Check your date</Link>
            <p className="mt-6 text-sm text-muted">{studio.base} · {studio.travel}</p>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
