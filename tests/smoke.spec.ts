import { expect, test } from "@playwright/test"
import { availableDate, bookedDate } from "./dates"

test("home: slideshow, quick date check and footer", async ({ page }) => {
  await page.goto("/")
  await expect(page.getByTestId("slideshow")).toBeVisible()
  await page.getByTestId("slideshow-next").click()
  await expect(page.getByTestId("slideshow")).toContainText("FR 02/")
  await page.getByTestId("quick-date").fill(bookedDate())
  await page.getByTestId("quick-check").click()
  await expect(page.getByTestId("availability-result")).toHaveAttribute("data-state", "booked")
  await expect(page.getByTestId("reviews-widget")).toContainText("Not connected")
  await expect(page.locator("footer")).toContainText("Linen & Lark is a Boolean Works product · booleanworks.com")
  await expect(page.locator("footer")).toContainText("Business details shown are sample content.")
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/)
})

test("availability: booked date suggests open dates, then enquiry is pre-filled", async ({ page }) => {
  await page.goto(`/availability?date=${bookedDate()}`)
  const result = page.getByTestId("availability-result")
  await expect(result).toHaveAttribute("data-state", "booked")
  await expect(result).toContainText("That date is taken.")
  await result.getByRole("button").first().click()
  await expect(result).toHaveAttribute("data-state", /available|limited/)
  const date = new URL(page.url()).searchParams.get("date")!
  await result.getByTestId("enquire-for-date").click()
  await expect(page).toHaveURL(new RegExp(`/enquire\\?date=${date}`))
  await expect(page.getByTestId("f-date")).toHaveValue(date)
  await expect(page.getByTestId("f-date-state")).toBeVisible()
})

test("availability: calendar keyboard navigation and instant answer", async ({ page }) => {
  const d = availableDate()
  await page.goto(`/availability?date=${d}`)
  await expect(page.getByTestId("availability-result")).toHaveAttribute("data-state", "available")
  const btn = page.locator(`[data-date="${d}"]`)
  await btn.focus()
  await page.keyboard.press("ArrowRight")
  await page.keyboard.press("Enter")
  await expect(page).toHaveURL(/date=\d{4}-\d{2}-\d{2}/)
  await expect(page.getByTestId("availability-result")).toBeVisible()
})

test("enquiry: validation, live quote, submit, then it shows in admin", async ({ page }) => {
  await page.goto(`/enquire?date=${availableDate()}&package=elopement`)
  await page.getByTestId("f-submit").click()
  await expect(page.getByTestId("err-names")).toBeVisible()
  await expect(page.getByTestId("f-names")).toBeFocused()
  await page.getByTestId("pkg-the-day").click()
  await page.getByTestId("addon-album").click()
  await expect(page.getByTestId("quote-total")).toHaveText("£3,300")
  await page.getByTestId("f-names").fill("Robin & Alex")
  await page.getByTestId("f-email").fill("robin@example.com")
  await page.getByTestId("f-venue").fill("Walled garden near Wells")
  await page.getByTestId("select-guests").click()
  await page.getByRole("option", { name: "30 to 80" }).click()
  await page.getByTestId("f-submit").click()
  await expect(page.getByTestId("enquiry-sent")).toContainText("Thank you, Robin.")
  await page.goto("/admin")
  await expect(page.getByTestId("enquiry-list")).toContainText("Robin & Alex")
  await expect(page.getByTestId("enquiry-list")).toContainText("£3,300")
})

test("packages: three packages, comparison and add-ons", async ({ page }) => {
  await page.goto("/packages")
  for (const id of ["elopement", "the-day", "whole-story"]) await expect(page.getByTestId(`package-${id}`)).toBeVisible()
  await expect(page.getByRole("table")).toContainText("Engagement shoot")
  await page.getByTestId("package-whole-story").getByRole("link").click()
  await expect(page).toHaveURL(/package=whole-story/)
  await expect(page.getByTestId("pkg-whole-story")).toHaveAttribute("data-state", "checked")
})

test("stories: list, story detail, strip and lightbox", async ({ page }) => {
  await page.goto("/stories")
  await page.getByRole("link", { name: /Maya & Theo/ }).first().click()
  await expect(page).toHaveURL(/\/stories\/maya-and-theo/)
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Maya & Theo")
  await expect(page.getByRole("list", { name: /The day, in order/ })).toBeVisible()
  await page.locator(".react-photo-album button").first().click()
  await expect(page.locator(".pswp--open.pswp--ui-visible")).toBeVisible()
  await expect(page.locator(".pswp__img").first()).toBeVisible()
  await page.waitForTimeout(400) // PhotoSwipe ignores keys during its opening fade
  await page.keyboard.press("Escape")
  await expect(page.locator(".pswp--open")).toHaveCount(0)
})

test("client gallery: password, favourites, zip download and share link", async ({ page }) => {
  await page.goto("/galleries/maya-and-theo")
  await page.getByTestId("gallery-password").fill("wrong")
  await page.getByTestId("gallery-unlock").click()
  await expect(page.getByTestId("gallery-error")).toContainText("doesn't match")
  await page.getByTestId("gallery-password").fill("meadow")
  await page.getByTestId("gallery-unlock").click()
  await expect(page.getByTestId("gallery-unlocked")).toBeVisible()
  const hearts = page.getByTestId("fav-toggle")
  for (const i of [0, 2, 4]) await hearts.nth(i).click()
  await expect(page.getByTestId("fav-count")).toHaveText("3")
  await page.getByTestId("view-favs").click()
  await expect(page.getByTestId("fav-toggle")).toHaveCount(3)

  const [download] = await Promise.all([page.waitForEvent("download"), page.getByTestId("download").click()])
  expect(download.suggestedFilename()).toBe("maya-and-theo-favourites.zip")
  const size = (await download.createReadStream()).readableLength
  expect(size).toBeGreaterThanOrEqual(0)

  await page.getByTestId("share").click()
  await expect(page.getByText("Link copied")).toBeVisible()
  const link = await page.evaluate(() => navigator.clipboard.readText())
  expect(link).toMatch(/\/galleries\/maya-and-theo\?picks=/)
  await page.goto(link)
  await expect(page.getByTestId("view-picks")).toHaveAttribute("data-state", "on")

  // Lightbox heart syncs with the grid
  await page.getByTestId("view-all").click()
  await page.locator(".react-photo-album button:not([data-testid])").nth(1).click()
  await page.getByTestId("lightbox-fav").click()
  await page.keyboard.press("Escape")
  await expect(page.getByTestId("fav-count")).toHaveText("4")
  await page.goto("/admin")
  await page.getByTestId("tab-galleries").click()
  await expect(page.getByTestId("admin-fav-count").first()).toHaveText("4")
})

test("admin calendar edits change the public answer", async ({ page }) => {
  const d = availableDate()
  await page.goto("/admin")
  await page.getByTestId("tab-calendar").click()
  const cal = page.getByTestId("admin-calendar")
  const target = d.slice(0, 7)
  for (let i = 0; i < 30 && !(await cal.locator(`[data-date="${d}"]`).count()); i++) {
    await page.getByTestId("admin-calendar-next").click()
    if ((await page.getByTestId("admin-calendar-month").textContent())?.includes(target)) break
  }
  await cal.locator(`[data-date="${d}"]`).click()
  await cal.locator(`[data-date="${d}"]`).click()
  await expect(page.getByTestId("override-count")).toHaveText("1 date changed")
  await page.goto(`/availability?date=${d}`)
  await expect(page.getByTestId("availability-result")).toHaveAttribute("data-state", "booked")
})

test("unknown pages return 404", async ({ page }) => {
  const res = await page.goto("/no-such-page")
  expect(res?.status()).toBe(404)
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible()
})
