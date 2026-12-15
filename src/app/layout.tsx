import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

// Sustituta de Sana Sans: grotesca limpia, pesos variables 400–500
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });

export const metadata: Metadata = {
  title: "Consorcio Majoer · Insumos para calzado por docena",
  description:
    "Tacos, falsas, plataformas, microporoso, cartones y pegamento para calzado. Arma tu docena y recógela en tienda, en El Porvenir, Trujillo, o pídela por delivery.",
};

export const viewport: Viewport = {
  themeColor: "#f5f5f4",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body className={inter.variable}>
        <a href="#contenido" className="saltar">
          Saltar al contenido
        </a>
        {children}
      </body>
    </html>
  );
}
