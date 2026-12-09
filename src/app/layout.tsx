import type { Metadata, Viewport } from "next";
import { Fraunces, Instrument_Sans } from "next/font/google";
import "./globals.css";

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
  title: "Consorcio Majoer · Insumos para calzado por docena",
  description:
    "Tacos, falsas, plataformas, microporoso, cartones y pegamento para calzado. Arma tu docena y recógela en tienda, en El Porvenir, Trujillo, o pídela por delivery.",
};

export const viewport: Viewport = {
  themeColor: "#f6efe4",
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
