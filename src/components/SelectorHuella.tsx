"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { CATEGORIAS, nombreProducto, type Producto } from "@/data/muestras";
import { MAX_DOCENAS_HUELLA, SIN_PREFERENCIA_MARCA } from "@/domain/pedido";
import { formatearSoles } from "@/domain/precios";
import { agregarAlCarrito } from "@/lib/carrito";
import { VENTA_EN_LINEA } from "@/lib/config";
import { useNegocio } from "./NegocioContext";
import { useDisponibilidad } from "@/lib/disponibilidad";
import { useMarcas } from "@/lib/marcas";
import { ContadorCarrito } from "./ContadorCarrito";
import { GlifoProducto } from "./GlifoProducto";
import { IconoAtras, IconoCheck, IconoMas, IconoMenos } from "./Iconos";
import { ImagenProducto } from "./ImagenProducto";

/** Huellas: se venden por docena y por color (el color va en el nombre); el cliente elige la marca. */
export function SelectorHuella({ producto }: { producto: Producto }) {
  const { urlWhatsApp } = useNegocio();
  const { agotado, fotoUrl: fotoPanel } = useDisponibilidad(producto.slug);
  const portada = fotoPanel ?? producto.fotoUrl;
  const { cargando, marcas } = useMarcas();
  const nombre = nombreProducto(producto);
  const etiquetaCategoria = CATEGORIAS.find((x) => x.id === producto.categoria)?.etiqueta ?? "";

  const [elegida, setElegida] = useState("");
  const [docenas, setDocenas] = useState(1);
  const [agregada, setAgregada] = useState<{ n: number; marca: string } | null>(null);
  const [intento, setIntento] = useState(false);
  const avisoRef = useRef<HTMLDivElement>(null);

  const sinMarcas = !cargando && marcas.length === 0;
  // sin marcas cargadas la única opción real es "Sin preferencia de marca"
  // si la dueña quita la marca mientras se elige, hay que escoger otra
  const vigente = elegida === SIN_PREFERENCIA_MARCA || marcas.includes(elegida) ? elegida : "";
  const marca = sinMarcas ? SIN_PREFERENCIA_MARCA : vigente;
  const falta = !marca;

  function agregar() {
    if (agotado || cargando) return;
    if (falta) {
      setIntento(true);
      document.getElementById("campo-marca")?.focus();
      return;
    }
    agregarAlCarrito({ slug: producto.slug, cantidad: docenas, marca });
    setAgregada({ n: docenas, marca });
    setTimeout(() => avisoRef.current?.focus(), 0);
  }

  function cambiarDocenas(delta: number) {
    setDocenas((n) => Math.max(1, Math.min(MAX_DOCENAS_HUELLA, n + delta)));
    setAgregada(null);
  }

  return (
    <div className={`cat-${producto.categoria} flex min-h-dvh flex-col`}>
      <div
        aria-hidden="true"
        className="h-1.5 w-full"
        style={{ background: "linear-gradient(90deg, var(--color-vino-claro), var(--color-vino) 55%, var(--color-beige))" }}
      />
      <div className="mx-auto flex w-full max-w-[1100px] items-center justify-between px-5 pt-4">
        <Link href="/catalogo" aria-label="Volver al catálogo" className="btn !min-h-11 !w-11 !p-0 border border-tinta/20">
          <IconoAtras />
        </Link>
        <p className="font-display text-[22px]">Pedir huella</p>
        {VENTA_EN_LINEA ? <ContadorCarrito /> : <span aria-hidden="true" className="w-11" />}
      </div>

      <div className="mx-auto w-full max-w-[560px] flex-1 px-5 pb-8 pt-5">
        <section aria-labelledby="titulo-producto" className="relative">
          <div aria-hidden="true" className="absolute right-0 top-0 rounded-2xl bg-[var(--cat-fondo)] p-2">
            <GlifoProducto categoria={producto.categoria} ancho={56} />
          </div>
          <h1 id="titulo-producto" className="break-words pr-20 text-[34px] leading-none">
            {nombre}
          </h1>
          <p className="mt-2 pr-20 text-[15px] text-suave">{etiquetaCategoria} · Se vende por docena y por color</p>
          {agotado && (
            <p className="mt-3 rounded-2xl bg-tarjeta px-4 py-2.5 text-sm font-semibold text-vino">
              Este producto está agotado por ahora. Vuelve pronto.
            </p>
          )}
          {portada && (
            <ImagenProducto
              src={portada}
              alt={nombre}
              categoria={producto.categoria}
              prioridad
              sizes="(min-width: 768px) 600px, 100vw"
              className="mt-4 h-[230px] w-full rounded-2xl"
            />
          )}
        </section>

        <section aria-label="Elige marca y docenas" className="mt-6 flex flex-col gap-5">
          <div>
            <label htmlFor="campo-marca" className="mb-1.5 block text-[15px] font-bold">
              Marca
            </label>
            <select
              id="campo-marca"
              name="marca"
              className="caja"
              value={marca}
              disabled={cargando || sinMarcas}
              aria-invalid={intento && falta ? true : undefined}
              aria-describedby="ayuda-marca"
              onChange={(e) => {
                setElegida(e.target.value);
                setAgregada(null);
              }}
            >
              {cargando ? (
                <option value="">Cargando marcas…</option>
              ) : sinMarcas ? (
                <option value={SIN_PREFERENCIA_MARCA}>{SIN_PREFERENCIA_MARCA}</option>
              ) : (
                <>
                  <option value="">Elige una marca</option>
                  {marcas.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                  <option value={SIN_PREFERENCIA_MARCA}>{SIN_PREFERENCIA_MARCA}</option>
                </>
              )}
            </select>
            <p
              id="ayuda-marca"
              className={`mt-1.5 text-[14px] ${intento && falta ? "font-semibold text-vino" : "text-suave"}`}
            >
              {sinMarcas
                ? "Todavía no hay marcas cargadas. Pedimos sin preferencia de marca y te confirmamos por WhatsApp."
                : intento && falta
                  ? "Elige una marca para continuar."
                  : "Elige la marca de la huella o \u201CSin preferencia de marca\u201D."}
            </p>
          </div>

          <div className="tarjeta flex flex-wrap items-center justify-between gap-3 py-2 pl-4 pr-3">
            <span id="etiqueta-docenas" className="font-display text-[22px]">
              Docenas
            </span>
            <div className="flex items-center gap-3" role="group" aria-labelledby="etiqueta-docenas">
              <button
                type="button"
                className="contador-btn"
                aria-label={`Quitar una docena de ${nombre}`}
                aria-disabled={docenas <= 1}
                onClick={() => cambiarDocenas(-1)}
              >
                <IconoMenos />
              </button>
              <div className="min-w-16 text-center" aria-live="polite">
                <div className="font-display text-[28px] leading-none tabular-nums">{docenas}</div>
                <div className="text-[14px] text-suave">{docenas === 1 ? "docena" : "docenas"}</div>
              </div>
              <button
                type="button"
                className="contador-btn mas"
                aria-label={`Agregar una docena de ${nombre}`}
                aria-disabled={docenas >= MAX_DOCENAS_HUELLA}
                onClick={() => cambiarDocenas(1)}
              >
                <IconoMas />
              </button>
            </div>
          </div>
          <p className="-mt-3 text-[14px] text-suave">1 docena = 12 pares. Máximo {MAX_DOCENAS_HUELLA} docenas por pedido.</p>
        </section>

        <section aria-label="Resumen" className="mt-6 border-t border-linea pt-4">
          <div className="mb-3 flex items-center justify-between gap-3">
            <p className="flex-1 text-[14px] leading-snug text-suave">
              {docenas} {docenas === 1 ? "docena" : "docenas"}
              {marca ? ` · ${marca}` : ""}
            </p>
            <p className="whitespace-nowrap font-display text-[22px] leading-none tabular-nums">
              {formatearSoles(producto.precioCentimos, "Te lo cotizamos por WhatsApp")}
            </p>
          </div>
          {agregada ? (
            <div ref={avisoRef} tabIndex={-1} role="status" className="outline-none">
              <p className="mb-2 flex items-center gap-2 text-[15px] font-bold" style={{ color: "var(--color-exito)" }}>
                <IconoCheck size={18} />
                {agregada.n} {agregada.n === 1 ? "docena agregada" : "docenas agregadas"} a tu pedido
              </p>
              <div className="flex gap-2">
                <Link href="/catalogo" className="btn btn-borde flex-1">
                  Seguir viendo
                </Link>
                <Link href="/pedido" className="btn btn-vino flex-1">
                  Ir a mi pedido
                </Link>
              </div>
            </div>
          ) : agotado ? (
            <button type="button" aria-disabled="true" className="btn btn-suave btn-lg w-full">
              Agotado por ahora
            </button>
          ) : !VENTA_EN_LINEA && !falta && !cargando ? (
            <a
              href={
                urlWhatsApp(
                  `Hola, quiero ${docenas === 1 ? "1 docena" : `${docenas} docenas`} de ${nombre}, marca: ${marca}. ¿Me confirman precio y disponibilidad?`,
                ) ?? "#"
              }
              className="btn btn-vino btn-lg w-full"
            >
              Pedir por WhatsApp
            </a>
          ) : (
            <button
              type="button"
              onClick={agregar}
              aria-disabled={cargando || undefined}
              className={`btn btn-lg w-full ${falta || cargando ? "btn-suave" : "btn-vino"}`}
            >
              {falta ? "Elige una marca" : "Agregar a mi pedido"}
            </button>
          )}
        </section>
      </div>
    </div>
  );
}
