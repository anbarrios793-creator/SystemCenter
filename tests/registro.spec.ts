import { test, expect } from "@playwright/test";

test.describe("Página de Registro", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/registro");
  });

  test("muestra el formulario de registro", async ({ page }) => {
    await expect(page.getByText(/Crear Cuenta|Registro|Regístrate/i).first()).toBeVisible();
  });

  test("muestra campos de datos personales", async ({ page }) => {
    await expect(page.getByPlaceholder("tu@correo.com")).toBeVisible();
    await expect(page.getByPlaceholder("Mínimo 6 caracteres")).toBeVisible();
  });

  test("tiene campos de perfil obligatorios", async ({ page }) => {
    await expect(page.getByPlaceholder("Ej: Juan Pablo")).toBeVisible();
    await expect(page.getByPlaceholder("Ej: Pérez Gómez")).toBeVisible();
  });

  test("tiene selector de tipo de documento", async ({ page }) => {
    const select = page.locator("select").first();
    await expect(select).toBeVisible();
  });

  test("tiene botón de registro con Google", async ({ page }) => {
    await expect(
      page.getByRole("button", { name: /Google/i })
    ).toBeVisible();
  });

  test("tiene enlace para ir al login", async ({ page }) => {
    const loginLink = page.getByRole("link", { name: /iniciar sesión|ya tengo cuenta/i });
    await expect(loginLink).toBeVisible();
  });
});
