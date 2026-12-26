import "server-only";
import { COOKIE_EQUIPO, COOKIE_PANEL, DURACION_EQUIPO } from "./panel-auth";

export const DURACION_SESION = 8 * 60 * 60;

export function cookieSesion(valor: string, maxAge: number): string {
  const seguro = process.env.NODE_ENV === "production" ? "; Secure" : "";
  return `${COOKIE_PANEL}=${valor}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${maxAge}${seguro}`;
}

/** Solo viaja a la ruta de entrada: no sirve para nada más. */
export function cookieEquipo(valor: string): string {
  const seguro = process.env.NODE_ENV === "production" ? "; Secure" : "";
  return `${COOKIE_EQUIPO}=${valor}; Path=/api/panel/entrar; HttpOnly; SameSite=Strict; Max-Age=${DURACION_EQUIPO}${seguro}`;
}
