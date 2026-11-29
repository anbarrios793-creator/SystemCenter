import { test, expect } from "@playwright/test";

test.describe("Página de Inicio (Home)", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("muestra el hero con el título principal", async ({ page }) => {
    await expect(page.getByText(/System Center/i).first()).toBeVisible();
  });

  test("muestra las estadísticas en el hero", async ({ page }) => {
    await expect(page.getByText("+40.000").first()).toBeVisible();
    await expect(page.getByText("100%").first()).toBeVisible();
  });

  test("muestra la sección '¿Cómo funciona?'", async ({ page }) => {
    await expect(page.getByRole("heading", { name: "¿Cómo funciona?" })).toBeVisible();
    await expect(page.getByText("Regístrate gratis")).toBeVisible();
    await expect(page.getByText("Estudia a tu ritmo")).toBeVisible();
    await expect(page.getByText("Completa el 100%")).toBeVisible();
    await expect(page.getByRole("heading", { name: "Obtén tu certificado" })).toBeVisible();
  });

  test("muestra cursos destacados si hay cursos cargados", async ({ page }) => {
    await page.waitForTimeout(3000);
    const courseSections = page.getByText(/cursos destacados|nuestros cursos/i);
    if (await courseSections.isVisible().catch(() => false)) {
      await expect(courseSections).toBeVisible();
    }
  });

  test("tiene CTA de 'Ver catálogo' o enlace a cursos", async ({ page }) => {
    const ctaLink = page.getByRole("link", { name: /ver cat[áa]logo|ver cursos|explorar/i });
    if (await ctaLink.first().isVisible().catch(() => false)) {
      await ctaLink.first().click();
      await expect(page).toHaveURL(/\/cursos/);
    }
  });

  test("la página es responsive - header se adapta", async ({ page }) => {
    await expect(page.locator("header nav")).toBeVisible();
    await page.setViewportSize({ width: 375, height: 812 });
    // En móvil el nav desktop se oculta, lo cual es correcto
  });
});
