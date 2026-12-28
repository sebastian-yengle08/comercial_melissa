import type { Metadata, Viewport } from "next";
import { Fraunces, Instrument_Sans } from "next/font/google";
import "./globals.css";
import { ActualizacionAutomatica } from "@/components/ActualizacionAutomatica";
import { NegocioProvider } from "@/components/NegocioContext";
import { RastreoWhatsApp } from "@/components/RastreoWhatsApp";
import { URL_SITIO } from "@/lib/config";
import { leerNegocio } from "@/lib/negocio";

// "Taller de calzado": Fraunces (serifa blanda, como sello sobre cuero) + Instrument Sans.
// (Se conservan los nombres de variable para no tocar el resto del sistema.)
const besley = Fraunces({
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["opsz", "SOFT"],
  variable: "--font-besley",
  display: "swap",
});

const albert = Instrument_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-albert",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(URL_SITIO),
  openGraph: { type: "website", locale: "es_PE", siteName: "Consorcio Majoer" },
  title: "Consorcio Majoer · Insumos para calzado por docena",
  description:
    "Tacos, falsas, plataformas, microporoso, cartones y pegamento para calzado. Arma tu docena y recógela en tienda, en El Porvenir, Trujillo, o pídela por delivery.",
};

export const viewport: Viewport = {
  themeColor: "#f6efe4",
  width: "device-width",
  initialScale: 1,
};

// Los datos del negocio se editan desde el panel: las páginas se regeneran cada minuto (y al guardar, al instante).
export const revalidate = 60;

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const negocio = await leerNegocio();
  return (
    <html lang="es" className={`${besley.variable} ${albert.variable}`}>
      <body>
        <a href="#contenido" className="saltar">
          Saltar al contenido
        </a>
        <NegocioProvider datos={negocio}>{children}</NegocioProvider>
        <RastreoWhatsApp />
        <ActualizacionAutomatica />
      </body>
    </html>
  );
}
