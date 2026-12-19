const { test, expect } = require("@playwright/test");
test("creator receives a guest request and confirms it across sessions", async ({
  page,
  browser,
}) => {
  const guest = await browser.newContext();
  const user = "review" + Date.now(),
    email = user + "@example.com",
    password = "Sample!" + user;
  async function post(context, action, fields = {}) {
    const res = await context.post("/api/creator", {
      data: { action, ...fields },
    });
    expect(res.ok(), await res.text()).toBeTruthy();
    return res.json();
  }
  await post(page.request, "signup", { email, password });
  await post(page.request, "profile", {
    profile: {
      user,
      name: "Example Creator",
      photo:
        "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVQIW2P4//8/AwAI/AL+kdHzkwAAAABJRU5ErkJggg==",
      color: "Purple",
      font: "Geist",
    },
  });
  await page.goto("/bookings#availability");
  await page.getByText("Save availability", { exact: true }).click();
  await expect(page.getByRole("status")).toContainText("Availability saved");
  const fan = await guest.newPage();
  await fan.goto("/book?user=" + user);
  await fan.locator("[name=start]").selectOption({ index: 1 });
  await fan.getByLabel("Your name").fill("Test Guest");
  await fan.getByLabel("Email").fill("fan@example.com");
  await fan.getByText("Request call").click();
  await expect(fan.getByText("Request pending")).toBeVisible();
  await post(page.request, "logout");
  await post(page.request, "login", { email, password });
  await page.goto("/bookings#calls");
  await expect(page.locator(".stats h3")).toHaveText(["0", "1", "0", "1"]);
  await expect(page.locator(".stats strong")).toHaveText(["+0", "+1", "+0", "+1"]);
  await expect(page.locator(".stats span svg")).toHaveCount(4);
  await page.getByRole("button", { name: "Accept", exact: true }).click();
  await expect(page.locator(".upcoming")).toContainText("Test Guest");
  await fan.reload();
  await expect(fan.getByText("Request accepted")).toBeVisible();
  expect(await post(fan.request, "me")).toBeNull();
  await guest.close();
});
