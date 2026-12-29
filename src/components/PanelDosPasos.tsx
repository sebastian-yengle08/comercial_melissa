"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useId, useState } from "react";

type Estado = { activa: boolean; desde: string | null; respaldos: number };
type Preparado = { secreto: string; enlace: string };

/** Verificación en dos pasos: además de la clave, un código de la app del teléfono. */
export function PanelDosPasos() {
  const router = useRouter();
  const id = useId();
  const [estado, setEstado] = useState<Estado | null>(null);
  const [clave, setClave] = useState("");
  const [codigo, setCodigo] = useState("");
  const [preparado, setPreparado] = useState<Preparado | null>(null);
  const [codigos, setCodigos] = useState<string[]>([]);
  const [error, setError] = useState("");
  const [ocupado, setOcupado] = useState(false);

  const cargar = useCallback(async () => {
    try {
      const res = await fetch("/api/panel/verificacion", { cache: "no-store" });
      if (res.status === 401) return router.refresh();
      if (res.ok) setEstado(await res.json());
    } catch {
      setError("No pudimos cargar la verificación en dos pasos.");
    }
  }, [router]);

  useEffect(() => {
    // carga inicial desde el servidor
    // eslint-disable-next-line react-hooks/set-state-in-effect
    cargar();
  }, [cargar]);

  async function enviar(accion: "preparar" | "confirmar" | "desactivar", e: React.FormEvent) {
    e.preventDefault();
    if (ocupado) return;
    setOcupado(true);
    setError("");
    try {
      const res = await fetch("/api/panel/verificacion", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ accion, clave, codigo, secreto: preparado?.secreto }),
      });
      const d = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(d.error ?? "No pudimos guardar.");
      setCodigo("");
      if (accion === "preparar") return setPreparado(d);
      setClave("");
      setPreparado(null);
      setCodigos(d.codigos ?? []);
      await cargar();
    } catch (err) {
      setError(err instanceof Error ? err.message : "No hay conexión. No se guardó.");
    } finally {
      setOcupado(false);
    }
  }

  const campoClave = (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={`${id}-clave`} className="font-semibold">
        Tu clave
      </label>
      <input
        id={`${id}-clave`}
        type="password"
        autoComplete="current-password"
        value={clave}
        onChange={(e) => setClave(e.target.value)}
        className="caja"
      />
    </div>
  );
  const campoCodigo = (etiqueta: string) => (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={`${id}-codigo`} className="font-semibold">
        {etiqueta}
      </label>
      <input
        id={`${id}-codigo`}
        inputMode={estado?.activa ? "text" : "numeric"}
        autoComplete="one-time-code"
        value={codigo}
        onChange={(e) => setCodigo(e.target.value)}
        className="caja"
      />
    </div>
  );

  if (!estado) return null;
  return (
    <section aria-labelledby={`${id}-titulo`} className="flex max-w-[560px] flex-col gap-4 border-t border-linea pt-5">
      <div>
        <h2 id={`${id}-titulo`} className="text-2xl">
          Código en tu teléfono
        </h2>
        <p className="mt-1 text-sm text-suave">
          {estado.activa
            ? `Activado. Para entrar desde un equipo nuevo se pide tu clave y el código de la app. Te quedan ${estado.respaldos} códigos de respaldo.`
            : "Además de la clave, se pedirá un código de 6 dígitos que solo aparece en tu teléfono. Así no basta con saber la clave."}
        </p>
      </div>

      {codigos.length > 0 && (
        <div className="rounded-[22px] bg-[linear-gradient(135deg,#1f4a40,#2e7d4f)] p-5 text-claro">
          <p className="font-display text-xl">Guarda estos códigos de respaldo</p>
          <p className="mt-1 text-sm text-claro/85">
            Anótalos en un papel. Cada uno sirve una vez, si pierdes el teléfono. No se vuelven a mostrar.
          </p>
          <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1 font-mono text-[15px]">
            {codigos.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
          <button type="button" className="btn btn-oro mt-4" onClick={() => setCodigos([])}>
            Ya los anoté
          </button>
        </div>
      )}

      {estado.activa ? (
        <details>
          <summary className="flex min-h-11 cursor-pointer items-center text-[15px] font-bold text-vino">
            Desactivar el código
          </summary>
          <form onSubmit={(e) => enviar("desactivar", e)} className="mt-2 flex flex-col gap-4" noValidate>
            {campoClave}
            {campoCodigo("Código de la app o de respaldo")}
            <button type="submit" className="btn btn-suave w-fit" disabled={ocupado || !clave || !codigo}>
              Desactivar
            </button>
          </form>
        </details>
      ) : !preparado ? (
        <form onSubmit={(e) => enviar("preparar", e)} className="flex flex-col gap-4" noValidate>
          <p className="text-sm">
            Primero instala <strong>Google Authenticator</strong> (o una app parecida) en tu teléfono.
          </p>
          {campoClave}
          <button type="submit" className="btn btn-vino w-fit" disabled={ocupado || !clave}>
            Activar el código
          </button>
        </form>
      ) : (
        <form onSubmit={(e) => enviar("confirmar", e)} className="flex flex-col gap-4" noValidate>
          <p className="text-sm">
            1. Agrega la cuenta a la app. Si estás en el teléfono que la tiene, toca el botón. Si no, elige en la app
            «Ingresar clave de configuración» y escribe la clave de abajo.
          </p>
          <a href={preparado.enlace} className="btn btn-oro w-fit">
            Abrir en la app
          </a>
          <p className="break-all rounded-2xl bg-vino-10 px-4 py-3 font-mono text-[15px]">
            {preparado.secreto.match(/.{4}/g)?.join(" ")}
          </p>
          {campoCodigo("2. Escribe el código de 6 dígitos que muestra la app")}
          <button type="submit" className="btn btn-vino w-fit" disabled={ocupado || codigo.length < 6}>
            Confirmar
          </button>
        </form>
      )}
      <p role="alert" className="text-sm font-semibold text-vino empty:hidden">
        {error}
      </p>
    </section>
  );
}
