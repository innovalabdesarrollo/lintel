import { expect, test } from "@playwright/test";
import path from "node:path";

const fixture = path.join(__dirname, "..", "fixtures", "sample-rfp-lintel.xlsx");

test.describe("Flujo proyecto RFP", () => {
  test("crea proyecto, sube Excel, analiza y ve resultados", async ({ page }) => {
    const stamp = Date.now();
    const projectName = `E2E Nave ${stamp}`;
    const clientName = `Cliente QA ${stamp}`;

    await page.goto("/");
    await page.getByLabel("Nombre del proyecto").fill(projectName);
    await page.getByLabel("Cliente").fill(clientName);
    await page.getByLabel("Descripción (opcional)").fill("Prueba funcional Playwright");
    await page.getByRole("button", { name: "Crear proyecto" }).click();

    await expect(page).toHaveURL(/\/projects\/[0-9a-f-]+/i, { timeout: 20_000 });
    await expect(page.getByRole("heading", { name: projectName })).toBeVisible();
    await expect(page.getByText(clientName)).toBeVisible();

    await page.locator('input[type="file"]').setInputFiles(fixture);
    await expect(page.getByText("sample-rfp-lintel.xlsx")).toBeVisible({ timeout: 30_000 });
    await expect(page.getByText("extracted").first()).toBeVisible({ timeout: 30_000 });

    await page.getByRole("button", { name: "Ejecutar análisis" }).click();
    await expect(page).toHaveURL(/\/analyses\/[0-9a-f-]+/i, { timeout: 60_000 });
    await expect(page.getByRole("heading", { name: /Resultados del análisis/i })).toBeVisible();
    await expect(page.getByText(/heurístic|Encontradas:|Ambiguas:/i).first()).toBeVisible();

    await page.getByRole("button", { name: "Ambiguas" }).click();
    await expect(page.getByRole("button", { name: "Ambiguas" })).toHaveClass(/active/);
  });

  test("historial filtra por nombre de proyecto", async ({ page }) => {
    const stamp = Date.now();
    const projectName = `Filtro Hist ${stamp}`;

    await page.goto("/");
    await page.getByLabel("Nombre del proyecto").fill(projectName);
    await page.getByLabel("Cliente").fill("Filtro SA");
    await page.getByRole("button", { name: "Crear proyecto" }).click();
    await expect(page).toHaveURL(/\/projects\//);

    await page.goto("/");
    await page.getByPlaceholder("Proyecto o cliente…").fill(projectName);
    await expect(page.getByRole("link", { name: projectName })).toBeVisible();
    await page.getByPlaceholder("Proyecto o cliente…").fill("zzz-no-existe-xyz");
    await expect(page.getByText(/Sin coincidencias/i)).toBeVisible();
  });
});
