"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"

export function NavLinks({ items, onNavigate, large = false }: { items: readonly { href: string; label: string }[]; onNavigate?: () => void; large?: boolean }) {
  const path = usePathname()
  return items.map((item) => {
    const active = path === item.href || path.startsWith(item.href + "/")
    return (
      <Link
        key={item.href}
        href={item.href}
        onClick={onNavigate}
        aria-current={active ? "page" : undefined}
        className={
          large
            ? `flex min-h-14 items-center border-b border-line font-display text-[2rem] ${active ? "italic text-olive-ink" : ""}`
            : `relative inline-flex min-h-11 items-center px-3 text-[0.9375rem] text-ink-2 transition-colors hover:text-ink ${active ? "text-ink after:absolute after:inset-x-3 after:bottom-2 after:h-px after:bg-ink" : ""}`
        }
      >
        {item.label}
      </Link>
    )
  })
}
