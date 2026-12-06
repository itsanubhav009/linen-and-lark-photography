# Linen & Lark

**A film-editorial website for wedding photographers: an instant date-availability checker, whole wedding days told in order, and private client galleries with favourites, zip downloads and share links.**

**Live:** https://linen-and-lark-photography.vercel.app · **Client gallery demo:** [/galleries/maya-and-theo](https://linen-and-lark-photography.vercel.app/galleries/maya-and-theo) (password `meadow`) · **Admin:** [/admin](https://linen-and-lark-photography.vercel.app/admin)

![Linen & Lark: wedding photography website](screenshots/cover.png)

## What it does

- **Instant date check (signature):** pick a date from a live month grid (arrow keys, PageUp/PageDown) or type one, and get *available*, *limited* (lead photographer only) or *booked* straight away. Booked dates suggest the nearest open dates, and every answer links to an enquiry with the date pre-filled.
- **Client galleries with favourites (signature):** a password per gallery, heart buttons on every photo and inside the PhotoSwipe lightbox, a Favourites view, **download the selection as one zip** (client-zip, in the browser) and a share link that opens on your picks.
- **Wedding stories:** four sample weddings, each with a timed, horizontally scrolling "the day, in order" strip and a masonry album (react-photo-album) with a full-screen lightbox.
- **Packages:** three packages compared side by side, plus add-ons. The enquiry form (Radix primitives) builds a live estimate.
- **Home:** a full-bleed crossfading slideshow with pause control, a quick date check, how booking works and FAQs.
- **Admin:** enquiries with status, galleries with favourite counts and demo passwords, and a diary editor. Click a date to cycle available → limited → booked, and the public checker updates.
- **Honest sample studio:** no testimonials, ratings, logos or awards. The Google reviews widget is shown in its not-connected state; the site is noindex because the business is sample content.

## Screens

| | |
|---|---|
| ![Home](screenshots/desktop-home.png) | ![Availability result](screenshots/desktop-availability.png) |
| ![Wedding story: the day in order](screenshots/desktop-story-day.png) | ![Packages comparison](screenshots/desktop-packages-compare.png) |

| Mobile: home | Mobile: client gallery with favourites | Mobile: availability |
|---|---|---|
| ![Home on mobile](screenshots/mobile-home.png) | ![Client gallery with favourites](screenshots/mobile-gallery.png) | ![Availability result on mobile](screenshots/mobile-availability.png) |

Walkthrough video (mobile): [`screenshots/walkthrough.webm`](screenshots/walkthrough.webm) · [MP4](screenshots/walkthrough.mp4)

## Stack

- **Framework:** Next.js 16 (App Router, Cache Components, partial prefetching), React 19, TypeScript (strict)
- **UI kit:** Radix primitives (Dialog, Tabs, RadioGroup, Checkbox, Select, ToggleGroup, Label), Sonner toasts, Motion (lazy `m` components)
- **Photos:** react-photo-album (masonry, SSR), PhotoSwipe 5 (lightbox with a custom favourite button), client-zip (zip downloads in the browser), `next/image`
- **Design:** custom Tailwind CSS v4 theme: paper, ink and muted olive; Fraunces and Inter via `next/font`; a static film-grain overlay
- **Data and integrations:** zod, Supabase (Storage + Auth for real galleries, Postgres for enquiries) behind an adapter
- **Tooling:** Playwright, ESLint, Vercel

## Architecture

Every public page is prerendered. Content (stories, packages, galleries, photos) is typed data in `src/lib`. The diary is seeded deterministically per date (busier on Saturdays and in peak season, with fixed bookings so answers are stable) and merged with admin overrides kept in the browser, so the checker answers instantly with no network call. Visitor state (enquiries, favourites, diary edits) lives in a small `useSyncExternalStore` store over localStorage, so nothing hydrates differently from the server. Galleries unlock through `/api/galleries/[slug]/unlock`: with no keys it checks a SHA-256 hash of the demo password and returns the sample photos; with Supabase keys it checks the password with Supabase Auth and returns one-hour signed Storage URLs. Enquiries post to `/api/enquiries` (zod, honeypot, rate limit) and are inserted into Supabase when configured.

```mermaid
flowchart LR
  V[Visitor] --> H[Home · Stories · Packages]
  V --> C[Availability checker] --> Seed[(Seeded diary<br/>+ admin overrides)]
  C -->|date pre-filled| E[Enquiry form] -->|POST| EA[/api/enquiries<br/>zod · honeypot · rate limit/]
  EA -->|SUPABASE_*| PG[(Postgres: enquiries)]
  E --> B[(Browser store)] --> A[/admin/]
  V --> G[Client gallery] -->|password| U[/api/galleries/slug/unlock/]
  U -->|no keys| D[Sample photos]
  U -->|SUPABASE_*| SA[Supabase Auth + signed Storage URLs]
  G --> F[Favourites · zip · share link]
  A -->|diary edits| Seed
```

## Run it

```bash
pnpm install
pnpm dev                       # http://localhost:3000
pnpm lint && pnpm typecheck && pnpm build
pnpm start --port 3400 &
pnpm test:e2e                  # Playwright, against :3400
BASE_URL=https://linen-and-lark-photography.vercel.app pnpm test:e2e
BASE_URL=https://linen-and-lark-photography.vercel.app pnpm shots
```

Demo gallery passwords: `meadow` (Maya & Theo) and `saltwater` (Priya & Sam).

## Environment variables

Nothing is required. See `.env.example` and `supabase/schema.sql`.

| Variable | Turns on |
|---|---|
| `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` | Real galleries: password checked with Supabase Auth, photos served as signed URLs from Storage; enquiries saved to Postgres |
| `SUPABASE_GALLERY_BUCKET` | Storage bucket name (default `galleries`) |
| `NEXT_PUBLIC_SITE_URL` | Canonical URL for metadata |

## Lighthouse

Mobile, measured on the live site with Lighthouse 13.7.

| Page | Performance | Accessibility | Best practices | SEO | LCP | CLS |
| --- | --- | --- | --- | --- | --- | --- |
| `/` home | 100 | 100 | 100 | 100 | 1.8 s | 0 |
| `/stories` | 98 | 100 | 100 | 100 | 2.4 s | 0 |
| `/stories/maya-and-theo` | 98 | 100 | 100 | 100 | 2.3 s | 0 |
| `/packages` | 100 | 100 | 100 | 100 | 0.9 s | 0 |
| `/availability` | 100 | 100 | 100 | 100 | 0.9 s | 0 |
| `/galleries/maya-and-theo` | 100 | 100 | 100 | 100 | 1.0 s | 0 |

Measured 6 December 2026.

SEO note: Linen & Lark is a sample business, so every page is `noindex` for all search engines and can never rank as a real photographer. Only the Internet Archive's crawler is allowed, which is why Lighthouse's crawlability check passes.

## Image credits

All photographs are from Pexels contributors under the Pexels licence. They are stock images used as sample portfolio content; the couples, names and stories are fictional.

| Image | Photographer |
|---|---|
| white-barn-ceremony-benches | [Steven Van Elk](https://www.pexels.com/photo/white-willow-farms-barn-in-indiana-in-usa-18032331/) |
| couple-mountain-meadow-walk | [Pavel Danilyuk](https://www.pexels.com/photo/newlyweds-walking-on-grass-while-holding-hands-7178880/) |
| couple-field-golden-hour | [Taylor Thompson](https://www.pexels.com/photo/romantic-couple-in-rural-landscape-at-sunset-34580060/) |
| dress-on-barn-wall | [Rejčl](https://www.pexels.com/photo/wedding-dress-on-hanger-on-wooden-house-wall-12677362/) |
| rings-on-weathered-wood | [Kathrine Birch](https://www.pexels.com/photo/wedding-rings-on-rustic-wooden-surface-36069125/) |
| long-table-wildflowers | [Peter Fazekas](https://www.pexels.com/photo/dinnerware-settings-on-a-long-table-8452759/) |
| vows-silhouette-hillside | [Josh Withers](https://www.pexels.com/photo/couple-make-vows-on-wedding-16625673/) |
| couple-clifftop-ocean-haze | [Josh Withers](https://www.pexels.com/photo/elopement-wedding-on-ocean-shore-in-australia-15898048/) |
| couple-rocky-shore-surf | [Josh Withers](https://www.pexels.com/photo/wedding-couple-standing-together-on-a-rough-coast-16625607/) |
| aerial-couple-coastal-rocks | [Taryn Elliott](https://www.pexels.com/photo/newlywed-on-a-rocky-beach-8204444/) |
| couple-beach-walk-back | [Western Sydney Wedding Photo and Video](https://www.pexels.com/photo/newlyweds-on-the-beach-14704835/) |
| barefoot-shoreline-walk | [Taryn Elliott](https://www.pexels.com/photo/man-and-woman-walking-barefooted-on-seashore-holding-hands-8204447/) |
| beach-ceremony-canopy | [Alexander Mass](https://www.pexels.com/photo/a-bride-and-groom-stand-in-front-of-a-tent-on-the-beach-27442593/) |
| beach-arch-ocean | [Josh Withers](https://www.pexels.com/photo/gorgeous-wedding-arch-on-a-beach-26087998/) |
| couple-clifftop-sea-walk | [Josh Withers](https://www.pexels.com/photo/newlywed-walking-by-sea-16625678/) |
| couple-concrete-wall-walk | [Rickson Bejar](https://www.pexels.com/photo/black-and-white-photo-of-bide-and-groom-holding-hands-and-walking-on-a-sidewalk-15663732/) |
| rooftop-couple-skyline | [Bogdan Bucur](https://www.pexels.com/photo/silhouette-of-newlyweds-standing-on-roof-20265121/) |
| couple-town-square-crossing | [Nazila Azimzada](https://www.pexels.com/photo/bride-and-groom-on-town-square-14791747/) |
| loft-reception-long-table | [Alina T](https://www.pexels.com/photo/tablescaping-at-a-wedding-reception-11434576/) |
| couple-crosswalk-back-bw | [Efrem Efre](https://www.pexels.com/photo/wedding-couple-in-front-of-pedestrian-crossing-in-black-and-white-18729923/) |
| couple-holding-hands-street-bw | [Hanna Auramenka](https://www.pexels.com/photo/grayscale-photo-of-a-romantic-couple-holding-hands-together-8693624/) |
| crosswalk-bouquet-shadow-bw | [Alexander Mass](https://www.pexels.com/photo/romantic-black-and-white-wedding-crosswalk-moment-29483977/) |
| signing-the-register-bw | [Graziele Rosa](https://www.pexels.com/photo/a-woman-filling-in-documents-14646107/) |
| garden-ceremony-high-view | [Tolga Aslantürk](https://www.pexels.com/photo/high-angle-view-of-a-garden-prepared-for-a-wedding-ceremony-10997901/) |
| ceremony-chairs-under-tree | [Alexander Mass](https://www.pexels.com/photo/outdoor-wedding-ceremony-setup-under-tree-36723064/) |
| couple-garden-path-veil | [Juliano Astc](https://www.pexels.com/photo/photo-of-newlyweds-walking-13895153/) |
| bride-among-blossoms | [Leeloo The First](https://www.pexels.com/photo/back-view-of-a-woman-in-a-white-dress-posing-in-a-garden-4541956/) |
| dress-hanging-in-tree | [Feyza Simsek](https://www.pexels.com/photo/white-dress-on-cloth-hang-on-tree-18746998/) |
| garden-reception-golden-hour | [Agung Pandit Wiguna](https://www.pexels.com/photo/reception-outdoors-2788488/) |
| cake-table-golden-hour | [Jonathan Borba](https://www.pexels.com/photo/wedding-cake-on-table-19870076/) |
| rings-in-palm | [Doğukan Benli](https://www.pexels.com/photo/wedding-bands-3094345/) |
| lace-dress-back-window | [Abbey Chapman](https://www.pexels.com/photo/back-view-of-a-woman-wearing-lace-dress-11729681/) |
| veil-pinning-silhouette | [Josh Withers](https://www.pexels.com/photo/silhouette-of-woman-pinning-bridal-veil-26975881/) |
| peony-bouquet-in-hand | [Maria Orlova](https://www.pexels.com/photo/crop-bride-with-blooming-peony-bouquet-on-wedding-day-4969982/) |

Linen & Lark, its stories, packages, prices and contact details are sample content. No staff are pictured.

---

Built by Boolean Works — [booleanworks.com](https://booleanworks.com) — available for projects like this.
