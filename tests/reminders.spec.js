const { test, expect } = require("@playwright/test");
test("dashboard loading keeps the call reminder available", async ({
  page,
}, info) => {
  const now = new Date("2026-10-05T15:50:00Z");
  await page.clock.install({ time: now });
  await page.clock.pauseAt(new Date(now.getTime() + 10000));
  await page.goto("/bookings?call=soon#availability");
  await expect(page.getByLabel("Loading dashboard")).toBeVisible();
  await expect(page.getByText("Open lobby")).toBeEnabled();
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: info.outputPath("loading.png") });
  await page.clock.fastForward(800);
  await expect(page.getByText("Weekly hours")).toBeVisible();
  await page.getByLabel("Close reminder").click();
  await page.getByLabel("Sunday").click();
  await page.getByRole("button", { name: "Pricing", exact: true }).click();
  await expect(page.getByText("Stay on Availability")).toBeVisible();
  await page.screenshot({ path: info.outputPath("switch.png") });
});
test("call reminder follows the ten-minute window across dashboard pages", async ({
  page,
}) => {
  await page.clock.install();
  await page.goto("/bookings#availability");
  await expect(page.getByText("Weekly hours")).toBeVisible();
  await page.clock.fastForward(105 * 60000);
  await expect(page.getByText("STARTS IN 30 MIN")).toBeVisible();
  await expect(page.getByText("Open lobby")).toBeDisabled();
  await page.getByLabel("Close reminder").click();
  await page.clock.fastForward(19 * 60000);
  await expect(page.locator(".reminder")).toHaveCount(0);
  await page.clock.fastForward(60000);
  await expect(page.getByText("STARTS IN 10 MIN")).toBeVisible();
  await expect(page.getByText("Open lobby")).toBeEnabled();
  await page.getByText("Remind me in 5 min").click();
  await page.locator(".availability > .back").click();
  await expect(page.locator(".request .callInitial")).toHaveText(["P", "R"]);
  await expect(page.locator(".upcoming .callInitial")).toHaveText([
    "K",
    "A",
    "M",
  ]);
  const join = page.locator(".next").getByRole("button", { name: "Join call" });
  await expect(join).toBeEnabled();
  await expect(join).toHaveCSS("background-color", "rgb(255, 255, 255)");
  await page.clock.fastForward(2 * 60000);
  await expect(page.getByText("Starts in 8 min")).toBeVisible();
  await page.clock.fastForward(3 * 60000);
  await expect(
    page.locator(".reminder").getByText("STARTS IN 5 MIN"),
  ).toBeVisible();
  await page.clock.fastForward(5 * 60000);
  await expect(page.getByText(/LIVE NOW/)).toBeVisible();
  await page.clock.fastForward(2 * 60000);
  await page.screenshot({
    path: test.info().outputPath("popup.png"),
    fullPage: true,
  });
  await page.getByText("Dismiss").click();
  await expect(page.getByText("Started 2 min ago")).toBeVisible();
  await expect(page.locator(".liveBadge")).toBeVisible();
  const buttons = page.getByRole("button", { name: "Join now" });
  await expect(buttons).toHaveCount(2);
  for (const button of await buttons.all()) {
    await expect(button).toHaveCSS("background-color", "rgb(217, 72, 72)");
  }
  await page.screenshot({
    path: test.info().outputPath("live.png"),
    fullPage: true,
  });
  const card = await page.locator(".ai").boundingBox();
  const icon = await page.locator(".ai button svg").boundingBox();
  expect(icon.x + icon.width).toBeLessThanOrEqual(card.x + card.width - 15);
});
