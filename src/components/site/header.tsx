import Link from "next/link"
import { nav } from "@/lib/site"
import { Wordmark } from "./wordmark"
import { MobileMenu } from "./mobile-menu"
import { NavLinks } from "./nav-links"

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-paper">
      <div className="ll-container flex h-16 items-center justify-between gap-6 md:h-[4.5rem]">
        <Link href="/" className="-mx-2 flex min-h-11 items-center px-2" aria-label="Linen & Lark, home">
          <Wordmark />
        </Link>
        <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
          <NavLinks items={nav} />
        </nav>
        <div className="flex items-center gap-2">
          <Link href="/availability" className="ll-btn ll-btn-ink hidden min-h-11 px-5 text-sm sm:inline-flex">Check your date</Link>
          <MobileMenu items={nav} />
        </div>
      </div>
    </header>
  )
}
