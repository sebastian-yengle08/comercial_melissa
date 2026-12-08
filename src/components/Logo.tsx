import Image from "next/image";
import Link from "next/link";

/** Logo de Consorcio Majoer S.A.C: la marca CM con el zapato, más el nombre en texto. */
export function Logo() {
  return (
    <Link href="/" className="flex items-center gap-3" aria-label="Consorcio Majoer, ir al inicio">
      <Image src="/logo-cm.png" alt="" width={515} height={296} priority className="h-9 w-auto" />
      <span className="font-display text-[21px] font-semibold uppercase leading-[1.05] tracking-[0.02em]">
        Consorcio
        <br />
        Majoer
      </span>
    </Link>
  );
}
