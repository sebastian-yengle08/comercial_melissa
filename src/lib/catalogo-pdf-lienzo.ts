/** Dibuja el catálogo en el navegador de la dueña, con las letras del sitio, y devuelve el PDF. */
import { type Bloque, detallePdf, HOJA, planCatalogo, type ProductoPdf } from "@/domain/catalogo-pdf";
import { type PaginaPdf, pdfDeImagenes, type Enlace } from "./pdf-imagenes";

export type DatosPdf = {
  nombre: string;
  telefono: string;
  telefonoTexto: string;
  direccion: string;
  sitio: string;
  fecha: string;
};

const { ancho: W, alto: H, margen: M } = HOJA;
const CUERO = "#2a1a11";
const CREMA = "#f6efe4";
const ORO = "#f0b45c";

function cargar(src: string): Promise<HTMLImageElement | null> {
  return new Promise((listo) => {
    const img = new Image();
    img.onload = () => listo(img);
    // una foto que no carga no detiene el catálogo: queda el recuadro vacío
    img.onerror = () => listo(null);
    img.src = src;
  });
}

/** Las fotos subidas al panel viven en otro servidor: se piden a través del propio sitio. */
const fuenteFoto = (url: string) => (url.startsWith("data:") ? url : `/_next/image?url=${encodeURIComponent(url)}&w=640&q=75`);

export async function catalogoPdf(
  productos: readonly ProductoPdf[],
  datos: DatosPdf,
  alAvanzar: (hecho: number, total: number) => void = () => {},
): Promise<Uint8Array<ArrayBuffer>> {
  const plan = planCatalogo(productos);
  const estilo = getComputedStyle(document.body);
  const SERIF = estilo.getPropertyValue("--font-besley").trim() || "Georgia, serif";
  const SANS = estilo.getPropertyValue("--font-albert").trim() || "system-ui, sans-serif";
  const serif = (px: number, extra = "600") => `${extra} ${px}px ${SERIF}`;
  const sans = (px: number, peso = 400) => `${peso} ${px}px ${SANS}`;
  await Promise.all([serif(40), serif(30, "italic 500"), sans(20), sans(20, 600)].map((f) => document.fonts.load(f)));

  const [logo, qr] = await Promise.all([cargar("/logo-cm.png"), cargar("/qr-catalogo.svg")]);
  const fotos = new Map<string, HTMLImageElement | null>();
  const conFoto = productos.filter((p) => p.activo && p.fotoUrl);
  for (let i = 0; i < conFoto.length; i += 6) {
    await Promise.all(conFoto.slice(i, i + 6).map(async (p) => fotos.set(p.slug, await cargar(fuenteFoto(p.fotoUrl!)))));
    alAvanzar(Math.min(i + 6, conFoto.length), conFoto.length);
  }

  const lienzo = document.createElement("canvas");
  lienzo.width = W;
  lienzo.height = H;
  const c = lienzo.getContext("2d");
  if (!c) throw new Error("Este navegador no puede dibujar el catálogo.");

  const degradado = (x0: number, y0: number, x1: number, y1: number, colores: string[]) => {
    const g = c.createLinearGradient(x0, y0, x1, y1);
    colores.forEach((color, i) => g.addColorStop(i / (colores.length - 1), color));
    return g;
  };
  const caja = (x: number, y: number, w: number, h: number, r: number, relleno: string | CanvasGradient) => {
    c.beginPath();
    c.roundRect(x, y, w, h, r);
    c.fillStyle = relleno;
    c.fill();
  };
  const luz = (x: number, y: number, r: number, color: string) => {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color);
    g.addColorStop(1, "rgba(0,0,0,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, W, H);
  };
  const escribir = (texto: string, x: number, y: number, fuente: string, color: string, derecha = false) => {
    c.font = fuente;
    c.fillStyle = color;
    c.textAlign = derecha ? "right" : "left";
    c.fillText(texto, x, y);
  };
  /** Parte el texto en renglones que caben en `max`; el último se recorta con puntos. */
  const renglones = (texto: string, fuente: string, max: number, lineas: number) => {
    c.font = fuente;
    const out: string[] = [];
    let actual = "";
    for (const palabra of texto.split(/\s+/)) {
      const prueba = actual ? `${actual} ${palabra}` : palabra;
      if (c.measureText(prueba).width <= max || !actual) actual = prueba;
      else {
        out.push(actual);
        actual = palabra;
      }
    }
    out.push(actual);
    if (out.length > lineas) out.splice(lineas - 1, out.length, `${out.slice(lineas - 1).join(" ")}`);
    return out.map((r) => {
      if (c.measureText(r).width <= max) return r;
      let corto = r;
      while (corto && c.measureText(`${corto}…`).width > max) corto = corto.slice(0, -1);
      return `${corto}…`;
    });
  };
  const logoDorado = (x: number, y: number, w: number) => {
    if (!logo) return;
    const h = Math.round((w * logo.height) / logo.width);
    const tinta = document.createElement("canvas");
    tinta.width = w;
    tinta.height = h;
    const t = tinta.getContext("2d")!;
    t.drawImage(logo, 0, 0, w, h);
    t.globalCompositeOperation = "source-in";
    const g = t.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, "#f9d58f");
    g.addColorStop(0.5, ORO);
    g.addColorStop(1, "#c97a1f");
    t.fillStyle = g;
    t.fillRect(0, 0, w, h);
    c.drawImage(tinta, x, y);
  };
  const contener = (img: HTMLImageElement, x: number, y: number, w: number, h: number) => {
    const k = Math.min(w / img.width, h / img.height);
    c.drawImage(img, x + (w - img.width * k) / 2, y + (h - img.height * k) / 2, img.width * k, img.height * k);
  };
  const fondoOscuro = () => {
    c.fillStyle = degradado(0, 0, W * 0.6, H, ["#1b0f09", "#3a2517", "#5a3a26"]);
    c.fillRect(0, 0, W, H);
    luz(W * 0.95, H * 0.04, W * 0.75, "rgba(217,138,43,0.55)");
    luz(0, H, W * 0.8, "rgba(31,77,58,0.65)");
  };
  const fondoClaro = () => {
    c.fillStyle = degradado(0, 0, W * 0.3, H, ["#fffaf0", CREMA, "#efe2ca"]);
    c.fillRect(0, 0, W, H);
  };

  const whatsapp = `https://wa.me/51${datos.telefono}`;
  const paginas: PaginaPdf[] = [];
  const terminar = async (enlaces: Enlace[]) => {
    const blob = await new Promise<Blob | null>((ok) => lienzo.toBlob(ok, "image/jpeg", 0.88));
    if (!blob) throw new Error("No se pudo armar una página del catálogo.");
    paginas.push({ jpeg: new Uint8Array(await blob.arrayBuffer()), ancho: W, alto: H, enlaces });
  };
  const pieOscuro = (frase: string): Enlace[] => {
    c.fillStyle = "rgba(246,239,228,0.3)";
    c.fillRect(M, H - 370, W - M * 2, 2);
    if (frase) escribir(frase, M, H - 312, sans(27), CREMA);
    escribir(datos.telefonoTexto, M, H - 232, serif(66), CREMA);
    renglones(datos.direccion, sans(27), 760, 2).forEach((r, i) => escribir(r, M, H - 176 + i * 40, sans(27), CREMA));
    escribir(`Edición ${datos.fecha}`, M, H - 80, sans(24), "rgba(246,239,228,0.7)");
    caja(W - M - 250, H - 320, 250, 250, 20, "#fffdf8");
    if (qr) c.drawImage(qr, W - M - 228, H - 298, 206, 206);
    return [
      { x: M, y: H - 300, ancho: 500, alto: 90, url: whatsapp },
      { x: W - M - 250, y: H - 320, ancho: 250, alto: 250, url: datos.sitio },
    ];
  };

  // Portada
  fondoOscuro();
  logoDorado(M, 120, 340);
  let y = 440;
  for (const r of renglones(datos.nombre, serif(100), W - M * 2, 2)) {
    escribir(r, M, y, serif(100), CREMA);
    y += 108;
  }
  for (const r of renglones("Tacos, plataformas, falsas e insumos para fabricar calzado.", serif(42, "italic 500"), 900, 2)) {
    escribir(r, M, y, serif(42, "italic 500"), ORO);
    y += 54;
  }
  // una foto de cada familia, para que la portada no muestre tres tacos iguales
  (["tacos", "plataformas", "falsas"] as const)
    .map((cat) => conFoto.filter((p) => p.categoria === cat).map((p) => fotos.get(p.slug)).find(Boolean))
    .filter((f): f is HTMLImageElement => !!f)
    .forEach((img, i) => {
      const x = M + i * 356;
      caja(x - 3, y + 37, 340 + 6, 390 + 6, 27, ORO);
      caja(x, y + 40, 340, 390, 24, "#ffffff");
      contener(img, x + 14, y + 54, 312, 362);
    });
  await terminar(pieOscuro(`Catálogo de ${plan.total} productos. Precios por WhatsApp.`));

  // Índice
  fondoClaro();
  escribir("Qué encuentras aquí", M, 190, serif(72), CUERO);
  const enlacesIndice: Enlace[] = plan.indice.map((s, i) => {
    const yy = 300 + i * 118;
    escribir(s.titulo, M, yy, serif(42), CUERO);
    escribir(`${s.total} ${s.total === 1 ? "producto" : "productos"}`, 870, yy, sans(25), CUERO, true);
    escribir(String(s.pagina), W - M, yy, sans(27, 600), CUERO, true);
    c.fillStyle = "#d9c4a0";
    c.fillRect(M, yy + 38, W - M * 2, 2);
    return { x: M, y: yy - 56, ancho: W - M * 2, alto: 94, pagina: s.pagina };
  });
  await terminar(enlacesIndice);

  // Productos
  const columna = (W - M * 2 - 60) / 3;
  const tarjeta = (p: ProductoPdf, x: number, yy: number) => {
    caja(x - 2, yy - 2, columna + 4, 410, 18, "#d9c4a0");
    caja(x, yy, columna, 406, 16, "#ffffff");
    const img = fotos.get(p.slug);
    if (img) contener(img, x + 12, yy + 12, columna - 24, 284);
    c.beginPath();
    c.roundRect(x, yy + 308, columna, 98, [0, 0, 16, 16]);
    c.fillStyle = degradado(x, yy + 308, x + columna, yy + 406, ["#3a2517", "#6b4427"]);
    c.fill();
    const nombre = renglones(p.nombre, sans(22, 600), columna - 36, 2);
    nombre.forEach((r, i) => escribir(r, x + 18, yy + 340 + i * 26, sans(22, 600), CREMA));
    const [linea] = renglones(detallePdf(p), sans(19), columna - 36, 1);
    escribir(linea, x + 18, yy + 340 + nombre.length * 26, sans(19), "#f0c47c");
  };
  const fila = (b: Extract<Bloque, { tipo: "lista" }>) => {
    if (b.tinte) caja(M, b.y, W - M * 2, 54, 10, degradado(M, 0, W - M, 0, ["rgba(217,160,80,0.26)", "rgba(217,160,80,0.08)"]));
    const mitad = (W - M * 2) / 2;
    b.productos.forEach((p, i) => {
      const x = M + i * mitad;
      const [detalle] = renglones(detallePdf(p), sans(18), 330, 1);
      const anchoDetalle = c.measureText(detalle).width;
      escribir(detalle, x + mitad - 18, b.y + 34, sans(18), "#6b4427", true);
      const [nombre] = renglones(p.nombre, sans(21, 600), mitad - anchoDetalle - 52, 1);
      escribir(nombre, x + 18, b.y + 34, sans(21, 600), CUERO);
    });
  };

  for (const hoja of plan.hojas) {
    fondoClaro();
    c.fillStyle = degradado(0, 0, W, 140, ["#1b0f09", "#3a2517", "#8a5524"]);
    c.fillRect(0, 0, W, 140);
    logoDorado(M, 34, 126);
    escribir(`WhatsApp ${datos.telefonoTexto}`, W - M, 82, sans(24, 600), CREMA, true);
    for (const b of hoja) {
      if (b.tipo === "cabecera") {
        escribir(b.titulo, M, b.y + 108, serif(60), CUERO);
        renglones(b.frase, sans(23), 520, 2).forEach((r, i, todos) =>
          escribir(r, W - M, b.y + 108 - (todos.length - 1 - i) * 30, sans(23), "#5a3a26", true),
        );
        c.fillStyle = degradado(M, 0, W - M, 0, ["#b8651f", ORO, "#1f4d3a"]);
        c.fillRect(M, b.y + 130, W - M * 2, 6);
      } else if (b.tipo === "subtitulo") {
        escribir(b.texto, M, b.y + 46, serif(30), "#1f4d3a");
      } else if (b.tipo === "fotos") {
        b.productos.forEach((p, i) => tarjeta(p, M + i * (columna + 30), b.y));
      } else fila(b);
    }
    escribir(`${datos.nombre} · ${datos.direccion}`.slice(0, 90), M, H - 40, sans(18), "#6b4427");
    escribir(String(paginas.length + 1), W - M, H - 40, sans(19), "#6b4427", true);
    await terminar([{ x: W - M - 360, y: 40, ancho: 360, alto: 70, url: whatsapp }]);
  }

  // Cómo pedir
  fondoOscuro();
  escribir("Haz tu pedido", M, 250, serif(88), CREMA);
  escribir("por WhatsApp", M, 350, serif(88), CREMA);
  escribir(datos.telefonoTexto, M, 500, serif(96), ORO);
  [
    "1. Nombre del producto, como aparece en este catálogo.",
    "2. Cantidad y unidad: docena, plancha, millar, kilo u otra.",
    "3. Según el producto: base, tallas, marca o presentación.",
  ].forEach((t, i) => escribir(t, M, 610 + i * 62, sans(31), CREMA));
  caja(M, 800, 880, 150, 20, "rgba(31,77,58,0.6)");
  escribir("Ejemplo: «Buenos días. Deseo el precio de 2 docenas", M + 34, 862, sans(28), CREMA);
  escribir("de Taco Venezia x7, base 6».", M + 34, 908, sans(28), CREMA);
  await terminar([{ x: M, y: 420, ancho: 700, alto: 110, url: whatsapp }, ...pieOscuro("")]);

  return pdfDeImagenes(paginas);
}
