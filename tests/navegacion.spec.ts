import { test, expect } from "@playwright/test";

test.describe("Navegación principal", () => {
  test("la página de inicio carga correctamente", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveTitle(/System Center/i);
    await expect(page.locator("header")).toBeVisible();
    await expect(page.locator("footer")).toBeVisible();
  });

  test("el header muestra los enlaces de navegación", async ({ page }) => {
    await page.goto("/");
    const nav = page.locator("header nav");
    await expect(nav.getByRole("link", { name: "Cursos" })).toBeVisible();
    await expect(nav.getByRole("link", { name: "Nosotros" })).toBeVisible();
    await expect(nav.getByRole("link", { name: "Requerimientos" })).toBeVisible();
    await expect(nav.getByRole("link", { name: "Contacto" })).toBeVisible();
  });

  test("navegar a /cursos muestra la página de cursos", async ({ page }) => {
    await page.goto("/");
    await page.locator("header nav").getByRole("link", { name: "Cursos" }).click();
    await expect(page).toHaveURL(/\/cursos$/);
    await expect(page.getByText("Cursos Cortos")).toBeVisible();
  });

  test("navegar a /nosotros muestra la historia", async ({ page }) => {
    await page.goto("/nosotros");
    await expect(page.getByText("Nuestra Historia")).toBeVisible();
  });

  test("navegar a /contacto muestra el formulario", async ({ page }) => {
    await page.goto("/contacto");
    await expect(page.getByText("Estamos para Escucharte")).toBeVisible();
  });

  test("navegar a /requerimientos carga la página", async ({ page }) => {
    await page.goto("/requerimientos");
    await expect(page.locator("header")).toBeVisible();
  });

  test("navegar a /login muestra el formulario de inicio de sesión", async ({ page }) => {
    await page.goto("/login");
    await expect(page.getByRole("heading", { name: /Iniciar Sesión/i })).toBeVisible();
  });

  test("el footer muestra información de contacto", async ({ page }) => {
    await page.goto("/");
    const footer = page.locator("footer");
    await expect(footer).toBeVisible();
    await expect(footer.getByText("+57 301 217 7020")).toBeVisible();
  });

  test("el botón 'Iniciar sesión' redirige a /login", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("link", { name: /Iniciar sesión/i }).first().click();
    await expect(page).toHaveURL(/\/login/);
  });
});
