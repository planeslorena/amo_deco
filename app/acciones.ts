"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { supabaseAdmin, supabaseServer } from "@/lib/supabase";
import { COOKIE, DURACION_SEG, crearToken, pinCorrecto } from "@/lib/sesion";
import { hoyAR, numero } from "@/lib/formato";

function texto(v: FormDataEntryValue | null) {
  const s = String(v ?? "").trim();
  return s === "" ? null : s;
}

// ---------- Login ----------
const MAX_FALLOS = 5; // intentos fallidos permitidos...
const VENTANA_MIN = 15; // ...cada 15 minutos

export async function ingresar(_prev: string | null, form: FormData) {
  const db = supabaseAdmin();
  const desde = new Date(Date.now() - VENTANA_MIN * 60_000).toISOString();
  const { count } = await db
    .from("intentos_login")
    .select("*", { count: "exact", head: true })
    .gte("fecha", desde);
  if ((count ?? 0) >= MAX_FALLOS) {
    return `Demasiados intentos. Esperá ${VENTANA_MIN} minutos y probá de nuevo.`;
  }

  const pin = String(form.get("pin") ?? "").trim();
  if (!(await pinCorrecto(pin))) {
    await db.from("intentos_login").insert({});
    return "PIN incorrecto.";
  }

  await db.from("intentos_login").delete().gte("fecha", "1970-01-01");
  (await cookies()).set(COOKIE, await crearToken(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: DURACION_SEG,
  });
  redirect("/");
}

export async function salir() {
  (await cookies()).delete(COOKIE);
  redirect("/login");
}

// ---------- Pedidos ----------
function datosPedido(form: FormData) {
  return {
    comprador: texto(form.get("comprador")) ?? "",
    producto: texto(form.get("producto")) ?? "",
    precio_total: numero(form.get("precio_total")),
    sena: numero(form.get("sena")),
    estado: String(form.get("estado") ?? "pendiente"),
    fecha_pedido: texto(form.get("fecha_pedido")) ?? hoyAR(),
    fecha_entrega: texto(form.get("fecha_entrega")),
    notas: texto(form.get("notas")),
  };
}

export async function crearPedido(form: FormData) {
  const supabase = await supabaseServer();
  const { error } = await supabase.from("pedidos").insert(datosPedido(form));
  if (error) throw new Error(error.message);
  revalidatePath("/", "layout");
  redirect("/");
}

export async function guardarPedido(id: number, form: FormData) {
  const supabase = await supabaseServer();
  const { error } = await supabase
    .from("pedidos")
    .update(datosPedido(form))
    .eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/", "layout");
  redirect("/");
}

export async function registrarEntrega(id: number, form: FormData) {
  const supabase = await supabaseServer();
  const monto = numero(form.get("saldo_pagado"));
  const { error } = await supabase
    .from("pedidos")
    .update({
      estado: "entregado",
      saldo_pagado: monto,
      fecha_pago_saldo: texto(form.get("fecha_pago_saldo")) ?? hoyAR(),
    })
    .eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/", "layout");
  redirect("/");
}

export async function borrarPedido(id: number) {
  const supabase = await supabaseServer();
  const { error } = await supabase.from("pedidos").delete().eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/", "layout");
  redirect("/");
}

// ---------- Caja ----------
export async function crearMovimiento(form: FormData) {
  const supabase = await supabaseServer();
  const fecha = texto(form.get("fecha")) ?? hoyAR();
  const { error } = await supabase.from("movimientos").insert({
    fecha,
    tipo: form.get("tipo") === "ingreso" ? "ingreso" : "egreso",
    concepto: texto(form.get("concepto")) ?? "",
    monto: numero(form.get("monto")),
    origen: "manual",
  });
  if (error) throw new Error(error.message);
  revalidatePath("/caja");
  redirect(`/caja?mes=${fecha.slice(0, 7)}`);
}

export async function borrarMovimiento(id: number, mes: string) {
  const supabase = await supabaseServer();
  // Solo se borran los cargados a mano; los de pedidos se manejan desde el pedido.
  const { error } = await supabase
    .from("movimientos")
    .delete()
    .eq("id", id)
    .eq("origen", "manual");
  if (error) throw new Error(error.message);
  revalidatePath("/caja");
  redirect(`/caja?mes=${mes}`);
}

// ---------- Ajustes ----------
export async function guardarAjustes(form: FormData) {
  const supabase = await supabaseServer();
  const { error } = await supabase
    .from("ajustes")
    .upsert({ clave: "calculadora_url", valor: texto(form.get("calculadora_url")) });
  if (error) throw new Error(error.message);
  revalidatePath("/", "layout");
  redirect("/");
}
