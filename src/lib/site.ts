/** Sample studio details. Fictional: reserved UK drama number, example.com email, town only. */
export const studio = {
  name: "Linen & Lark",
  tagline: "Wedding photography",
  base: "Bath, Somerset",
  travel: "Across the UK and Europe",
  email: "hello@example.com",
  phoneDisplay: "07700 900418",
  phoneHref: "tel:+447700900418",
  hours: "Replies within one working day",
} as const

export const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://linen-and-lark-photography.vercel.app"

export const nav = [
  { href: "/stories", label: "Stories" },
  { href: "/packages", label: "Packages" },
  { href: "/availability", label: "Availability" },
  { href: "/galleries", label: "Client galleries" },
] as const
