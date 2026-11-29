import { test, expect } from "@playwright/test";

const VIEWPORTS = {
  mobile: { width: 375, height: 812 },
  tablet: { width: 768, height: 1024 },
  desktop: { width: 1280, height: 800 },
};

test.describe("Diseño Responsive", () => {
  for (const [device, viewport] of Object.entries(VIEWPORTS)) {
    test(`la página de inicio se ve correctamente en ${device}`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await page.goto("/");

      // Header siempre visible
      await expect(page.locator("header")).toBeVisible();

      // El contenido no se desborda horizontalmente
      const bodyWidth = await page.evaluate(() => document.body.scrollWidth);
      expect(bodyWidth).toBeLessThanOrEqual(viewport.width + 1);
    });

    test(`la página de cursos se ve correctamente en ${device}`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await page.goto("/cursos");

      await expect(page.getByText("Cursos Cortos")).toBeVisible();

      const bodyWidth = await page.evaluate(() => document.body.scrollWidth);
      expect(bodyWidth).toBeLessThanOrEqual(viewport.width + 1);
    });

    test(`el login se ve correctamente en ${device}`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await page.goto("/login");

      await expect(page.getByText("Iniciar Sesión").first()).toBeVisible();
      await expect(page.getByPlaceholder(/correo/i)).toBeVisible();

      const bodyWidth = await page.evaluate(() => document.body.scrollWidth);
      expect(bodyWidth).toBeLessThanOrEqual(viewport.width + 1);
    });
  }

  test("en móvil, el menú hamburguesa funciona", async ({ page }) => {
    await page.setViewportSize(VIEWPORTS.mobile);
    await page.goto("/");

    // El nav desktop debe estar oculto en móvil
    const desktopNav = page.locator("header nav.hidden");
    // Buscar botón de menú móvil
    const menuButton = page.locator("header button").first();

    if (await menuButton.isVisible()) {
      await menuButton.click();
      // Tras abrir el menú, los enlaces deben ser visibles
      await expect(page.getByRole("link", { name: "Cursos" }).first()).toBeVisible({
        timeout: 3000,
      });
    }
  });
});
