"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { CATEGORIAS, type Categoria } from "@/data/muestras";
import type { Enfoque } from "./PanelProductos";

type Fila = { slug: string; categoria: Categoria; fotoUrl: string | null; agotado: boolean };

/**
 * Pantalla de entrada del panel: dice cuál es la siguiente tarea concreta (con datos reales)
 * y deja el avance por categoría a un toque de la lista ya filtrada.
 */
export function PanelInicio({ ir }: { ir: (e: Enfoque) => void }) {
  const router = useRouter();
  const [filas, setFilas] = useState<Fila[] | null>(null);
  const [error, setError] = useState(false);

  const cargar = useCallback(async () => {
    try {
      const res = await fetch("/api/panel/productos", { cache: "no-store" });
      if (res.status === 401) return router.refresh();
      const d = await res.json();
      if (!res.ok) throw new Error(d.error);
      setFilas(d.productos);
      setError(false);
    } catch {
      setError(true);
    }
  }, [router]);

  useEffect(() => {
    // carga inicial desde el servidor
    // eslint-disable-next-line react-hooks/set-state-in-effect
    cargar();
  }, [cargar]);

  const cabecera = (
    <div>
      <h1 className="text-4xl md:text-5xl">Inicio</h1>
      <p className="mt-1 text-sm text-suave">Lo que toca hoy en el catálogo.</p>
    </div>
  );

  if (error) {
    return (
      <div className="flex flex-col gap-4">
        {cabecera}
        <p role="alert" className="rounded-2xl bg-vino-10 px-4 py-3 text-sm font-semibold text-vino">
          No pudimos cargar el resumen.
        </p>
        <button type="button" className="btn btn-suave w-fit" onClick={cargar}>
          Intentar de nuevo
        </button>
      </div>
    );
  }
  if (!filas) {
    return (
      <div className="flex flex-col gap-4">
        {cabecera}
        <p className="text-suave">Cargando…</p>
      </div>
    );
  }

  const sinFoto = filas.filter((f) => !f.fotoUrl).length;
  const agotados = filas.filter((f) => f.agotado).length;
  const categorias = CATEGORIAS.map((c) => {
    const deEsta = filas.filter((f) => f.categoria === c.id);
    const conFoto = deEsta.filter((f) => f.fotoUrl).length;
    return { id: c.id, etiqueta: c.etiqueta, total: deEsta.length, conFoto, falta: deEsta.length - conFoto };
  }).filter((c) => c.total > 0);
  // la categoría a la que menos le falta es la que más rápido se puede cerrar
  const cerca = categorias.filter((c) => c.falta > 0).sort((a, b) => a.falta - b.falta || b.total - a.total)[0];

  return (
    <div className="flex flex-col gap-6">
      {cabecera}

      <section
        aria-labelledby="siguiente"
        className="rounded-2xl bg-[linear-gradient(135deg,var(--color-vino-claro),var(--color-vino)_55%,var(--color-vino-oscuro))] p-5 text-[#f6efe4] shadow-[0_18px_30px_-22px_rgb(19_11_7/0.7)]"
      >
        {cerca ? (
          <>
            <h2 id="siguiente" className="font-display text-[28px] leading-[1.1] md:text-[34px]">
              {cerca.falta === 1
                ? `Termina ${cerca.etiqueta}: falta 1 foto`
                : `Sigue con ${cerca.etiqueta}: faltan ${cerca.falta} fotos`}
            </h2>
            <p className="mt-2 max-w-[44ch] text-[15px] text-[#f6efe4]/85">
              {sinFoto === 1 ? "Es la última foto de todo el catálogo." : `En todo el catálogo faltan ${sinFoto} fotos.`}
            </p>
            <button
              type="button"
              className="btn btn-oro btn-lg mt-4"
              onClick={() => ir({ filtro: "sin-foto", categoria: cerca.id })}
            >
              {cerca.falta === 1 ? "Subir la foto que falta" : `Subir fotos de ${cerca.etiqueta}`}
            </button>
          </>
        ) : (
          <>
            <h2 id="siguiente" className="font-display text-[28px] leading-[1.1] md:text-[34px]">
              Todos los productos tienen foto
            </h2>
            <p className="mt-2 max-w-[44ch] text-[15px] text-[#f6efe4]/85">
              Ahora solo queda marcar lo que se agote.
            </p>
          </>
        )}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-x-4 border-t border-white/15 pt-1">
          <p className="py-2 text-[15px] text-[#f6efe4]/90">
            {agotados === 0
              ? "No hay productos agotados."
              : agotados === 1
                ? "1 producto está marcado como agotado."
                : `${agotados} productos están marcados como agotados.`}
          </p>
          {agotados > 0 && (
            <button
              type="button"
              className="inline-flex min-h-11 items-center font-bold text-[#f0b45c] underline underline-offset-4"
              onClick={() => ir({ filtro: "agotados", categoria: "todas" })}
            >
              Revisar los agotados
            </button>
          )}
        </div>
      </section>

      <section aria-labelledby="avance">
        <div className="flex items-end justify-between gap-3">
          <h2 id="avance" className="text-2xl">
            Avance de fotos
          </h2>
          <p className="text-[15px] tabular-nums text-suave">
            {filas.length - sinFoto} de {filas.length}
          </p>
        </div>
        <ul role="list" className="mt-2 flex flex-col">
          {categorias.map((c) => {
            const pct = Math.round((c.conFoto / c.total) * 100);
            return (
              <li key={c.id} className="border-b border-linea last:border-b-0">
                <button
                  type="button"
                  disabled={c.falta === 0}
                  onClick={() => ir({ filtro: "sin-foto", categoria: c.id })}
                  aria-label={c.falta === 0 ? `${c.etiqueta}: todos con foto` : `${c.etiqueta}: faltan ${c.falta}. Ver los que faltan`}
                  className="grid min-h-12 w-full grid-cols-[104px_1fr_auto] items-center gap-3 text-left enabled:hover:bg-vino-10 disabled:opacity-70"
                >
                  <span className="text-[16px] font-semibold">{c.etiqueta}</span>
                  <span aria-hidden="true" className="h-2 overflow-hidden rounded-full bg-vino-20">
                    <span
                      className="block h-full rounded-full bg-[linear-gradient(90deg,#b8651f,#f0b45c)]"
                      style={{ width: `${pct}%` }}
                    />
                  </span>
                  <span className="text-[15px] tabular-nums text-suave">
                    {c.conFoto}/{c.total}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
