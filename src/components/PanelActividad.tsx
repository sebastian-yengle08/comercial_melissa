"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useId, useState } from "react";

type Fila = { creado: string; texto: string; equipo: string };

const PRIMERAS = 10;
const fecha = new Intl.DateTimeFormat("es-PE", {
  timeZone: "America/Lima",
  day: "numeric",
  month: "short",
  hour: "numeric",
  minute: "2-digit",
});

/** Quién entró y qué se cambió, para notar algo que ella no hizo. */
export function PanelActividad() {
  const router = useRouter();
  const id = useId();
  const [filas, setFilas] = useState<Fila[] | null>(null);
  const [todas, setTodas] = useState(false);
  const [error, setError] = useState("");

  const cargar = useCallback(async () => {
    try {
      const res = await fetch("/api/panel/actividad", { cache: "no-store" });
      if (res.status === 401) return router.refresh();
      const d = await res.json();
      if (!res.ok) throw new Error(d.error);
      setFilas(d.items);
      setError("");
    } catch {
      setError("No pudimos cargar la actividad.");
    }
  }, [router]);

  useEffect(() => {
    // carga inicial desde el servidor
    // eslint-disable-next-line react-hooks/set-state-in-effect
    cargar();
  }, [cargar]);

  return (
    <section aria-labelledby={`${id}-titulo`} className="flex max-w-[560px] flex-col gap-3 border-t border-linea pt-5">
      <div>
        <h2 id={`${id}-titulo`} className="text-2xl">
          Actividad reciente
        </h2>
        <p className="mt-1 text-sm text-suave">
          Lo que se hizo en el panel en los últimos 90 días. Si ves algo que no hiciste, cambia tu clave.
        </p>
      </div>
      {error && (
        <p role="alert" className="text-sm font-semibold text-error">
          {error}
        </p>
      )}
      {filas?.length === 0 && <p className="text-[15px]">Todavía no hay nada anotado.</p>}
      {!!filas?.length && (
        <ul role="list" className="flex flex-col">
          {filas.slice(0, todas ? filas.length : PRIMERAS).map((f, i) => (
            <li key={`${f.creado}-${i}`} className="border-b border-linea py-2.5">
              <p className="break-words text-[15px] font-semibold">{f.texto}</p>
              <p className="text-[13px] text-suave">
                {fecha.format(new Date(f.creado))} · {f.equipo}
              </p>
            </li>
          ))}
        </ul>
      )}
      {!todas && (filas?.length ?? 0) > PRIMERAS && (
        <button type="button" className="btn btn-suave w-fit" onClick={() => setTodas(true)}>
          Ver más
        </button>
      )}
    </section>
  );
}
