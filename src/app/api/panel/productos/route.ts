import { nombreProducto, ETIQUETA_UNIDAD } from "@/data/muestras";
import { AJUSTE_VACIO } from "@/domain/inventario";
import { repoCatalogo } from "@/lib/catalogo-repo";
import { panelAutorizado } from "@/lib/panel-clave";
import { leerCatalogoAdmin } from "@/lib/productos-repo";
import { registrarError } from "@/lib/seguridad-api";

/** Productos con su marca, gama y stock, más las listas para elegir. */
export async function GET(request: Request) {
  if (!(await panelAutorizado(request))) return Response.json({ error: "No autorizado." }, { status: 401 });
  try {
    const repo = repoCatalogo();
    const [ajustes, marcas, gamas, catalogo] = await Promise.all([
      repo.ajustes(),
      repo.listar("marcas"),
      repo.listar("gamas"),
      leerCatalogoAdmin(),
    ]);
    const productos = catalogo.map((p) => {
      const a = ajustes[p.slug] ?? AJUSTE_VACIO;
      return {
        slug: p.slug,
        nombre: nombreProducto(p),
        modelo: p.modelo,
        medida: p.medida,
        detalle: p.detalle,
        activo: p.activo,
        categoria: p.categoria,
        unidad: ETIQUETA_UNIDAD[p.unidadVenta],
        // para el catálogo en PDF que arma el panel
        unidadVenta: p.unidadVenta,
        valoresEje: p.valoresEje,
        etiquetasEje: p.etiquetasEje ?? [],
        marcaId: a.marcaId,
        gamaId: a.gamaId,
        stock: a.stock,
        agotado: a.agotado,
        // la que subió la dueña gana; si no hay, la del catálogo (puede no haber ninguna)
        fotoUrl: a.fotoUrl ?? p.fotoUrl,
        fotoPropia: a.fotoUrl !== null,
      };
    });
    return Response.json({ modo: repo.modo, productos, marcas, gamas }, { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    registrarError("No se pudieron leer los productos", e);
    return Response.json({ error: "No pudimos leer los productos." }, { status: 500 });
  }
}
