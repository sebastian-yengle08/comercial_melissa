import type { MetadataRoute } from "next";
import { URL_SITIO } from "@/lib/config";

// El panel no se nombra aquí a propósito: ya lleva noindex y este archivo es público.
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/", disallow: "/api/" }, sitemap: `${URL_SITIO}/sitemap.xml` };
}
