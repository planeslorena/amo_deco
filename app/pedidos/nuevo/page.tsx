import FormPedido from "../FormPedido";
import { crearPedido } from "../../acciones";

export default function NuevoPedido() {
  return (
    <>
      <h1>Nuevo pedido</h1>
      <p className="ayuda">Si ponés una seña, se carga sola como ingreso en la Caja.</p>
      <FormPedido accion={crearPedido} />
    </>
  );
}
