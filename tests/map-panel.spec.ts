import { test, expect } from "@playwright/test";
import { seedDriver, seedAccount } from "./fixtures";

test.beforeEach(async ({ page }) => {
  await seedAccount(page);
});

for (const touch of [false, true]) {
  test(`station panel snaps with ${touch ? "touch" : "mouse"} and preserves station selection`, async ({
    browser,
  }) => {
    const context = await browser.newContext({
      viewport: { width: 402, height: 874 },
      hasTouch: touch,
    });
    const page = await context.newPage();
    await seedDriver(page);
    await page.goto("http://localhost:8081/home");
    await page.getByRole("button", { name: "Recarregar meu veículo" }).click();
    const panel = page.getByTestId("station-panel");
    await expect(panel).toBeVisible();
    await expect
      .poll(async () => (await panel.boundingBox())!.height)
      .toBeGreaterThan(340);
    const drag = async (delta: number) => {
      const box = (await page
        .getByTestId("station-panel-handle")
        .boundingBox())!;
      const x = box.x + box.width / 2;
      const y = box.y + box.height / 2;
      if (touch) {
        const client = await context.newCDPSession(page);
        await client.send("Input.dispatchTouchEvent", {
          type: "touchStart",
          touchPoints: [{ x, y }],
        });
        for (let step = 1; step <= 15; step++) {
          await client.send("Input.dispatchTouchEvent", {
            type: "touchMove",
            touchPoints: [{ x, y: y + (delta * step) / 15 }],
          });
          await page.waitForTimeout(20);
        }
        await client.send("Input.dispatchTouchEvent", {
          type: "touchEnd",
          touchPoints: [],
        });
        await client.detach();
      } else {
        await page.mouse.move(x, y);
        await page.mouse.down();
        for (let step = 1; step <= 15; step++) {
          await page.mouse.move(x, y + (delta * step) / 15);
          await page.waitForTimeout(20);
        }
        await page.mouse.up();
      }
    };
    await drag(260);
    await expect
      .poll(async () => (await panel.boundingBox())!.height)
      .toBeLessThan(140);
    await expect(
      page.getByRole("button", { name: "Taguatinga Shopping", exact: true }),
    ).toBeHidden();
    await drag(-490);
    await expect
      .poll(async () => (await panel.boundingBox())!.height)
      .toBeGreaterThan(650);
    await page
      .getByRole("button", { name: "Taguatinga Shopping", exact: true })
      .click();
    await expect
      .poll(async () => (await panel.boundingBox())!.height)
      .toBeGreaterThan(340);
    await expect
      .poll(async () => (await panel.boundingBox())!.height)
      .toBeLessThan(365);
    await expect(
      page.getByRole("button", { name: "Recarregar", exact: true }),
    ).toBeVisible();
    await drag(260);
    await expect
      .poll(async () => (await panel.boundingBox())!.height)
      .toBeLessThan(140);
    await expect(
      panel.getByText("Taguatinga Shopping", { exact: true }),
    ).toBeVisible();
    await page
      .getByRole("button", { name: "Expandir painel de eletropostos" })
      .focus();
    await page.keyboard.press("Enter");
    await expect(
      page.getByRole("button", { name: "Recarregar", exact: true }),
    ).toBeVisible();
    await page
      .getByRole("button", { name: "Expandir painel de eletropostos" })
      .click();
    await expect
      .poll(async () => (await panel.boundingBox())!.height)
      .toBeGreaterThan(650);
    await page
      .getByRole("button", { name: "Recolher painel de eletropostos" })
      .click();
    await expect
      .poll(async () => (await panel.boundingBox())!.height)
      .toBeLessThan(140);
    await page.screenshot({
      path: `qa/map-panel-${touch ? "touch" : "mouse"}.png`,
    });
    await context.close();
  });
}

test("tab icons follow the active route instead of keeping the home artwork color", async ({
  page,
}) => {
  await page.goto("/trip");
  for (const active of ["Viagem", "Perfil", "Mapa", "Inicio", "Viagem"]) {
    await page.getByRole("tab", { name: active, exact: true }).click();
    for (const name of ["Inicio", "Mapa", "Viagem", "Perfil"]) {
      const tab = page.getByRole("tab", { name, exact: true });
      await expect(tab).toHaveAttribute(
        "aria-selected",
        String(name === active),
      );
      await expect(tab.locator("feFlood")).toHaveAttribute(
        "flood-color",
        name === active ? "#00b0ed" : "white",
      );
      await expect(tab.locator("img")).toHaveCSS("filter", /url\(/);
    }
  }
  await page.screenshot({ path: "qa/trip-active-tab.png" });
});
