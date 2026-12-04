import { test, expect, type Page } from "@playwright/test";

async function selectGuestModel(page: Page) {
  await page
    .getByRole("button", { name: "Escolha um modelo para simular" })
    .click();
  await expect(
    page.getByRole("textbox", { name: "Placa do veículo" }),
  ).toBeHidden();
  await page.getByRole("button", { name: "Usar na simulação" }).click();
}
async function login(page: Page) {
  await page
    .getByRole("textbox", { name: "E-mail ou telefone" })
    .fill("visitante@exemplo.com");
  await page
    .getByRole("textbox", { name: "Senha", exact: true })
    .fill("exemplo123");
  await page.getByRole("button", { name: "Entrar", exact: true }).click();
}

test("home highlights the public simulator as the first action", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Simular sem cadastro" }).click();
  await expect(page).toHaveURL(/\/simulation$/);
  await page
    .getByRole("button", { name: "Modelo do carro", exact: true })
    .click();
  await page.getByRole("button", { name: "Usar na simulação" }).click();
  await expect(page.getByText("R$ 39,60", { exact: true })).toBeVisible();
  await page.screenshot({ path: "qa/guest-simulation.png" });
  await page.goto("/home");
  await page.screenshot({ path: "qa/guest-home.png" });
});

test("visitor opens home and changes a vehicle simulation without login or a license plate", async ({
  page,
}) => {
  await page.goto("/");
  await selectGuestModel(page);
  await expect(
    page.getByTestId("home-simulation").getByText("18 kWh", { exact: true }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Faça agora a sua simulação" })
    .click();
  await page.getByRole("slider", { name: "Meta de carga" }).fill("90");
  await expect(page.getByText("R$ 49,50", { exact: true })).toBeVisible();
  await page.getByRole("slider", { name: "Nível atual de bateria" }).fill("50");
  await expect(page.getByText("R$ 39,60", { exact: true })).toBeVisible();
  await page.reload();
  await expect(page.getByRole("slider", { name: "Meta de carga" })).toHaveValue(
    "90",
  );
  await expect(
    page.getByRole("slider", { name: "Nível atual de bateria" }),
  ).toHaveValue("50");
  await page
    .getByRole("button", { name: "Encontrar carregador", exact: true })
    .click();
  await expect(page).toHaveURL(/\/login\?next=map$/);
  await page
    .getByRole("button", { name: "Continuar simulando sem login" })
    .click();
  await expect(
    page.getByTestId("home-simulation").getByText("90%", { exact: true }),
  ).toBeVisible();
});

test("station and simulation survive login and registration before a charge starts", async ({
  page,
}) => {
  await page.goto("/home");
  await selectGuestModel(page);
  await page.getByRole("slider", { name: "Carga desejada" }).fill("90");
  await page.getByRole("tab", { name: "Mapa", exact: true }).click();
  await expect(page).toHaveURL(/\/map$/);
  await page
    .getByTestId("station-panel")
    .getByRole("button", { name: "Taguatinga Shopping", exact: true })
    .click();
  await page.getByRole("button", { name: "Recarregar", exact: true }).click();
  await expect(page).toHaveURL(/\/login\?next=configure$/);
  await login(page);
  await expect(page).toHaveURL(/\/configure$/);
  await page
    .getByRole("button", { name: "Cadastre seu veículo", exact: true })
    .click();
  await expect(
    page.getByRole("button", { name: "Modelo do veículo", exact: true }),
  ).toContainText("Dolphin");
  await page.getByRole("textbox", { name: "Placa do veículo" }).fill("ABC1D23");
  await page
    .getByRole("button", { name: "Cadastrar Veículo", exact: true })
    .click();
  await expect(
    page.getByRole("slider", { name: "Nível de bateria desejado" }),
  ).toHaveValue("90");
  await expect(
    page.getByRole("button", { name: "Alterar eletroposto" }),
  ).toContainText("Taguatinga Shopping");
  await page.getByRole("button", { name: "Calcular valor" }).click();
  await page.getByRole("button", { name: "Confirmar e iniciar" }).click();
  await expect(page).toHaveURL(/\/charging$/);
});

test("login from the simulator continues through the map before registering the vehicle", async ({
  page,
}) => {
  await page.goto("/home");
  await selectGuestModel(page);
  await page.getByRole("button", { name: "Recarregar meu veículo" }).click();
  await expect(page).toHaveURL(/\/login\?next=map$/);
  await login(page);
  await expect(page).toHaveURL(/\/map$/);
  await page
    .getByTestId("station-panel")
    .getByRole("button", { name: "Taguatinga Shopping", exact: true })
    .click();
  await page.getByRole("button", { name: "Recarregar", exact: true }).click();
  await expect(page).toHaveURL(/\/configure$/);
  await page
    .getByRole("button", { name: "Cadastre seu veículo", exact: true })
    .click();
  await expect(
    page.getByRole("button", { name: "Modelo do veículo", exact: true }),
  ).toContainText("Dolphin");
});

for (const route of [
  "trip",
  "profile",
  "garage",
  "configure",
  "summary",
  "charging",
  "success",
  "qr",
]) {
  test(`direct ${route} address asks for login and resumes the requested page`, async ({
    page,
  }) => {
    await page.goto(`/${route}`);
    await expect(page).toHaveURL(new RegExp(`/login\\?next=${route}$`));
    await login(page);
    await expect(page).toHaveURL(new RegExp(`/${route}$`));
    await page.reload();
    await expect(page).toHaveURL(new RegExp(`/${route}$`));
    await expect(
      page.getByRole("button", { name: "Entrar", exact: true }),
    ).toBeHidden();
  });
}

test("signup retains the requested page and logout returns to the public home", async ({
  page,
}) => {
  await page.goto("/trip");
  await page.getByRole("button", { name: "Criar conta", exact: true }).click();
  await expect(page).toHaveURL(/\/signup\?next=trip$/);
  await page.getByRole("textbox", { name: "Nome completo" }).fill("Ana Silva");
  await page
    .getByRole("textbox", { name: "E-mail", exact: true })
    .fill("ana@exemplo.com");
  await page.getByRole("textbox", { name: "Telefone" }).fill("61999999999");
  await page
    .getByRole("textbox", { name: "Senha", exact: true })
    .fill("exemplo123");
  await page
    .getByRole("textbox", { name: "Confirmar senha" })
    .fill("exemplo123");
  await page.getByRole("button", { name: "Criar conta", exact: true }).click();
  await expect(page).toHaveURL(/\/trip$/);
  await page.getByRole("tab", { name: "Perfil", exact: true }).click();
  await page.getByRole("button", { name: "Minha Conta", exact: true }).click();
  await page.getByRole("button", { name: "Sair da conta" }).click();
  await expect(
    page.getByRole("button", { name: "Entrar ou criar conta" }),
  ).toBeVisible();
  await page.goto("/profile");
  await expect(page).toHaveURL(/\/login\?next=profile$/);
});
