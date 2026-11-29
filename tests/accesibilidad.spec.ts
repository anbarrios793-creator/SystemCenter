import { test, expect } from "@playwright/test";

test.describe("Accesibilidad y SEO básico", () => {
  test("la página tiene un título", async ({ page }) => {
    await page.goto("/");
    const title = await page.title();
    expect(title.length).toBeGreaterThan(0);
  });

  test("las imágenes tienen atributo alt", async ({ page }) => {
    await page.goto("/");
    const images = page.locator("img");
    const count = await images.count();

    for (let i = 0; i < count; i++) {
      const alt = await images.nth(i).getAttribute("alt");
      expect(alt, `Imagen ${i} no tiene atributo alt`).not.toBeNull();
    }
  });

  test("los enlaces de navegación son accesibles por teclado", async ({ page }) => {
    await page.goto("/");
    // Verificar que los enlaces del header tienen tabindex accesible
    const navLinks = page.locator("header nav a");
    const count = await navLinks.count();
    expect(count).toBeGreaterThan(0);

    for (let i = 0; i < count; i++) {
      const tabindex = await navLinks.nth(i).getAttribute("tabindex");
      // tabindex no debe ser -1 (que lo haría inaccesible por teclado)
      expect(tabindex).not.toBe("-1");
    }
  });

  test("los formularios tienen labels o placeholders", async ({ page }) => {
    await page.goto("/login");
    const inputs = page.locator("input[type='text'], input[type='email'], input[type='password']");
    const count = await inputs.count();

    for (let i = 0; i < count; i++) {
      const placeholder = await inputs.nth(i).getAttribute("placeholder");
      const ariaLabel = await inputs.nth(i).getAttribute("aria-label");
      const id = await inputs.nth(i).getAttribute("id");

      const hasLabel = placeholder || ariaLabel || (id && await page.locator(`label[for="${id}"]`).count() > 0);
      expect(hasLabel, `Input ${i} no tiene label ni placeholder`).toBeTruthy();
    }
  });

  test("no hay errores de consola graves en la página principal", async ({ page }) => {
    const errors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error" && !msg.text().includes("favicon")) {
        errors.push(msg.text());
      }
    });

    await page.goto("/");
    await page.waitForTimeout(3000);

    // Permitimos errores de Firebase/network pero no errores de JS
    const jsErrors = errors.filter(
      (e) => !e.includes("Firebase") && !e.includes("network") && !e.includes("ERR_")
    );
    expect(jsErrors.length, `Errores de consola: ${jsErrors.join(", ")}`).toBe(0);
  });

  test("las páginas principales responden con status 200", async ({ page }) => {
    const routes = ["/", "/cursos", "/nosotros", "/contacto", "/login", "/verificar"];

    for (const route of routes) {
      const response = await page.goto(route);
      expect(response?.status(), `${route} no respondió con 200`).toBe(200);
    }
  });
});
