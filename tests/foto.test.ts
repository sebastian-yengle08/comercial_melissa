import sharp from "sharp";
import { describe, expect, it, vi } from "vitest";
import { FOTO_LADO_MAX } from "@/domain/inventario";

vi.mock("server-only", () => ({}));
const { procesarFoto } = await import("@/lib/foto");

const imagen = (ancho: number, alto: number, formato: "jpeg" | "png" | "webp" = "jpeg") =>
  sharp({ create: { width: ancho, height: alto, channels: 3, background: "#b8651f" } })
    [formato]()
    .toBuffer();

describe("procesar foto del panel", () => {
  it("reduce una foto grande y la guarda como WebP", async () => {
    const r = await procesarFoto(await imagen(3000, 2000));
    if (!r.ok) throw new Error(r.error);
    const meta = await sharp(r.valor).metadata();
    expect(meta.format).toBe("webp");
    expect(Math.max(meta.width ?? 0, meta.height ?? 0)).toBe(FOTO_LADO_MAX);
    expect(meta.width! / meta.height!).toBeCloseTo(1.5, 1); // mantiene la proporción
  });

  it("no agranda una foto pequeña", async () => {
    const r = await procesarFoto(await imagen(400, 300, "png"));
    if (!r.ok) throw new Error(r.error);
    const meta = await sharp(r.valor).metadata();
    expect([meta.width, meta.height]).toEqual([400, 300]);
  });

  it("endereza la foto según la orientación del celular", async () => {
    const girada = await sharp({ create: { width: 800, height: 400, channels: 3, background: "#1f4a40" } })
      .jpeg()
      .withMetadata({ orientation: 6 }) // el celular la guardó de lado
      .toBuffer();
    const r = await procesarFoto(girada);
    if (!r.ok) throw new Error(r.error);
    const meta = await sharp(r.valor).metadata();
    expect([meta.width, meta.height]).toEqual([400, 800]);
  });

  it("no conserva la ubicación ni otros metadatos de la foto", async () => {
    const conDatos = await sharp({ create: { width: 200, height: 200, channels: 3, background: "#fff" } })
      .jpeg()
      .withExif({ IFD0: { Copyright: "dato-privado" } })
      .toBuffer();
    const r = await procesarFoto(conDatos);
    if (!r.ok) throw new Error(r.error);
    expect((await sharp(r.valor).metadata()).exif).toBeUndefined();
  });

  it("rechaza lo que no es una foto, sin importar cómo se llame", async () => {
    for (const bytes of [Buffer.from("esto no es una imagen"), Buffer.from("<svg xmlns='http://www.w3.org/2000/svg'/>"), Buffer.alloc(0)]) {
      const r = await procesarFoto(bytes);
      expect(r.ok).toBe(false);
    }
  });

  it("rechaza una imagen con demasiados píxeles", async () => {
    const enorme = await sharp({ create: { width: 9000, height: 9000, channels: 3, background: "#000" } })
      .png({ compressionLevel: 9 })
      .toBuffer();
    expect((await procesarFoto(enorme)).ok).toBe(false);
  });
});
