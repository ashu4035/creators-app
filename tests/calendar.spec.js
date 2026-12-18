const { test, expect } = require("@playwright/test");

test("unavailable days show connected ranges and booked calls", async ({
  page,
}, info) => {
  await page.goto("/bookings#availability");
  await page.getByText("Add unavailable days").click();
  const dialog = page.getByRole("dialog");
  const day = (n) =>
    dialog.getByRole("button", { name: String(n), exact: true });
  const add = dialog.getByRole("button", { name: "Add unavailable days" });
  await expect(day(11)).toBeDisabled();
  await expect(day(15)).toBeDisabled();
  await day(14).click();
  await day(19).click();
  await expect(add).toBeDisabled();
  await day(20).click();
  await expect(dialog.locator(".warning")).toHaveCount(0);
  await day(22).click();
  await expect(dialog.locator(".warning strong")).toHaveText([
    "Ananya Rao",
    "Mamaearth",
  ]);
  await expect(dialog.locator(".note")).toContainText("3 days unavailable");
  await expect(day(21)).toHaveCSS("background-color", "rgb(227, 225, 230)");
  const first = await day(20).boundingBox();
  expect((await day(21).boundingBox()).x).toBeCloseTo(first.x + first.width, 0);
  await dialog.getByRole("textbox").fill("Goa shoot");
  await dialog.evaluate((el) => (el.scrollTop = 0));
  expect(
    await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth),
  ).toBeTruthy();
  await page.screenshot({ path: info.outputPath("days.png") });
  await add.click();
  await expect(page.getByText("Goa shoot")).toBeVisible();
});
