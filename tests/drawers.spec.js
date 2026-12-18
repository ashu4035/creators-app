const { test, expect } = require("@playwright/test");
test("navigation and request drawers respect motion preferences", async ({
  page,
}, info) => {
  if (info.project.name === "desktop")
    await page.setViewportSize({ width: 796, height: 944 });
  await page.goto("/bookings#calls");
  const details = page.getByText("View details").first();
  await expect(details).toBeVisible();
  const drawer = page.locator("dialog.drawer");
  const nav = page.locator(".dashboard aside");
  for (const reduced of [false, true]) {
    await page.emulateMedia({
      reducedMotion: reduced ? "reduce" : "no-preference",
    });
    await page.locator(".dashboard > .mobile").click();
    await expect(nav).toHaveCSS(
      "transition-duration",
      reduced ? "0s" : "0.24s, 0.24s",
    );
    await nav.locator(".mobile").click();
    await expect(nav).toBeHidden();
    await details.click();
    await expect(drawer).toHaveCSS(
      "animation-name",
      reduced ? "none" : "drawerEnter",
    );
    await drawer.getByLabel("Close").click();
    await expect(drawer).toHaveCount(0);
    await details.click();
    await expect(drawer).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(drawer).toHaveCount(0);
  }
});
