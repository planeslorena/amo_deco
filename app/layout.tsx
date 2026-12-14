import type { Metadata, Viewport } from "next";
import Link from "next/link";
import "./globals.css";
import { supabaseServer } from "@/lib/supabase";
import { salir } from "./acciones";

export const metadata: Metadata = {
  title: "Amo Deco · Pedidos",
  description: "Pedidos y caja de Amo Deco",
};

export const viewport: Viewport = { width: "device-width", initialScale: 1 };

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const supabase = await supabaseServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  let calculadora: string | null = null;
  if (user) {
    const { data } = await supabase
      .from("ajustes")
      .select("valor")
      .eq("clave", "calculadora_url")
      .maybeSingle();
    calculadora = data?.valor ?? null;
  }

  return (
    <html lang="es-AR">
      <body>
        {user && (
          <header className="barra">
            <Link href="/" className="marca">Amo Deco</Link>
            <nav>
              <Link href="/">Pedidos</Link>
              <Link href="/caja">Caja</Link>
              {calculadora ? (
                <a href={calculadora} target="_blank" rel="noopener noreferrer">
                  Calculadora ↗
                </a>
              ) : (
                <Link href="/ajustes">Calculadora</Link>
              )}
              <Link href="/ajustes">Ajustes</Link>
              <form action={salir}>
                <button className="link">Salir</button>
              </form>
            </nav>
          </header>
        )}
        <main>{children}</main>
      </body>
    </html>
  );
}
