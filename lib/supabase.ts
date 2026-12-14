import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { COOKIE, tokenValido } from "./sesion";

// Cliente con la clave secreta: solo corre en el servidor, nunca llega al celu.
export function supabaseAdmin() {
  return createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_SECRET_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

// Para páginas y acciones: exige sesión válida antes de tocar los datos.
export async function supabaseServer() {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!(await tokenValido(token))) redirect("/login");
  return supabaseAdmin();
}
