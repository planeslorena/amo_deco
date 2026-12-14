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
          PIN
          <input
            name="pin"
            type="password"
            inputMode="numeric"
            autoComplete="current-password"
            required
            autoFocus
            className="pin"
          />
        </label>
        {error && <p className="error">{error}</p>}
        <button disabled={enviando}>{enviando ? "Entrando…" : "Entrar"}</button>
      </form>
    </div>
  );
}
