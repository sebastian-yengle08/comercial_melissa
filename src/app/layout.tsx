import type { Metadata, Viewport } from "next";
import { Albert_Sans, Besley } from "next/font/google";
import "./globals.css";

const besley = Besley({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-besley",
  display: "swap",
});

const albert = Albert_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-albert",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Almacenes Majoer · Insumos para calzado por docena",
  description:
    "Tacos, falsas, plataformas, microporoso, cartones y pegamento para calzado. Arma tu docena y recoge en tienda, en El Porvenir, Trujillo.",
};

export const viewport: Viewport = {
  themeColor: "#f6f1e7",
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
