import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
import { guardarClave, nuevaSesion, sesionValida } from "@/lib/panel-clave";
import { tokenPanel } from "@/lib/panel-auth";

afterEach(() => vi.unstubAllEnvs());

describe("sesión del panel", () => {
  it("cambiar la clave cierra las sesiones anteriores y PANEL_CLAVE sola ya no fabrica sesiones", async () => {
    vi.stubEnv("PANEL_CLAVE", "clave-de-prueba");
    vi.stubEnv("SUPABASE_URL", "");
    await guardarClave("primera frase propia");
    const vieja = await nuevaSesion();
    expect(await sesionValida(vieja)).toBe(true);
    await guardarClave("segunda frase propia");
    expect(await sesionValida(vieja)).toBe(false);
    expect(await sesionValida(tokenPanel())).toBe(false);
    expect(await sesionValida(await nuevaSesion())).toBe(true);
  });
});
