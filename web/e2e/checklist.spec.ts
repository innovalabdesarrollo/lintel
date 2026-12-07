import { expect, test } from "@playwright/test";

test.describe("Admin checklist", () => {
  test("lista specs y permite agregar una especificación", async ({ page }) => {
    await page.goto("/checklist");
    await expect(page.getByRole("heading", { name: "Checklist interno" })).toBeVisible();
    await expect(page.getByText(/activas de/i)).toBeVisible();

    const key = `e2e_spec_${Date.now()}`;
    await page.getByLabel("Categoría", { exact: true }).selectOption({ index: 1 });
    await page.getByLabel("Clave (snake_case)").fill(key);
    await page.getByLabel("Nombre", { exact: true }).fill(`Spec E2E ${key}`);
    await page.getByLabel("Unidad").fill("ud");
    await page.getByRole("button", { name: "Agregar" }).click();

    await expect(page.getByText("Guardado")).toBeVisible({ timeout: 10_000 });
    await expect(page.getByText(`Spec E2E ${key}`)).toBeVisible();
  });
});
