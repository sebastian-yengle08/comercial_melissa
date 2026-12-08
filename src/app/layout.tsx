import type { Metadata, Viewport } from "next";
import { Cormorant, Montserrat } from "next/font/google";
import "./globals.css";

// Experimento "Liquid Glass" propuesto por ui-ux-pro-max: Cormorant + Montserrat.
// (Se conservan los nombres de variable para no tocar el resto del sistema.)
const besley = Cormorant({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-besley",
  display: "swap",
});

const albert = Montserrat({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-albert",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Consorcio Majoer · Insumos para calzado por docena",
  description:
    "Tacos, falsas, plataformas, microporoso, cartones y pegamento para calzado. Arma tu docena y recoge en tienda, en El Porvenir, Trujillo.",
};

export const viewport: Viewport = {
  themeColor: "#fafaf9",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={`${besley.variable} ${albert.variable}`}>
      <body>
        <a href="#contenido" className="saltar">
          Saltar al contenido
        </a>
        {children}
      </body>
    </html>
  );
}
