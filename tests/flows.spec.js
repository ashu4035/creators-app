const { test, expect } = require("@playwright/test");
test.beforeEach(async ({ page }) => {
  page.setDefaultTimeout(4000);
  page.setDefaultNavigationTimeout(15000);
});
async function fits(page) {
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth - innerWidth,
    ),
  ).toBeLessThanOrEqual(0);
}
test("new account through website preview", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Sign In", exact: true }).click();
  await fits(page);
  await page
    .getByLabel("Email", { exact: true })
    .fill("new.creator" + Date.now() + "@example.com");
  await page.getByText("Continue with Email").click();
  await page.getByPlaceholder("Create a password").fill("Creator@1");
  await page.getByText("Create Account").click();
  await page.getByPlaceholder("First name").fill("Aanya");
  await page.getByPlaceholder("Last name").fill("Kapoor");
  await page.getByPlaceholder("Choose a username").fill("aanya" + Date.now());
  await page.locator("input[type=file]").setInputFiles("public/cover.jpg");
  await page.getByLabel("Zoom").fill("1.75");
  await page.screenshot({ path: test.info().outputPath("crop.png") });
  await page.getByText("Save Photo").click();
  await page.getByText("Continue", { exact: true }).click();
  await expect(page.getByText("Subscribe", { exact: true })).toHaveCount(2);
  await expect(page.locator(".cover")).toHaveCSS("width", "211px");
  await page.screenshot({
    path: test.info().outputPath("preview.png"),
    fullPage: true,
  });
  await page.getByText("Members Only").click();
  await expect(page.locator(".gallery")).toHaveCount(0);
  await page.getByText("All", { exact: true }).click();
  const badge = page.getByText("UPCOMING EVENT", { exact: true });
  for (const color of ["Purple", "Charcoal", "Red", "Orange"]) {
    await page.getByText(color, { exact: true }).click();
    await expect(badge).toHaveCSS("color", "rgb(255, 255, 255)");
    await expect(badge).toHaveCSS("font-size", "6.04px");
    await expect(badge).toHaveCSS("font-weight", "600");
    await expect(badge).toHaveCSS("height", "13.5px");
  }
  await fits(page);
  const complete = page.getByRole("button", {
    name: "Complete Building the Website",
  });
  let rejectSave;
  const pending = new Promise((resolve) => {
    rejectSave = resolve;
  });
  await page.route(
    "**/api/creator",
    async (route) => {
      await pending;
      await route.abort();
    },
    { times: 1 },
  );
  await complete.click();
  await expect(page.getByText("Saving website…")).toBeVisible();
  rejectSave();
  await expect(page.getByText(/Check your connection/)).toBeVisible();
  await complete.click();
  await expect(page).toHaveURL(/\/bookings/);
  const saved = await page.request.post("/api/creator", {
    data: { action: "me" },
  });
  expect((await saved.json()).profile).toMatchObject({
    name: "Aanya Kapoor",
    color: "Orange",
  });
  await page.goto("/profile");
  await page.getByText("Skip to Dashboard").click();
  await expect(page.getByText("Set up bookings")).toBeVisible();
});
test("OTP validation", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Sign In", exact: true }).click();
  await page.getByText("Use Mobile Number").click();
  await page.getByPlaceholder("+91 00000 00000").fill("9876543210");
  await page.getByText("Send Code").click();
  const code = page.getByLabel("Verification code");
  await code.fill("000000");
  await page.getByText("Verify").click();
  await expect(page.locator("form [role=alert]")).toBeVisible();
  await code.fill("482916");
  await page.getByText("Verify").click();
  await expect(page.getByText("Complete your profile")).toBeVisible();
});
test("setup, edit, copy, guard changes, save and decline", async ({ page }) => {
  const click = (text) => page.getByText(text, { exact: true }).first().click();
  await page.goto("/bookings");
  await fits(page);
  await click("Set up bookings");
  await page.getByLabel("Add hours for Monday").click();
  await page.getByLabel("Confirm hours").click();
  await fits(page);
  await page.locator(".copy").first().click();
  await page.getByRole("dialog").getByText("Tuesday").click();
  await click("Copy to Tuesday");
  await click("Pricing");
  await click("Stay on Availability");
  await click("Add unavailable days");
  await click("20");
  await click("22");
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Add unavailable days" })
    .click();
  await click("Save availability");
  await expect(page.getByText("Saving…")).toBeVisible();
  await expect(page.getByRole("status")).toContainText("Availability saved");
  await page.locator(".availability > .back").click();
  await click("View details");
  await page.getByRole("dialog").getByText("Decline", { exact: true }).click();
  await click("Decline request");
  await expect(page.getByRole("status")).toContainText("refunded");
  await fits(page);
  await click("Accept");
  await page.reload();
  await expect(page.getByText("No pending requests.")).toBeVisible();
});

test("existing login, failed password and recovery loop", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Sign In", exact: true }).click();
  await page.getByPlaceholder("you@email.com").fill("aanya@example.com");
  const click = (text) =>
    page.getByRole("button", { name: text, exact: true }).click();
  await click("Continue with Email");
  await page.getByPlaceholder("Enter your password").fill("wrong");
  await click("Log In");
  await expect(page.getByText(/Incorrect password/)).toBeVisible();
  await click("Forgot password?");
  await click("Resend link");
  await click("Send Reset Link");
  await click("Back to Log In");
  await page.getByPlaceholder("Enter your password").fill("Creator@1");
  await click("Log In");
  await expect(page.getByText("Complete your profile")).toBeVisible();
});
test("booking links and layouts", async ({ page }, info) => {
  for (const [name, url, content] of [
    ["landing", "/", "Join as a Creator"],
    ["intro", "/bookings", "Set up bookings"],
    ["hours", "/bookings#availability", "Weekly hours"],
    ["calls", "/bookings#calls", "Priya Sharma"],
  ]) {
    await page.goto(url);
    await expect(
      page.getByText(content, { exact: true }).first(),
    ).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    await fits(page);
    await page.screenshot({
      path: info.outputPath(name + ".png"),
      fullPage: true,
    });
  }
});
test("imminent call reminder and live join", async ({ page }) => {
  for (const [mode, action] of [
    ["soon", "Open lobby"],
    ["live", "Join now"],
  ]) {
    await page.goto("/bookings?call=" + mode + "#calls");
    await page.locator(".reminder").getByText(action).click();
    await expect(page.getByText(/Demo lobby/)).toBeVisible();
    await page.getByText("Leave lobby").click();
    await fits(page);
  }
});
test("time menus show occupied and selected hours and support keyboard input", async ({
  page,
}, info) => {
  await page.goto("/bookings#availability");
  await page.getByLabel("Add hours for Monday").click();
  const start = page.getByRole("button", { name: "Start time" });
  await start.click();
  const list = page.getByRole("listbox");
  await expect(list.getByRole("option", { name: /^6:00 PM/ })).toBeDisabled();
  await expect(list.getByRole("option", { selected: true })).toHaveText(
    "7:00 PM",
  );
  await page.screenshot({ path: info.outputPath("time.png") });
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  await expect(start).toHaveText("7:30 PM");
  await page.getByRole("button", { name: "End time" }).click();
  await page.keyboard.press("Escape");
  await expect(list).toHaveCount(0);
  await page.getByLabel("Confirm hours").click();
  await page.locator(".copy").first().click();
  const dialog = page.getByRole("dialog");
  for (const d of ["Tuesday", "Wednesday", "Thursday", "Friday"])
    await dialog.getByText(d, { exact: true }).click();
  await expect(dialog.getByText("Copy to 4 days")).toBeVisible();
  await page.screenshot({ path: info.outputPath("copy.png") });
  await page.getByText("Weekly hours").click();
  await expect(dialog).toHaveCount(0);
});

test("landing opens and dismisses sign-in", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page.getByText("Join as a Creator").click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
});

test("protect unfinished hours when leaving or changing tabs", async ({
  page,
}) => {
  await page.goto("/bookings#availability");
  const back = page.locator(".availability > .back");
  const add = page.getByLabel("Add hours for Wednesday");
  await add.click();
  const slot = await page.locator(".day").nth(2).locator(".slot").boundingBox();
  const editor = await page.locator(".editor").boundingBox();
  expect(editor.y).toBeGreaterThan(slot.y + slot.height);
  await back.click();
  await page.getByText("Keep editing").click();
  await page.getByRole("button", { name: "Pricing", exact: true }).click();
  await page.getByRole("dialog").getByText("Save availability").click();
  await expect(page.getByText(/Video · 30 min/).first()).toBeVisible();
  await page.getByRole("button", { name: "Availability", exact: true }).click();
  await expect(page.locator(".day").nth(2).locator(".slot.add")).toBeVisible();
  await expect(
    page.locator(".day").nth(2).locator(".slot:not(.add)"),
  ).toHaveCount(2);
  await page.getByLabel("Sunday").click();
  await back.click();
  await page.getByText("Discard").click();
  await expect(page.getByText("Manage availability & Pricing")).toBeVisible();
});
