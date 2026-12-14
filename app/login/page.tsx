"use client";

import { useActionState } from "react";
import { ingresar } from "../acciones";

export default function Login() {
  const [error, accion, enviando] = useActionState(ingresar, null);
  return (
    <div className="login">
      <h1>Amo Deco</h1>
      <form action={accion} className="tarjeta form">
        <label>
          Email
          <input name="email" type="email" required autoComplete="email" />
        </label>
        <label>
          Contraseña
          <input name="password" type="password" required autoComplete="current-password" />
        </label>
        {error && <p className="error">{error}</p>}
        <button disabled={enviando}>{enviando ? "Entrando…" : "Entrar"}</button>
      </form>
    </div>
  );
}
