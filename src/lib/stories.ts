import { photo } from "./photos"
import type { Photo, Setting } from "./photo-types"
import type { PackageId } from "./packages"

export type Story = {
  slug: string
  couple: string
  title: string
  place: string
  month: string
  setting: Setting
  hero: string
  cover: string
  heroPosition?: string
  intro: string[]
  day: { time: string; caption: string; photo: string }[]
  album: string[]
  facts: { package: PackageId; coverage: string; guests: string; photographers: string; film: boolean }
}

/** Sample stories. Couples, venues and timings are fictional; photographs are Pexels stock (see README). */
export const stories: Story[] = [
  {
    slug: "maya-and-theo",
    couple: "Maya & Theo",
    title: "A white barn and the top field",
    place: "The Cotswolds",
    month: "September",
    setting: "countryside",
    hero: "white-barn-ceremony-benches",
    cover: "dress-on-barn-wall",
    intro: [
      "Maya and Theo wanted a day that felt like a long lunch with everyone they love, so the plan was simple: benches outside the barn, vows read off a folded page, and dinner at one long table inside.",
      "We arrived at half eleven, before the flowers, and stayed until the last of the light went off the top field. No set-piece group shots beyond the one with the grandparents, which they asked for.",
    ],
    day: [
      { time: "11:30", caption: "The dress, waiting by the window", photo: "dress-on-barn-wall" },
      { time: "13:00", caption: "Benches out, aisle swept", photo: "white-barn-ceremony-benches" },
      { time: "14:10", caption: "Vows, read off a folded page", photo: "vows-silhouette-hillside" },
      { time: "15:20", caption: "Three rings on the old barn door", photo: "rings-on-weathered-wood" },
      { time: "17:45", caption: "One long table in the hayloft light", photo: "long-table-wildflowers" },
      { time: "19:30", caption: "The walk across the top field", photo: "couple-field-golden-hour" },
    ],
    album: ["white-barn-ceremony-benches", "dress-on-barn-wall", "vows-silhouette-hillside", "rings-on-weathered-wood", "long-table-wildflowers", "couple-field-golden-hour", "couple-mountain-meadow-walk", "rings-in-palm", "peony-bouquet-in-hand"],
    facts: { package: "the-day", coverage: "8 hours", guests: "92", photographers: "1", film: true },
  },
  {
    slug: "priya-and-sam",
    couple: "Priya & Sam",
    title: "A cove, a canopy and the cliff path",
    place: "South Devon coast",
    month: "June",
    setting: "coastal",
    hero: "couple-clifftop-ocean-haze",
    cover: "beach-ceremony-canopy",
    intro: [
      "Forty guests, a canopy on the sand and a tide table taped to the inside of the planner's folder. Priya and Sam timed the ceremony for low water so there would be beach left for everyone afterwards.",
      "After the confetti they took their shoes off and kept them off. Portraits were a slow walk up the cliff path while the guests had drinks at the top.",
    ],
    day: [
      { time: "12:00", caption: "The arch, before anyone arrived", photo: "beach-arch-ocean" },
      { time: "13:30", caption: "Ceremony under the canopy", photo: "beach-ceremony-canopy" },
      { time: "14:30", caption: "Barefoot, straight after", photo: "barefoot-shoreline-walk" },
      { time: "16:00", caption: "Up the cliff path", photo: "couple-clifftop-sea-walk" },
      { time: "17:15", caption: "The cove from above", photo: "aerial-couple-coastal-rocks" },
      { time: "19:40", caption: "Last light on the rocks", photo: "couple-rocky-shore-surf" },
    ],
    album: ["couple-clifftop-ocean-haze", "beach-arch-ocean", "beach-ceremony-canopy", "barefoot-shoreline-walk", "couple-clifftop-sea-walk", "aerial-couple-coastal-rocks", "couple-rocky-shore-surf", "couple-beach-walk-back", "lace-dress-back-window", "rings-in-palm"],
    facts: { package: "elopement", coverage: "4 hours", guests: "40", photographers: "1", film: false },
  },
  {
    slug: "hannah-and-joel",
    couple: "Hannah & Joel",
    title: "A registry office, then the roof",
    place: "Hackney, London",
    month: "March",
    setting: "city",
    hero: "couple-concrete-wall-walk",
    cover: "couple-town-square-crossing",
    intro: [
      "Twelve minutes at the registry office, then the whole party walked to the pub on the corner. Hannah and Joel asked for black and white from the start: the city in March doesn't need colour to look good.",
      "Supper was in a friend's warehouse studio, and the evening ended on the roof with a borrowed speaker and the last train times on everyone's phones.",
    ],
    day: [
      { time: "11:00", caption: "Signing the register", photo: "signing-the-register-bw" },
      { time: "11:40", caption: "Out onto the street", photo: "couple-holding-hands-street-bw" },
      { time: "12:10", caption: "Crossing to the pub", photo: "couple-crosswalk-back-bw" },
      { time: "12:12", caption: "Lilies and long shadows", photo: "crosswalk-bouquet-shadow-bw" },
      { time: "15:00", caption: "The square, between showers", photo: "couple-town-square-crossing" },
      { time: "18:30", caption: "Supper in the warehouse", photo: "loft-reception-long-table" },
      { time: "20:15", caption: "On the roof", photo: "rooftop-couple-skyline" },
    ],
    album: ["couple-concrete-wall-walk", "signing-the-register-bw", "couple-holding-hands-street-bw", "couple-crosswalk-back-bw", "crosswalk-bouquet-shadow-bw", "couple-town-square-crossing", "loft-reception-long-table", "rooftop-couple-skyline"],
    facts: { package: "elopement", coverage: "4 hours", guests: "26", photographers: "1", film: true },
  },
  {
    slug: "grace-and-oliver",
    couple: "Grace & Oliver",
    title: "Peonies, an old oak and dinner on the lawn",
    place: "Near Wells, Somerset",
    month: "May",
    setting: "garden",
    hero: "garden-ceremony-high-view",
    cover: "couple-garden-path-veil",
    intro: [
      "Grace's family garden, a ceremony on the lower lawn and dinner under the trees. Two of us covered it so we could be with both of them getting ready, then split again for the guests during portraits.",
      "The peonies came from the walled garden that morning. The cake was cut with the last of the sun on it, which was entirely Oliver's timing.",
    ],
    day: [
      { time: "10:30", caption: "Pinning the veil", photo: "veil-pinning-silhouette" },
      { time: "11:15", caption: "The dress in the orchard", photo: "dress-hanging-in-tree" },
      { time: "12:00", caption: "Peonies from the walled garden", photo: "peony-bouquet-in-hand" },
      { time: "13:00", caption: "Chairs under the old oak", photo: "ceremony-chairs-under-tree" },
      { time: "13:30", caption: "Ceremony on the lower lawn", photo: "garden-ceremony-high-view" },
      { time: "15:00", caption: "Down the garden path", photo: "couple-garden-path-veil" },
      { time: "18:00", caption: "Dinner on the lawn", photo: "garden-reception-golden-hour" },
      { time: "19:10", caption: "Cake in the last sun", photo: "cake-table-golden-hour" },
    ],
    album: ["garden-ceremony-high-view", "veil-pinning-silhouette", "dress-hanging-in-tree", "peony-bouquet-in-hand", "ceremony-chairs-under-tree", "couple-garden-path-veil", "bride-among-blossoms", "garden-reception-golden-hour", "cake-table-golden-hour", "lace-dress-back-window"],
    facts: { package: "whole-story", coverage: "10 hours", guests: "130", photographers: "2", film: false },
  },
]

export const getStory = (slug: string) => stories.find((s) => s.slug === slug)
export const storyPhotos = (s: Story): Photo[] => s.album.map(photo)
