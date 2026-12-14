"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

function Icono({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

const ICONOS = {
  pedidos: "M6 3h9l3 3v15H6zM9 9h6M9 13h6M9 17h4",
  caja: "M3 7h18v12H3zM3 11h18M16 15h2",
  calculadora: "M6 3h12v18H6zM9 7h6M9 12h.01M12 12h.01M15 12h.01M9 16h.01M12 16h.01M15 16h.01",
  ajustes: "M4 7h10M18 7h2M4 17h4M12 17h8M14 5v4M8 15v4",
};

export default function Navegacion({ calculadora }: { calculadora: string | null }) {
  const ruta = usePathname();
  const activa = (p: string) => (p === "/" ? ruta === "/" || ruta.startsWith("/pedidos") : ruta.startsWith(p));

  return (
    <nav className="menu" aria-label="Secciones">
      <Link href="/" className={activa("/") ? "activa" : ""}>
        <Icono d={ICONOS.pedidos} />
        Pedidos
      </Link>
      <Link href="/caja" className={activa("/caja") ? "activa" : ""}>
        <Icono d={ICONOS.caja} />
        Caja
      </Link>
      {calculadora ? (
        <a href={calculadora} target="_blank" rel="noopener noreferrer">
          <Icono d={ICONOS.calculadora} />
          Calculadora
        </a>
      ) : (
        <Link href="/ajustes">
          <Icono d={ICONOS.calculadora} />
          Calculadora
        </Link>
      )}
      <Link href="/ajustes" className={activa("/ajustes") ? "activa" : ""}>
        <Icono d={ICONOS.ajustes} />
        Ajustes
      </Link>
    </nav>
  );
}
