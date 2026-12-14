import { NextResponse, type NextRequest } from "next/server";
import { COOKIE, tokenValido } from "@/lib/sesion";

export async function proxy(request: NextRequest) {
  const logueada = await tokenValido(request.cookies.get(COOKIE)?.value);
  const enLogin = request.nextUrl.pathname.startsWith("/login");
  if (!logueada && !enLogin) {
    return NextResponse.redirect(new URL("/login", request.url));
  }
  if (logueada && enLogin) {
    return NextResponse.redirect(new URL("/", request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|manifest.webmanifest|.*\\.(?:png|jpg|svg|ico)$).*)"],
};
