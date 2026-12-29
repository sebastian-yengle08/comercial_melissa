import { expect, test, type Page } from "@playwright/test";

/**
 * Con NEXT_PUBLIC_VENTA_EN_LINEA=1 (en el servidor y aquí) corren las pruebas del carrito y el pedido.
 * Sin ella, la página muestra el catálogo y el pedido se cierra por WhatsApp.
 */
const VENTA = process.env.NEXT_PUBLIC_VENTA_EN_LINEA === "1";
const MOTIVO_VENTA = "requiere venta en línea (NEXT_PUBLIC_VENTA_EN_LINEA=1)";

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
  await page.getByRole("link", { name: /Cómo (comprar|pedir)/ }).first().click();
  await expect(page).toHaveURL(/#como-comprar$/);
  await expect(page.getByRole("heading", { name: "Tres pasos y listo." })).toBeInViewport();
  // el botón del hero queda fuera de pantalla tras el desplazamiento: se vuelve al inicio
  await page.goto("/");
  await page.getByRole("link", { name: "Ver catálogo" }).first().click();
  await expect(page).toHaveURL(/\/catalogo$/);
});

test("inicio: el mapa de Google no se carga hasta que se toca", async ({ page }) => {
  const aGoogle: string[] = [];
  // se responde aquí mismo: la prueba no depende de Google ni le manda visitas
  await page.route(/https:\/\/[^/]*(google|gstatic)[^/]*\//, (ruta) => {
    aGoogle.push(ruta.request().url());
    return ruta.fulfill({ contentType: "text/html", body: "mapa" });
  });
  await page.goto("/");
  const boton = page.getByRole("button", { name: /Ver el mapa aquí/ });
  await boton.scrollIntoViewIfNeeded();
  await page.waitForLoadState("networkidle");
  await expect(page.locator("iframe")).toHaveCount(0);
  expect(aGoogle).toEqual([]);

  await boton.click();
  await expect(page.locator('iframe[title^="Mapa:"]')).toBeFocused();
  await expect.poll(() => aGoogle.length).toBeGreaterThan(0);
});

test("catálogo: listado, buscador y categorías", async ({ page }) => {
  await page.goto("/catalogo");
  const tarjetas = page.locator("article");
  expect(await tarjetas.count()).toBeGreaterThan(10);

  await page.getByRole("searchbox", { name: "Buscar modelo o producto" }).first().fill("306");
  await expect(tarjetas).toHaveCount(1);
  await expect(page.getByRole("heading", { level: 3, name: /Taco 306/ })).toBeVisible();
  await page.getByRole("searchbox", { name: "Buscar modelo o producto" }).first().fill("");

  // se muestran por lotes de 24: el total real es el conteo que se lee en pantalla
  const leerTotal = async () =>
    Number((await page.getByText(/^\d+ productos?$/).first().innerText()).split(" ")[0]);
  const total = await leerTotal();
  expect(total).toBeGreaterThan(24);
  expect(await tarjetas.count()).toBe(24);
  await page.getByRole("button", { name: /^Pegamentos/ }).first().click();
  await expect(page.getByRole("heading", { level: 2, name: "Pegamentos" })).toBeVisible();
  await expect(page).toHaveURL(/cat=pegamentos/);
  expect(await tarjetas.count()).toBeGreaterThan(0);
  expect(await leerTotal()).toBeLessThan(total);
});

test("armar docena: el botón de la barra deja elegir tacos, plataformas o falsas", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/");
  await page.getByRole("navigation", { name: "Principal" }).getByRole("link", { name: "Armar docena" }).click();
  await expect(page).toHaveURL(/\/armar$/);
  await expect(page.getByRole("heading", { name: "¿Qué vas a armar?" })).toBeVisible();
  await page.getByRole("link", { name: /Plataformas/ }).click();
  await expect(page).toHaveURL(/\/catalogo\?cat=plataformas/);
});

test("producto con foto: taco-544", async ({ page }) => {
  await page.goto("/producto/taco-544");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("544");
  await expect(page.getByText(/S\/\s?\d|Por confirmar|Precio por confirmar|cotizamos por WhatsApp/).first()).toBeVisible();
  // el cliente nunca debe ver un marcador interno entre corchetes
  await expect(page.getByText(/\[S\//)).toHaveCount(0);
});

test("armar una docena y subir el contador del carrito", async ({ page }) => {
  test.skip(!VENTA, MOTIVO_VENTA);
  await page.goto("/producto/taco-544");
  await expect(page.getByRole("link", { name: "Ver mi pedido, vacío" })).toBeVisible();
  await expect(page.getByRole("button", { name: /^Faltan 12 pares/ })).toBeVisible();
  await page.getByRole("button", { name: "Usar serie normal (un toque)" }).click();
  await expect(page.getByRole("progressbar", { name: "Pares de la docena" })).toHaveAttribute("aria-valuenow", "12");
  await page.getByRole("button", { name: /^Agregar a mi pedido/ }).click();
  await expect(page.getByText("1 docena agregada a tu pedido")).toBeVisible();
  await expect(page.getByRole("link", { name: "Ver mi pedido, 1 producto" })).toBeVisible();
});

test("50 docenas iguales desde el mismo armador, en una sola línea del pedido", async ({ page }) => {
  test.skip(!VENTA, MOTIVO_VENTA);
  await page.goto("/producto/taco-544");
  await page.getByRole("button", { name: "Usar serie normal (un toque)" }).click();
  await page.getByLabel("¿Cuántas docenas iguales?").fill("50");
  await expect(page.getByText("50 docenas = 600 pares")).toBeVisible();
  await page.getByRole("button", { name: /^Agregar 50 docenas a mi pedido/ }).click();
  await expect(page.getByText("50 docenas agregadas a tu pedido")).toBeVisible();
  await page.getByRole("link", { name: "Ir a mi pedido" }).click();
  await expect(page.getByText(/50 docenas, cada una/)).toBeVisible();
});

test("pedido: errores accesibles y confirmación con código", async ({ page }) => {
  test.skip(!VENTA, MOTIVO_VENTA);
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
    await expect(
      page.getByRole("link", { name: VENTA ? /Ver mi pedido/ : /WhatsApp/ }).first(),
    ).toBeVisible();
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

test("falsa: tallas 5 a 9 (y 3 donde existía), nota de pares completos y serie normal", async ({ page }) => {
  await page.goto("/producto/falsa-plastitak-cerrada");
  await expect(page.getByText("Cada talla cuenta pares completos: izquierda y derecha.")).toBeVisible();
  for (const t of [3, 5, 6, 7, 8, 9]) {
    await expect(page.getByRole("group", { name: new RegExp(`^Talla ${t},`) })).toBeVisible();
  }
  await expect(page.getByRole("group", { name: /^Talla 4,/ })).toHaveCount(0);
  await page.getByRole("button", { name: "Usar serie normal (un toque)" }).click();
  await expect(page.getByRole("progressbar", { name: "Pares de la docena" })).toHaveAttribute("aria-valuenow", "12");

  await page.goto("/producto/falsa-varesina");
  await expect(page.getByRole("group", { name: /^Talla 6,/ })).toBeVisible();
  await expect(page.getByRole("group", { name: /^Talla 3,/ })).toHaveCount(0);
});

test("plataforma: serie normal y nota de pares completos; el taco no lleva la nota", async ({ page }) => {
  await page.goto("/producto/plataforma-pl-03");
  await expect(page.getByText("Cada talla cuenta pares completos: izquierda y derecha.")).toBeVisible();
  await page.getByRole("button", { name: "Usar serie normal (un toque)" }).click();
  await expect(page.getByRole("progressbar", { name: "Pares de la docena" })).toHaveAttribute("aria-valuenow", "12");
  await page.goto("/producto/taco-544");
  await expect(page.getByText("Cada talla cuenta pares completos")).toHaveCount(0);
});

test("huella: elegir marca y docenas, y verlas en el pedido", async ({ page }) => {
  test.skip(!VENTA, MOTIVO_VENTA);
  await page.route("**/api/marcas", (r) => r.fulfill({ json: { marcas: ["Marca Uno", "Marca Dos"] } }));
  await page.goto("/producto/huella-negra-cuadrada");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Huella negra cuadrada");
  const marca = page.getByLabel("Marca", { exact: true });
  await expect(marca.locator("option")).toHaveText(["Elige una marca", "Marca Uno", "Marca Dos", "Sin preferencia de marca"]);

  // sin marca no se agrega
  await page.getByRole("button", { name: "Elige una marca" }).click();
  await expect(page.getByText("Elige una marca para continuar.")).toBeVisible();
  await expect(marca).toHaveAttribute("aria-invalid", "true");

  await marca.selectOption("Marca Dos");
  const mas = page.getByRole("button", { name: /^Agregar una docena de/ });
  expect((await mas.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await mas.click();
  await page.getByRole("button", { name: "Agregar a mi pedido" }).click();
  await expect(page.getByText("2 docenas agregadas a tu pedido")).toBeVisible();

  await page.getByRole("link", { name: "Ir a mi pedido" }).click();
  await expect(page.getByText("Marca: Marca Dos")).toBeVisible();
  await expect(page.getByText("docenas", { exact: true }).first()).toBeVisible();
});

test("huella sin marcas cargadas: lo dice y permite sin preferencia", async ({ page }) => {
  await page.route("**/api/marcas", (r) => r.fulfill({ json: { marcas: [] } }));
  await page.goto("/producto/huella-camel-cuadrada");
  await expect(page.getByText(/Todavía no hay marcas cargadas/)).toBeVisible();
  await expect(page.getByLabel("Marca", { exact: true })).toHaveValue("Sin preferencia de marca");
  if (VENTA) {
    await page.getByRole("button", { name: "Agregar a mi pedido" }).click();
    await expect(page.getByText("1 docena agregada a tu pedido")).toBeVisible();
  } else {
    await expect(page.getByRole("link", { name: "Pedir por WhatsApp" })).toBeVisible();
  }
});

test("por WhatsApp: la docena armada llega como mensaje y no hay carrito", async ({ page }) => {
  test.skip(VENTA, "solo aplica cuando la venta es por WhatsApp");
  await page.goto("/producto/taco-544");
  await expect(page.getByRole("link", { name: /Ver mi pedido/ })).toHaveCount(0);
  await page.getByRole("button", { name: "Usar serie normal (un toque)" }).click();
  const pedir = page.getByRole("link", { name: /Pedir esta docena por WhatsApp/ });
  await expect(pedir).toBeVisible();
  const href = (await pedir.getAttribute("href")) ?? "";
  expect(href).toMatch(/^https:\/\/wa\.me\/\d+\?text=/);
  const mensaje = decodeURIComponent(href.split("text=")[1]);
  expect(mensaje).toContain("1 docena");
  expect(mensaje).toContain("544");
  // sin carrito: /pedido lleva al catálogo
  await page.goto("/pedido");
  await expect(page).toHaveURL(/\/catalogo$/);
});

test("tarjeta de producto suelto: consulta por WhatsApp en vez de agregar", async ({ page }) => {
  test.skip(VENTA, "solo aplica cuando la venta es por WhatsApp");
  await page.goto("/catalogo?cat=pegamentos");
  await expect(page.getByRole("button", { name: /Agregar/ })).toHaveCount(0);
  const consultar = page.getByRole("link", { name: /Cotizar/ }).first();
  await expect(consultar).toBeVisible();
  expect((await consultar.getAttribute("href")) ?? "").toMatch(/^https:\/\/wa\.me\//);
});

test("falsaplast sandalera: tres fotos con miniaturas", async ({ page }) => {
  await page.goto("/producto/falsa-falsaplast-sandalera");
  await expect(page.getByRole("button", { name: "Ver foto 1 de 3" })).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "Ver foto 3 de 3" }).click();
  await expect(page.getByRole("button", { name: "Ver foto 3 de 3" })).toHaveAttribute("aria-pressed", "true");
});

test("por WhatsApp: el servidor no crea pedidos aunque se llame directo", async ({ request }) => {
  test.skip(VENTA, "Con la venta en línea encendida el servidor sí recibe pedidos.");
  const r = await request.post("/api/pedidos", {
    data: { nombre: "Prueba E2E", telefono: "900000000", entrega: "recojo", pago: "yape", lineas: [{ slug: "taco-544", cantidad: 1 }] },
  });
  expect(r.status()).toBe(404);
});

test("huella: el pedido llega al servidor con la marca y la API rechaza una huella sin marca", async ({ page, request }) => {
  test.skip(!VENTA, MOTIVO_VENTA);
  const base = { nombre: "Prueba E2E", telefono: "900000000", entrega: "recojo", pago: "yape" };
  const sinMarca = await request.post("/api/pedidos", {
    data: { ...base, lineas: [{ slug: "huella-negra-cuadrada", cantidad: 1 }] },
  });
  expect(sinMarca.status()).toBe(422);
  const ok = await request.post("/api/pedidos", {
    data: { ...base, lineas: [{ slug: "huella-negra-cuadrada", cantidad: 2, marca: "Marca Uno" }] },
  });
  expect(ok.status()).toBe(201);
  const marcas = await (await page.request.get("/api/marcas")).json();
  expect(Array.isArray(marcas.marcas)).toBe(true);
});
