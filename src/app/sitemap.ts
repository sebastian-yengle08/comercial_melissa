import type { MetadataRoute } from "next";
import { URL_SITIO } from "@/lib/config";
import { leerCatalogo } from "@/lib/productos-repo";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const fichas = (await leerCatalogo()).filter((p) => p.unidadVenta === "docena").map((p) => `/producto/${p.slug}`);
  return ["/", "/catalogo", "/armar", "/terminos", "/privacidad", ...fichas].map((ruta) => ({ url: URL_SITIO + ruta }));
}
