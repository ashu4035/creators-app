const { test, expect } = require("@playwright/test");
test("call reminder follows the ten-minute window across dashboard pages", async ({
  page,
}) => {
  await page.clock.install();
  await page.goto("/bookings#availability");
  await expect(page.getByText("Weekly hours")).toBeVisible();
  await page.clock.fastForward(124 * 60000);
  await expect(page.locator(".reminder")).toHaveCount(0);
  await page.clock.fastForward(60000);
  await expect(page.getByText("STARTS IN 10 MIN")).toBeVisible();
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
});
