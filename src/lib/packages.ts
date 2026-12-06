export type PackageId = "elopement" | "the-day" | "whole-story"

export type Package = {
  id: PackageId
  name: string
  price: number
  hours: string
  pitch: string
  best: string
}

export const packages: Package[] = [
  { id: "elopement", name: "Elopement", price: 1450, hours: "Up to 4 hours", pitch: "For registry weddings, small ceremonies and the two of you somewhere wild.", best: "Up to 30 guests" },
  { id: "the-day", name: "The Day", price: 2650, hours: "8 hours", pitch: "Getting ready to first dance. The coverage most couples book.", best: "Most weddings" },
  { id: "whole-story", name: "The Whole Story", price: 3450, hours: "10 hours", pitch: "Two photographers, an engagement shoot and the evening as well.", best: "Big days, two locations" },
]

/** Comparison rows: value per package. `true` = included, `false` = not included, string = detail. */
export const comparison: { label: string; values: Record<PackageId, string | boolean> }[] = [
  { label: "Coverage", values: { elopement: "Up to 4 hours", "the-day": "8 hours", "whole-story": "10 hours" } },
  { label: "Photographers", values: { elopement: "1", "the-day": "1", "whole-story": "2" } },
  { label: "Edited photographs", values: { elopement: "250+", "the-day": "600+", "whole-story": "900+" } },
  { label: "Private online gallery with favourites and downloads", values: { elopement: true, "the-day": true, "whole-story": true } },
  { label: "Planning call and day timeline", values: { elopement: true, "the-day": true, "whole-story": true } },
  { label: "Sneak peek", values: { elopement: "Within 7 days", "the-day": "Within 72 hours", "whole-story": "Within 48 hours" } },
  { label: "Engagement shoot", values: { elopement: false, "the-day": false, "whole-story": true } },
  { label: "Full gallery delivered", values: { elopement: "3 weeks", "the-day": "6 weeks", "whole-story": "5 weeks" } },
  { label: "Travel included", values: { elopement: "50 miles from Bath", "the-day": "100 miles from Bath", "whole-story": "Anywhere in the UK" } },
]

export type AddOnId = "extra-hour" | "second-shooter" | "engagement" | "album" | "film" | "slideshow"
export type AddOn = { id: AddOnId; name: string; price: number; detail: string; notWith?: PackageId[] }

export const addOns: AddOn[] = [
  { id: "extra-hour", name: "Extra hour", price: 225, detail: "Stay for the last dance or start with the night before." },
  { id: "second-shooter", name: "Second photographer", price: 450, detail: "Both sides getting ready, and the guests during portraits.", notWith: ["whole-story"] },
  { id: "engagement", name: "Engagement shoot", price: 395, detail: "An hour somewhere you love, a few months before.", notWith: ["whole-story"] },
  { id: "album", name: "Fine-art album", price: 650, detail: "30 pages, linen cover, designed with you. Printed in the UK." },
  { id: "film", name: "35mm film", price: 320, detail: "Three rolls shot alongside digital, developed and scanned." },
  { id: "slideshow", name: "Next-day slideshow", price: 180, detail: "40 photographs set to music, ready to share the morning after." },
]

export const gbp = (n: number) => new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP", maximumFractionDigits: 0 }).format(n)

export function quote(pkg: PackageId, addons: AddOnId[]) {
  const p = packages.find((x) => x.id === pkg)!
  const valid = addons.filter((a) => !addOns.find((x) => x.id === a)?.notWith?.includes(pkg))
  const extras = valid.reduce((sum, a) => sum + (addOns.find((x) => x.id === a)?.price ?? 0), 0)
  return { base: p.price, extras, total: p.price + extras, addons: valid }
}

export const faqs = [
  { q: "How far ahead should we book?", a: "Most couples book 12 to 18 months ahead for a Saturday between May and September. Weekdays and winter dates are often free at shorter notice. The availability checker shows the diary as it stands." },
  { q: "How do we secure our date?", a: "A 25% retainer and a short contract hold the date. The balance is due a month before the wedding. Dates are held for 7 days after our call, with no obligation." },
  { q: "Do you travel?", a: "Yes. Travel within the radius in each package is included. Beyond that we charge mileage or the train fare, plus a room if the day ends late. We'll quote it before you book." },
  { q: "What happens if it rains?", a: "We plan an indoor fallback for portraits on the planning call. Some of our favourite pictures were taken under umbrellas and in doorways." },
  { q: "How do we get our photographs?", a: "In a private online gallery with its own password. You can heart favourites, download your selection as a zip and share a link with family. Full-resolution downloads are included in every package." },
  { q: "Can we pay in instalments?", a: "Yes. After the retainer, split the balance into monthly payments at no extra cost, as long as it's settled a month before the day." },
]
