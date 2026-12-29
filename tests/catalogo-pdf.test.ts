import { describe, expect, it } from "vitest";
import { PRODUCTOS, nombreProducto } from "@/data/muestras";
import { ALTO, HOJA, planCatalogo, type ProductoPdf } from "@/domain/catalogo-pdf";
import { pdfDeImagenes } from "@/lib/pdf-imagenes";

const catalogo: ProductoPdf[] = PRODUCTOS.map((p) => ({ ...p, nombre: nombreProducto(p), activo: true, agotado: false }));
const enPlan = (plan: ReturnType<typeof planCatalogo>) =>
  plan.hojas.flat().flatMap((b) => (b.tipo === "fotos" || b.tipo === "lista" ? b.productos.map((p) => p.slug) : []));

describe("reparto del catálogo en páginas", () => {
  it("pone cada producto visible una sola vez y ninguno oculto", () => {
    const conOculto = catalogo.map((p, i) => (i === 0 ? { ...p, activo: false } : p));
    const slugs = enPlan(planCatalogo(conOculto));
    expect(slugs).toHaveLength(catalogo.length - 1);
    expect(new Set(slugs).size).toBe(slugs.length);
    expect(slugs).not.toContain(catalogo[0].slug);
  });

  it("nada se sale de la hoja y ningún título queda al pie sin productos", () => {
    for (const hoja of planCatalogo(catalogo).hojas) {
      for (const b of hoja) expect(b.y + ALTO[b.tipo]).toBeLessThanOrEqual(HOJA.fin);
      expect(["fotos", "lista"]).toContain(hoja.at(-1)?.tipo);
    }
  });

  it("el índice apunta a la página donde está cada sección y omite las vacías", () => {
    const plan = planCatalogo(catalogo.filter((p) => p.categoria !== "bolsas"));
    expect(plan.indice.map((s) => s.titulo)).not.toContain("Bolsas");
    for (const s of plan.indice) {
      expect(plan.hojas[s.pagina - 3].some((b) => b.tipo === "cabecera" && b.titulo === s.titulo)).toBe(true);
    }
  });
});

describe("armado del PDF", () => {
  it("escribe una página por imagen, con sus enlaces y una tabla de posiciones correcta", () => {
    const jpeg = new Uint8Array([255, 216, 255, 217]);
    const bytes = pdfDeImagenes([
      { jpeg, ancho: 100, alto: 141, enlaces: [{ x: 0, y: 0, ancho: 10, alto: 10, pagina: 2 }] },
      { jpeg, ancho: 100, alto: 141, enlaces: [{ x: 0, y: 0, ancho: 10, alto: 10, url: "https://wa.me/51924303858" }] },
    ]);
    const texto = Buffer.from(bytes).toString("latin1");
    expect(texto.startsWith("%PDF-1.4")).toBe(true);
    expect(texto.match(/\/Type \/Page /g)).toHaveLength(2);
    expect(texto).toContain("/Dest [6 0 R");
    expect(texto).toContain("/URI (https://wa.me/51924303858)");
    const tabla = Number(texto.match(/startxref\n(\d+)/)![1]);
    expect(texto.slice(tabla, tabla + 4)).toBe("xref");
    const posiciones = [...texto.slice(tabla).matchAll(/^(\d{10}) 00000 n /gm)].map((m) => Number(m[1]));
    posiciones.forEach((p, i) => expect(texto.slice(p).startsWith(`${i + 1} 0 obj`)).toBe(true));
  });
});
