/**
 * Screenshots, walkthrough video and cover images.
 *   BASE_URL=https://linen-and-lark-photography.vercel.app pnpm shots
 *   pnpm shots compose   (re-compose covers from existing screenshots)
 */
import { chromium, type Browser, type Page } from "@playwright/test"
import { mkdir, readdir, rename, rm, copyFile } from "node:fs/promises"
import path from "node:path"
import { pathToFileURL } from "node:url"
import { execFileSync } from "node:child_process"
import { addDays, seededStatus } from "../src/lib/calendar"

const BASE = process.env.BASE_URL ?? "http://localhost:3400"
const ROOT = process.cwd()
const OUT = path.join(ROOT, "screenshots")
const UPWORK = path.join(ROOT, "upwork")

const year = new Date().getFullYear() + 1
const BOOKED = `${year}-07-04`
const LIMITED = `${year}-06-27`
const AVAILABLE = (() => {
  let d = `${year}-05-14`
  while (seededStatus(d) !== "available") d = addDays(d, 1)
  return d
})()

async function go(page: Page, url: string) {
  for (let i = 1; ; i++) {
    try {
      await page.goto("about:blank")
      await page.goto(url, { waitUntil: "domcontentloaded", timeout: 60_000 })
      return
    } catch (e) {
      if (i >= 3) throw e
      await page.waitForTimeout(1500)
    }
  }
}
async function prep(page: Page, scroll = true) {
  await page.waitForLoadState("networkidle", { timeout: 60_000 }).catch(() => {})
  await page.addStyleTag({ content: "nextjs-portal,[data-sonner-toaster]{display:none!important} *{caret-color:transparent!important}" })
  await page.evaluate(() => document.fonts.ready)
  if (scroll) {
    await page.evaluate(async () => {
      for (let y = 0; y < document.body.scrollHeight; y += window.innerHeight) {
        window.scrollTo(0, y)
        await new Promise((r) => setTimeout(r, 140))
      }
      window.scrollTo(0, 0)
    })
    await page.waitForLoadState("networkidle").catch(() => {})
  }
  await page.waitForTimeout(600)
}
const shot = async (page: Page, name: string, full = false) => {
  if (full) await page.addStyleTag({ content: ".ll-grain{display:none!important}" })
  await page.screenshot({ path: path.join(OUT, `${name}.png`), fullPage: full })
  console.log("  ✓", name)
}
const scrollTo = async (page: Page, selector: string, offset = 100) => {
  await page.locator(selector).first().evaluate((el, o) => window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - o), offset)
  await page.waitForTimeout(700)
}
async function unlock(page: Page, slug: string, password: string, favs: number[]) {
  await go(page, `${BASE}/galleries/${slug}`)
  await prep(page, false)
  await page.getByTestId("gallery-password").fill(password)
  await page.getByTestId("gallery-unlock").click()
  await page.getByTestId("gallery-unlocked").waitFor()
  for (const i of favs) await page.getByTestId("fav-toggle").nth(i).click()
  await prep(page)
}

async function desktop(browser: Browser) {
  console.log("desktop")
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2, reducedMotion: "reduce" })
  const page = await ctx.newPage()
  for (const [name, url] of [
    ["desktop-home", "/"],
    ["desktop-stories", "/stories"],
    ["desktop-story", "/stories/maya-and-theo"],
    ["desktop-packages", "/packages"],
    ["desktop-availability", `/availability?date=${BOOKED}`],
    ["desktop-availability-open", `/availability?date=${LIMITED}`],
    ["desktop-galleries", "/galleries"],
  ] as const) {
    await go(page, BASE + url)
    await prep(page)
    await shot(page, name)
    if (name === "desktop-home") await shot(page, "desktop-home-full", true)
  }
  await go(page, BASE + "/stories/maya-and-theo")
  await prep(page)
  await scrollTo(page, "#day-h", 120)
  await shot(page, "desktop-story-day")
  await scrollTo(page, "#album-h", 110)
  await shot(page, "desktop-story-album")

  await go(page, BASE + "/packages")
  await prep(page)
  await scrollTo(page, "#pk-compare", 90)
  await shot(page, "desktop-packages-compare")

  // Detail for Dribbble: a narrower viewport gives a squarer crop of the checker.
  const narrow = await browser.newContext({ viewport: { width: 1120, height: 900 }, deviceScaleFactor: 2, reducedMotion: "reduce" })
  const np = await narrow.newPage()
  await go(np, `${BASE}/availability?date=${BOOKED}`)
  await prep(np)
  await np.locator("section[aria-label='Availability checker']").screenshot({ path: path.join(OUT, "detail-availability.png") })
  await narrow.close()
  console.log("  ✓ detail-availability")

  await go(page, `${BASE}/enquire?date=${AVAILABLE}&package=the-day&addons=album,film`)
  await prep(page, false)
  await page.getByTestId("f-names").fill("Ellie & Marcus")
  await page.getByTestId("f-email").fill("ellie@example.com")
  await page.getByTestId("f-venue").fill("A barn near Frome")
  await page.evaluate(() => window.scrollTo(0, 330))
  await page.waitForTimeout(400)
  await shot(page, "desktop-enquire")

  await unlock(page, "maya-and-theo", "meadow", [0, 3, 4, 7])
  await page.evaluate(() => window.scrollTo(0, 160))
  await page.waitForTimeout(500)
  await shot(page, "desktop-gallery")

  await go(page, BASE + "/admin")
  await prep(page)
  await shot(page, "desktop-admin")
  await page.getByTestId("tab-calendar").click()
  const cal = page.getByTestId("admin-calendar")
  await cal.locator("[data-state='available']").nth(3).click()
  await page.waitForTimeout(400)
  await shot(page, "desktop-admin-calendar")
  await ctx.close()
}

async function mobile(browser: Browser) {
  console.log("mobile")
  const ctx = await browser.newContext({
    viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, reducedMotion: "reduce",
    userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1",
  })
  const page = await ctx.newPage()
  for (const [name, url] of [
    ["mobile-home", "/"],
    ["mobile-story", "/stories/priya-and-sam"],
    ["mobile-packages", "/packages"],
  ] as const) {
    await go(page, BASE + url)
    await prep(page)
    await shot(page, name)
  }
  await go(page, BASE + "/stories/priya-and-sam")
  await prep(page)
  await scrollTo(page, "#day-h", 90)
  await shot(page, "mobile-story-day")

  await go(page, `${BASE}/availability?date=${BOOKED}`)
  await prep(page)
  await scrollTo(page, "[data-testid='availability-result']", 100)
  await shot(page, "mobile-availability")
  await go(page, `${BASE}/availability?date=${LIMITED}`)
  await prep(page)
  await scrollTo(page, "[data-testid='calendar']", 90)
  await shot(page, "mobile-calendar")

  await go(page, `${BASE}/galleries/priya-and-sam`)
  await prep(page, false)
  await page.getByTestId("gallery-password").fill("saltwater")
  await shot(page, "mobile-gallery-gate")
  await page.getByTestId("gallery-unlock").click()
  await page.getByTestId("gallery-unlocked").waitFor()
  for (const i of [0, 3, 4]) await page.getByTestId("fav-toggle").nth(i).tap()
  await prep(page)
  await page.evaluate(() => window.scrollTo(0, 150))
  await page.waitForTimeout(600)
  await shot(page, "mobile-gallery")
  await page.getByTestId("view-favs").tap()
  await page.waitForTimeout(600)
  await shot(page, "mobile-gallery-favourites")
  await ctx.close()
}

async function video(browser: Browser) {
  console.log("video")
  // Warm the pages and the unlock function so the recording shows the app, not cold starts.
  for (const u of ["/", `/availability?date=${BOOKED}`, "/enquire", "/galleries/priya-and-sam"]) await fetch(BASE + u).catch(() => {})
  await fetch(`${BASE}/api/galleries/priya-and-sam/unlock`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ password: "saltwater" }) }).catch(() => {})
  const open = (page: Page, url: string) => page.goto(url, { waitUntil: "load", timeout: 60_000 })
  const dir = path.join(OUT, "_video")
  await rm(dir, { recursive: true, force: true })
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, recordVideo: { dir, size: { width: 780, height: 1688 } } })
  const page = await ctx.newPage()
  const pause = (ms: number) => page.waitForTimeout(ms)
  const smooth = (y: number) => page.evaluate((top) => window.scrollTo({ top, behavior: "smooth" }), y)
  await open(page, BASE + "/")
  await pause(2400)
  await page.getByTestId("slideshow-next").tap()
  await pause(1800)
  await smooth(1150)
  await pause(1600)
  await open(page, `${BASE}/availability?date=${BOOKED}`)
  await pause(1200)
  await scrollTo(page, "[data-testid='availability-result']", 100)
  await pause(1700)
  await page.getByTestId("availability-result").getByRole("button").nth(1).tap()
  await pause(1600)
  await page.getByTestId("enquire-for-date").tap()
  await page.waitForURL(/\/enquire/)
  await pause(1300)
  await smooth(520)
  await pause(1300)
  await open(page, `${BASE}/galleries/priya-and-sam`)
  await pause(700)
  await page.getByTestId("gallery-password").pressSequentially("saltwater", { delay: 70 })
  await page.getByTestId("gallery-unlock").tap()
  await page.getByTestId("gallery-unlocked").waitFor()
  await pause(1000)
  for (const i of [0, 3, 4]) {
    await page.getByTestId("fav-toggle").nth(i).tap()
    await pause(500)
  }
  await pause(900)
  await page.getByTestId("view-favs").tap()
  await pause(2000)
  await ctx.close()
  const file = (await readdir(dir)).find((f) => f.endsWith(".webm"))
  if (file) await rename(path.join(dir, file), path.join(OUT, "walkthrough.webm"))
  await rm(dir, { recursive: true, force: true })
  console.log("  ✓ walkthrough.webm")
  fitVideo(path.join(OUT, "walkthrough.webm"), 28)
  try {
    execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", path.join(OUT, "walkthrough.webm"), "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "20", "-movflags", "+faststart", path.join(OUT, "walkthrough.mp4")])
    console.log("  ✓ walkthrough.mp4")
  } catch {
    console.log("  - ffmpeg not found, skipped mp4")
  }
}

/** Live network time can push the recording past 30s; speed it up evenly to fit. */
function fitVideo(file: string, maxSeconds: number) {
  try {
    const d = Number(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", file]).toString().trim())
    if (!(d > maxSeconds)) return
    const tmp = file.replace(/\.webm$/, ".fit.webm")
    execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", file, "-filter:v", `setpts=PTS*${(maxSeconds / d).toFixed(4)}`, "-an", "-c:v", "libvpx-vp9", "-b:v", "0", "-crf", "34", "-row-mt", "1", tmp])
    execFileSync("mv", [tmp, file])
    console.log(`  ✓ walkthrough sped up ${d.toFixed(1)}s → ${maxSeconds}s`)
  } catch {
    console.log("  - ffmpeg/ffprobe not found, video length not adjusted")
  }
}

async function compose(browser: Browser) {
  console.log("compose")
  const html = pathToFileURL(path.join(ROOT, "scripts", "cover.html")).href
  const jobs: { mode: string; out: string; w: number; h: number; q?: Record<string, string> }[] = [
    { mode: "cover", out: path.join(OUT, "cover.png"), w: 1600, h: 1200 },
    { mode: "fiverr", out: path.join(OUT, "fiverr.png"), w: 1280, h: 769 },
    { mode: "og", out: path.join(ROOT, "public", "og.png"), w: 1200, h: 630 },
    { mode: "dribbble", out: path.join(OUT, "dribbble.png"), w: 1600, h: 1200 },
    { mode: "frame", out: path.join(UPWORK, "02-availability.png"), w: 1600, h: 1200, q: { shot: "desktop-availability", code: "02", title: "Is the date free? Answered instantly", sub: "Pick a date: available, limited or booked, with open dates nearby and a pre-filled enquiry." } },
    { mode: "phones", out: path.join(UPWORK, "03-client-gallery.png"), w: 1600, h: 1200, q: { shots: "mobile-gallery-gate,mobile-gallery,mobile-gallery-favourites", code: "03", title: "Private galleries with favourites", sub: "Password per gallery, heart photos, download the selection as a zip, share a link." } },
    { mode: "frame", out: path.join(UPWORK, "04-wedding-story.png"), w: 1600, h: 1200, q: { shot: "desktop-story-day", code: "04", title: "Whole days, told in order", sub: "Story pages with a timed, horizontally scrolling strip and a masonry album with a lightbox." } },
    { mode: "frame", out: path.join(UPWORK, "05-packages.png"), w: 1600, h: 1200, q: { shot: "desktop-packages-compare", code: "05", title: "Packages, compared side by side", sub: "Three packages and add-ons; the enquiry form builds a live estimate." } },
    { mode: "frame", out: path.join(UPWORK, "06-admin-diary.png"), w: 1600, h: 1200, q: { shot: "desktop-admin-calendar", code: "06", title: "Edit the diary, see it live", sub: "Admin for enquiries, galleries and the calendar that powers the date checker." } },
  ]
  for (const j of jobs) {
    const ctx = await browser.newContext({ viewport: { width: j.w, height: j.h }, deviceScaleFactor: 1 })
    const page = await ctx.newPage()
    await page.goto(`${html}?${new URLSearchParams({ mode: j.mode, ...(j.q ?? {}) })}`)
    await page.evaluate(() => document.fonts.ready)
    await page.waitForFunction(() => [...document.images].every((i) => i.complete))
    await page.waitForTimeout(400)
    await page.screenshot({ path: j.out })
    await ctx.close()
    console.log("  ✓", path.relative(ROOT, j.out))
  }
  await copyFile(path.join(OUT, "cover.png"), path.join(UPWORK, "01-cover.png"))
}

async function main() {
  const only = process.argv[2]
  const browser = await chromium.launch()
  await mkdir(OUT, { recursive: true })
  await mkdir(UPWORK, { recursive: true })
  if (!only || only === "screens") {
    await desktop(browser)
    await mobile(browser)
  }
  if (!only || only === "video") await video(browser)
  if (!only || only === "compose") await compose(browser)
  await browser.close()
}
main().catch((e) => {
  console.error(e)
  process.exit(1)
})
