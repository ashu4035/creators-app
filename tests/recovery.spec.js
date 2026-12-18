const { test, expect } = require("@playwright/test");
test("forgot password opens a separate screen and clears login errors", async ({
  page,
}, info) => {
  await page.route("**/api/creator", async (route) => {
    const { action } = route.request().postDataJSON();
    if (action === "lookup") return route.fulfill({ json: { exists: true } });
    if (action === "forgot") return route.fulfill({ json: { ok: true } });
    await route.fulfill({
      status: 401,
      json: { error: "Incorrect password." },
    });
  });
  await page.goto("/?signin=1");
  await page.getByPlaceholder("you@email.com").fill("creator@example.com");
  await page.getByText("Continue with Email").click();
  await page.getByPlaceholder("Enter your password").fill("Incorrect1!");
  await page.getByText("Log In", { exact: true }).click();
  await expect(page.locator("form .error")).toContainText("Incorrect");
  await page.getByText("Forgot password?").click();
  await expect(page.getByText("Reset your password")).toBeVisible();
  await expect(page.locator(".password")).toHaveCount(0);
  await expect(page.locator("form .error")).toHaveCount(0);
  await page
    .getByRole("dialog")
    .screenshot({ path: info.outputPath("reset.png") });
  await page.getByText("Send Reset Link").click();
  await expect(page.getByText("Check your inbox")).toBeVisible();
  await page.goto("/reset#abc");
  await page.getByLabel("New password", { exact: true }).fill("Sample123!");
  await page.getByLabel("Confirm password").fill("Different2!");
  await page.getByText("Save new password").click();
  await expect(page.locator("form .error")).toContainText("do not match");
});
