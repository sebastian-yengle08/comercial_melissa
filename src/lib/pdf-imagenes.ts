/**
 * PDF mínimo: cada página es una imagen JPEG a hoja completa, con zonas clicables encima.
 * Basta para el catálogo y evita sumar una librería al sitio.
 */
export type Enlace = {
  /** en píxeles de la imagen, desde arriba a la izquierda */
  x: number;
  y: number;
  ancho: number;
  alto: number;
} & ({ url: string } | { pagina: number });

export type PaginaPdf = { jpeg: Uint8Array; ancho: number; alto: number; enlaces?: Enlace[] };

const A4 = { ancho: 595.28, alto: 841.89 };

export function pdfDeImagenes(paginas: PaginaPdf[]): Uint8Array<ArrayBuffer> {
  const texto = new TextEncoder();
  const trozos: Uint8Array[] = [];
  const posiciones: number[] = [];
  let largo = 0;
  const poner = (x: string | Uint8Array) => {
    const b = typeof x === "string" ? texto.encode(x) : x;
    trozos.push(b);
    largo += b.length;
  };
  const objeto = (n: number, cuerpo: string, datos?: Uint8Array) => {
    posiciones[n] = largo;
    poner(`${n} 0 obj\n${cuerpo}\n`);
    if (datos) {
      poner("stream\n");
      poner(datos);
      poner("\nendstream\n");
    }
    poner("endobj\n");
  };

  // 1 catálogo, 2 árbol de páginas; cada hoja usa tres objetos: página, contenido e imagen
  const idPagina = (i: number) => 3 + i * 3;
  poner("%PDF-1.4\n");
  objeto(1, "<< /Type /Catalog /Pages 2 0 R >>");
  objeto(2, `<< /Type /Pages /Count ${paginas.length} /Kids [${paginas.map((_, i) => `${idPagina(i)} 0 R`).join(" ")}] >>`);

  paginas.forEach((p, i) => {
    const n = idPagina(i);
    const kx = A4.ancho / p.ancho;
    const ky = A4.alto / p.alto;
    const anotaciones = (p.enlaces ?? [])
      .map((e) => {
        const caja = [e.x * kx, A4.alto - (e.y + e.alto) * ky, (e.x + e.ancho) * kx, A4.alto - e.y * ky]
          .map((v) => v.toFixed(2))
          .join(" ");
        const destino =
          "url" in e
            ? `/A << /S /URI /URI (${e.url.replace(/[\\()]/g, "\\$&")}) >>`
            : `/Dest [${idPagina(e.pagina - 1)} 0 R /XYZ null null null]`;
        return `<< /Type /Annot /Subtype /Link /Rect [${caja}] /Border [0 0 0] ${destino} >>`;
      })
      .join(" ");
    objeto(
      n,
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${A4.ancho} ${A4.alto}] /Resources << /XObject << /Im ${n + 2} 0 R >> >> /Contents ${n + 1} 0 R /Annots [${anotaciones}] >>`,
    );
    const dibujo = texto.encode(`q ${A4.ancho} 0 0 ${A4.alto} 0 0 cm /Im Do Q`);
    objeto(n + 1, `<< /Length ${dibujo.length} >>`, dibujo);
    objeto(
      n + 2,
      `<< /Type /XObject /Subtype /Image /Width ${p.ancho} /Height ${p.alto} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${p.jpeg.length} >>`,
      p.jpeg,
    );
  });

  const total = 3 + paginas.length * 3;
  const inicioTabla = largo;
  poner(`xref\n0 ${total}\n0000000000 65535 f \n`);
  for (let n = 1; n < total; n++) poner(`${String(posiciones[n]).padStart(10, "0")} 00000 n \n`);
  poner(`trailer\n<< /Size ${total} /Root 1 0 R >>\nstartxref\n${inicioTabla}\n%%EOF\n`);

  const salida = new Uint8Array(largo);
  let en = 0;
  for (const t of trozos) {
    salida.set(t, en);
    en += t.length;
  }
  return salida;
}
