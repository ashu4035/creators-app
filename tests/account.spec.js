const { test, expect } = require("@playwright/test");
test("account menu opens above the account and supports navigation", async ({
  page,
}) => {
  await page.goto("/bookings#calls");
  await expect(page.locator(".next")).toBeVisible();
  const toggle = page.locator("button.mobile").first();
  if (await toggle.isVisible()) await toggle.click();
  const account = page.getByRole("button", { name: "Account options" });
  await expect(account.locator("svg")).toHaveCount(2);
  await account.click();
  await expect(page.getByText("Sign out")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(account).toBeFocused();
  await account.click();
  await page
    .locator(".accountOptions")
    .getByText("Availability & pricing")
    .click();
  await expect(page.getByText("Weekly hours")).toBeVisible();
});
