import Link from "next/link";
import { ESTADOS, hoyAR, type Pedido } from "@/lib/formato";

export default function FormPedido({
  accion,
  pedido,
}: {
  accion: (form: FormData) => Promise<void>;
  pedido?: Pedido;
}) {
  return (
    <form action={accion} className="tarjeta form">
      <label>
        ¿Qué pidió?
        <input name="producto" required defaultValue={pedido?.producto} placeholder="Ej: Maceta geométrica blanca x2" />
      </label>
      <label>
        Nombre de quien pidió
        <input name="comprador" required defaultValue={pedido?.comprador} placeholder="Ej: Juli (Instagram)" />
      </label>
      <div className="fila">
        <label>
          Precio total $
          <input name="precio_total" inputMode="decimal" required defaultValue={pedido?.precio_total ?? ""} />
        </label>
        <label>
          Seña $
          <input name="sena" inputMode="decimal" defaultValue={pedido?.sena ?? ""} placeholder="0" />
        </label>
      </div>
      <div className="fila">
        <label>
          Fecha del pedido / seña
          <input name="fecha_pedido" type="date" defaultValue={pedido?.fecha_pedido ?? hoyAR()} />
        </label>
        <label>
          Fecha de entrega
          <input name="fecha_entrega" type="date" defaultValue={pedido?.fecha_entrega ?? ""} />
        </label>
      </div>
      <label>
        Estado
        <select name="estado" defaultValue={pedido?.estado ?? "pendiente"}>
          {ESTADOS.map((e) => (
            <option key={e.valor} value={e.valor}>{e.nombre}</option>
          ))}
        </select>
      </label>
      <label>
        Notas
        <textarea name="notas" rows={3} defaultValue={pedido?.notas ?? ""} placeholder="Colores, medidas, dirección, etc." />
      </label>
      <div className="acciones">
        <button>Guardar</button>
        <Link href="/" className="boton secundario">Cancelar</Link>
      </div>
    </form>
  );
}
