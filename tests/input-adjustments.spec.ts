import { test, expect } from "@playwright/test";
import { seedDriver, seedAccount } from "./fixtures";

test.beforeEach(async ({ page }) => {
  await seedAccount(page);
});

// Fields filter invalid characters while typing instead of rejecting them
// only on save.

test("vehicle technical data accepts only numbers and shows each limit", async ({
  page,
}) => {
  await seedDriver(page);
  await page.goto("/profile");
  await page
    .getByRole("button", { name: "Minha Garagem", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Adicionar veículo", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Marca do veículo", exact: true })
    .click();
  await page.getByRole("button", { name: "BYD", exact: true }).click();
  await page
    .getByRole("button", { name: "Modelo do veículo", exact: true })
    .click();
  await page.getByRole("button", { name: "Dolphin", exact: true }).click();

  const plate = page.getByRole("textbox", { name: "Placa do veículo" });
  await plate.fill("abc-1234");
  await expect(plate).toHaveValue("ABC1234"); // old format still accepted

  await page.getByRole("button", { name: "Ajustar dados técnicos" }).click();
  const capacity = page.getByRole("textbox", {
    name: "Capacidade da bateria (kWh)",
  });
  await capacity.fill("6a0,5,7x");
  await expect(capacity).toHaveValue("60,5");
  const range = page.getByRole("textbox", {
    name: "Autonomia com carga completa (km)",
  });
  await range.fill("3o0.5");
  await expect(range).toHaveValue("305");
  await expect(page.getByText("Aceita de 1 a 22 kW.")).toBeVisible();

  const ac = page.getByRole("textbox", { name: "Potência máxima AC (kW)" });
  await ac.fill("40");
  await page
    .getByRole("button", { name: "Cadastrar Veículo", exact: true })
    .click();
  await expect(page.getByRole("alert")).toContainText(
    "Potência máxima AC: informe um valor de 1 a 22 kW.",
  );
});

test("simulation picks the charger from a list and masks the start time", async ({
  page,
}) => {
  await seedDriver(page);
  await page.goto("/simulation");

  const time = page.getByRole("textbox", { name: "Horário de início" });
  await time.fill("7h30");
  await expect(time).toHaveValue("07:30");
  await time.fill("9");
  await time.blur();
  await expect(time).toHaveValue("09:00");

  await page.getByRole("button", { name: "Carregador", exact: true }).click();
  await page.getByRole("radio", { name: "AC 22 kW · Tipo 2" }).click();
  await expect(page.getByText("AC 22 kW · Tipo 2")).toBeVisible();
  // The test vehicle accepts 7 kW AC, so the 22 kW charger is limited.
  await expect(page.getByText(/aceita no máximo 7 kW/)).toBeVisible();
  await expect(
    page.getByText(/Início às 09:00 · término previsto às/),
  ).toBeVisible();
});

test("charger code keeps only letters and digits", async ({ page }) => {
  await page.goto("/qr");
  await page
    .getByRole("button", { name: "Digitar código do carregador", exact: true })
    .click();
  const code = page.getByRole("textbox", { name: "Código do carregador" });
  await code.fill("on-ze 001!");
  await expect(code).toHaveValue("ONZE001");
});

test("account starts empty, filters the name, and saves", async ({ page }) => {
  await page.goto("/profile");
  await page
    .getByRole("button", { name: "Editar perfil", exact: true })
    .click();
  const name = page.getByRole("textbox", { name: "Nome completo" });
  await expect(name).toHaveValue("");
  await expect(name).toHaveAttribute("placeholder", "Digite seu nome");
  await name.fill("João2 D'Ávila#");
  await expect(name).toHaveValue("João D'Ávila");
  await page.getByRole("textbox", { name: "E-mail" }).fill("joao@");
  await page.getByRole("button", { name: "Salvar alterações" }).click();
  await expect(page.getByRole("alert")).toContainText("e-mail válido");
  await page.getByRole("textbox", { name: "E-mail" }).fill("joao@exemplo.com");
  await page.getByRole("button", { name: "Salvar alterações" }).click();
  await expect(page.getByText("João D'Ávila", { exact: true })).toBeVisible();
});

test("payment accepts only digits and supports several cards", async ({
  page,
}) => {
  await page.goto("/profile");
  await page
    .getByRole("button", { name: "Formas de pagamento", exact: true })
    .click();
  const digits = page.getByRole("textbox", {
    name: "Últimos 4 dígitos do cartão de exemplo",
  });
  await digits.fill("98a-7.6");
  await expect(digits).toHaveValue("9876");
  await page.getByRole("button", { name: "Adicionar cartão" }).click();
  await expect(
    page.getByRole("radio", { name: "Usar cartão final 9876" }),
  ).toHaveAttribute("aria-checked", "true");
  await page.getByRole("radio", { name: "Usar cartão final 1234" }).click();
  await expect(
    page.getByRole("radio", { name: "Usar cartão final 1234" }),
  ).toHaveAttribute("aria-checked", "true");
  await page.getByRole("button", { name: "Remover cartão final 9876" }).click();
  await expect(
    page.getByRole("radio", { name: "Usar cartão final 9876" }),
  ).toHaveCount(0);
  // The last card cannot be removed.
  await expect(
    page.getByRole("button", { name: /Remover cartão/ }),
  ).toHaveCount(0);
});

test("legacy profile and single card migrate without losing edited account data", async ({
  page,
}) => {
  await page.addInitScript(() => {
    if (!JSON.parse(localStorage.getItem("onze-mobi:v1") || "{}").profile)
      localStorage.setItem(
        "onze-mobi:v1",
        JSON.stringify({
          authenticated: true,
          profile: { name: "Nome", email: "Seunome@gmail.com" },
          card: "9876",
        }),
      );
  });
  await page.goto("/profile");
  await page
    .getByRole("button", { name: "Editar perfil", exact: true })
    .click();
  await expect(
    page.getByRole("textbox", { name: "Nome completo" }),
  ).toHaveValue("");
  await expect(page.getByRole("textbox", { name: "E-mail" })).toHaveValue("");
  await page
    .getByRole("textbox", { name: "Nome completo" })
    .fill("Luara Silva");
  await page.getByRole("textbox", { name: "E-mail" }).fill("luara@exemplo.com");
  await page.getByRole("button", { name: "Salvar alterações" }).click();
  await page.reload();
  await page
    .getByRole("button", { name: "Editar perfil", exact: true })
    .click();
  await expect(
    page.getByRole("textbox", { name: "Nome completo" }),
  ).toHaveValue("Luara Silva");
  await expect(page.getByRole("textbox", { name: "E-mail" })).toHaveValue(
    "luara@exemplo.com",
  );
  await page.getByRole("textbox", { name: "Nome completo" }).fill("");
  await expect(
    page.getByRole("textbox", { name: "Nome completo" }),
  ).toHaveValue("");
  await page.getByRole("button", { name: "Fechar", exact: true }).click();
  await page
    .getByRole("button", { name: "Formas de pagamento", exact: true })
    .click();
  await expect(
    page.getByRole("radio", { name: "Usar cartão final 9876" }),
  ).toHaveAttribute("aria-checked", "true");
});

test("switching the primary card keeps the payment of an ongoing charge", async ({
  page,
}) => {
  await seedDriver(page);
  await page.goto("/configure");
  await page
    .getByRole("button", { name: "Calcular valor", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Confirmar e iniciar", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Voltar para o início", exact: true })
    .click();
  await page.getByRole("tab", { name: "Perfil", exact: true }).click();
  await page
    .getByRole("button", { name: "Formas de pagamento", exact: true })
    .click();
  await page
    .getByRole("textbox", { name: "Últimos 4 dígitos do cartão de exemplo" })
    .fill("5678");
  await page
    .getByRole("button", { name: "Adicionar cartão", exact: true })
    .click();
  await expect(
    page.getByRole("radio", { name: "Usar cartão final 5678" }),
  ).toHaveAttribute("aria-checked", "true");
  await page.getByRole("button", { name: "Fechar", exact: true }).click();
  await page.getByRole("tab", { name: "Inicio", exact: true }).click();
  await page.getByRole("button", { name: "Ver detalhes de recarga" }).click();
  await expect(
    page
      .getByText("Mastercard ···· 1234", { exact: true })
      .filter({ visible: true }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Detalhes da recarga", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Concluir recarga de exemplo", exact: true })
    .click();
  await page.getByRole("button", { name: "Extrato", exact: true }).click();
  await expect(
    page
      .getByTestId("charge-receipt")
      .getByText("Cartão de exemplo final 1234", { exact: true }),
  ).toBeVisible();
});
