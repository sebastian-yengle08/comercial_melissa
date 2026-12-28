/**
 * Un dato público compartido por toda la página: se pide una vez y se puede volver a pedir
 * sin recargar. Si una consulta falla (o `leer` devuelve null) se conserva lo que ya se veía.
 */
export function datoVivo<T>(url: string, leer: (cuerpo: unknown) => T | null) {
  let valor: T | null = null;
  let enCurso: Promise<void> | null = null;
  const oyentes = new Set<() => void>();

  function refrescar(): Promise<void> {
    enCurso ??= fetch(url)
      .then((r) => (r.ok ? r.json() : null))
      .then((cuerpo: unknown) => {
        const nuevo = cuerpo == null ? null : leer(cuerpo);
        if (nuevo === null || JSON.stringify(nuevo) === JSON.stringify(valor)) return;
        valor = nuevo;
        oyentes.forEach((avisar) => avisar());
      })
      .catch(() => {})
      .finally(() => {
        enCurso = null;
      });
    return enCurso;
  }

  return {
    refrescar,
    actual: () => valor,
    suscribir(avisar: () => void): () => void {
      oyentes.add(avisar);
      return () => {
        oyentes.delete(avisar);
      };
    },
  };
}
