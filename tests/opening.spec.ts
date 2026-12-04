import { test, expect } from "@playwright/test";

test("opening starts on the home page without requiring an account", async ({
  page,
}) => {
  await page.goto("/");
  await expect(
    page.getByRole("button", { name: "Escolha um modelo para simular" }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Entrar", exact: true }),
  ).toBeHidden();
  await expect(page).not.toHaveURL(/login/);
});

for (const route of ["login", "home", "map", "charging", "profile"]) {
  test(`phone mockup chrome is absent on ${route}`, async ({ page }) => {
    await page.goto(`/${route}`);
    await expect(page.getByRole("img").first()).toBeVisible();
    await expect(page.getByText("9:41", { exact: true })).toHaveCount(0);
    await expect(page.locator("body")).not.toContainText("9:41");
  });
}
