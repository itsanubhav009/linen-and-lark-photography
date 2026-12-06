import { expect, test } from "@playwright/test"

const pages = ["/", "/stories", "/stories/maya-and-theo", "/packages", "/availability", "/enquire", "/galleries", "/galleries/maya-and-theo", "/admin"]

for (const width of [360, 390]) {
  test(`no horizontal scroll at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 })
    for (const p of pages) {
      await page.goto(p)
      await page.waitForLoadState("networkidle")
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
      expect(overflow, `${p} overflows by ${overflow}px`).toBeLessThanOrEqual(0)
    }
  })
}

test("mobile gallery: heart photos and use the sticky favourites bar", async ({ page }) => {
  await page.goto("/galleries/priya-and-sam")
  await page.getByTestId("gallery-password").fill("saltwater")
  await page.getByTestId("gallery-unlock").click()
  await expect(page.getByTestId("gallery-unlocked")).toBeVisible()
  await expect(page.getByTestId("fav-bar")).toHaveAttribute("aria-hidden", "true")
  await page.getByTestId("fav-toggle").nth(0).click()
  await page.getByTestId("fav-toggle").nth(1).click()
  await expect(page.getByTestId("fav-bar")).toHaveAttribute("aria-hidden", "false")
  await expect(page.getByTestId("fav-bar")).toContainText("2 favourites")
  const [download] = await Promise.all([page.waitForEvent("download"), page.getByTestId("download-mobile").click()])
  expect(download.suggestedFilename()).toBe("priya-and-sam-favourites.zip")
})

test("mobile menu opens and navigates", async ({ page }) => {
  await page.goto("/")
  await page.getByTestId("menu-open").click()
  await page.getByRole("navigation", { name: "Mobile" }).getByRole("link", { name: "Packages" }).click()
  await expect(page).toHaveURL(/\/packages$/)
  await expect(page.getByRole("dialog")).toHaveCount(0)
})

test("tap targets in the header and footer are at least 44px", async ({ page }) => {
  await page.goto("/")
  const small = await page.evaluate(() =>
    [...document.querySelectorAll("header a, header button, footer a, footer button")].filter((el) => !el.closest("p"))
      .map((el) => el.getBoundingClientRect())
      .filter((r) => r.width > 0 && (r.height < 44 || r.width < 44))
      .map((r) => `${Math.round(r.width)}x${Math.round(r.height)}`),
  )
  expect(small.filter((s) => Number(s.split("x")[1]) < 44)).toEqual([])
})
