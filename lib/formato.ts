export const ESTADOS = [
  { valor: "pendiente", nombre: "Pendiente" },
  { valor: "en_produccion", nombre: "En producción" },
  { valor: "listo", nombre: "Listo para entregar" },
  { valor: "entregado", nombre: "Entregado" },
  { valor: "cancelado", nombre: "Cancelado" },
] as const;

export function nombreEstado(valor: string) {
  return ESTADOS.find((e) => e.valor === valor)?.nombre ?? valor;
}

const pesos = new Intl.NumberFormat("es-AR", {
  style: "currency",
  currency: "ARS",
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

export function plata(n: number | string | null | undefined) {
  return pesos.format(Number(n ?? 0));
}

export function fecha(iso: string | null | undefined) {
  if (!iso) return "—";
  const [a, m, d] = iso.slice(0, 10).split("-");
  return `${d}/${m}/${a}`;
}

export function hoyAR() {
  return new Date().toLocaleDateString("en-CA", {
    timeZone: "America/Argentina/Buenos_Aires",
  });
}

export function numero(v: FormDataEntryValue | null) {
  if (v == null || v === "") return 0;
  // Acepta "1.500,50" y "1500.50"
  let s = String(v).trim().replace(/\$/g, "").replace(/\s/g, "");
  if (s.includes(",")) s = s.replace(/\./g, "").replace(",", ".");
  const n = Number(s);
  return Number.isFinite(n) ? n : 0;
}

export type Pedido = {
  id: number;
  fecha_pedido: string;
  comprador: string;
  producto: string;
  precio_total: number;
  sena: number;
  estado: string;
  fecha_entrega: string | null;
  saldo_pagado: number;
  fecha_pago_saldo: string | null;
  notas: string | null;
};

export type Movimiento = {
  id: number;
  fecha: string;
  tipo: "ingreso" | "egreso";
  concepto: string;
  monto: number;
  origen: "manual" | "sena" | "saldo";
  pedido_id: number | null;
};
