import { test, expect } from "@playwright/test";

test.describe("Página de Cursos", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/cursos");
  });

  test("muestra el encabezado de cursos gratuitos", async ({ page }) => {
    await expect(page.getByText("Cursos Cortos")).toBeVisible();
  });

  test("muestra las estadísticas del hero", async ({ page }) => {
    await expect(page.getByText("+40.000").first()).toBeVisible();
    await expect(page.getByText("100%").first()).toBeVisible();
    await expect(page.getByText("$ 69.999").first()).toBeVisible();
  });

  test("muestra el badge de educación gratuita", async ({ page }) => {
    await expect(
      page.getByText("Educación Gratuita · Solo pagas el certificado")
    ).toBeVisible();
  });

  test("carga y muestra las tarjetas de cursos desde Firebase", async ({ page }) => {
    await expect(page.getByText("Cargando cursos...")).toBeHidden({ timeout: 15_000 });
    const cards = page.locator("text=Iniciar Curso →");
    await expect(cards.first()).toBeVisible({ timeout: 10_000 });
  });

  test("cada tarjeta muestra información del curso", async ({ page }) => {
    await expect(page.getByText("Cargando cursos...")).toBeHidden({ timeout: 15_000 });
    const firstCard = page.locator("[class*='rounded-2xl']").first();
    await expect(firstCard.getByText("GRATIS")).toBeVisible();
    await expect(firstCard.getByText(/módulos/)).toBeVisible();
  });

  test("muestra el precio del certificado en cada tarjeta", async ({ page }) => {
    await expect(page.getByText("Cargando cursos...")).toBeHidden({ timeout: 15_000 });
    await expect(page.getByText("Certificado:").first()).toBeVisible();
  });

  test("muestra la sección CTA al final", async ({ page }) => {
    await expect(
      page.getByText("¿Listo para impulsar tu carrera?")
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: /Crear cuenta gratis/i })
    ).toBeVisible();
  });

  test("sin sesión, 'Iniciar Curso' redirige a login", async ({ page }) => {
    await expect(page.getByText("Cargando cursos...")).toBeHidden({ timeout: 15_000 });
    const btn = page.getByRole("button", { name: /Iniciar Curso/i }).first();
    await btn.click();
    await expect(page).toHaveURL(/\/login/, { timeout: 5_000 });
  });

  test("el contador de cursos disponibles coincide con las tarjetas", async ({ page }) => {
    await expect(page.getByText("Cargando cursos...")).toBeHidden({ timeout: 15_000 });
    const countText = await page.locator("text=/\\d+ cursos? disponibles?/").textContent();
    const count = parseInt(countText?.match(/\d+/)?.[0] || "0");
    const cards = page.getByRole("button", { name: /Iniciar Curso|Continuar/i });
    await expect(cards).toHaveCount(count);
  });
});
