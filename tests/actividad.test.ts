import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
import { GET } from "@/app/api/panel/actividad/route";
import { POST as entrar } from "@/app/api/panel/entrar/route";
import { detallePdf, type ProductoPdf } from "@/domain/catalogo-pdf";
import { equipoDe, leerActividad } from "@/lib/panel-actividad";

const AGENTE = "Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/140.0 Mobile Safari/537.36";

afterEach(() => vi.unstubAllEnvs());

describe("actividad del panel", () => {
  it("anota la entrada con el tipo de equipo y no la muestra sin sesión", async () => {
    vi.stubEnv("PANEL_CLAVE", "clave-de-prueba");
    vi.stubEnv("SUPABASE_URL", "");
    const r = await entrar(
      new Request("http://localhost/api/panel/entrar", {
        method: "POST",
        headers: { "Content-Type": "application/json", origin: "http://localhost", host: "localhost", "user-agent": AGENTE },
        body: JSON.stringify({ clave: "clave-de-prueba" }),
      }),
    );
    expect(r.status).toBe(200);
    expect((await leerActividad())[0]).toMatchObject({ texto: "Entró al panel", equipo: "Celular Android · Chrome" });
    expect((await GET(new Request("http://localhost/api/panel/actividad"))).status).toBe(401);
  });

  it("reconoce equipos habituales", () => {
    expect(equipoDe("Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) Version/18.0 Safari/604.1")).toBe("iPhone · Safari");
    expect(equipoDe("Mozilla/5.0 (Windows NT 10.0) Chrome/140 Safari/537 Edg/140")).toBe("Computadora Windows · Edge");
    expect(equipoDe(null)).toBe("Equipo desconocido");
  });

  it("el PDF avisa solo cuando a un taco le falta alguna base", () => {
    const taco: ProductoPdf = {
      slug: "t", nombre: "Taco", categoria: "tacos", detalle: "", unidadVenta: "docena",
      valoresEje: [4, 6, 8], fotoUrl: "x", activo: true, agotado: false,
    };
    expect(detallePdf(taco)).toBe("");
    expect(detallePdf({ ...taco, valoresEje: [6, 8] })).toBe("Solo bases 6 y 8");
    expect(detallePdf({ ...taco, valoresEje: [6] })).toBe("Solo base 6");
  });
});
