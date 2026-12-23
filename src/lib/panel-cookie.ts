import "server-only";
import { COOKIE_PANEL } from "./panel-auth";

export const DURACION_SESION = 8 * 60 * 60;

export function cookieSesion(valor: string, maxAge: number): string {
  const seguro = process.env.NODE_ENV === "production" ? "; Secure" : "";
  return `${COOKIE_PANEL}=${valor}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${maxAge}${seguro}`;
}
