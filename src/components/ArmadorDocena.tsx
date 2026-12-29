"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { CATEGORIAS, nombreProducto, type Producto } from "@/data/muestras";
import {
  DOCENAS_ARMADAS_TACOS,
  PARES_POR_DOCENA,
  TAPILLAS,
  agregarPar,
  ajustarComposicion,
  esDocenaCompleta,
  faltan,
  mismaComposicion,
  nombreValor,
  paresDe,
  quitarPar,
  serieNormalPara,
  totalPares,
  type Composicion,
} from "@/domain/docena";
import { fraseComposicion } from "@/domain/frases";
import { cantidadMaxima } from "@/domain/pedido";
import { formatearSoles } from "@/domain/precios";
import { agregarAlCarrito } from "@/lib/carrito";
import { VENTA_EN_LINEA } from "@/lib/config";
import { useNegocio } from "./NegocioContext";
import { useDisponibilidad } from "@/lib/disponibilidad";
import { ContadorCarrito } from "./ContadorCarrito";
import { IconoAtras, IconoCheck, IconoMas, IconoMenos } from "./Iconos";
import { GlifoProducto } from "./GlifoProducto";
import { ImagenProducto } from "./ImagenProducto";

const COLOR_BASE: Record<number, string> = {
  4: "var(--color-base4)",
  6: "var(--color-vino)",
  8: "var(--color-tinta)",
};

export function ArmadorDocena({ producto }: { producto: Producto }) {
  const { urlWhatsApp } = useNegocio();
  const { marca, gama, agotado, fotoUrl: fotoPanel } = useDisponibilidad(producto.slug);
  const eje = producto.eje ?? "base";
  const esTaco = eje === "base";
  const nombre = nombreProducto(producto);
  // Tacos, falsas y plataformas tienen serie normal; solo se ofrece si todos sus valores existen en el producto.
  const serieNormal = serieNormalPara(producto.eje, producto.valoresEje);

  const etiquetas = producto.etiquetasEje;
  const propias = !!etiquetas?.length;
  // base 4, 6 y 8 tienen su color; las demás toman uno según su posición
  const tono = (v: number) => (!propias && COLOR_BASE[v]) || Object.values(COLOR_BASE)[producto.valoresEje.indexOf(v) % 3];

  const [c, setC] = useState<Composicion>({});
  // las bases pueden cambiar desde el panel con la página abierta: se ajusta lo ya marcado y se avisa
  const [vistas, setVistas] = useState({ valores: producto.valoresEje, etiquetas });
  const [cambioDeMedidas, setCambioDeMedidas] = useState(false);
  if (
    producto.valoresEje.join() !== vistas.valores.join() ||
    (etiquetas ?? []).join() !== (vistas.etiquetas ?? []).join()
  ) {
    const ahora = { valores: producto.valoresEje, etiquetas };
    const ajustada = ajustarComposicion(c, eje, vistas, ahora);
    setVistas(ahora);
    setC(ajustada);
    if (totalPares(ajustada) < totalPares(c)) setCambioDeMedidas(true);
  }
  // la foto que subió la dueña pasa a ser la portada; las extras del catálogo siguen detrás
  const portada = fotoPanel ?? producto.fotoUrl;
  const fotos = portada ? [portada, ...producto.fotosExtra.filter((f) => f !== portada)] : [];
  const [fotoSel, setFotoSel] = useState(0);
  // cuántas docenas iguales se piden (50 docenas = una sola línea); el texto se guarda aparte para poder teclearlo
  const maxDocenas = cantidadMaxima(producto);
  const [docenasTxt, setDocenasTxt] = useState("1");
  const docenas = Math.min(maxDocenas, Math.max(1, Number.parseInt(docenasTxt, 10) || 1));
  const [enviando, setEnviando] = useState(false);
  const [agregada, setAgregada] = useState(false);
  const avisoRef = useRef<HTMLDivElement>(null);
  const [tapilla, setTapilla] = useState<(typeof TAPILLAS)[number]["id"]>("camel");

  const serieAplicada = serieNormal ? mismaComposicion(c, serieNormal) : false;
  const etiquetaCategoria = CATEGORIAS.find((x) => x.id === producto.categoria)?.etiqueta ?? "";
  // un par por casilla, en el orden de las bases o tallas del producto
  const celdas = producto.valoresEje.flatMap((v) => Array.from({ length: paresDe(c, v) }, () => v));
  const urlDudas = urlWhatsApp(`Hola, tengo dudas para armar mi docena de ${nombre}.`);
  const total = totalPares(c);
  const completa = esDocenaCompleta(c);
  const falta = faltan(c);
  const colorEstado = completa ? "var(--color-exito)" : "var(--color-vino)";
  const tapillaNombre = TAPILLAS.find((t) => t.id === tapilla)?.etiqueta.toLowerCase() ?? "";
  const resumen =
    fraseComposicion(c, eje, { conTotal: !esTaco, etiquetas }) + (esTaco ? ` · tapilla ${tapillaNombre}` : "");

  function agregarAlPedido() {
    if (!completa || enviando || agotado) return;
    setEnviando(true); // un doble toque no debe crear dos docenas
    agregarAlCarrito({
      slug: producto.slug,
      cantidad: docenas,
      composicion: c,
      tapilla: esTaco ? tapilla : undefined,
    });
    setAgregada(true);
    // el botón pulsado desaparece: el foco pasa al aviso para no perderse
    setTimeout(() => avisoRef.current?.focus(), 0);
  }

  /** Tocar la docena después de agregarla: el aviso ya no describe lo que se ve. */
  function cambiar(f: (x: Composicion) => Composicion) {
    setC(f);
    setCambioDeMedidas(false);
    setAgregada(false);
    setEnviando(false);
  }

  function cambiarDocenas(n: number) {
    setDocenasTxt(String(Math.min(maxDocenas, Math.max(1, n))));
    setAgregada(false);
    setEnviando(false);
  }

  function armarOtra() {
    setC({});
    setDocenasTxt("1");
    setAgregada(false);
    setEnviando(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <div className={`cat-${producto.categoria} flex min-h-dvh flex-col`}>
      {/* franja de la marca, igual que en el resto del sistema */}
      <div
        aria-hidden="true"
        className="h-1.5 w-full"
        style={{ background: "linear-gradient(90deg, var(--color-vino-claro), var(--color-vino) 55%, var(--color-beige))" }}
      />
      {/* Barra superior: atrás, título, bolsa */}
      <div className="mx-auto flex w-full max-w-[1100px] items-center justify-between px-5 pt-4">
        <Link
          href={`/catalogo?cat=${producto.categoria}`}
          aria-label="Volver al catálogo"
          className="btn !min-h-11 !w-11 !p-0 border border-tinta/20"
        >
          <IconoAtras />
        </Link>
        <p className="font-display text-[22px]">Armar mi docena</p>
        {VENTA_EN_LINEA ? <ContadorCarrito /> : <span aria-hidden="true" className="w-11" />}
      </div>

      <div className="mx-auto w-full max-w-[1100px] flex-1 md:grid md:grid-cols-[minmax(0,1fr)_minmax(380px,460px)] md:items-start md:gap-x-12 md:px-5 md:pt-6">
        {/* Producto, foto y avance */}
        <section
          aria-labelledby="titulo-producto"
          className="relative border-y border-linea bg-tarjeta px-5 pb-5 pt-5 md:sticky md:top-6 md:row-span-2 md:rounded-[12px] md:border md:p-6"
        >
          <div
            aria-hidden="true"
            className="absolute right-5 top-5 rounded-2xl bg-[var(--cat-fondo)] p-2 md:right-6 md:top-6"
          >
            <GlifoProducto categoria={producto.categoria} ancho={56} />
          </div>
          <h1 id="titulo-producto" className="break-words pr-20 text-[34px] leading-none md:text-[44px]">
            {nombre}
          </h1>
          <p className="mt-2 pr-20 text-[15px] text-suave">
            {etiquetaCategoria} · {[marca, gama].filter(Boolean).map((t) => `${t} · `)}
            {esTaco
              ? producto.medida
                ? `Medida ${producto.medida} · `
                : `${producto.detalle} · `
              : `${producto.detalle} · `}
            1 docena = {PARES_POR_DOCENA} pares
          </p>
          {agotado && (
            <p className="mt-3 rounded-2xl bg-tarjeta px-4 py-2.5 text-sm font-semibold text-vino">
              Este producto está agotado por ahora. Vuelve pronto.
            </p>
          )}

          {portada && (
            <>
              <ImagenProducto
                src={fotos[Math.min(fotoSel, fotos.length - 1)]}
                alt={nombre}
                categoria={producto.categoria}
                prioridad
                sizes="(min-width: 1024px) 600px, 100vw"
                className="mt-4 h-[150px] w-full rounded-2xl md:aspect-[4/3] md:h-auto"
              />
              {fotos.length > 1 && (
                <ul role="list" className="mt-2 flex gap-2">
                  {fotos.map((f, i) => (
                    <li key={f}>
                      <button
                        type="button"
                        aria-label={`Ver foto ${i + 1} de ${fotos.length}`}
                        aria-pressed={i === fotoSel}
                        onClick={() => setFotoSel(i)}
                        className={`block overflow-hidden rounded-xl border-2 ${i === fotoSel ? "border-vino" : "border-transparent opacity-70"}`}
                      >
                        <ImagenProducto
                          src={f}
                          alt=""
                          decorativa
                          categoria={producto.categoria}
                          sizes="64px"
                          className="h-12 w-16"
                        />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </>
          )}

          {/* Tablero de la docena: 12 casillas que se llenan con cada par */}
          <ul
            aria-hidden="true"
            className="mt-5 grid grid-cols-12 gap-1 rounded-[16px] bg-[var(--cat-fondo)] p-2.5 md:gap-1.5 md:p-3"
          >
            {Array.from({ length: PARES_POR_DOCENA }, (_, i) => {
              const v = celdas[i];
              const alto = v === undefined ? 0 : propias ? 60 + (v - 1) * 8 : esTaco ? 34 + (v - 4) * 16.5 : 40 + v * 6;
              const fondo = esTaco ? tono(v ?? producto.valoresEje[0]) : "var(--cat)";
              const letra = esTaco && v !== undefined && tono(v) === COLOR_BASE[4] ? "text-tinta" : "text-white";
              return (
                <li
                  key={i}
                  className="relative flex aspect-[1/2.2] items-end rounded-md border-[1.5px] border-dashed border-[var(--cat)]/35 p-[2px]"
                >
                  {v !== undefined && (
                    <span
                      key={`${i}-${v}`}
                      className={`celda-llena flex w-full items-start justify-center rounded-[4px] pt-0.5 text-[12px] font-bold ${letra}`}
                      style={{ height: `${alto}%`, background: fondo }}
                    >
                      {propias ? etiquetas?.[v - 1]?.split("-")[0] : v}
                    </span>
                  )}
                </li>
              );
            })}
          </ul>

          <div
            role="progressbar"
            aria-label="Pares de la docena"
            aria-valuemin={0}
            aria-valuemax={PARES_POR_DOCENA}
            aria-valuenow={total}
            aria-valuetext={`${total} de ${PARES_POR_DOCENA} pares`}
            className="relative mt-4 h-9"
          >
            {/* cinta de medir del zapatero: cada par pinta un tramo y los 12 completan la medida */}
            <div aria-hidden="true" className="cinta-medir !h-9 rounded-md opacity-25" />
            <div
              aria-hidden="true"
              className="absolute inset-0 transition-[clip-path] duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none"
              style={{ clipPath: `inset(0 ${100 - (total / PARES_POR_DOCENA) * 100}% 0 0)` }}
            >
              <div className="cinta-medir !h-9 rounded-md" />
            </div>
          </div>
          <p role="status" className="sr-only">
            Llevas {total} de {PARES_POR_DOCENA} pares.{" "}
            {completa ? "Docena completa." : falta === 1 ? "Falta 1 par." : `Faltan ${falta} pares.`}
          </p>
          <div className="mt-2.5 flex items-center justify-between gap-3">
            <p className="text-[15px] font-bold">
              Llevas {total} de {PARES_POR_DOCENA} pares
            </p>
            {completa ? (
              <p className="flex items-center gap-1 rounded-full bg-exito/10 px-2.5 py-0.5 text-[14px] font-bold text-exito">
                <IconoCheck size={14} />
                Docena completa
              </p>
            ) : null}
          </div>
        </section>

        {/* Controles */}
        <section aria-label="Arma tu docena" className="px-5 pt-4 md:px-0 md:pt-0">
          {/* una vez elegida, la serie normal baja de peso: el botón lleno queda para "Agregar a mi pedido" */}
          {serieNormal && (
            <>
              <button
                type="button"
                onClick={() => cambiar(() => serieNormal)}
                className={`btn btn-lg w-full ${serieAplicada ? "btn-borde" : "btn-vino"}`}
              >
                {serieAplicada ? (
                  <>
                    <IconoCheck size={18} />
                    Serie normal elegida
                  </>
                ) : (
                  "Usar serie normal (un toque)"
                )}
              </button>
              <p className="mt-1.5 text-center text-[14px] text-suave">
                {fraseComposicion(serieNormal, eje, { conTotal: !esTaco })}
              </p>
            </>
          )}
          {urlDudas && (
            <p className="mt-1 text-center text-[14px]">
              <a href={urlDudas} className="inline-flex min-h-11 items-center font-semibold text-vino underline underline-offset-4">
                ¿Dudas de qué serie pedir? Escríbenos
              </a>
            </p>
          )}

          {esTaco ? (
            <fieldset className="mt-4">
              <legend className="mb-2 text-[14px] font-bold">Tapilla</legend>
              <div className="flex gap-2">
                {TAPILLAS.filter((t) => t.id !== "otra").map((t) => {
                  const on = t.id === tapilla;
                  return (
                    <label
                      key={t.id}
                      className={`flex min-h-12 flex-1 cursor-pointer items-center justify-center gap-2 rounded-full border-[1.5px] text-sm font-semibold transition-[transform,background-color,border-color] duration-150 active:scale-[0.97] has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-vino ${
                        on ? "border-vino bg-vino-10" : "border-linea bg-tarjeta"
                      }`}
                    >
                      <input
                        type="radio"
                        name="tapilla"
                        value={t.id}
                        checked={on}
                        onChange={() => setTapilla(t.id)}
                        className="sr-only"
                      />
                      <span
                        aria-hidden="true"
                        className="h-4 w-4 rounded-[4px] border-[1.5px] border-tinta"
                        style={{ background: t.color }}
                      />
                      {on ? <IconoCheck size={16} /> : null}
                      {t.etiqueta}
                    </label>
                  );
                })}
              </div>
            </fieldset>
          ) : null}

          {esTaco && !propias ? (
            <div className="mt-4">
              <h2 className="mb-2 font-sans text-[14px] font-bold tracking-normal">
                O elige una docena ya armada
              </h2>
              <div className="flex flex-wrap gap-2">
                {DOCENAS_ARMADAS_TACOS.filter((d) =>
                  Object.keys(d.composicion).every((k) => !propias && producto.valoresEje.includes(Number(k))),
                ).map((d) => (
                  <button
                    key={d.id}
                    type="button"
                    className="chip"
                    aria-pressed={mismaComposicion(c, d.composicion)}
                    onClick={() => cambiar(() => d.composicion)}
                  >
                    {d.etiqueta}
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          <h2 className="mb-2 mt-5 font-sans text-[14px] font-bold tracking-normal">
            {esTaco ? "O arma par por par" : "Pares por talla"}
          </h2>
          {!esTaco && (
            <p className="-mt-1 mb-2 text-[14px] text-suave">
              Cada talla cuenta pares completos: izquierda y derecha.
            </p>
          )}
          <ul role="list" className="flex flex-col gap-2">
            {producto.valoresEje.map((valor) => {
              const n = paresDe(c, valor);
              const nombreMedida = nombreValor(eje, valor, etiquetas);
              const etiqueta = nombreMedida[0].toUpperCase() + nombreMedida.slice(1);
              const alto = propias ? 14 + (valor - 1) * 4 : esTaco ? 10 + (valor - 4) * 4.5 : 22;
              return (
                <li
                  key={valor}
                  role="group"
                  aria-label={`${etiqueta}, ${n} ${n === 1 ? "par" : "pares"}`}
                  className="tarjeta flex min-h-[58px] flex-wrap items-center justify-between gap-y-2 py-1.5 pl-4 pr-2.5"
                >
                  <div className="flex items-center gap-2.5">
                    <span
                      aria-hidden="true"
                      className="w-3.5 rounded-[3px]"
                      style={{ height: alto, background: esTaco ? tono(valor) : "var(--color-tinta)" }}
                    />
                    <span className="font-display text-[22px]">{etiqueta}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      className="contador-btn"
                      aria-label={`Quitar un par de ${etiqueta.toLowerCase()}`}
                      aria-disabled={n === 0}
                      onClick={() => cambiar((x) => quitarPar(x, valor))}
                    >
                      <IconoMenos />
                    </button>
                    <div className="min-w-12 text-center">
                      <div className="font-display text-[28px] leading-none tabular-nums">{n}</div>
                      <div className="text-[14px] text-suave">pares</div>
                    </div>
                    <button
                      type="button"
                      className="contador-btn mas"
                      aria-label={`Agregar un par de ${etiqueta.toLowerCase()}`}
                      aria-disabled={completa}
                      onClick={() => cambiar((x) => agregarPar(x, valor))}
                    >
                      <IconoMas />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>

        </section>

        {/* Resumen y acción */}
        <section
          aria-label="Resumen de la docena"
          className={`sticky bottom-0 mt-5 border-t px-5 pb-3 pt-2.5 compacta:pb-2 compacta:pt-2 transition-colors duration-300 md:static md:mt-5 md:rounded-[22px] md:border md:px-5 ${
            completa
              ? "border-oro/60 bg-[linear-gradient(120deg,#fbdc9c,#f0b45c_60%,#d98a2b)] text-vino-oscuro"
              : "border-transparent bg-[linear-gradient(120deg,#1f4a40,#2a1a11)] text-claro"
          }`}
        >
          {cambioDeMedidas && (
            <p role="alert" className="mb-2 rounded-xl bg-tarjeta px-3 py-2 text-[14px] font-semibold leading-snug text-vino">
              Cambiaron las {esTaco ? "bases" : "tallas"} disponibles y quitamos los pares que ya no hay. Revisa tu docena.
            </p>
          )}
          <div className="mb-2 flex items-center justify-between gap-3 compacta:sr-only">
            <p className={`flex-1 text-[14px] leading-snug ${completa ? "text-vino-oscuro/80" : "text-claro/80"}`}>
              {total > 0
                ? `${docenas} ${docenas === 1 ? "docena" : "docenas"}: ${resumen}`
                : "Elige cómo armar tu docena"}
            </p>
            <p
              className={`text-right tabular-nums ${
                producto.precioCentimos == null
                  ? "max-w-[36%] font-sans text-[14px] font-semibold leading-tight"
                  : "whitespace-nowrap font-display text-[22px] leading-none"
              }`}
            >
              {formatearSoles(producto.precioCentimos, "Te lo cotizamos por WhatsApp")}
            </p>
          </div>
          {agregada ? (
            <div ref={avisoRef} tabIndex={-1} role="status" className="outline-none">
              <p className="mb-2 flex items-center gap-2 text-[15px] font-bold" style={{ color: "var(--color-exito)" }}>
                <IconoCheck size={18} />
                {docenas === 1 ? "1 docena agregada" : `${docenas} docenas agregadas`} a tu pedido
              </p>
              <div className="grid grid-cols-2 gap-2">
                <button type="button" onClick={armarOtra} className="btn btn-borde">
                  Armar otra igual
                </button>
                <Link href={`/catalogo?cat=${producto.categoria}`} className="btn btn-borde">
                  Seguir comprando
                </Link>
                <Link href="/pedido" className="btn btn-vino col-span-2">
                  Ir a mi pedido
                </Link>
              </div>
            </div>
          ) : agotado ? (
            <button type="button" aria-disabled="true" className="btn btn-suave btn-lg w-full">
              Agotado por ahora
            </button>
          ) : completa ? (
            <>
              <div className="mb-2.5 flex items-center justify-between gap-3 compacta:mb-2">
                <label htmlFor="docenas-iguales" className="text-[15px] font-bold compacta:text-[14px] compacta:leading-tight">
                  ¿Cuántas docenas iguales?
                </label>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    className="contador-btn"
                    aria-label="Quitar una docena"
                    aria-disabled={docenas <= 1}
                    onClick={() => cambiarDocenas(docenas - 1)}
                  >
                    <IconoMenos />
                  </button>
                  <input
                    id="docenas-iguales"
                    inputMode="numeric"
                    autoComplete="off"
                    value={docenasTxt}
                    onChange={(e) => {
                      setDocenasTxt(e.target.value.replace(/\D/g, "").slice(0, 3));
                      setAgregada(false);
                      setEnviando(false);
                    }}
                    onBlur={() => setDocenasTxt(String(docenas))}
                    aria-describedby="docenas-pares"
                    className="caja !min-h-11 !w-[72px] text-center font-display text-[22px] tabular-nums"
                  />
                  <button
                    type="button"
                    className="contador-btn mas"
                    aria-label="Agregar una docena"
                    aria-disabled={docenas >= maxDocenas}
                    onClick={() => cambiarDocenas(docenas + 1)}
                  >
                    <IconoMas />
                  </button>
                </div>
              </div>
              <p id="docenas-pares" className="mb-2.5 text-[14px] tabular-nums text-suave compacta:sr-only">
                {docenas} {docenas === 1 ? "docena" : "docenas"} = {docenas * PARES_POR_DOCENA} pares. Máximo {maxDocenas}.
              </p>
            {VENTA_EN_LINEA ? (
              <button
                type="button"
                onClick={agregarAlPedido}
                disabled={enviando}
                className="btn btn-vino btn-lg w-full"
              >
                Agregar {docenas === 1 ? "a mi pedido" : `${docenas} docenas a mi pedido`}
                {esTaco ? ` · tapilla ${tapillaNombre}` : ""}
              </button>
            ) : (
              <a
                href={
                  urlWhatsApp(
                    `Hola, quiero ${docenas === 1 ? "1 docena" : `${docenas} docenas`} de ${nombre}: ${resumen}. ¿Me confirman precio y disponibilidad?`,
                  ) ?? "#"
                }
                className="btn btn-vino btn-lg w-full"
              >
                Pedir {docenas === 1 ? "esta docena" : `${docenas} docenas`} por WhatsApp
              </a>
            )}
            </>
          ) : (
            <button type="button" aria-disabled="true" className="btn btn-lg w-full !bg-claro/15 !text-claro">
              {falta === 1 ? "Falta 1 par" : `Faltan ${falta} pares`}
            </button>
          )}
        </section>
      </div>
    </div>
  );
}
