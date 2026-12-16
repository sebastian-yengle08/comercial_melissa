import type { NextConfig } from "next";

const config: NextConfig = {
  reactStrictMode: true,
  // Probar desde el celular en la misma red Wi-Fi (solo desarrollo; no afecta producción).
  // También los enlaces de reenvío de puertos de VS Code (*.devtunnels.ms).
  allowedDevOrigins: ["192.168.*.*", "10.*.*.*", "*.devtunnels.ms"],
  // Las fotos reales vendrán del almacenamiento de Supabase (solo ese servidor, solo lectura pública).
  images: {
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
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
          { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
        ],
      },
      // el panel y su API nunca se guardan en caché
      { source: "/panel/:path*", headers: [{ key: "Cache-Control", value: "no-store" }] },
      { source: "/api/panel/:path*", headers: [{ key: "Cache-Control", value: "no-store" }] },
    ];
  },
};

export default config;
