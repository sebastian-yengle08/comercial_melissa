"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { CATEGORIAS, type Categoria } from "@/data/muestras";
import { claveNombre, FOTO_MAX_BYTES, type Item } from "@/domain/inventario";
import { VENTA_EN_LINEA } from "@/lib/config";
import { ImagenProducto } from "./ImagenProducto";

type Fila = {
  slug: string;
  nombre: string;
  categoria: Categoria;
  unidad: string;
  marcaId: number | null;
  gamaId: number | null;
  stock: number | null;
  agotado: boolean;
  fotoUrl: string | null;
  fotoPropia: boolean;
};

type Filtro = "todos" | "sin-foto" | "agotados";
const POR_PAGINA = 24;

export function PanelProductos() {
  const router = useRouter();
  const [filas, setFilas] = useState<Fila[] | null>(null);
  const [marcas, setMarcas] = useState<Item[]>([]);
  const [gamas, setGamas] = useState<Item[]>([]);
  const [error, setError] = useState("");
  const [busqueda, setBusqueda] = useState("");
  const [categoria, setCategoria] = useState<Categoria | "todas">("todas");
  const [filtro, setFiltro] = useState<Filtro>("todos");
  const [limite, setLimite] = useState(POR_PAGINA);

  const cargar = useCallback(async () => {
    try {
      const res = await fetch("/api/panel/productos", { cache: "no-store" });
      if (res.status === 401) return router.refresh();
      const d = await res.json();
      if (!res.ok) throw new Error(d.error);
      setFilas(d.productos);
      setMarcas(d.marcas);
      setGamas(d.gamas);
      setError("");
    } catch {
      setError("No pudimos cargar los productos.");
    }
  }, [router]);

  useEffect(() => {
    // carga inicial desde el servidor
    // eslint-disable-next-line react-hooks/set-state-in-effect
    cargar();
  }, [cargar]);

  const cambiar = useCallback((slug: string, parcial: Partial<Fila>) => {
    setFilas((fs) => fs && fs.map((f) => (f.slug === slug ? { ...f, ...parcial } : f)));
  }, []);

  const sinFoto = filas?.filter((f) => !f.fotoUrl).length ?? 0;
  const agotados = filas?.filter((f) => f.agotado).length ?? 0;

  const visibles = useMemo(() => {
    const q = claveNombre(busqueda.trim());
    return (filas ?? []).filter(
      (f) =>
        (categoria === "todas" || f.categoria === categoria) &&
        (filtro === "todos" || (filtro === "sin-foto" ? !f.fotoUrl : f.agotado)) &&
        (!q || claveNombre(f.nombre).includes(q)),
    );
  }, [filas, busqueda, categoria, filtro]);

  // al cambiar un filtro se vuelve al principio de la lista
  const elegirCategoria = (c: Categoria | "todas") => {
    setCategoria(c);
    setLimite(POR_PAGINA);
  };
  const elegirFiltro = (f: Filtro) => {
    setFiltro(f);
    setLimite(POR_PAGINA);
  };

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="text-4xl md:text-5xl">Productos</h1>
        <p className="mt-1 text-sm text-suave">
          Sube la foto de cada producto y marca los que se agotaron. Los cambios se ven en el catálogo al instante.
        </p>
      </div>
      {filas && (
        <ProgresoFotos
          conFoto={filas.length - sinFoto}
          total={filas.length}
          agotados={agotados}
          categorias={CATEGORIAS.map((c) => {
            const deEsta = filas.filter((f) => f.categoria === c.id);
            return { id: c.id, etiqueta: c.etiqueta, total: deEsta.length, conFoto: deEsta.filter((f) => f.fotoUrl).length };
          }).filter((c) => c.total > 0)}
          alVerFaltantes={() => {
            elegirFiltro("sin-foto");
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
          alVerAgotados={() => {
            elegirFiltro("agotados");
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
          alVerCategoria={(id) => {
            elegirCategoria(id);
            elegirFiltro("sin-foto");
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
        />
      )}
      {error && (
        <p role="alert" className="rounded-2xl bg-vino-10 px-4 py-3 text-sm font-semibold text-vino">
          {error}
        </p>
      )}
      {filas === null ? (
        <p className="text-suave">Cargando productos…</p>
      ) : (
        <>
          {/* solo el buscador se queda arriba al bajar: con 209 productos no puede perderse, y deja sitio a la lista */}
          <div className="sticky top-0 z-20 -mx-5 bg-[color-mix(in_oklab,var(--color-fondo)_94%,transparent)] px-5 py-2 shadow-[0_8px_14px_-12px_rgb(42_26_17/0.45)] backdrop-blur">
            <div>
              <label htmlFor="buscar-producto" className="sr-only">
                Buscar producto
              </label>
              <input
                id="buscar-producto"
                type="search"
                value={busqueda}
                onChange={(e) => {
                  setBusqueda(e.target.value);
                  setLimite(POR_PAGINA);
                }}
                placeholder="Gucci, plataforma, huella…"
                className="caja"
              />
            </div>
          </div>
          <div className="flex flex-col gap-3">
            <div role="group" aria-label="Mostrar" className="sin-barra -mx-5 flex gap-2 overflow-x-auto px-5">
              <button type="button" className="chip" aria-pressed={filtro === "todos"} onClick={() => elegirFiltro("todos")}>
                Todos ({filas.length})
              </button>
              <button
                type="button"
                className="chip"
                aria-pressed={filtro === "sin-foto"}
                onClick={() => elegirFiltro("sin-foto")}
              >
                Sin foto ({sinFoto})
              </button>
              <button
                type="button"
                className="chip"
                aria-pressed={filtro === "agotados"}
                onClick={() => elegirFiltro("agotados")}
              >
                Agotados ({agotados})
              </button>
            </div>
            <div role="group" aria-label="Categoría" className="sin-barra -mx-5 flex gap-2 overflow-x-auto px-5">
              <button
                type="button"
                className="chip"
                aria-pressed={categoria === "todas"}
                onClick={() => elegirCategoria("todas")}
              >
                Todas las categorías
              </button>
              {CATEGORIAS.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  className="chip"
                  aria-pressed={categoria === c.id}
                  onClick={() => elegirCategoria(c.id)}
                >
                  {c.etiqueta}
                </button>
              ))}
            </div>
          </div>

          <p role="status" className="text-sm font-semibold text-suave">
            {visibles.length === 0
              ? "Ningún producto coincide."
              : `Mostrando ${Math.min(limite, visibles.length)} de ${visibles.length}`}
          </p>

          <ul role="list" className="grid gap-3 md:grid-cols-2">
            {visibles.slice(0, limite).map((f) => (
              <FilaProducto key={f.slug} fila={f} marcas={marcas} gamas={gamas} alCambiar={cambiar} />
            ))}
          </ul>
          {visibles.length > limite && (
            <button type="button" className="btn btn-suave self-center" onClick={() => setLimite((n) => n + POR_PAGINA)}>
              Mostrar más
            </button>
          )}
        </>
      )}
    </div>
  );
}

/** Cuántos productos ya tienen foto: es el trabajo grande de la dueña, así que se ve de un vistazo. */
function ProgresoFotos({
  conFoto,
  total,
  agotados,
  categorias,
  alVerFaltantes,
  alVerAgotados,
  alVerCategoria,
}: {
  conFoto: number;
  total: number;
  agotados: number;
  categorias: { id: Categoria; etiqueta: string; total: number; conFoto: number }[];
  alVerFaltantes: () => void;
  alVerAgotados: () => void;
  alVerCategoria: (id: Categoria) => void;
}) {
  const porcentaje = total ? Math.round((conFoto / total) * 100) : 0;
  const faltan = total - conFoto;
  return (
    <section
      aria-label="Avance de las fotos"
      className="rounded-2xl bg-[linear-gradient(135deg,var(--color-vino-claro),var(--color-vino)_55%,var(--color-vino-oscuro))] p-4 text-[#f6efe4]"
    >
      <div className="flex items-end justify-between gap-3">
        <p className="font-display text-[30px] leading-none">
          {conFoto} <span className="text-[18px] opacity-80">de {total} con foto</span>
        </p>
        <p className="text-[15px] font-bold tabular-nums">{porcentaje}%</p>
      </div>
      <div
        role="progressbar"
        aria-label="Productos con foto"
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={conFoto}
        className="mt-3 h-2.5 overflow-hidden rounded-full bg-white/20"
      >
        <div
          className="h-full rounded-full bg-[linear-gradient(90deg,#f0b45c,#b8651f)] transition-[width] duration-500"
          style={{ width: `${porcentaje}%` }}
        />
      </div>
      <details className="group mt-3 border-t border-white/15">
        <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 text-[15px] font-semibold [&::-webkit-details-marker]:hidden">
          Avance por categoría
          <span aria-hidden="true" className="text-[18px] leading-none transition-transform group-open:rotate-45">
            +
          </span>
        </summary>
      <ul role="list" className="flex flex-col gap-1 pb-1">
        {categorias.map((c) => {
          const falta = c.total - c.conFoto;
          const pct = Math.round((c.conFoto / c.total) * 100);
          return (
            <li key={c.id}>
              <button
                type="button"
                onClick={() => alVerCategoria(c.id)}
                disabled={falta === 0}
                aria-label={falta === 0 ? `${c.etiqueta}: todos con foto` : `${c.etiqueta}: faltan ${falta}. Ver los que faltan`}
                className="grid min-h-11 w-full grid-cols-[92px_1fr_auto] items-center gap-3 rounded-xl px-1 text-left enabled:hover:bg-white/10 disabled:opacity-80"
              >
                <span className="text-[15px] font-semibold">{c.etiqueta}</span>
                <span aria-hidden="true" className="h-1.5 overflow-hidden rounded-full bg-white/20">
                  <span
                    className="block h-full rounded-full bg-[linear-gradient(90deg,#f0b45c,#b8651f)]"
                    style={{ width: `${pct}%` }}
                  />
                </span>
                <span className="text-[14px] tabular-nums text-[#f6efe4]/85">
                  {c.conFoto}/{c.total}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      </details>
      <div className="mt-1 flex flex-wrap items-center justify-between gap-x-4">
        {faltan > 0 ? (
          <button
            type="button"
            onClick={alVerFaltantes}
            className="inline-flex min-h-11 items-center font-bold text-[#f0b45c] underline underline-offset-4"
          >
            Ver los {faltan} que faltan
          </button>
        ) : (
          <p className="min-h-11 content-center text-[15px] font-bold text-[#f0b45c]">Todos tienen foto.</p>
        )}
        <button
          type="button"
          onClick={alVerAgotados}
          className="inline-flex min-h-11 items-center font-bold text-[#f6efe4] underline underline-offset-4"
        >
          {agotados === 0 ? "Ninguno agotado" : `${agotados} agotado${agotados === 1 ? "" : "s"}`}
        </button>
      </div>
    </section>
  );
}

/** Reduce la foto en el celular antes de enviarla: una foto de cámara pesa varios MB y el servidor admite poco. */
async function reducirFoto(archivo: File): Promise<Blob> {
  try {
    const bmp = await createImageBitmap(archivo, { imageOrientation: "from-image" });
    const k = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
    const lienzo = document.createElement("canvas");
    lienzo.width = Math.round(bmp.width * k);
    lienzo.height = Math.round(bmp.height * k);
    lienzo.getContext("2d")?.drawImage(bmp, 0, 0, lienzo.width, lienzo.height);
    bmp.close();
    const blob = await new Promise<Blob | null>((ok) => lienzo.toBlob(ok, "image/jpeg", 0.85));
    if (blob) return blob;
  } catch {
    // formato que este navegador no abre: se envía tal cual si cabe
  }
  if (archivo.size <= FOTO_MAX_BYTES) return archivo;
  throw new Error("Esa foto es muy pesada. Prueba con otra o tómala de nuevo.");
}

function FilaProducto({
  fila,
  marcas,
  gamas,
  alCambiar,
}: {
  fila: Fila;
  marcas: Item[];
  gamas: Item[];
  alCambiar: (slug: string, parcial: Partial<Fila>) => void;
}) {
  const [mensaje, setMensaje] = useState("");
  const [esError, setEsError] = useState(false);
  const [ocupado, setOcupado] = useState(false);
  const id = `p-${fila.slug}`;

  function avisar(texto: string, error = false) {
    setMensaje(texto);
    setEsError(error);
  }

  async function subir(e: React.ChangeEvent<HTMLInputElement>) {
    const archivo = e.target.files?.[0];
    e.target.value = ""; // permite elegir la misma foto otra vez
    if (!archivo || ocupado) return;
    setOcupado(true);
    avisar("Subiendo foto…");
    try {
      const cuerpo = await reducirFoto(archivo);
      const res = await fetch(`/api/panel/productos/${fila.slug}/foto`, { method: "POST", body: cuerpo });
      const d = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(d.error ?? "No pudimos subir la foto.");
      alCambiar(fila.slug, { fotoUrl: d.fotoUrl, fotoPropia: true });
      avisar("Foto guardada.");
    } catch (err) {
      avisar(err instanceof Error ? err.message : "No hay conexión. No se guardó.", true);
    } finally {
      setOcupado(false);
    }
  }

  async function quitar() {
    if (ocupado) return;
    setOcupado(true);
    try {
      const res = await fetch(`/api/panel/productos/${fila.slug}/foto`, { method: "DELETE" });
      const d = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error();
      alCambiar(fila.slug, { fotoPropia: false, fotoUrl: d.fotoUrl ?? null });
      avisar("Foto quitada.");
    } catch {
      avisar("No pudimos quitar la foto.", true);
    } finally {
      setOcupado(false);
    }
  }

  async function marcarAgotado() {
    if (ocupado) return;
    const nuevo = !fila.agotado;
    setOcupado(true);
    try {
      const res = await fetch(`/api/panel/productos/${fila.slug}/agotado`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ agotado: nuevo }),
      });
      if (!res.ok) throw new Error();
      alCambiar(fila.slug, { agotado: nuevo });
      avisar(nuevo ? "Marcado como agotado." : "Vuelve a estar disponible.");
    } catch {
      avisar("No pudimos guardar. Inténtalo otra vez.", true);
    } finally {
      setOcupado(false);
    }
  }

  return (
    <li className="tarjeta flex flex-col gap-3 p-3">
      <div className="flex gap-3">
        <ImagenProducto
          src={fila.fotoUrl}
          alt={fila.nombre}
          categoria={fila.categoria}
          decorativa
          glifo={40}
          sizes="96px"
          className="h-[84px] w-[104px] shrink-0 rounded-xl"
        />
        <div className="min-w-0 flex-1">
          <h2 className="break-words text-[21px] leading-[1.05]">{fila.nombre}</h2>
          <p className="mt-1 text-[14px] text-suave">Se vende por {fila.unidad.toLowerCase()}</p>
          <p className={`mt-1 text-[14px] font-bold ${fila.fotoUrl ? "text-exito" : "text-vino"}`}>
            {fila.fotoUrl ? (fila.fotoPropia ? "Foto subida" : "Con foto") : "Falta la foto"}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {/* sin foto: acción principal (oscura); con foto: secundaria, para que destaquen las que faltan */}
        <label
          className={`btn ${fila.fotoUrl ? "btn-suave" : "btn-vino"} cursor-pointer focus-within:outline-[3px] focus-within:outline-offset-2 focus-within:outline-vino ${ocupado ? "opacity-60" : ""}`}
        >
          {fila.fotoUrl ? "Cambiar foto" : "Subir foto"}
          <span className="sr-only"> de {fila.nombre}</span>
          <input type="file" accept="image/*" className="sr-only" disabled={ocupado} onChange={subir} />
        </label>
        {fila.fotoPropia && (
          <button type="button" className="btn btn-suave" onClick={quitar} disabled={ocupado}>
            Quitar foto
          </button>
        )}
        <button
          type="button"
          role="switch"
          aria-checked={fila.agotado}
          aria-label={`Agotado: ${fila.nombre}`}
          onClick={marcarAgotado}
          disabled={ocupado}
          className="ml-auto flex min-h-11 items-center gap-2 rounded-xl px-1 text-[15px] font-bold"
        >
          Agotado
          <span
            aria-hidden="true"
            className={`relative h-7 w-12 rounded-full transition-colors duration-200 ${
              fila.agotado ? "bg-[linear-gradient(135deg,var(--color-vino-claro),var(--color-vino))]" : "bg-[#9a8268]"
            }`}
          >
            <span
              className={`absolute top-0.5 h-6 w-6 rounded-full bg-white shadow transition-transform duration-200 ${
                fila.agotado ? "translate-x-[22px]" : "translate-x-0.5"
              }`}
            />
          </span>
        </button>
      </div>

      <p role="status" className={`text-sm font-semibold empty:hidden ${esError ? "text-vino" : "text-exito"}`}>
        {mensaje}
      </p>

      <DetallesProducto id={id} fila={fila} marcas={marcas} gamas={gamas} alCambiar={alCambiar} />
    </li>
  );
}

/** Marca, gama y (si se vende en línea) el stock. Plegado: casi nunca se toca. */
function DetallesProducto({
  id,
  fila,
  marcas,
  gamas,
  alCambiar,
}: {
  id: string;
  fila: Fila;
  marcas: Item[];
  gamas: Item[];
  alCambiar: (slug: string, parcial: Partial<Fila>) => void;
}) {
  const [marca, setMarca] = useState(fila.marcaId?.toString() ?? "");
  const [gama, setGama] = useState(fila.gamaId?.toString() ?? "");
  // sin venta en línea el stock no se usa: se conserva el valor que ya había
  const [stock, setStock] = useState(fila.stock?.toString() ?? "");
  const [mensaje, setMensaje] = useState("");
  const [esError, setEsError] = useState(false);
  const [guardando, setGuardando] = useState(false);

  async function guardar(e: React.FormEvent) {
    e.preventDefault();
    if (guardando) return;
    setGuardando(true);
    setMensaje("");
    try {
      const res = await fetch(`/api/panel/productos/${fila.slug}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ marcaId: marca || null, gamaId: gama || null, stock: stock.trim() || null }),
      });
      const d = await res.json().catch(() => ({}));
      setEsError(!res.ok);
      setMensaje(res.ok ? "Guardado." : (d.error ?? "No pudimos guardar."));
      if (res.ok) {
        alCambiar(fila.slug, {
          marcaId: marca ? Number(marca) : null,
          gamaId: gama ? Number(gama) : null,
          stock: stock.trim() ? Number(stock) : null,
        });
      }
    } catch {
      setEsError(true);
      setMensaje("No hay conexión. No se guardó.");
    } finally {
      setGuardando(false);
    }
  }

  return (
    <details className="group border-t border-vino-20 pt-2">
      <summary className="flex min-h-11 cursor-pointer items-center text-[15px] font-bold text-vino">
        {VENTA_EN_LINEA ? "Marca, gama y stock" : "Marca y gama"}
      </summary>
      <form onSubmit={guardar} className="mt-2 flex flex-col gap-3" noValidate>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor={`${id}-marca`} className="mb-1 block text-sm font-semibold">
              Marca
            </label>
            <select id={`${id}-marca`} value={marca} onChange={(e) => setMarca(e.target.value)} className="caja">
              <option value="">Sin marca</option>
              {marcas.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.nombre}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor={`${id}-gama`} className="mb-1 block text-sm font-semibold">
              Gama
            </label>
            <select id={`${id}-gama`} value={gama} onChange={(e) => setGama(e.target.value)} className="caja">
              <option value="">Sin gama</option>
              {gamas.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.nombre}
                </option>
              ))}
            </select>
          </div>
        </div>
        {VENTA_EN_LINEA && (
          <div>
            <label htmlFor={`${id}-stock`} className="mb-1 block text-sm font-semibold">
              Stock ({fila.unidad.toLowerCase()}s)
            </label>
            <input
              id={`${id}-stock`}
              inputMode="numeric"
              placeholder="No se controla"
              value={stock}
              onChange={(e) => setStock(e.target.value)}
              aria-invalid={esError}
              className="caja"
            />
          </div>
        )}
        <div className="flex items-center gap-3">
          <button type="submit" aria-disabled={guardando} className="btn btn-vino">
            {guardando ? "Guardando…" : "Guardar"}
          </button>
          <p role="status" className={`text-sm font-semibold ${esError ? "text-vino" : "text-exito"}`}>
            {mensaje}
          </p>
        </div>
      </form>
    </details>
  );
}
