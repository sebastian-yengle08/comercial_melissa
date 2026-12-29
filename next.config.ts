import type { NextConfig } from "next";

const esProduccion = process.env.NODE_ENV === "production";

/**
 * Política de contenido: la página solo carga lo suyo, más el mapa de Google.
 * Los scripts en línea los pone Next.js (hidratación); quitar 'unsafe-inline' exigiría nonces y
 * volver dinámicas todas las páginas. En desarrollo Next necesita eval y websockets.
 */
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${esProduccion ? "" : " 'unsafe-eval'"}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  `connect-src 'self'${esProduccion ? "" : " ws: wss:"}`,
  "frame-src https://www.google.com",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  ...(esProduccion ? ["upgrade-insecure-requests"] : []),
].join("; ");

const config: NextConfig = {
  reactStrictMode: true,
  // no anunciar con qué está hecho el sitio
  poweredByHeader: false,
  // Probar desde el celular en la misma red Wi-Fi (solo desarrollo; no afecta producción).
  // También los enlaces de reenvío de puertos de VS Code (*.devtunnels.ms).
  allowedDevOrigins: ["192.168.*.*", "10.*.*.*", "*.devtunnels.ms"],
  // Las fotos reales vendrán del almacenamiento de Supabase (solo ese servidor, solo lectura pública).
  images: {
    // AVIF pesa menos que WebP; el navegador que no lo entiende recibe WebP
    formats: ["image/avif", "image/webp"],
    remotePatterns: process.env.SUPABASE_URL
      ? [
          {
            protocol: "https",
            hostname: new URL(process.env.SUPABASE_URL).hostname,
            pathname: "/storage/v1/object/public/**",
          },
        ]
      : [],
  },
  // Cabeceras de seguridad que no cambian cómo se ve ni cómo funciona la página.
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
          { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
          { key: "Content-Security-Policy", value: csp },
        ],
      },
      // el panel y su API nunca se guardan en caché
      { source: "/panel/:path*", headers: [{ key: "Cache-Control", value: "no-store" }] },
      { source: "/api/panel/:path*", headers: [{ key: "Cache-Control", value: "no-store" }] },
    ];
  },
};

export default config;
