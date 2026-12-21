import { describe, expect, it, vi } from "vitest";
import { nombresDeMarcas } from "@/domain/inventario";

vi.mock("server-only", () => ({}));

describe("nombresDeMarcas", () => {
  it("solo expone nombres, ordenados y sin ids", () => {
    expect(
      nombresDeMarcas([
        { id: 2, nombre: "Zeta" },
        { id: 1, nombre: "Álamo" },
      ]),
    ).toEqual(["Álamo", "Zeta"]);
  });
  it("lista vacía", () => {
    expect(nombresDeMarcas([])).toEqual([]);
  });
});

describe("GET /api/marcas", () => {
  it("devuelve { marcas: [] } sin marcas y luego solo los nombres cargados", async () => {
    const { GET } = await import("@/app/api/marcas/route");
    const vacio = await GET();
    expect(await vacio.json()).toEqual({ marcas: [] });

    const { repoCatalogo } = await import("@/lib/catalogo-repo");
    await repoCatalogo().crear("marcas", "Marca Uno");
    const r = await GET();
    const datos = await r.json();
    expect(datos).toEqual({ marcas: ["Marca Uno"] });
    expect(JSON.stringify(datos)).not.toMatch(/stock|id/i);
    // la respuesta buena se puede guardar unos segundos en la caché compartida
    expect(r.headers.get("Cache-Control")).toContain("s-maxage=20");
  });
});
