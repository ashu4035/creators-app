const { test, expect } = require("@playwright/test");
test("responsive gutters and availability cards", async ({ page }) => {
  await page.goto("/");
  const widths = [375, 542, 768, 1024, 1440];
  for (const width of widths) {
    await page.setViewportSize({ width, height: 800 });
    const box = await page.locator("#image").boundingBox();
    expect(box.x).toBeGreaterThanOrEqual(16);
    expect(Math.abs(width - box.width - 2 * box.x)).toBeLessThan(1);
  }
  await page.clock.install();
  await page.clock.pauseAt(new Date(Date.now() + 30000));
  await page.goto("/bookings#availability");
  const loading = page.getByLabel("Loading dashboard");
  await expect(loading.locator(".day")).toHaveCount(7);
  await expect(loading.locator(".settings .panel")).toHaveCount(3);
  const sizes = [];
  for (const width of widths) {
    await page.setViewportSize({ width, height: 800 });
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(width);
    sizes.push(await loading.locator(".weekly").boundingBox());
  }
  await page.clock.fastForward(800);
  await expect(page.getByText("Weekly hours")).toBeVisible();
  for (const [index, width] of widths.entries()) {
    await page.setViewportSize({ width, height: 800 });
    const box = await page.locator(".weekly").boundingBox();
    expect(box.width).toBe(sizes[index].width);
    expect(box.x).toBe(sizes[index].x);
    expect(Math.abs(box.y - sizes[index].y)).toBeLessThan(3);
  }
});
