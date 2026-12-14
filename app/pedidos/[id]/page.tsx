import { notFound } from "next/navigation";
import FormPedido from "../FormPedido";
import { borrarPedido, guardarPedido, registrarEntrega } from "../../acciones";
import { supabaseServer } from "@/lib/supabase";
import { fecha, hoyAR, plata, type Pedido } from "@/lib/formato";

export default async function EditarPedido({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await supabaseServer();
  const { data } = await supabase.from("pedidos").select("*").eq("id", id).maybeSingle();
  if (!data) notFound();
  const pedido = data as Pedido;
  const resta = Number(pedido.precio_total) - Number(pedido.sena);

  return (
    <>
      <h1>Pedido</h1>
      <p className="sub">{pedido.producto} para {pedido.comprador}</p>

      <section className="tarjeta form destacado">
        <h2>Entrega y pago del resto</h2>
        {Number(pedido.saldo_pagado) > 0 && (
          <p>
            Pagó {plata(pedido.saldo_pagado)} el {fecha(pedido.fecha_pago_saldo)}. Podés corregirlo abajo.
          </p>
        )}
        <form action={registrarEntrega.bind(null, pedido.id)} className="fila alinear-abajo">
          <label>
            Monto cobrado $
            <input
              name="saldo_pagado"
              inputMode="decimal"
              defaultValue={Number(pedido.saldo_pagado) > 0 ? pedido.saldo_pagado : resta > 0 ? resta : 0}
            />
          </label>
          <label>
            Fecha
            <input name="fecha_pago_saldo" type="date" defaultValue={pedido.fecha_pago_saldo ?? hoyAR()} />
          </label>
          <button>Marcar entregado</button>
        </form>
        <p className="ayuda">Esto marca el pedido como entregado y carga el pago como ingreso en la Caja.</p>
      </section>

      <h2>Datos del pedido</h2>
      <FormPedido accion={guardarPedido.bind(null, pedido.id)} pedido={pedido} />

      <form action={borrarPedido.bind(null, pedido.id)} className="borrar">
        <button className="peligro">Borrar pedido (también borra sus ingresos en Caja)</button>
      </form>
    </>
  );
}
