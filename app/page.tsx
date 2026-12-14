import Link from "next/link";
import { supabaseServer } from "@/lib/supabase";
import Corazon from "./Corazon";
import { fecha, hoyAR, nombreEstado, plata, type Pedido } from "@/lib/formato";

const FILTROS = [
  { valor: "activos", nombre: "En curso" },
  { valor: "entregados", nombre: "Entregados" },
  { valor: "todos", nombre: "Todos" },
];

export default async function Pedidos({
  searchParams,
}: {
  searchParams: Promise<{ ver?: string }>;
}) {
  const { ver = "activos" } = await searchParams;
  const supabase = await supabaseServer();
  let consulta = supabase.from("pedidos").select("*");
  if (ver === "activos") {
    consulta = consulta
      .not("estado", "in", "(entregado,cancelado)")
      .order("fecha_entrega", { ascending: true, nullsFirst: false });
  } else if (ver === "entregados") {
    consulta = consulta.eq("estado", "entregado").order("fecha_pago_saldo", { ascending: false });
  } else {
    consulta = consulta.order("fecha_pedido", { ascending: false });
  }
  const { data, error } = await consulta.limit(300);
  const pedidos = (data ?? []) as Pedido[];
  const resta = (p: Pedido) =>
    Number(p.precio_total) - Number(p.sena) - Number(p.saldo_pagado);
  const hoy = hoyAR();
  const atrasado = (p: Pedido) =>
    !!p.fecha_entrega && p.fecha_entrega < hoy && !["entregado", "cancelado"].includes(p.estado);
  const porCobrar = pedidos
    .filter((p) => p.estado !== "cancelado")
    .reduce((s, p) => s + Math.max(resta(p), 0), 0);

  return (
    <>
      <div className="encabezado">
        <h1>Pedidos</h1>
        <Link href="/pedidos/nuevo" className="boton nuevo">+ Nuevo pedido</Link>
      </div>

      <div className="pestanas">
        {FILTROS.map((f) => (
          <Link key={f.valor} href={`/?ver=${f.valor}`} className={ver === f.valor ? "activa" : ""}>
            {f.nombre}
          </Link>
        ))}
      </div>

      {error && <p className="error">No se pudieron cargar los pedidos: {error.message}</p>}

      {ver === "activos" && pedidos.length > 0 && (
        <p className="resumen">
          {pedidos.length} pedidos en curso · falta cobrar <strong>{plata(porCobrar)}</strong>
        </p>
      )}

      {pedidos.length === 0 && !error && <p className="vacio">Todavía no hay pedidos acá. Tocá &quot;Nuevo pedido&quot; para anotar el primero.</p>}

      <ul className="lista">
        {pedidos.map((p) => (
          <li key={p.id}>
            <Link href={`/pedidos/${p.id}`} className={`tarjeta pedido ${atrasado(p) ? "atrasado" : ""}`}>
              <div className="pedido-arriba">
                <strong>{p.producto}</strong>
                <span className={`estado ${p.estado}`}>{nombreEstado(p.estado)}</span>
              </div>
              <div className="pedido-datos">
                <span>{p.comprador}</span>
                <span className={atrasado(p) ? "tarde" : undefined}>Entrega {fecha(p.fecha_entrega)}{atrasado(p) && " · atrasado"}</span>
              </div>
              <div className="pedido-datos">
                <span>Total {plata(p.precio_total)}</span>
                <span>Seña {plata(p.sena)}</span>
                {p.estado !== "cancelado" && (
                  <span className={resta(p) > 0 ? "debe" : "ok"}>
                    {resta(p) > 0 ? `Falta ${plata(resta(p))}` : <><Corazon /> Pagado</>}
                  </span>
                )}
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
