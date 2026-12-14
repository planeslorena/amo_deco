import { supabaseServer } from "@/lib/supabase";
import { guardarAjustes } from "../acciones";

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
        <label>
          Link de la calculadora del proveedor
          <input name="calculadora_url" type="url" defaultValue={data?.valor ?? ""} placeholder="https://..." />
        </label>
        <p className="ayuda">Aparece como &quot;Calculadora&quot; en el menú de arriba y se abre en otra pestaña.</p>
        <button>Guardar</button>
      </form>
    </>
  );
}
