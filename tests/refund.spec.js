const { test, expect } = require("@playwright/test");

test("undo restores only the declined request after reload", async ({
  page,
}, info) => {
  await page.goto("/bookings#calls");
  await expect(page.locator(".request .deadline svg")).toHaveCount(2);
  await page.locator(".request").last().getByText("Accept").click();
  await page.getByText("View details").click();
  const panel = page.getByRole("dialog");
  await expect(panel.locator(".detailField svg")).toHaveCount(3);
  await expect(panel.locator(".deadline")).toHaveText("Respond in 22h");
  await expect(panel.getByRole("button", { name: "Accept" })).toBeInViewport();
  await page.screenshot({ path: info.outputPath("details.png") });
  await panel.getByText("Decline", { exact: true }).click();
  await panel.getByText("Decline request", { exact: true }).click();
  const status = page.getByRole("status");
  await expect(status).toHaveCSS("background-color", "rgb(46, 146, 96)");
  await expect(status).toContainText("refunded ₹1,500");
  await page.screenshot({ path: info.outputPath("refund.png") });
  await status.getByText("Undo").click();
  await page.reload();
  await expect(page.locator(".request")).toHaveCount(1);
  await expect(page.locator(".request")).toContainText("Priya Sharma");
  await expect(page.locator(".upcoming")).toContainText("Rohan Mehta");
});
