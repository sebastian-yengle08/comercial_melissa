"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function PanelEntrar() {
  const router = useRouter();
  const [clave, setClave] = useState("");
  const [error, setError] = useState("");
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
        body: JSON.stringify({ clave }),
      });
      if (res.ok) {
        router.refresh();
        return;
      }
      const datos = await res.json().catch(() => ({}));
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
      <button type="submit" aria-disabled={enviando} className="btn btn-vino btn-lg">
        {enviando ? "Entrando…" : "Entrar"}
      </button>
    </form>
  );
}
