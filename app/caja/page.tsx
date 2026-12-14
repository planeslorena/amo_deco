import Link from "next/link";
import { supabaseServer } from "@/lib/supabase";
import { fecha, hoyAR, plata, type Movimiento } from "@/lib/formato";
import { borrarMovimiento, crearMovimiento } from "../acciones";

const MESES = ["Enero","Febrero","Marzo","Abril","Mayo","Junio","Julio","Agosto","Septiembre","Octubre","Noviembre","Diciembre"];

function moverMes(mes: string, delta: number) {
  const [a, m] = mes.split("-").map(Number);
  const d = new Date(Date.UTC(a, m - 1 + delta, 1));
  return d.toISOString().slice(0, 7);
}

function sumar(movs: Movimiento[], tipo: "ingreso" | "egreso") {
  return movs.filter((m) => m.tipo === tipo).reduce((s, m) => s + Number(m.monto), 0);
}

export default async function Caja({
  searchParams,
}: {
  searchParams: Promise<{ mes?: string }>;
}) {
  const { mes: mesParam } = await searchParams;
  const mes = /^\d{4}-\d{2}$/.test(mesParam ?? "") ? mesParam! : hoyAR().slice(0, 7);
  const [anio, nroMes] = mes.split("-").map(Number);
  const supabase = await supabaseServer();

  // Todo el año, para el resumen mensual; se filtra el mes en memoria.
  const { data, error } = await supabase
    .from("movimientos")
    .select("*")
    .gte("fecha", `${anio}-01-01`)
    .lte("fecha", `${anio}-12-31`)
    .order("fecha", { ascending: false })
    .order("id", { ascending: false });
  const delAnio = (data ?? []) as Movimiento[];
  const delMes = delAnio.filter((m) => m.fecha.startsWith(mes));

  const ingresos = sumar(delMes, "ingreso");
  const egresos = sumar(delMes, "egreso");
  const hoy = hoyAR();
  const fechaDefecto = hoy.startsWith(mes) ? hoy : `${mes}-01`;

  const porMes = MESES.map((nombre, i) => {
    const clave = `${anio}-${String(i + 1).padStart(2, "0")}`;
    const movs = delAnio.filter((m) => m.fecha.startsWith(clave));
    const ing = sumar(movs, "ingreso");
    const egr = sumar(movs, "egreso");
    return { nombre, clave, ing, egr, bal: ing - egr };
  });
  const totalAnio = porMes.reduce(
    (t, m) => ({ ing: t.ing + m.ing, egr: t.egr + m.egr }),
    { ing: 0, egr: 0 },
  );

  return (
    <>
      <div className="encabezado">
        <h1>Caja</h1>
        <div className="mes-nav">
          <Link href={`/caja?mes=${moverMes(mes, -1)}`} className="boton secundario">←</Link>
          <strong>{MESES[nroMes - 1]} {anio}</strong>
          <Link href={`/caja?mes=${moverMes(mes, 1)}`} className="boton secundario">→</Link>
        </div>
      </div>

      {error && <p className="error">No se pudo cargar la caja: {error.message}</p>}

      <div className="totales">
        <div className="tarjeta"><span>Ingresos</span><strong className="ok">{plata(ingresos)}</strong></div>
        <div className="tarjeta"><span>Egresos</span><strong className="debe">{plata(egresos)}</strong></div>
        <div className="tarjeta"><span>Balance</span><strong className={ingresos - egresos >= 0 ? "ok" : "debe"}>{plata(ingresos - egresos)}</strong></div>
      </div>

      <form action={crearMovimiento} className="tarjeta form">
        <h2>Cargar movimiento</h2>
        <div className="fila">
          <label>
            Tipo
            <select name="tipo" defaultValue="egreso">
              <option value="egreso">Egreso (gasto)</option>
              <option value="ingreso">Ingreso</option>
            </select>
          </label>
          <label>
            Fecha
            <input name="fecha" type="date" defaultValue={fechaDefecto} />
          </label>
        </div>
        <div className="fila">
          <label className="ancho">
            Concepto
            <input name="concepto" required placeholder="Ej: Filamento PLA 1kg" />
          </label>
          <label>
            Monto $
            <input name="monto" inputMode="decimal" required />
          </label>
        </div>
        <button>Agregar</button>
        <p className="ayuda">Las señas y pagos de pedidos se cargan solos; acá solo hace falta cargar lo demás.</p>
      </form>

      <h2>Movimientos del mes</h2>
      {delMes.length === 0 ? (
        <p className="vacio">No hay movimientos este mes.</p>
      ) : (
        <div className="tabla-scroll">
          <table>
            <thead>
              <tr><th>Fecha</th><th>Concepto</th><th className="num">Monto</th><th></th></tr>
            </thead>
            <tbody>
              {delMes.map((m) => (
                <tr key={m.id}>
                  <td>{fecha(m.fecha)}</td>
                  <td>
                    {m.pedido_id ? <Link href={`/pedidos/${m.pedido_id}`}>{m.concepto}</Link> : m.concepto}
                  </td>
                  <td className={`num ${m.tipo === "ingreso" ? "ok" : "debe"}`}>
                    {m.tipo === "ingreso" ? "+" : "−"}{plata(m.monto)}
                  </td>
                  <td>
                    {m.origen === "manual" && (
                      <form action={borrarMovimiento.bind(null, m.id, mes)}>
                        <button className="link peligro" title="Borrar">✕</button>
                      </form>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <h2>Resumen {anio}</h2>
      <div className="tabla-scroll">
        <table>
          <thead>
            <tr><th>Mes</th><th className="num">Ingresos</th><th className="num">Egresos</th><th className="num">Balance</th></tr>
          </thead>
          <tbody>
            {porMes.map((m) => (
              <tr key={m.clave} className={m.clave === mes ? "actual" : ""}>
                <td><Link href={`/caja?mes=${m.clave}`}>{m.nombre}</Link></td>
                <td className="num">{plata(m.ing)}</td>
                <td className="num">{plata(m.egr)}</td>
                <td className={`num ${m.bal >= 0 ? "ok" : "debe"}`}>{plata(m.bal)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <th>Total</th>
              <th className="num">{plata(totalAnio.ing)}</th>
              <th className="num">{plata(totalAnio.egr)}</th>
              <th className="num">{plata(totalAnio.ing - totalAnio.egr)}</th>
            </tr>
          </tfoot>
        </table>
      </div>
    </>
  );
}
