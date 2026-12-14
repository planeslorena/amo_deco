import { supabaseServer } from "@/lib/supabase";
import { guardarAjustes, salir } from "../acciones";

export default async function Ajustes() {
  const supabase = await supabaseServer();
  const { data } = await supabase
    .from("ajustes")
    .select("valor")
    .eq("clave", "calculadora_url")
    .maybeSingle();

  return (
    <>
      <h1>Ajustes</h1>
      <form action={guardarAjustes} className="tarjeta form">
        <h2>Calculadora</h2>
        <label>
          Link de la calculadora de Area Maker
          <input name="calculadora_url" type="url" defaultValue={data?.valor ?? ""} placeholder="https://..." />
        </label>
        <p className="ayuda">Se abre en otra pestaña desde &quot;Calculadora&quot; en el menú.</p>
        <button>Guardar</button>
      </form>

      <form action={salir} className="salir">
        <button className="secundario">Cerrar sesión en este celu</button>
      </form>
    </>
  );
}
