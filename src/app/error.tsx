"use client";

import { BandaFoto } from "@/components/BandaFoto";

/** Si algo falla al mostrar una página. No se muestran detalles técnicos al visitante. */
export default function ErrorDePagina({ retry }: { error: unknown; retry: () => void }) {
  return (
    <main id="contenido" className="min-h-dvh pb-16">
      <BandaFoto titulo="Algo salió mal">
        <p className="mt-2 max-w-xl text-[17px] text-claro/85">
          No pudimos mostrar esta página. Revisa tu conexión e inténtalo otra vez.
        </p>
      </BandaFoto>
      <div className="mx-auto flex max-w-[1180px] flex-wrap gap-3 px-5 pt-8">
        <button type="button" onClick={() => retry()} className="btn btn-vino btn-lg">
          Intentar otra vez
        </button>
        {/* enlace normal a propósito: recarga el sitio desde cero */}
        <a href="/" className="btn btn-borde btn-lg">
          Ir al inicio
        </a>
      </div>
    </main>
  );
}
