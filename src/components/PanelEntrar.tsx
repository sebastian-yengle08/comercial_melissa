"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function PanelEntrar() {
  const router = useRouter();
  const [clave, setClave] = useState("");
  const [error, setError] = useState("");
  const [pideCodigo, setPideCodigo] = useState(false);
  const [codigo, setCodigo] = useState("");
  const [recordar, setRecordar] = useState(true);
  const [enviando, setEnviando] = useState(false);

  async function entrar(e: React.FormEvent) {
    e.preventDefault();
    if (enviando) return;
    setEnviando(true);
    setError("");
    try {
      const res = await fetch("/api/panel/entrar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(pideCodigo ? { clave, codigo, recordar } : { clave }),
      });
      if (res.ok) {
        router.refresh();
        return;
      }
      const datos = await res.json().catch(() => ({}));
      if (datos.pideCodigo) {
        setPideCodigo(true);
        setError(datos.error ?? "");
        return;
      }
      setError(datos.error ?? "No pudimos entrar. Inténtalo otra vez.");
    } catch {
      setError("No hay conexión. Revisa tu internet e inténtalo otra vez.");
    } finally {
      setEnviando(false);
    }
  }

  return (
    <form onSubmit={entrar} className="tarjeta mx-auto mt-10 flex max-w-[420px] flex-col gap-4 p-6">
      <div>
        <h1 className="text-4xl">Panel de la dueña</h1>
        <p className="mt-1 text-sm text-suave">Aquí subes las fotos del catálogo y marcas lo que se agotó.</p>
      </div>
      <div>
        <label htmlFor="clave" className="mb-1.5 block text-sm font-semibold">
          Clave
        </label>
        <input
          id="clave"
          type="password"
          autoComplete="current-password"
          value={clave}
          onChange={(e) => setClave(e.target.value)}
          aria-invalid={!!error}
          aria-describedby={error ? "error-clave" : undefined}
          className="caja"
        />
        {error && (
          <p id="error-clave" role="alert" className="mt-1.5 text-sm font-semibold text-error">
            {error}
          </p>
        )}
      </div>
      {pideCodigo && (
        <div className="flex flex-col gap-2">
          <label htmlFor="codigo" className="text-sm font-semibold">
            Código de tu app
          </label>
          <input
            id="codigo"
            autoComplete="one-time-code"
            autoFocus
            value={codigo}
            onChange={(e) => setCodigo(e.target.value)}
            aria-describedby="codigo-ayuda"
            className="caja"
          />
          <p id="codigo-ayuda" className="text-sm text-suave">
            Los 6 dígitos de Google Authenticator. Sin el teléfono, usa un código de respaldo.
          </p>
          <label className="flex min-h-11 items-center gap-2 text-[15px] font-semibold">
            <input type="checkbox" checked={recordar} onChange={(e) => setRecordar(e.target.checked)} className="size-5 accent-[#2a1a11]" />
            No pedirlo en este equipo por 30 días
          </label>
        </div>
      )}
      <button type="submit" aria-disabled={enviando} className="btn btn-vino btn-lg">
        {enviando ? "Entrando…" : "Entrar"}
      </button>
    </form>
  );
}
