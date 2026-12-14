import type { Metadata, Viewport } from "next";
import Image from "next/image";
import Link from "next/link";
import { Josefin_Sans, Mulish } from "next/font/google";
import { cookies } from "next/headers";
import "./globals.css";
import { supabaseAdmin } from "@/lib/supabase";
import { COOKIE, tokenValido } from "@/lib/sesion";
import Navegacion from "./Navegacion";

const titulos = Josefin_Sans({ subsets: ["latin"], weight: ["400", "600"], variable: "--f-titulos" });
const cuerpo = Mulish({ subsets: ["latin"], variable: "--f-cuerpo" });

export const metadata: Metadata = {
  title: "Amo Deco",
  description: "Pedidos y caja de Amo Deco",
  appleWebApp: { capable: true, title: "Amo Deco", statusBarStyle: "default" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#fcf7f1",
};

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const logueada = await tokenValido((await cookies()).get(COOKIE)?.value);

  let calculadora: string | null = null;
  if (logueada) {
    const { data } = await supabaseAdmin()
      .from("ajustes")
      .select("valor")
      .eq("clave", "calculadora_url")
      .maybeSingle();
    calculadora = data?.valor ?? null;
  }

  return (
    <html lang="es-AR" className={`${titulos.variable} ${cuerpo.variable}`}>
      <body className={logueada ? "con-menu" : undefined}>
        {logueada && (
          <header className="barra">
            <Link href="/" aria-label="Inicio">
              <Image src="/logo-marca.png" alt="Amo Deco" width={270} height={160} priority className="barra-logo" />
            </Link>
            <Navegacion calculadora={calculadora} />
          </header>
        )}
        <main>{children}</main>
      </body>
    </html>
  );
}
