"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useId, useState } from "react";
import { type DatosNegocio, LIMITES_NEGOCIO, telefonoTexto, urlWhatsAppDe } from "@/domain/negocio";

type Formulario = { telefono: string; direccion: string; mensajeInteres: string; horario: string };

const aFormulario = (d: DatosNegocio): Formulario => ({ ...d, telefono: telefonoTexto(d.telefono) });

/** Datos que ven los clientes (WhatsApp, dirección, mensaje, horario): se editan aquí y cambian en todo el sitio. */
export function PanelNegocio() {
  const router = useRouter();
  const id = useId();
  const [guardado, setGuardado] = useState<DatosNegocio | null>(null);
  const [f, setF] = useState<Formulario | null>(null);
  const [errorCarga, setErrorCarga] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [aviso, setAviso] = useState<{ texto: string; error: boolean } | null>(null);

  const cargar = useCallback(async () => {
    try {
      const res = await fetch("/api/panel/negocio", { cache: "no-store" });
      if (res.status === 401) return router.refresh();
      const d = await res.json();
      if (!res.ok) throw new Error(d.error);
      setGuardado(d.negocio);
      setF(aFormulario(d.negocio));
      setErrorCarga(false);
    } catch {
      setErrorCarga(true);
    }
  }, [router]);

  useEffect(() => {
    // carga inicial desde el servidor
    // eslint-disable-next-line react-hooks/set-state-in-effect
    cargar();
  }, [cargar]);

  const cabecera = (
    <div>
      <h1 className="text-4xl md:text-5xl">Negocio</h1>
      <p className="mt-1 max-w-[56ch] text-sm text-suave">
        Lo que ven tus clientes. Al guardar, el cambio se ve en todo el sitio.
      </p>
    </div>
  );

  if (errorCarga) {
    return (
      <div className="flex flex-col gap-4">
        {cabecera}
        <p role="alert" className="rounded-2xl bg-vino-10 px-4 py-3 text-sm font-semibold text-vino">
          No pudimos cargar los datos del negocio.
        </p>
        <button type="button" className="btn btn-suave w-fit" onClick={cargar}>
          Intentar de nuevo
        </button>
      </div>
    );
  }
  if (!f || !guardado) {
    return (
      <div className="flex flex-col gap-4">
        {cabecera}
        <p className="text-suave">Cargando…</p>
      </div>
    );
  }

  const cambio = (campo: keyof Formulario, valor: string) => {
    setF({ ...f, [campo]: valor });
    setAviso(null);
  };
  const sinCambios = JSON.stringify(f) === JSON.stringify(aFormulario(guardado));

  async function guardar(e: React.FormEvent) {
    e.preventDefault();
    if (!f) return;
    setGuardando(true);
    setAviso(null);
    try {
      const res = await fetch("/api/panel/negocio", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(f),
      });
      const d = await res.json();
      if (res.status === 401) return router.refresh();
      if (!res.ok) throw new Error(d.error ?? "No pudimos guardar.");
      setGuardado(d.negocio);
      setF(aFormulario(d.negocio));
      setAviso({ texto: "Guardado. Ya se ve en el sitio.", error: false });
    } catch (err) {
      setAviso({ texto: err instanceof Error ? err.message : "No pudimos guardar.", error: true });
    } finally {
      setGuardando(false);
    }
  }

  const probar = urlWhatsAppDe(guardado.telefono, guardado.mensajeInteres);

  return (
    <div className="flex flex-col gap-6">
      {cabecera}
      <form onSubmit={guardar} className="flex max-w-[560px] flex-col gap-5" noValidate>
        <div className="flex flex-col gap-1.5">
          <label htmlFor={`${id}-tel`} className="font-semibold">
            WhatsApp del negocio
          </label>
          <input
            id={`${id}-tel`}
            type="tel"
            inputMode="tel"
            autoComplete="off"
            value={f.telefono}
            onChange={(e) => cambio("telefono", e.target.value)}
            aria-describedby={`${id}-tel-ayuda`}
            className="caja"
          />
          <p id={`${id}-tel-ayuda`} className="text-sm text-suave">
            9 dígitos. A este número escriben los clientes desde todos los botones de WhatsApp.
          </p>
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor={`${id}-dir`} className="font-semibold">
            Dirección del local
          </label>
          <input
            id={`${id}-dir`}
            type="text"
            autoComplete="off"
            maxLength={LIMITES_NEGOCIO.direccion.max}
            value={f.direccion}
            onChange={(e) => cambio("direccion", e.target.value)}
            aria-describedby={`${id}-dir-ayuda`}
            className="caja"
          />
          <p id={`${id}-dir-ayuda`} className="text-sm text-suave">
            Sale en el pie, en el mapa de la portada y en los Términos. Escríbela completa, con el distrito.
          </p>
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor={`${id}-msg`} className="font-semibold">
            Mensaje que se abre en WhatsApp
          </label>
          <textarea
            id={`${id}-msg`}
            rows={3}
            maxLength={LIMITES_NEGOCIO.mensaje.max}
            value={f.mensajeInteres}
            onChange={(e) => cambio("mensajeInteres", e.target.value)}
            aria-describedby={`${id}-msg-ayuda`}
            className="caja min-h-24 resize-y"
          />
          <p id={`${id}-msg-ayuda`} className="text-sm text-suave">
            Es el texto que te llega cuando alguien toca el botón general de WhatsApp. Los botones de cada producto
            llevan su propio mensaje.
          </p>
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor={`${id}-hor`} className="font-semibold">
            Horario de atención <span className="font-normal text-suave">(opcional)</span>
          </label>
          <input
            id={`${id}-hor`}
            type="text"
            autoComplete="off"
            maxLength={LIMITES_NEGOCIO.horario.max}
            value={f.horario}
            onChange={(e) => cambio("horario", e.target.value)}
            aria-describedby={`${id}-hor-ayuda`}
            placeholder="Por ejemplo: Lunes a sábado de 8:00 a 18:00"
            className="caja"
          />
          <p id={`${id}-hor-ayuda`} className="text-sm text-suave">
            Se muestra en el pie del sitio. Si lo dejas vacío, no se muestra.
          </p>
        </div>

        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <button type="submit" className="btn btn-vino btn-lg" disabled={guardando || sinCambios}>
              {guardando ? "Guardando…" : "Guardar cambios"}
            </button>
            {sinCambios && !aviso && <p className="text-sm text-suave">No hay cambios por guardar.</p>}
          </div>
          <p
            role={aviso?.error ? "alert" : "status"}
            className={`text-sm font-semibold empty:hidden ${aviso?.error ? "text-vino" : "text-exito"}`}
          >
            {aviso?.texto}
          </p>
        </div>
      </form>

      <section aria-labelledby={`${id}-ver`} className="flex max-w-[560px] flex-col gap-2 border-t border-linea pt-4">
        <h2 id={`${id}-ver`} className="text-2xl">
          Revisa cómo quedó
        </h2>
        <p className="text-sm text-suave">
          Estos enlaces usan lo que ya está guardado. Para probar el botón, se abre WhatsApp con tu mensaje.
        </p>
        <div className="flex flex-wrap gap-x-5">
          {probar && (
            <a
              href={probar}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center font-bold text-vino underline underline-offset-4"
            >
              Probar el botón de WhatsApp
            </a>
          )}
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center font-bold text-vino underline underline-offset-4"
          >
            Ver el sitio
          </a>
        </div>
      </section>
    </div>
  );
}
