"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useId, useState } from "react";
import { CLAVE_MIN } from "@/domain/clave";

type Estado = { propia: boolean; actualizado: string | null };

const fecha = (iso: string) =>
  new Date(iso).toLocaleDateString("es-PE", { day: "numeric", month: "long", year: "numeric", timeZone: "America/Lima" });

/** La dueña elige su propia clave de acceso. Pide la actual y no guarda ni muestra la clave en ningún lado. */
export function PanelClave() {
  const router = useRouter();
  const id = useId();
  const [estado, setEstado] = useState<Estado | null>(null);
  const [errorCarga, setErrorCarga] = useState(false);
  const [actual, setActual] = useState("");
  const [nueva, setNueva] = useState("");
  const [repetida, setRepetida] = useState("");
  const [ver, setVer] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [aviso, setAviso] = useState<{ texto: string; error: boolean } | null>(null);

  const cargar = useCallback(async () => {
    try {
      const res = await fetch("/api/panel/clave", { cache: "no-store" });
      if (res.status === 401) return router.refresh();
      const d = await res.json();
      if (!res.ok) throw new Error();
      setEstado(d);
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

  async function guardar(e: React.FormEvent) {
    e.preventDefault();
    if (guardando) return;
    if (nueva !== repetida) return setAviso({ texto: "Las dos claves nuevas no son iguales.", error: true });
    setGuardando(true);
    setAviso(null);
    try {
      const res = await fetch("/api/panel/clave", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ actual, nueva }),
      });
      const d = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(d.error ?? "No pudimos guardar la clave.");
      setEstado({ propia: true, actualizado: d.actualizado });
      setActual("");
      setNueva("");
      setRepetida("");
      setAviso({ texto: "Listo. Tu clave nueva ya funciona; úsala la próxima vez que entres.", error: false });
    } catch (err) {
      setAviso({ texto: err instanceof Error ? err.message : "No hay conexión. No se guardó.", error: true });
    } finally {
      setGuardando(false);
    }
  }

  const cabecera = (
    <div>
      <h1 className="text-4xl md:text-5xl">Seguridad</h1>
      <p className="mt-1 max-w-[56ch] text-sm text-suave">
        La clave con la que entras al panel. Puedes cambiarla cuando quieras, por la que prefieras.
      </p>
    </div>
  );

  if (errorCarga) {
    return (
      <div className="flex flex-col gap-4">
        {cabecera}
        <p role="alert" className="rounded-2xl bg-vino-10 px-4 py-3 text-sm font-semibold text-vino">
          No pudimos cargar los datos de seguridad.
        </p>
        <button type="button" className="btn btn-suave w-fit" onClick={cargar}>
          Intentar de nuevo
        </button>
      </div>
    );
  }

  const tipo = ver ? "text" : "password";
  return (
    <div className="flex flex-col gap-6">
      {cabecera}

      {estado && (
        <div className="rounded-[22px] bg-[linear-gradient(135deg,#1f4a40,#2e7d4f)] p-5 text-claro md:p-6">
          <p className="font-display text-2xl leading-snug">
            {estado.propia ? "Entras con tu propia clave." : "Todavía entras con la clave que te dieron."}
          </p>
          <p className="mt-2 max-w-[52ch] text-[15px] text-claro/85">
            {estado.propia && estado.actualizado
              ? `La cambiaste el ${fecha(estado.actualizado)}.`
              : "Cámbiala por una que solo tú conozcas: así nadie más puede entrar."}
          </p>
        </div>
      )}

      <form onSubmit={guardar} className="flex max-w-[560px] flex-col gap-5" noValidate autoComplete="off">
        <div className="flex flex-col gap-1.5">
          <label htmlFor={`${id}-act`} className="font-semibold">
            Clave actual
          </label>
          <input
            id={`${id}-act`}
            type={tipo}
            autoComplete="current-password"
            value={actual}
            onChange={(e) => {
              setActual(e.target.value);
              setAviso(null);
            }}
            className="caja"
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor={`${id}-nue`} className="font-semibold">
            Clave nueva
          </label>
          <input
            id={`${id}-nue`}
            type={tipo}
            autoComplete="new-password"
            value={nueva}
            onChange={(e) => {
              setNueva(e.target.value);
              setAviso(null);
            }}
            aria-describedby={`${id}-nue-ayuda`}
            className="caja"
          />
          <p id={`${id}-nue-ayuda`} className="text-sm text-suave">
            Mínimo {CLAVE_MIN} caracteres. Puede ser una frase fácil de recordar, con espacios y tildes.
          </p>
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor={`${id}-rep`} className="font-semibold">
            Repite la clave nueva
          </label>
          <input
            id={`${id}-rep`}
            type={tipo}
            autoComplete="new-password"
            value={repetida}
            onChange={(e) => {
              setRepetida(e.target.value);
              setAviso(null);
            }}
            className="caja"
          />
        </div>
        <label className="flex min-h-11 w-fit items-center gap-2 text-[15px] font-semibold">
          <input type="checkbox" checked={ver} onChange={(e) => setVer(e.target.checked)} className="size-5 accent-[#2a1a11]" />
          Mostrar las claves mientras escribo
        </label>

        <div className="flex flex-col gap-3">
          <button
            type="submit"
            className="btn btn-vino btn-lg w-fit"
            disabled={guardando || !actual || !nueva || !repetida}
          >
            {guardando ? "Guardando…" : "Cambiar mi clave"}
          </button>
          <p
            role={aviso?.error ? "alert" : "status"}
            className={`text-sm font-semibold empty:hidden ${aviso?.error ? "text-vino" : "text-exito"}`}
          >
            {aviso?.texto}
          </p>
        </div>
      </form>

      <section aria-labelledby={`${id}-olv`} className="flex max-w-[560px] flex-col gap-2 border-t border-linea pt-4">
        <h2 id={`${id}-olv`} className="text-2xl">
          Si olvidas tu clave
        </h2>
        <p className="text-sm text-suave">
          No se puede ver ni recuperar: se guarda cifrada. Escríbele a Sebastián Yengle (su contacto está en Ayuda) y
          te devuelve el acceso para que elijas una nueva.
        </p>
      </section>
    </div>
  );
}
