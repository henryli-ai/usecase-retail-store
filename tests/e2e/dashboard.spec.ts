import { expect, test } from "@playwright/test";

test("dashboard smoke flow", async ({ page }) => {
  await page.goto("/dashboard");
  await expect(page.getByRole("heading", { name: "Taiwan Cable Map" })).toBeVisible();
  await page.goto("/cables/apg");
  await expect(page.getByRole("heading", { name: "Asia Pacific Gateway" })).toBeVisible();
});
