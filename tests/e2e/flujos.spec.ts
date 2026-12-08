import { expect, test, type Page } from "@playwright/test";

/** Arma la serie normal de un taco y la agrega al pedido; deja el carrito con 1 línea. */
async function agregarDocena(page: Page, slug = "taco-544") {
  await page.goto(`/producto/${slug}`);
  await page.getByRole("button", { name: "Usar serie normal (un toque)" }).click();
  await page.getByRole("button", { name: /^Agregar a mi pedido/ }).click();
  await expect(page.getByText("1 docena agregada a tu pedido")).toBeVisible();
}

test("inicio: carga y enlaces principales", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Insumos para calzado");
  await page.getByRole("link", { name: "Cómo comprar" }).first().click();
  await expect(page).toHaveURL(/#como-comprar$/);
  await expect(page.getByRole("heading", { name: "Tres pasos y listo." })).toBeInViewport();
  await page.getByRole("link", { name: "Ver catálogo" }).first().click();
  await expect(page).toHaveURL(/\/catalogo$/);
});

test("catálogo: listado, buscador y categorías", async ({ page }) => {
  await page.goto("/catalogo");
  const tarjetas = page.locator("article");
  expect(await tarjetas.count()).toBeGreaterThan(10);

  await page.getByRole("searchbox", { name: "Buscar modelo o producto" }).first().fill("306");
  await expect(tarjetas).toHaveCount(1);
  await expect(page.getByRole("heading", { level: 3, name: /Taco 306/ })).toBeVisible();
  await page.getByRole("searchbox", { name: "Buscar modelo o producto" }).first().fill("");

  const total = await tarjetas.count();
  await page.getByRole("button", { name: /^Pegamentos/ }).first().click();
  await expect(page.getByRole("heading", { level: 2, name: "Pegamentos" })).toBeVisible();
  const filtradas = await tarjetas.count();
  expect(filtradas).toBeGreaterThan(0);
  expect(filtradas).toBeLessThan(total);
});

test("producto con foto: taco-544", async ({ page }) => {
  await page.goto("/producto/taco-544");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("544");
  await expect(page.getByText(/S\/\s?\d|Por confirmar|Precio por confirmar/).first()).toBeVisible();
  // el cliente nunca debe ver un marcador interno entre corchetes
  await expect(page.getByText(/\[S\//)).toHaveCount(0);
});

test("armar una docena y subir el contador del carrito", async ({ page }) => {
  await page.goto("/producto/taco-544");
  await expect(page.getByRole("link", { name: "Ver mi pedido, vacío" })).toBeVisible();
  await expect(page.getByRole("button", { name: /^Faltan 12 pares/ })).toBeVisible();
  await page.getByRole("button", { name: "Usar serie normal (un toque)" }).click();
  await expect(page.getByRole("progressbar", { name: "Pares de la docena" })).toHaveAttribute("aria-valuenow", "12");
  await page.getByRole("button", { name: /^Agregar a mi pedido/ }).click();
  await expect(page.getByText("1 docena agregada a tu pedido")).toBeVisible();
  await expect(page.getByRole("link", { name: "Ver mi pedido, 1 producto" })).toBeVisible();
});

test("pedido: errores accesibles y confirmación con código", async ({ page }) => {
  await agregarDocena(page);
  await page.getByRole("link", { name: "Ir a mi pedido" }).click();
  await expect(page).toHaveURL(/\/pedido$/);

  await page.getByRole("button", { name: "Confirmar pedido" }).click();
  const nombre = page.getByLabel("Tu nombre");
  const telefono = page.getByLabel("Tu celular");
  await expect(nombre).toHaveAttribute("aria-invalid", "true");
  await expect(telefono).toHaveAttribute("aria-invalid", "true");
  await expect(page.locator("#error-nombre")).toBeVisible();
  await expect(page.locator("#error-telefono")).toBeVisible();
  await expect(nombre).toHaveAttribute("aria-describedby", "error-nombre");

  await nombre.fill("Prueba E2E");
  await expect(page.locator("#error-nombre")).toHaveCount(0);
  await telefono.fill("900000000");
  await page.getByRole("button", { name: "Confirmar pedido" }).click();

  await expect(page.getByRole("heading", { name: "¡Recibimos tu pedido!" })).toBeVisible();
  await expect(page.getByText("Tu código de pedido")).toBeVisible();
  const codigo = page.getByText("Tu código de pedido").locator("xpath=following-sibling::p[1]");
  await expect(codigo).toHaveText(/\S{4,}/);
});

for (const ruta of ["/", "/catalogo"]) {
  test(`móvil 375x812: ${ruta} no desborda horizontalmente`, async ({ browser }) => {
    const ctx = await browser.newContext({ viewport: { width: 375, height: 812 } });
    const page = await ctx.newPage();
    await page.goto(ruta);
    await expect(page.getByRole("link", { name: /Ver mi pedido/ }).first()).toBeVisible();
    const { scroll, ancho } = await page.evaluate(() => ({
      scroll: document.documentElement.scrollWidth,
      ancho: window.innerWidth,
    }));
    expect(scroll).toBeLessThanOrEqual(ancho);
    await ctx.close();
  });
}

test("panel sin sesión no muestra pedidos", async ({ page }) => {
  await page.goto("/panel");
  // con clave configurada pide clave; si no, avisa que no está activado. En ambos casos sin pedidos.
  const pideClave = page.getByLabel("Clave");
  const inactivo = page.getByRole("heading", { name: "El panel todavía no está activado" });
  await expect(pideClave.or(inactivo)).toBeVisible();
  await expect(page.getByText("Prueba E2E")).toHaveCount(0);
  await expect(page.getByRole("heading", { name: /Pedidos/ })).toHaveCount(0);
});
