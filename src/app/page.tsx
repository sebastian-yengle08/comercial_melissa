import Image from "next/image";
import Link from "next/link";
import { Cabecera } from "@/components/Cabecera";
import { ImagenProducto } from "@/components/ImagenProducto";
import { MapaTienda } from "@/components/MapaTienda";
import { NavInferior } from "@/components/NavInferior";
import { Pie } from "@/components/Pie";
import { TarjetaProducto } from "@/components/TarjetaProducto";
import { CATEGORIAS, nombreProducto, type Producto } from "@/data/muestras";
import { vistaNegocio } from "@/domain/negocio";
import { leerNegocio } from "@/lib/negocio";
import { leerCatalogo } from "@/lib/productos-repo";

const PASOS = [
  { titulo: "Elige", texto: "Mira el catálogo y arma tu docena: modelo, medida y pares." },
  { titulo: "Escríbenos", texto: "Tu docena llega a nuestro WhatsApp ya armada. Te confirmamos precio y disponibilidad." },
  { titulo: "Recoge o recibe", texto: "En tienda, en El Porvenir, o por delivery." },
] as const;

/** El mismo mensaje que genera el armador al pedir una docena de Taco 544. */
const MENSAJE_EJEMPLO =
  "Hola, quiero 1 docena de Taco 544: 2 pares de base 4, 6 de base 6 y 4 de base 8 · tapilla camel. ¿Me confirman precio y disponibilidad?";

/** Todo lo que la portada saca del catálogo (que ahora viene de la base y puede cambiar). */
function datosInicio(PRODUCTOS: readonly Producto[]) {
  const CUENTA = new Map<string, number>();
  for (const p of PRODUCTOS) CUENTA.set(p.categoria, (CUENTA.get(p.categoria) ?? 0) + 1);

  const ATAJOS = CATEGORIAS.map((c) => ({
    cat: c.id,
    texto: c.etiqueta,
    n: CUENTA.get(c.id) ?? 0,
    // la foto real del primer producto que la tiene; sin foto, el dibujo de la categoría
    foto: PRODUCTOS.find((p) => p.categoria === c.id && p.fotoUrl)?.fotoUrl ?? null,
  }));

  /** Las tres categorías que más se arman por docena, con sus primeros modelos. */
  const FILAS = CATEGORIAS.filter((c) => ["tacos", "falsas", "plataformas"].includes(c.id)).map((c) => ({
    ...c,
    total: CUENTA.get(c.id) ?? 0,
    // primero los que tienen foto real: una fila de dibujos genéricos no vende
    productos: PRODUCTOS.filter((p) => p.categoria === c.id)
      .sort((a, b) => Number(Boolean(b.fotoUrl)) - Number(Boolean(a.fotoUrl)))
      .slice(0, 4),
  }));

  /** Una foto real por categoría para el primer paso: tacos, falsas y plataformas. */
  const FOTOS_PASO = FILAS.map((f) => ({
    cat: f.id,
    foto: f.productos.find((p) => p.fotoUrl)?.fotoUrl ?? null,
  }));

  const FOTO_EJEMPLO = PRODUCTOS.find((p) => p.slug === "taco-544")?.fotoUrl ?? null;

  /** Doce tacos con foto, sin repetir la misma imagen, para el mosaico. */
  const GALERIA = PRODUCTOS.filter((p) => p.categoria === "tacos" && p.fotoUrl)
    .filter((p, i, todos) => todos.findIndex((q) => q.fotoUrl === p.fotoUrl) === i)
    .slice(0, 12);

  return { ATAJOS, FILAS, FOTOS_PASO, FOTO_EJEMPLO, GALERIA, TOTAL: PRODUCTOS.length };
}

export default async function Inicio() {
  const negocio = vistaNegocio(await leerNegocio());
  const { ATAJOS, FILAS, FOTOS_PASO, FOTO_EJEMPLO, GALERIA, TOTAL } = datosInicio(await leerCatalogo());
  const { urlWhatsApp, direccion } = negocio;
  const wa = negocio.urlInteres;
  const waEjemplo = urlWhatsApp(MENSAJE_EJEMPLO);
  return (
    <>
      <Cabecera />
      <main id="contenido">
        {/* Apertura: la foto del taller a pantalla completa y el titular encima, enorme. */}
        <section className="relative isolate flex min-h-[calc(100svh-64px)] flex-col justify-end overflow-hidden bg-vino-oscuro">
          <Image
            src="/hero-banco.jpg"
            alt="Banco de taller de calzado con luz cálida: horma de madera, cinta métrica, tacos y plataformas, plantillas de corcho y retazos de cuero."
            fill
            priority
            sizes="100vw"
            className="kenburns object-cover object-[70%_50%]"
          />
          {/* cuero por la izquierda para leer, luz de caramelo por la derecha para que la foto respire */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[linear-gradient(100deg,rgb(19_11_7/0.94)_0%,rgb(19_11_7/0.6)_46%,rgb(19_11_7/0.05)_100%),linear-gradient(to_top,rgb(19_11_7/0.9)_0%,transparent_55%)]"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[radial-gradient(ellipse_45%_55%_at_88%_18%,rgb(217_138_43/0.4),transparent_70%)]"
          />
          {/* en celular el texto ocupa toda la foto: más cuero detrás para que se lea */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[linear-gradient(to_top,rgb(19_11_7/0.88)_0%,rgb(19_11_7/0.5)_55%,transparent_85%)] md:hidden"
          />
          <div className="relative mx-auto w-full max-w-[1320px] px-5 pb-10 pt-24 md:px-8 md:pb-14">
            <h1 className="entra max-w-[1000px] font-display text-[52px] font-semibold leading-[0.94] tracking-[-0.03em] text-claro md:text-[124px]">
              Insumos para calzado, <span className="texto-oro">por docena.</span>
            </h1>
            <p
              style={{ "--i": 1 } as React.CSSProperties}
              className="entra mt-6 max-w-[540px] text-[17px] leading-[1.55] text-claro/85 md:text-[20px]"
            >
              Tacos, falsas, plataformas, huellas, microporoso, cartones y pegamentos para fabricantes y talleres de
              calzado. Mira el catálogo y escríbenos por WhatsApp.
            </p>
            <div style={{ "--i": 2 } as React.CSSProperties} className="entra mt-8 flex flex-wrap gap-3">
              {wa ? (
                <a href={wa} className="btn btn-oro cta">
                  Escríbenos por WhatsApp
                </a>
              ) : null}
              <Link href="/catalogo" className="btn btn-claro cta">
                Mirar el catálogo
              </Link>
            </div>
            <p
              style={{ "--i": 3 } as React.CSSProperties}
              className="entra mt-8 max-w-[620px] border-t border-claro/25 pt-4 text-[15px] text-claro/80"
            >
              {TOTAL} productos en {CATEGORIAS.length} categorías. Cada docena son 12 pares.
            </p>
          </div>
          <div
            role="img"
            aria-label="Una docena son 12 pares"
            className="sello absolute bottom-14 right-10 hidden !h-[132px] !w-[132px] bg-[linear-gradient(145deg,#3a2517,#130b07)] text-oro md:grid"
          >
            <span>
              <span className="block font-display text-[48px] font-semibold">12</span>
              <span className="block text-[12px] uppercase tracking-[0.14em]">pares</span>
            </span>
          </div>
        </section>

        {/* Marquesina: las categorías en movimiento sobre caramelo */}
        <div className="caramelo overflow-hidden py-3.5" aria-hidden="true">
          <div className="marquesina-pista">
            {[0, 1].map((copia) => (
              <ul key={copia} role="presentation" className="flex flex-none items-center">
                {CATEGORIAS.map((c) => (
                  <li key={c.id} className="flex items-center font-display text-[22px] font-semibold italic md:text-[28px]">
                    <span className="px-5 md:px-7">{c.etiqueta}</span>
                    <span className="text-[15px] opacity-60">◆</span>
                  </li>
                ))}
              </ul>
            ))}
          </div>
        </div>

        {/* Galería de tacos y a qué acompañan */}
        <section aria-labelledby="galeria" className="cuero relative overflow-hidden px-5 py-16 md:px-8 md:py-24">
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[radial-gradient(ellipse_50%_70%_at_0%_100%,rgb(184_101_31/0.4),transparent_70%)]"
          />
          <div className="relative mx-auto grid max-w-[1320px] gap-10 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:items-center md:gap-16">
            <div>
              <h2 id="galeria" className="font-display text-[40px] font-semibold leading-[1] tracking-[-0.02em] md:text-[56px]">
                Tacos de todas las <span className="texto-oro">bases.</span>
              </h2>
              <p className="mt-4 max-w-[460px] text-[17px] leading-[1.55] text-claro/80">
                Y todo lo que va con ellos: falsas, plataformas, huellas, microporoso, cartones y pegamentos. Por
                docena, para tu taller.
              </p>
              <Link href="/catalogo?cat=tacos" className="btn btn-oro cta mt-8 w-fit">
                Ver los tacos
              </Link>
            </div>
            <ul role="list" className="grid grid-cols-3 gap-3 pb-4 sm:grid-cols-4">
              {GALERIA.map((p, i) => (
                <li key={p.slug} className={i % 2 ? "sm:translate-y-4" : ""}>
                  <Link
                    href={`/producto/${p.slug}`}
                    aria-label={nombreProducto(p)}
                    className="marco-grad zoom-foto block rounded-2xl"
                  >
                    <div className="overflow-hidden rounded-[14.5px] bg-tarjeta">
                      <ImagenProducto
                        src={p.fotoUrl}
                        alt=""
                        categoria="tacos"
                        decorativa
                        glifo={32}
                        sizes="(min-width: 768px) 160px, 30vw"
                        className="aspect-square w-full"
                      />
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Catálogo por producto */}
        <section aria-labelledby="por-producto" className="papel px-5 pb-20 pt-20 md:px-8 md:pb-28 md:pt-28">
          <div className="mx-auto max-w-[1320px]">
            <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
              <div className="max-w-[640px]">
                <h2 id="por-producto" className="font-display text-[40px] font-semibold leading-[1] tracking-[-0.02em] md:text-[64px]">
                  Elige por <span className="texto-cobre">producto</span>
                </h2>
                <p className="mt-4 text-[17px] leading-[1.55] text-suave">
                  Cada modelo con su medida a la vista. El precio te lo confirmamos por WhatsApp, según la cantidad que
                  pidas.
                </p>
              </div>
              <Link href="/catalogo" className="btn btn-vino cta w-fit">
                Ver catálogo
              </Link>
            </div>

            <nav aria-label="Ir a un producto" className="mt-14 grid grid-cols-2 gap-4 pb-10 sm:grid-cols-3 md:grid-cols-5 md:gap-x-5 md:gap-y-14">
              {ATAJOS.map((a) => (
                <Link
                  key={a.cat}
                  href={`/catalogo?cat=${a.cat}`}
                  className="group zoom-foto block md:[&:nth-child(even)]:translate-y-8"
                >
                  <div className="marco-grad rounded-[28px] transition-transform duration-300 group-hover:-translate-y-1.5 motion-reduce:transition-none motion-reduce:group-hover:translate-y-0">
                    <div className="overflow-hidden rounded-[26.5px] bg-tarjeta">
                      <ImagenProducto
                        src={a.foto}
                        alt={a.texto}
                        categoria={a.cat}
                        decorativa
                        glifo={96}
                        sizes="(min-width: 768px) 17vw, 50vw"
                        className="h-[150px] w-full"
                      />
                      <div className="px-4 pb-4 pt-3">
                        <span className="block font-display text-[22px] font-semibold leading-tight">{a.texto}</span>
                        <span className="mt-1 flex items-center justify-between text-[14px] text-suave">
                          {a.n} {a.n === 1 ? "producto" : "productos"}
                          <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">
                            →
                          </span>
                        </span>
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </nav>
          </div>
        </section>

        {/* Los modelos más armados: cada categoría con su palabra enorme y su propia invitación a WhatsApp */}
        {FILAS.map((f) => {
          const consulta = urlWhatsApp(`Hola, quiero ver el catálogo y los precios de ${f.etiqueta.toLowerCase()}.`);
          return (
            <section
              key={f.id}
              aria-labelledby={`fila-${f.id}`}
              className={`cat-${f.id} mx-auto max-w-[1320px] px-5 pt-16 md:px-8 md:pt-24`}
            >
              <h2
                id={`fila-${f.id}`}
                className="font-display text-[30px] font-semibold leading-none tracking-[-0.02em] md:text-[40px]"
              >
                {f.etiqueta}
              </h2>
              <div className="mb-4 mt-2 flex flex-wrap items-center justify-between gap-3">
                <p className="text-[15px] font-semibold text-suave">{f.total} modelos, por docena</p>
                <div className="flex flex-wrap items-center gap-4">
                  <Link href={`/catalogo?cat=${f.id}`} className="inline-flex min-h-11 items-center text-[15px] font-semibold text-vino-claro">
                    Ver los {f.total}
                    <span aria-hidden="true">&nbsp;→</span>
                  </Link>
                  {consulta ? (
                    <a href={consulta} className="btn btn-oro">
                      Preguntar por {f.etiqueta.toLowerCase()}
                    </a>
                  ) : null}
                </div>
              </div>
              <div aria-hidden="true" className="mb-5 h-[3px] rounded-full bg-[linear-gradient(90deg,#f0b45c,#b8651f_40%,transparent)]" />
              <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-5">
                {f.productos.map((p, i) => (
                  <TarjetaProducto key={p.slug} producto={p} indice={i} />
                ))}
              </div>
            </section>
          );
        })}

        {/* Cómo pedir: los tres pasos y un mensaje de ejemplo, tal como llega a nuestro WhatsApp */}
        <section id="como-comprar" aria-labelledby="como" className="cuero relative mt-24 scroll-mt-16 overflow-hidden">
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[radial-gradient(ellipse_50%_60%_at_85%_35%,rgb(31_74_64/0.6),transparent_70%)]"
          />
          <div className="relative mx-auto max-w-[1320px] px-5 py-20 md:px-8 md:py-28">
            <h2 id="como" className="font-display text-[40px] font-semibold leading-[1] tracking-[-0.02em] md:text-[64px]">
              Tres pasos y <span className="texto-oro">listo.</span>
            </h2>
            <p className="mt-4 max-w-[560px] text-[17px] leading-[1.55] text-claro/80">
              Sin carrito ni registro: armas tu docena y el pedido llega a nuestro WhatsApp ya escrito.
            </p>

            {/* Los tres pasos van sobre una cinta de medir continua. Textos y cuadros son dos filas compartidas
                (subgrid): los tres cuadros empiezan a la misma altura aunque un texto ocupe más líneas. */}
            <ol role="list" className="mt-12 grid gap-10 md:grid-cols-3 md:gap-0">
              {PASOS.map((p, i) => (
                <li key={p.titulo} className="md:row-span-2 md:grid md:grid-cols-1 md:grid-rows-subgrid">
                  <div>
                    <div
                      className={`cinta-medir flex items-start px-4 pt-2 rounded-xl md:rounded-none ${
                        i === 0 ? "md:rounded-l-xl" : ""
                      } ${i === PASOS.length - 1 ? "md:rounded-r-xl" : ""}`}
                    >
                      <span aria-hidden="true" className="font-display text-[34px] font-semibold leading-none">
                        {i + 1}
                      </span>
                    </div>
                    <div className="pt-6 md:pr-8">
                      <p className="font-display text-[26px] font-semibold leading-tight">
                        <span className="sr-only">{i + 1}. </span>
                        {p.titulo}
                      </p>
                      <p className="mt-2 max-w-[360px] text-[16px] leading-[1.55] text-claro/80">{p.texto}</p>
                    </div>
                  </div>

                  <div className="pt-5 md:pr-8">
                    {i === 0 ? (
                      <div className="grid h-[130px] max-w-[420px] grid-cols-3 gap-3 md:h-[200px] xl:h-full">
                        {FOTOS_PASO.map((f) => (
                          <div key={f.cat} className="marco-grad rounded-2xl">
                            <div className="h-full overflow-hidden rounded-[14.5px] bg-tarjeta">
                              <ImagenProducto
                                src={f.foto}
                                alt=""
                                categoria={f.cat}
                                decorativa
                                glifo={40}
                                sizes="140px"
                                className="h-full w-full"
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : null}

                    {i === 1 ? (
                      /* Ejemplo del mensaje que genera el armador: ilustra el flujo y abre WhatsApp con ese texto */
                      <a
                        href={waEjemplo ?? "#"}
                        aria-label="Abrir WhatsApp con este pedido de ejemplo: una docena de Taco 544"
                        className="marco-grad group block min-h-[200px] max-w-[420px] rounded-[22px] transition-transform duration-300 hover:-translate-y-1 motion-reduce:transition-none motion-reduce:hover:translate-y-0"
                      >
                        <div
                          aria-hidden="true"
                          className="flex min-h-[197px] flex-col justify-between gap-2.5 rounded-[20.5px] bg-[radial-gradient(ellipse_80%_60%_at_80%_0%,rgb(0_92_75/0.4),transparent_70%),#0b141a] p-3"
                        >
                          <div className="flex gap-2.5 rounded-[14px] rounded-tr-[4px] bg-[linear-gradient(140deg,#0a7a63,#005c4b)] p-1.5 text-claro">
                            <div className="w-[64px] flex-none overflow-hidden rounded-[10px] bg-tarjeta">
                              <ImagenProducto
                                src={FOTO_EJEMPLO}
                                alt=""
                                categoria="tacos"
                                decorativa
                                glifo={28}
                                sizes="64px"
                                className="size-full min-h-[64px]"
                              />
                            </div>
                            <p className="py-0.5 pr-1.5 text-[13px] leading-[1.4]">{MENSAJE_EJEMPLO}</p>
                          </div>
                          <p className="max-w-[88%] rounded-[14px] rounded-tl-[4px] bg-[#202c33] px-3 py-2 text-[13px] leading-[1.4] text-claro/90">
                            Te confirmamos precio y disponibilidad, y coordinamos recojo en tienda o delivery.
                          </p>
                          <p className="text-[13px] font-semibold text-oro">
                            Escribir un pedido así
                            <span className="inline-block transition-transform duration-200 group-hover:translate-x-1">&nbsp;→</span>
                          </p>
                        </div>
                      </a>
                    ) : null}

                    {i === 2 ? (
                      <div className="marco-grad max-w-[420px] rounded-[22px] md:h-full">
                        <div className="flex min-h-[197px] md:h-full flex-col overflow-hidden rounded-[20.5px] bg-[#16100b]">
                          <MapaTienda direccion={direccion} />
                          <a
                            href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(direccion)}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex min-h-11 items-center bg-[linear-gradient(110deg,#fbdc9c,#f0b45c)] px-4 text-[14px] font-semibold text-vino-oscuro"
                          >
                            Cómo llegar
                            <span aria-hidden="true">&nbsp;→</span>
                            <span className="sr-only"> (abre Google Maps)</span>
                          </a>
                        </div>
                      </div>
                    ) : null}
                  </div>
                </li>
              ))}
            </ol>


            <Link href="/armar" className="btn btn-oro cta mt-10 w-fit">
              Armar mi docena
            </Link>
          </div>
        </section>

        {/* Cierre: invitación a escribir */}
        <section aria-labelledby="cierre" className="caramelo">
          <div className="mx-auto flex max-w-[1320px] flex-col items-start justify-between gap-8 px-5 py-14 md:flex-row md:items-center md:px-8 md:py-16">
            <div>
              <h2 id="cierre" className="font-display text-[34px] font-semibold leading-[1.02] tracking-[-0.02em] md:text-[52px]">
                ¿Listo para tu docena?
              </h2>
              <p className="mt-3 max-w-[520px] text-[17px] leading-[1.5]">
                Cuéntanos qué modelo necesitas y cuántas docenas.
              </p>
            </div>
            {wa ? (
              <a href={wa} className="btn btn-vino cta flex-none">
                Escríbenos por WhatsApp
              </a>
            ) : null}
          </div>
        </section>
        <div className="h-[72px] md:hidden" aria-hidden="true" />
      </main>
      <Pie />
      <NavInferior />
    </>
  );
}
