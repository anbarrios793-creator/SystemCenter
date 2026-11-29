import { test, expect } from "@playwright/test";

test.describe("Página de Login", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/login");
  });

  test("muestra el formulario de inicio de sesión", async ({ page }) => {
    await expect(page.getByRole("heading", { name: /Iniciar Sesión/i })).toBeVisible();
    await expect(page.getByPlaceholder("tu@correo.com").first()).toBeVisible();
    await expect(page.getByPlaceholder("••••••••")).toBeVisible();
  });

  test("el formulario valida campos requeridos", async ({ page }) => {
    const emailInput = page.getByPlaceholder("tu@correo.com").first();
    await expect(emailInput).toHaveAttribute("required", "");
    const passwordInput = page.getByPlaceholder("••••••••");
    await expect(passwordInput).toHaveAttribute("required", "");
  });

  test("muestra error con credenciales inválidas", async ({ page }) => {
    await page.getByPlaceholder("tu@correo.com").first().fill("test@invalido.com");
    await page.getByPlaceholder("••••••••").fill("password123");
    await page.getByRole("button", { name: /Iniciar Sesión/i }).click();

    await expect(
      page.getByText(/no existe|incorrecta|error|inválido/i).first()
    ).toBeVisible({ timeout: 15_000 });
  });

  test("tiene botón de inicio con Google", async ({ page }) => {
    await expect(
      page.getByRole("button", { name: /Google/i })
    ).toBeVisible();
  });

  test("tiene enlace para registrarse", async ({ page }) => {
    const registerLink = page.getByRole("link", { name: /Crear cuenta|Registrarse|Regístrate/i });
    await expect(registerLink).toBeVisible();
  });

  test("tiene opción de recuperar contraseña", async ({ page }) => {
    const forgotLink = page.getByText(/olvidaste|olvidé|recuperar/i);
    await expect(forgotLink).toBeVisible();
  });

  test("muestra formulario de recuperación al hacer clic", async ({ page }) => {
    await page.getByText(/olvidaste|olvidé|recuperar/i).click();
    await expect(
      page.getByRole("heading", { name: /Recuperar Contraseña/i })
    ).toBeVisible({ timeout: 5_000 });
  });
});
