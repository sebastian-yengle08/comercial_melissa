"use client";

import { useEffect, useMemo, useState, useId } from "react";
import {
  CATEGORIAS as CATEGORIAS_BASE,
  ETIQUETA_UNIDAD,
  nombreProducto,
  type Categoria,
  type Producto,
  type UnidadVenta,
} from "@/data/muestras";
import { useNegocio } from "./NegocioContext";
import { IconoBuscar } from "./Iconos";
import { TarjetaProducto } from "./TarjetaProducto";

type Filtro = "todos" | Categoria;

const CATEGORIAS: Array<{ id: Filtro; etiqueta: string }> = [
  { id: "todos", etiqueta: "Todos" },
  ...CATEGORIAS_BASE,
];

const LOTE = 24;

const sinTildes = (s: string) =>
  s.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

export function CatalogoCliente({
  productos,
  inicial = "todos",
}: {
  productos: readonly Producto[];
  inicial?: Filtro;
}) {
  const { urlWhatsApp } = useNegocio();
  const [categoria, setCategoria] = useState<Filtro>(inicial);
  const [consulta, setConsulta] = useState("");
  const [unidad, setUnidad] = useState<"todas" | UnidadVenta>("todas");

  /** La categoría queda en la dirección: al volver desde un producto se conserva. */
  function elegirCategoria(c: Filtro) {
    setCategoria(c);
    window.history.replaceState(null, "", c === "todos" ? "/catalogo" : `/catalogo?cat=${c}`);
  }
  function quitarFiltros() {
    elegirCategoria("todos");
    setConsulta("");
    setUnidad("todas");
  }

  const visibles = useMemo(() => {
    const q = sinTildes(consulta.trim());
    return productos.filter((p) => {
      if (categoria !== "todos" && p.categoria !== categoria) return false;
      if (unidad !== "todas" && p.unidadVenta !== unidad) return false;
      if (!q) return true;
      return sinTildes(`${nombreProducto(p)} ${p.detalle}`).includes(q);
    });
  }, [productos, categoria, consulta, unidad]);

  // Se muestran por lotes: 209 tarjetas de una vez son una página de 33 000 px.
  // Al cambiar cualquier filtro el lote vuelve a empezar (la clave deja de coincidir).
  const clave = `${categoria}|${consulta}|${unidad}`;
  const [vista, setVista] = useState({ clave, n: LOTE });
  const mostrados = vista.clave === clave ? vista.n : LOTE;

  // Conteos reales para el panel de filtros (cada filtro cuenta con los otros ya aplicados)
  const porCategoria = useMemo(() => {
    const m = new Map<string, number>();
    for (const p of productos) {
      if (unidad !== "todas" && p.unidadVenta !== unidad) continue;
      m.set(p.categoria, (m.get(p.categoria) ?? 0) + 1);
    }
    return m;
  }, [productos, unidad]);
  const totalCategorias = useMemo(
    () => [...porCategoria.values()].reduce((a, b) => a + b, 0),
    [porCategoria],
  );
  const unidades = useMemo(() => {
    const m = new Map<UnidadVenta, number>();
    for (const p of productos) {
      if (categoria !== "todos" && p.categoria !== categoria) continue;
      m.set(p.unidadVenta, (m.get(p.unidadVenta) ?? 0) + 1);
    }
    return [...m.entries()];
  }, [productos, categoria]);
  const nombreCategoria = CATEGORIAS.find((c) => c.id === categoria)?.etiqueta ?? "Todos";

  // El lector de pantalla anuncia el conteo cuando la persona deja de escribir, no en cada letra.
  const [anunciados, setAnunciados] = useState(visibles.length);
  useEffect(() => {
    const t = setTimeout(() => setAnunciados(visibles.length), 600);
    return () => clearTimeout(t);
  }, [visibles.length]);

  const wa = urlWhatsApp("Hola, busco un producto que no encuentro en el catálogo.");

  const idBuscador = useId();
  // se monta dos veces (escritorio y móvil): cada una con su propio id
  const buscador = (sufijo: string) => (
    <div role="search">
      <label htmlFor={`${idBuscador}-${sufijo}`} className="sr-only">
        Buscar modelo o producto
      </label>
      <div
        className="flex h-[48px] items-center gap-2.5 rounded-[12px] border border-borde-campo bg-[var(--color-tarjeta)] px-3.5 focus-within:border-vino focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-vino"
      >
        <IconoBuscar className="shrink-0 text-suave" />
        <input
          id={`${idBuscador}-${sufijo}`}
          type="search"
          value={consulta}
          onChange={(e) => setConsulta(e.target.value)}
          placeholder="Buscar modelo"
          autoComplete="off"
          className="min-w-0 flex-1 bg-transparent text-tinta outline-none placeholder:text-suave"
        />
      </div>
    </div>
  );

  return (
    <div
      className={`pb-12 pt-5 transition-colors duration-300 ${
        categoria === "todos" ? "" : `cat-${categoria} bg-[var(--cat-fondo)]`
      }`}
    >
      <div className="mx-auto grid max-w-[1180px] gap-6 px-5 lg:grid-cols-[250px_1fr] lg:gap-8">
        {/* Panel de filtros (escritorio) */}
        <aside aria-label="Filtros" className="hidden lg:block">
          <div className="sticky top-24 space-y-6">
            {buscador("escritorio")}
            <div>
              <p className="etiqueta mb-2 text-suave">Categorías</p>
              <ul className="space-y-0.5">
                {CATEGORIAS.map((c) => {
                  const n = c.id === "todos" ? totalCategorias : (porCategoria.get(c.id) ?? 0);
                  const activa = categoria === c.id;
                  return (
                    <li key={c.id}>
                      <button
                        type="button"
                        aria-pressed={activa}
                        onClick={() => elegirCategoria(c.id)}
                        className={`${c.id === "todos" ? "" : `cat-${c.id}`} flex min-h-11 w-full items-center gap-2.5 rounded-[10px] px-3 text-left text-[15px] transition-colors duration-150 ${
                          activa ? "bg-vino font-semibold text-white" : "hover:bg-tinta/[0.06]"
                        }`}
                      >
                        {c.id !== "todos" && <span aria-hidden="true" className="punto-cat" />}
                        <span className="flex-1">{c.etiqueta}</span>
                        <span className={`text-[14px] tabular-nums ${activa ? "text-fondo/80" : "text-suave"}`}>{n}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
            {unidades.length > 1 && (
              <div>
                <p className="etiqueta mb-2 text-suave">Se vende por</p>
                <div className="flex flex-wrap gap-2">
                  <button type="button" className="chip" aria-pressed={unidad === "todas"} onClick={() => setUnidad("todas")}>
                    Todas
                  </button>
                  {unidades.map(([u, n]) => (
                    <button key={u} type="button" className="chip" aria-pressed={unidad === u} onClick={() => setUnidad(u)}>
                      {ETIQUETA_UNIDAD[u]} <span className="ml-1.5 text-[14px] opacity-70">{n}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </aside>

        <div className="min-w-0">
          {/* Celular: búsqueda y categorías en fila */}
          <div className="lg:hidden">{buscador("movil")}</div>
          <div
            role="group"
            aria-label="Categorías"
            className="sin-barra -mx-5 flex gap-2 overflow-x-auto px-5 pb-3.5 pt-4 [mask-image:linear-gradient(to_right,black_88%,transparent)] lg:hidden"
          >
            {CATEGORIAS.map((c) => (
              <button
                key={c.id}
                type="button"
                className={`chip gap-2 ${c.id === "todos" ? "" : `cat-${c.id}`}`}
                aria-pressed={categoria === c.id}
                onClick={() => elegirCategoria(c.id)}
              >
                {c.id !== "todos" && <span aria-hidden="true" className="punto-cat" />}
                {c.etiqueta}
              </button>
            ))}
          </div>
          {/* Barra de resultados */}
          <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-2.5 border-b border-linea pb-3 lg:pt-1">
            <h2 className="font-display text-[26px] leading-none">{nombreCategoria}</h2>
            <div className="flex items-baseline gap-3">
              {unidades.length > 1 && (
                // celular: un solo selector en vez de una segunda fila de botones
                <div className="lg:hidden">
                  <label htmlFor={`${idBuscador}-unidad`} className="sr-only">
                    Se vende por
                  </label>
                  <select
                    id={`${idBuscador}-unidad`}
                    value={unidad}
                    onChange={(e) => setUnidad(e.target.value as "todas" | UnidadVenta)}
                    className="min-h-11 rounded-[10px] border border-borde-campo bg-[var(--color-tarjeta)] px-2.5 text-[14px] text-tinta"
                  >
                    <option value="todas">Todas</option>
                    {unidades.map(([u, n]) => (
                      <option key={u} value={u}>
                        {ETIQUETA_UNIDAD[u]} ({n})
                      </option>
                    ))}
                  </select>
                </div>
              )}
              <p className="text-[15px] tabular-nums text-suave">
                {visibles.length} {visibles.length === 1 ? "producto" : "productos"}
              </p>
            </div>
          </div>

          <p role="status" className="sr-only">
            {anunciados} {anunciados === 1 ? "producto" : "productos"}
          </p>

          {visibles.length > 0 ? (
            <>
              <div className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4">
                {visibles.slice(0, mostrados).map((p, i) => (
                  <TarjetaProducto key={p.slug} producto={p} indice={i} />
                ))}
              </div>
              {visibles.length > mostrados && (
                <div className="mt-6 text-center">
                  <button
                    type="button"
                    className="btn btn-borde btn-lg"
                    onClick={() => setVista({ clave, n: mostrados + LOTE })}
                  >
                    Ver {Math.min(LOTE, visibles.length - mostrados)} más
                  </button>
                  <p className="mt-2 text-[14px] tabular-nums text-suave">
                    Mostrando {mostrados} de {visibles.length}
                  </p>
                </div>
              )}
            </>
          ) : (
            <div className="mt-5 rounded-[12px] border border-dashed border-linea p-6 text-center text-sm text-suave">
              <p>
                {consulta.trim()
                  ? `No hay productos para “${consulta.trim()}” con estos filtros.`
                  : "No hay productos con estos filtros todavía."}
              </p>
              <button type="button" onClick={quitarFiltros} className="btn btn-borde mt-4">
                Quitar filtros
              </button>
              {wa ? (
                <a href={wa} className="btn btn-borde mt-4 ml-2">
                  Pregúntanos por WhatsApp
                </a>
              ) : null}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
