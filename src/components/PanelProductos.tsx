"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useId, useMemo, useState } from "react";
import { CATEGORIAS, ETIQUETA_UNIDAD, type Categoria, type UnidadVenta } from "@/data/muestras";
import { claveNombre, FOTO_MAX_BYTES, type Item } from "@/domain/inventario";
import { LIMITES_PRODUCTO, unidadesElegibles, unidadPorDefecto } from "@/domain/producto-catalogo";
import { VENTA_EN_LINEA } from "@/lib/config";
import { BotonCatalogoPdf } from "./BotonCatalogoPdf";
import { ImagenProducto } from "./ImagenProducto";

type Fila = {
  slug: string;
  nombre: string;
  modelo: string;
  medida: string | null;
  valoresEje: number[];
  etiquetasEje: string[];
  detalle: string;
  activo: boolean;
  categoria: Categoria;
  unidad: string;
  marcaId: number | null;
  gamaId: number | null;
  stock: number | null;
  agotado: boolean;
  fotoUrl: string | null;
  fotoPropia: boolean;
};

type Filtro = "todos" | "sin-foto" | "agotados" | "ocultos";
/** Con qué filtro abre la lista (por ejemplo, al llegar desde Inicio). */
export type Enfoque = { filtro: Filtro; categoria: Categoria | "todas" };
const POR_PAGINA = 24;

export function PanelProductos({ inicial }: { inicial?: Enfoque }) {
  const router = useRouter();
  const [filas, setFilas] = useState<Fila[] | null>(null);
  const [marcas, setMarcas] = useState<Item[]>([]);
  const [gamas, setGamas] = useState<Item[]>([]);
  const [error, setError] = useState("");
  const [busqueda, setBusqueda] = useState("");
  const [categoria, setCategoria] = useState<Categoria | "todas">(inicial?.categoria ?? "todas");
  const [filtro, setFiltro] = useState<Filtro>(inicial?.filtro ?? "todos");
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
  const ocultos = filas?.filter((f) => !f.activo).length ?? 0;

  const visibles = useMemo(() => {
    const q = claveNombre(busqueda.trim());
    return (filas ?? []).filter(
      (f) =>
        (categoria === "todas" || f.categoria === categoria) &&
        (filtro === "todos" ||
          (filtro === "sin-foto" ? !f.fotoUrl : filtro === "agotados" ? f.agotado : !f.activo)) &&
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
          Agrega productos, sube la foto de cada uno, marca los que se agotaron u ocúltalos del sitio. Los cambios se
          ven en el catálogo al instante.
        </p>
      </div>
      <BotonCatalogoPdf />
      <AgregarProducto
        alAgregar={(nombre) => {
          setBusqueda(nombre);
          setCategoria("todas");
          setFiltro("todos");
          setLimite(POR_PAGINA);
          cargar();
        }}
      />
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
              {ocultos > 0 && (
                <button
                  type="button"
                  className="chip"
                  aria-pressed={filtro === "ocultos"}
                  onClick={() => elegirFiltro("ocultos")}
                >
                  Ocultos ({ocultos})
                </button>
              )}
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
              <FilaProducto key={f.slug} fila={f} marcas={marcas} gamas={gamas} alCambiar={cambiar} alRecargar={cargar} />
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
  alRecargar,
}: {
  fila: Fila;
  marcas: Item[];
  gamas: Item[];
  alCambiar: (slug: string, parcial: Partial<Fila>) => void;
  alRecargar: () => void;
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
          {!fila.activo && <p className="mt-1 text-[14px] font-bold text-vino">Oculto en el sitio</p>}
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

      {fila.categoria === "tacos" && <BasesFila id={id} fila={fila} alRecargar={alRecargar} />}

      <DetallesProducto id={id} fila={fila} marcas={marcas} gamas={gamas} alCambiar={alCambiar} />
      <DatosProducto id={id} fila={fila} alRecargar={alRecargar} />
    </li>
  );
}

/** Nombre, medida, detalle y si el producto se muestra en el sitio. Plegado: casi nunca se toca. */
function DatosProducto({ id, fila, alRecargar }: { id: string; fila: Fila; alRecargar: () => void }) {
  const [modelo, setModelo] = useState(fila.modelo);
  const [medida, setMedida] = useState(fila.medida ?? "");
  const [detalle, setDetalle] = useState(fila.detalle);
  const [activo, setActivo] = useState(fila.activo);
  const [mensaje, setMensaje] = useState("");
  const [esError, setEsError] = useState(false);
  const [guardando, setGuardando] = useState(false);

  async function guardar(e: React.FormEvent) {
    e.preventDefault();
    if (guardando) return;
    setGuardando(true);
    setMensaje("");
    try {
      const res = await fetch(`/api/panel/catalogo/${fila.slug}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ modelo, medida: fila.categoria === "tacos" ? medida : "", detalle, activo }),
      });
      const d = await res.json().catch(() => ({}));
      setEsError(!res.ok);
      setMensaje(res.ok ? "Guardado." : (d.error ?? "No pudimos guardar."));
      if (res.ok) alRecargar();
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
        Nombre, detalle y visibilidad
      </summary>
      <form onSubmit={guardar} className="mt-2 flex flex-col gap-3" noValidate>
        <div>
          <label htmlFor={`${id}-modelo`} className="mb-1 block text-sm font-semibold">
            Nombre o modelo
          </label>
          <input
            id={`${id}-modelo`}
            value={modelo}
            maxLength={LIMITES_PRODUCTO.modelo}
            onChange={(e) => setModelo(e.target.value)}
            className="caja"
          />
        </div>
        {fila.categoria === "tacos" && (
          <div>
            <label htmlFor={`${id}-medida`} className="mb-1 block text-sm font-semibold">
              Medida (número)
            </label>
            <input
              id={`${id}-medida`}
              inputMode="numeric"
              value={medida}
              maxLength={2}
              onChange={(e) => setMedida(e.target.value)}
              className="caja"
            />
          </div>
        )}
        <div>
          <label htmlFor={`${id}-detalle`} className="mb-1 block text-sm font-semibold">
            Detalle (opcional)
          </label>
          <input
            id={`${id}-detalle`}
            value={detalle}
            maxLength={LIMITES_PRODUCTO.detalle}
            onChange={(e) => setDetalle(e.target.value)}
            className="caja"
          />
        </div>
        <label className="flex min-h-11 items-center gap-2 text-[15px] font-semibold">
          <input
            type="checkbox"
            checked={activo}
            onChange={(e) => setActivo(e.target.checked)}
            className="size-5 accent-[#2a1a11]"
          />
          Mostrar este producto en el sitio
        </label>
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

const BASES_HABITUALES = ["4", "6", "8"];
const lista = (v: string) => v.split(",").map((x) => x.trim()).filter(Boolean);

/** Un botón por base: encendido = el taco la tiene. Siempre queda al menos una. */
function BotonesBases({ valor, alCambiar, apagados }: { valor: string; alCambiar: (v: string) => void; apagados?: boolean }) {
  const activas = lista(valor);
  return (
    <div className="flex flex-wrap gap-2">
      {BASES_HABITUALES.map((b) => {
        const on = activas.includes(b);
        return (
          <button
            key={b}
            type="button"
            className="chip"
            aria-pressed={on}
            disabled={apagados || (on && activas.length === 1)}
            onClick={() => alCambiar(BASES_HABITUALES.filter((x) => (x === b ? !on : activas.includes(x))).join(", "))}
          >
            Base {b}
          </button>
        );
      })}
    </div>
  );
}

/** Las bases de un taco, a la vista en su tarjeta: cada toque se guarda solo. */
function BasesFila({ id, fila, alRecargar }: { id: string; fila: Fila; alRecargar: () => void }) {
  const valor = (fila.etiquetasEje?.length ? fila.etiquetasEje : fila.valoresEje).join(", ");
  const habituales = lista(valor).every((b) => BASES_HABITUALES.includes(b));
  const [otras, setOtras] = useState(habituales ? "" : valor);
  const [mensaje, setMensaje] = useState("");
  const [esError, setEsError] = useState(false);
  const [guardando, setGuardando] = useState(false);

  async function guardar(bases: string) {
    if (guardando) return;
    setGuardando(true);
    setMensaje("");
    try {
      const { modelo, medida, detalle, activo } = fila;
      const res = await fetch(`/api/panel/catalogo/${fila.slug}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ modelo, medida: medida ?? "", detalle, activo, bases }),
      });
      const d = await res.json().catch(() => ({}));
      setEsError(!res.ok);
      setMensaje(res.ok ? "Bases guardadas." : (d.error ?? "No pudimos guardar."));
      if (res.ok) alRecargar();
    } catch {
      setEsError(true);
      setMensaje("No hay conexión. No se guardó.");
    } finally {
      setGuardando(false);
    }
  }

  return (
    <div role="group" aria-label={`Bases de ${fila.nombre}`} className="border-t border-vino-20 pt-2">
      <p className="mb-2 text-[15px] font-bold">{habituales ? "Bases que tiene" : `Bases propias: ${valor}`}</p>
      <BotonesBases valor={habituales ? valor : ""} alCambiar={guardar} apagados={guardando} />
      <details className="mt-1">
        <summary className="flex min-h-11 cursor-pointer items-center text-[14px] font-semibold text-vino">Otras bases</summary>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            guardar(otras);
          }}
          className="flex gap-2"
          noValidate
        >
          <label htmlFor={`${id}-otras`} className="sr-only">
            Otras bases, separadas por comas
          </label>
          <input id={`${id}-otras`} value={otras} onChange={(e) => setOtras(e.target.value)} placeholder="27-29, 30-31" className="caja" />
          <button type="submit" aria-disabled={guardando} className="btn btn-suave">
            Guardar
          </button>
        </form>
      </details>
      <p role="status" className={`text-sm font-semibold empty:hidden ${esError ? "text-vino" : "text-exito"}`}>
        {mensaje}
      </p>
    </div>
  );
}

/** Formulario para sumar un producto nuevo. Sin precio: se cotiza por WhatsApp; la foto se sube después. */
function AgregarProducto({ alAgregar }: { alAgregar: (nombre: string) => void }) {
  const id = useId();
  const [abierto, setAbierto] = useState(false);
  const [categoria, setCategoria] = useState<Categoria | "">("");
  const [modelo, setModelo] = useState("");
  const [medida, setMedida] = useState("");
  const [bases, setBases] = useState("4, 6, 8");
  const [otras, setOtras] = useState("");
  const [unidad, setUnidad] = useState<UnidadVenta | "">("");
  const [detalle, setDetalle] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [esError, setEsError] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const unidades = categoria ? unidadesElegibles(categoria) : [];

  function elegirCategoria(c: Categoria | "") {
    setCategoria(c);
    setUnidad(c ? unidadPorDefecto(c) : "");
    if (c !== "tacos") setMedida("");
    setMensaje("");
  }

  async function guardar(e: React.FormEvent) {
    e.preventDefault();
    if (guardando) return;
    setGuardando(true);
    setMensaje("");
    try {
      const res = await fetch("/api/panel/catalogo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ categoria, modelo, medida, bases: otras.trim() || bases, unidadVenta: unidades.length ? unidad : "", detalle }),
      });
      const d = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(d.error ?? "No pudimos guardar.");
      const nombre = modelo;
      setModelo("");
      setMedida("");
      setBases("4, 6, 8");
      setOtras("");
      setDetalle("");
      setEsError(false);
      setMensaje("Producto agregado. Búscalo abajo para subirle su foto.");
      alAgregar(nombre);
    } catch (err) {
      setEsError(true);
      setMensaje(err instanceof Error ? err.message : "No hay conexión. No se guardó.");
    } finally {
      setGuardando(false);
    }
  }

  if (!abierto) {
    return (
      <button type="button" className="btn btn-oro w-fit" onClick={() => setAbierto(true)}>
        Agregar producto
      </button>
    );
  }

  return (
    <form
      onSubmit={guardar}
      noValidate
      className="tarjeta flex flex-col gap-3 bg-[linear-gradient(160deg,#fffaf0,#f6e9d3)] p-4 md:max-w-[640px]"
    >
      <h2 className="text-2xl">Agregar producto</h2>
      <div>
        <label htmlFor={`${id}-cat`} className="mb-1 block text-sm font-semibold">
          Categoría
        </label>
        <select
          id={`${id}-cat`}
          value={categoria}
          onChange={(e) => elegirCategoria(e.target.value as Categoria | "")}
          className="caja"
        >
          <option value="">Elige una categoría</option>
          {CATEGORIAS.map((c) => (
            <option key={c.id} value={c.id}>
              {c.etiqueta}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor={`${id}-modelo`} className="mb-1 block text-sm font-semibold">
          Nombre o modelo
        </label>
        <input
          id={`${id}-modelo`}
          value={modelo}
          maxLength={LIMITES_PRODUCTO.modelo}
          onChange={(e) => setModelo(e.target.value)}
          className="caja"
        />
      </div>
      {categoria === "tacos" && (
        <fieldset>
          <legend className="mb-1 text-sm font-semibold">Bases que tiene</legend>
          <BotonesBases valor={bases} alCambiar={setBases} apagados={otras.trim() !== ""} />
          <label htmlFor={`${id}-otras`} className="mb-1 mt-3 block text-sm font-semibold">
            Otras bases (opcional)
          </label>
          <input
            id={`${id}-otras`}
            value={otras}
            onChange={(e) => setOtras(e.target.value)}
            placeholder="27-29, 30-31"
            className="caja"
          />
        </fieldset>
      )}
      {categoria === "tacos" && (
        <div>
          <label htmlFor={`${id}-medida`} className="mb-1 block text-sm font-semibold">
            Medida (número, opcional)
          </label>
          <input
            id={`${id}-medida`}
            inputMode="numeric"
            value={medida}
            maxLength={2}
            onChange={(e) => setMedida(e.target.value)}
            className="caja"
          />
        </div>
      )}
      {unidades.length > 0 && (
        <div>
          <label htmlFor={`${id}-unidad`} className="mb-1 block text-sm font-semibold">
            Se vende por
          </label>
          <select
            id={`${id}-unidad`}
            value={unidad}
            onChange={(e) => setUnidad(e.target.value as UnidadVenta)}
            className="caja"
          >
            {unidades.map((u) => (
              <option key={u} value={u}>
                {ETIQUETA_UNIDAD[u]}
              </option>
            ))}
          </select>
        </div>
      )}
      <div>
        <label htmlFor={`${id}-detalle`} className="mb-1 block text-sm font-semibold">
          Detalle (opcional)
        </label>
        <input
          id={`${id}-detalle`}
          value={detalle}
          maxLength={LIMITES_PRODUCTO.detalle}
          onChange={(e) => setDetalle(e.target.value)}
          className="caja"
        />
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" aria-disabled={guardando} className="btn btn-vino">
          {guardando ? "Guardando…" : "Agregar al catálogo"}
        </button>
        <button type="button" className="btn btn-suave" onClick={() => setAbierto(false)}>
          Cerrar
        </button>
      </div>
      <p role={esError ? "alert" : "status"} className={`text-sm font-semibold empty:hidden ${esError ? "text-vino" : "text-exito"}`}>
        {mensaje}
      </p>
    </form>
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
