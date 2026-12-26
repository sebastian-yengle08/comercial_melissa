"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { ETIQUETA_PAGINA, type Pagina } from "@/domain/consultas";

type Datos = {
  hoy: number;
  ultimos7: number;
  ultimos30: number;
  porDia: { dia: string; n: number }[];
  porPagina: { pagina: Pagina; n: number }[];
  productos: { slug: string; nombre: string; n: number }[];
};

const plural = (n: number) => (n === 1 ? "1 toque" : `${n} toques`);
/** "2026-12-21" → "21 dic" (el día ya viene en hora de Lima). */
const corto = (dia: string) =>
  new Date(`${dia}T12:00:00Z`).toLocaleDateString("es-PE", { day: "numeric", month: "short", timeZone: "UTC" });

/** Cuántas veces tocaron un botón de WhatsApp del sitio: por día, por producto y por página. Todo anónimo. */
export function PanelConsultas() {
  const router = useRouter();
  const [d, setD] = useState<Datos | null>(null);
  const [error, setError] = useState(false);

  const cargar = useCallback(async () => {
    try {
      const res = await fetch("/api/panel/consultas", { cache: "no-store" });
      if (res.status === 401) return router.refresh();
      const j = await res.json();
      if (!res.ok) throw new Error(j.error);
      setD(j.resumen);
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
      <h1 className="text-4xl md:text-5xl">Consultas</h1>
      <p className="mt-1 max-w-[56ch] text-sm text-suave">
        Cuántas veces tocaron un botón de WhatsApp del sitio. No sabemos quién fue ni si llegó a enviar el mensaje.
      </p>
    </div>
  );

  if (error) {
    return (
      <div className="flex flex-col gap-4">
        {cabecera}
        <p role="alert" className="rounded-2xl bg-vino-10 px-4 py-3 text-sm font-semibold text-vino">
          No pudimos cargar las consultas.
        </p>
        <button type="button" className="btn btn-suave w-fit" onClick={cargar}>
          Intentar de nuevo
        </button>
      </div>
    );
  }
  if (!d) {
    return (
      <div className="flex flex-col gap-4">
        {cabecera}
        <p className="text-suave">Cargando…</p>
      </div>
    );
  }

  if (d.ultimos30 === 0) {
    return (
      <div className="flex flex-col gap-6">
        {cabecera}
        <div className="rounded-[22px] bg-[linear-gradient(135deg,#2a1a11,#5a3a26)] p-5 text-claro md:p-6">
          <p className="font-display text-2xl leading-snug">Todavía no hay toques que mostrar.</p>
          <p className="mt-2 max-w-[48ch] text-[15px] text-claro/80">
            Se empiezan a contar desde que esta versión del sitio está publicada. Cuando alguien toque un botón de
            WhatsApp, lo verás aquí.
          </p>
        </div>
      </div>
    );
  }

  const maxDia = Math.max(1, ...d.porDia.map((x) => x.n));
  const maxProd = Math.max(1, ...d.productos.map((x) => x.n));
  const maxPag = Math.max(1, ...d.porPagina.map((x) => x.n));
  const primero = d.porDia[0].dia;
  const ultimo = d.porDia[d.porDia.length - 1].dia;

  return (
    <div className="flex flex-col gap-7">
      {cabecera}

      <div className="rounded-[22px] bg-[linear-gradient(135deg,#2a1a11,#5a3a26)] p-5 text-claro md:p-6">
        <p className="font-display text-2xl leading-snug md:text-3xl">
          {d.hoy === 0 ? "Hoy todavía no hubo toques al botón." : `Hoy hubo ${plural(d.hoy)} al botón de WhatsApp.`}
        </p>
        <p className="mt-2 max-w-[52ch] text-[15px] text-claro/80">
          En los últimos 7 días fueron {plural(d.ultimos7)}, y en los últimos 30 días, {plural(d.ultimos30)}.
        </p>
      </div>

      <section aria-labelledby="cons-dias" className="flex flex-col gap-3">
        <h2 id="cons-dias" className="text-2xl">
          Día por día
        </h2>
        <p className="text-sm text-suave">
          Del {corto(primero)} al {corto(ultimo)}
        </p>
        <ul role="list" className="flex h-36 items-end gap-1 md:gap-2">
          {d.porDia.map((x) => (
            <li key={x.dia} className="flex h-full min-w-0 flex-1 flex-col justify-end gap-1">
              <span className="sr-only">
                {corto(x.dia)}: {plural(x.n)}
              </span>
              <span aria-hidden="true" className="text-center text-xs font-semibold text-vino">
                {x.n > 0 ? x.n : ""}
              </span>
              <span
                aria-hidden="true"
                className="block w-full rounded-t-md bg-[linear-gradient(to_top,#b8651f,#f0b45c)]"
                style={{ height: `${x.n === 0 ? 3 : Math.max(8, (x.n / maxDia) * 78)}%`, opacity: x.n === 0 ? 0.35 : 1 }}
              />
              <span aria-hidden="true" className="text-center text-xs text-suave">
                {Number(x.dia.slice(8))}
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="cons-prod" className="flex flex-col gap-3">
        <h2 id="cons-prod" className="text-2xl">
          Productos que más consultan
        </h2>
        {d.productos.length === 0 ? (
          <p className="text-sm text-suave">
            Todavía ningún toque vino desde un producto. Aquí aparecerán los modelos más consultados.
          </p>
        ) : (
          <ol className="flex max-w-[560px] flex-col gap-3">
            {d.productos.map((p) => (
              <li key={p.slug}>
                <div className="flex items-baseline justify-between gap-3">
                  <span className="font-semibold">{p.nombre}</span>
                  <span className="text-sm text-suave">{plural(p.n)}</span>
                </div>
                <div aria-hidden="true" className="mt-1 h-2.5 overflow-hidden rounded-full bg-vino-10">
                  <div
                    className="h-full rounded-full bg-[linear-gradient(90deg,#b8651f,#f0b45c)]"
                    style={{ width: `${(p.n / maxProd) * 100}%` }}
                  />
                </div>
              </li>
            ))}
          </ol>
        )}
      </section>

      <section aria-labelledby="cons-pag" className="flex flex-col gap-3">
        <h2 id="cons-pag" className="text-2xl">
          Desde qué página
        </h2>
        <ul role="list" className="flex max-w-[560px] flex-col gap-3">
          {d.porPagina.map((p) => (
            <li key={p.pagina}>
              <div className="flex items-baseline justify-between gap-3">
                <span className="font-semibold">{ETIQUETA_PAGINA[p.pagina]}</span>
                <span className="text-sm text-suave">{plural(p.n)}</span>
              </div>
              <div aria-hidden="true" className="mt-1 h-2.5 overflow-hidden rounded-full bg-vino-10">
                <div
                  className="h-full rounded-full bg-[linear-gradient(90deg,#1f4a40,#2e7d4f)]"
                  style={{ width: `${(p.n / maxPag) * 100}%` }}
                />
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
