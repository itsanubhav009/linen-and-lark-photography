import type { Metadata, Viewport } from "next"
import { Fraunces, Inter } from "next/font/google"
import { SiteHeader } from "@/components/site/header"
import { SiteFooter } from "@/components/site/footer"
import { Toasts } from "@/components/site/toasts"
import { siteUrl } from "@/lib/site"
import "./globals.css"

const fraunces = Fraunces({ variable: "--font-fraunces", subsets: ["latin"], axes: ["opsz", "SOFT"], style: ["normal", "italic"], display: "swap" })
const inter = Inter({ variable: "--font-inter", subsets: ["latin"], display: "swap" })

const title = "Linen & Lark · Wedding photography"
const description = "Honest, film-toned wedding photography from Bath. Check your date, compare packages and see whole wedding days told in order."

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: title, template: "%s · Linen & Lark" },
  description,
  applicationName: "Linen & Lark",
  // Sample business: noindex for every search engine so it never ranks as a real photographer.
  // Only the Internet Archive's bot may archive it.
  robots: { index: false, follow: false, googleBot: { index: false, follow: false } },
  other: { "archive.org_bot": "index, follow" },
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: "Linen & Lark",
    title,
    description,
    locale: "en_GB",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "Linen & Lark wedding photography website" }],
  },
  icons: { icon: "/icon.svg" },
}

export const viewport: Viewport = { themeColor: "#f7f5f0" }

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-GB" className={`${fraunces.variable} ${inter.variable} antialiased`}>
      <body className="flex min-h-dvh flex-col text-ink">
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:bg-ink focus:px-4 focus:py-3 focus:text-paper">Skip to content</a>
        <SiteHeader />
        <main id="main" className="flex-1">{children}</main>
        <SiteFooter />
        <Toasts />
        <div className="ll-grain" aria-hidden="true" />
      </body>
    </html>
  )
}
