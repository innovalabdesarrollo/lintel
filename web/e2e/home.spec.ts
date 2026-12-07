import { expect, test } from "@playwright/test";

test.describe("Home y navegación", () => {
  test("carga el extractor y navega al checklist", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { name: /Extractor de especificaciones RFP/i })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Nuevo proyecto" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Historial" })).toBeVisible();

    await page.getByRole("link", { name: "Checklist" }).click();
    await expect(page).toHaveURL(/\/checklist/);
    await expect(page.getByRole("heading", { name: "Checklist interno" })).toBeVisible();
  });

  test("API status responde", async ({ request }) => {
    const res = await request.get("/api/status");
    expect(res.ok()).toBeTruthy();
    const json = await res.json();
    expect(json.ok).toBe(true);
    expect(json.dataBackend).toBe("local");
  });
});
