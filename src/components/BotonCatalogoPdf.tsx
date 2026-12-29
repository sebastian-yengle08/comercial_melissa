"use client";

import { useState } from "react";
import type { ProductoPdf } from "@/domain/catalogo-pdf";
import { useNegocio } from "./NegocioContext";

/** Arma el catálogo en PDF con lo que hay en este momento (productos visibles, fotos y agotados) y lo descarga. */
export function BotonCatalogoPdf() {
  const negocio = useNegocio();
  const [estado, setEstado] = useState("");
  const [ocupado, setOcupado] = useState(false);
  const [error, setError] = useState("");

  async function descargar() {
    setError("");
    setOcupado(true);
    setEstado("Juntando los productos…");
    try {
      const res = await fetch("/api/panel/productos", { cache: "no-store" });
      const d = (await res.json()) as { productos?: ProductoPdf[]; error?: string };
      if (!res.ok || !d.productos) throw new Error(d.error);
      // el dibujo del PDF solo se descarga cuando se usa
      const { catalogoPdf } = await import("@/lib/catalogo-pdf-lienzo");
      const bytes = await catalogoPdf(
        d.productos,
        {
          nombre: "Consorcio Majoer S.A.C",
          telefono: negocio.telefono,
          telefonoTexto: negocio.telefonoTexto,
          direccion: negocio.direccion,
          sitio: window.location.origin,
          fecha: new Date().toLocaleDateString("es-PE", { day: "numeric", month: "long", year: "numeric" }),
        },
        (hecho, total) => setEstado(`Cargando fotos: ${hecho} de ${total}…`),
      );
      const url = URL.createObjectURL(new Blob([bytes], { type: "application/pdf" }));
      const a = document.createElement("a");
      a.href = url;
      a.download = "Catalogo-Consorcio-Majoer.pdf";
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 60_000);
      setEstado("Catálogo descargado. Búscalo en Descargas.");
    } catch {
      setEstado("");
      setError("No pudimos armar el catálogo. Revisa tu conexión e inténtalo de nuevo.");
    } finally {
      setOcupado(false);
    }
  }

  return (
    <div className="flex flex-col items-start gap-2">
      <button type="button" className="btn btn-vino" onClick={descargar} disabled={ocupado}>
        {ocupado ? "Armando catálogo…" : "Descargar catálogo en PDF"}
      </button>
      <p role="status" className="text-sm font-semibold text-suave">
        {estado}
      </p>
      {error && (
        <p role="alert" className="rounded-2xl bg-vino-10 px-4 py-3 text-sm font-semibold text-vino">
          {error}
        </p>
      )}
    </div>
  );
}
