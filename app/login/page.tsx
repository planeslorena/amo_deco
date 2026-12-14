"use client";

import Image from "next/image";
import { useActionState } from "react";
import { ingresar } from "../acciones";

export default function Login() {
  const [error, accion, enviando] = useActionState(ingresar, null);
  return (
    <div className="login">
      <Image src="/logo.png" alt="Amo Deco, objetos que enamoran" width={791} height={480} priority className="login-logo" />
      <form action={accion} className="form login-form">
        <label>
          Tu PIN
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
        {error && <p className="error" role="alert">{error}</p>}
        <button disabled={enviando}>{enviando ? "Entrando…" : "Entrar"}</button>
      </form>
    </div>
  );
}
