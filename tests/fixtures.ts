import type { Page } from "@playwright/test";

export const driverVehicle = {
  id: "test-dolphin",
  brand: "BYD",
  model: "Dolphin",
  year: "2026",
  plate: "ABC1D23",
  connector: "CCS 2",
  capacity: 44.9,
  battery: 40,
  range: 300,
  maxAcKw: 7,
  maxDcKw: 60,
};
export async function seedDriver(page: Page) {
  await page.addInitScript((vehicle) => {
    const existing = JSON.parse(localStorage.getItem("onze-mobi:v1") || "{}");
    if (Array.isArray(existing.vehicles)) return;
    localStorage.setItem(
      "onze-mobi:v1",
      JSON.stringify({
        ...existing,
        authenticated: true,
        vehicles: [vehicle],
        selected: vehicle.id,
        draft: {
          station: 0,
          target: 80,
          connector: "CCS 2",
          power: 60,
          time: "12:45",
        },
      }),
    );
  }, driverVehicle);
}

export async function seedAccount(page: Page) {
  await page.addInitScript(() => {
    const data = JSON.parse(localStorage.getItem("onze-mobi:v1") || "{}");
    localStorage.setItem(
      "onze-mobi:v1",
      JSON.stringify({ ...data, authenticated: true }),
    );
  });
}
