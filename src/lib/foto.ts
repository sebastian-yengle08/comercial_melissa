import "server-only";
import sharp from "sharp";
import { FORMATOS_FOTO, FOTO_LADO_MAX, type Resultado } from "@/domain/inventario";

/**
 * Prepara una foto subida desde el panel: la revisa por su contenido (no por el nombre ni por
 * lo que diga el navegador), la endereza según el celular, la reduce y la guarda como WebP
 * sin metadatos (así no viaja la ubicación GPS que algunos celulares guardan en la foto).
 */
export async function procesarFoto(bytes: Uint8Array): Promise<Resultado<Buffer>> {
  try {
    // límite de píxeles: evita que una imagen pequeña en bytes pero enorme al abrirse agote la memoria
    const base = sharp(bytes, { limitInputPixels: 60_000_000, failOn: "error" });
    const meta = await base.metadata();
    if (!meta.format || !(FORMATOS_FOTO as readonly string[]).includes(meta.format)) {
      return { ok: false, error: "Sube una foto en JPG, PNG o WebP." };
    }
    if ((meta.pages ?? 1) > 1) return { ok: false, error: "Sube una foto fija, no una animación." };
    const webp = await base
      .rotate()
      .resize({ width: FOTO_LADO_MAX, height: FOTO_LADO_MAX, fit: "inside", withoutEnlargement: true })
      .webp({ quality: 82 })
      .toBuffer();
    return { ok: true, valor: webp };
  } catch {
    return { ok: false, error: "No pudimos leer esa foto. Prueba con otra." };
  }
}
