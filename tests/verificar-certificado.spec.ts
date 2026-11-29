import { test, expect } from "@playwright/test";

test.describe("Verificar Certificado", () => {
  test("muestra el formulario de verificación", async ({ page }) => {
    await page.goto("/verificar");
    await expect(page.getByText(/verificar|validar/i).first()).toBeVisible();
  });

  test("tiene campo de entrada para el código", async ({ page }) => {
    await page.goto("/verificar");
    const input = page.getByPlaceholder("Ej: CERT-2026-000001");
    await expect(input).toBeVisible();
  });

  test("muestra resultado cuando el código no es válido", async ({ page }) => {
    await page.goto("/verificar");
    const input = page.getByPlaceholder("Ej: CERT-2026-000001");
    await input.fill("CODIGO-INVALIDO-123");

    const verifyBtn = page.getByRole("button", { name: /verificar|validar|buscar/i });
    await verifyBtn.click();

    await expect(
      page.getByText(/no se encontró|inválido|no válido|no existe/i).first()
    ).toBeVisible({ timeout: 10_000 });
  });

  test("acepta código desde la URL", async ({ page }) => {
    await page.goto("/verificar/TEST-CODE-123");
    const input = page.getByPlaceholder("Ej: CERT-2026-000001");
    await expect(input).toHaveValue("TEST-CODE-123");
  });
});
