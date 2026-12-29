import { nombreProducto, nombreUnidad, obtenerProducto } from "@/data/muestras";
import { totalesPorProducto } from "@/domain/inventario";
import { validarPedido } from "@/domain/pedido";
import { repoCatalogo } from "@/lib/catalogo-repo";
import { VENTA_EN_LINEA } from "@/lib/config";
import { repoPedidos } from "@/lib/pedidos-repo";
import { direccionDe, excedeLimite, leerBytes, registrarError } from "@/lib/seguridad-api";

/**
 * Crea un pedido. El navegador solo dice QUÉ quiere; aquí se valida todo, se
 * calculan los precios y se descuenta el stock (si el producto lo controla).
 * Se guarda en Supabase si está configurado; si no, en la memoria del servidor.
 */
const MAX_BYTES = 20_000;

export async function POST(request: Request) {
  // Con la venta apagada (se pide por WhatsApp) no se crean pedidos, ni llamando al servidor directo.
  if (!VENTA_EN_LINEA) {
    return Response.json({ error: "Los pedidos se hacen por WhatsApp." }, { status: 404 });
  }

  // 10 pedidos cada 10 minutos por dirección: sobra para un cliente y corta un script en bucle
  if (excedeLimite("pedidos", direccionDe(request), 10, 10 * 60 * 1000)) {
    return Response.json({ error: "Demasiados pedidos seguidos. Espera unos minutos." }, { status: 429 });
  }

  // se lee con tope: un cuerpo enorme se corta sin guardarlo entero en memoria
  const bytes = await leerBytes(request, MAX_BYTES);
  if (!bytes) {
    return Response.json({ error: "No pudimos leer tu pedido, o es demasiado grande." }, { status: 413 });
  }

  let cuerpo: unknown;
  try {
    cuerpo = JSON.parse(bytes.toString("utf8"));
  } catch {
    return Response.json({ error: "No pudimos leer tu pedido." }, { status: 400 });
  }

  const r = validarPedido(cuerpo, obtenerProducto);
  if (!r.ok) return Response.json({ errores: r.errores }, { status: 422 });

  // En producción, sin base de datos los pedidos se perderían al reiniciar el servidor: no se aceptan.
  if (process.env.NODE_ENV === "production" && repoPedidos().modo === "memoria") {
    console.error("Pedido rechazado: falta configurar SUPABASE_URL y SUPABASE_SERVICE_ROLE_KEY");
    return Response.json(
      { error: "Los pedidos todavía no están activados. Escríbenos por WhatsApp." },
      { status: 503 },
    );
  }

  const pedidos = totalesPorProducto(r.pedido.lineas);
  const catalogo = repoCatalogo();

  try {
    const d = await catalogo.descontar(pedidos);
    if (!d.ok) {
      const p = obtenerProducto(d.slug);
      const nombre = p ? nombreProducto(p) : "un producto";
      const quedan =
        d.disponible === 0
          ? "Está agotado."
          : `Solo ${d.disponible === 1 ? "queda" : "quedan"} ${nombreUnidad(p?.unidadVenta ?? "unidad", d.disponible)}.`;
      return Response.json(
        { errores: { lineas: `No alcanza el stock de ${nombre}. ${quedan} Ajusta tu pedido.` } },
        { status: 422 },
      );
    }

    try {
      const guardado = await repoPedidos().crear(r.pedido);
      return Response.json(
        {
          codigo: guardado.codigo,
          estado: guardado.estado,
          pago: guardado.pago,
          entrega: guardado.entrega,
          totalCentimos: guardado.totalCentimos,
        },
        { status: 201 },
      );
    } catch (e) {
      // el pedido no se guardó: el stock descontado vuelve a su lugar
      await catalogo.devolver(pedidos).catch((x) => registrarError("No se pudo devolver el stock", x));
      throw e;
    }
  } catch (e) {
    registrarError("No se pudo guardar el pedido", e);
    return Response.json(
      { error: "No pudimos guardar tu pedido. Inténtalo otra vez en un momento." },
      { status: 500 },
    );
  }
}
