"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { supabaseServer } from "@/lib/supabase";
import { hoyAR, numero } from "@/lib/formato";

function texto(v: FormDataEntryValue | null) {
  const s = String(v ?? "").trim();
  return s === "" ? null : s;
}

// ---------- Login ----------
export async function ingresar(_prev: string | null, form: FormData) {
  const supabase = await supabaseServer();
  const { error } = await supabase.auth.signInWithPassword({
    email: String(form.get("email") ?? ""),
    password: String(form.get("password") ?? ""),
  });
  if (error) return "Email o contraseña incorrectos.";
  redirect("/");
}

export async function salir() {
  const supabase = await supabaseServer();
  await supabase.auth.signOut();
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
