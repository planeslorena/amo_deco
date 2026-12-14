// Sesión simple por PIN: una cookie firmada (HMAC) que dura un año.
// Funciona tanto en el proxy como en el servidor (usa Web Crypto).

export const COOKIE = "amodeco_sesion";
export const DURACION_SEG = 60 * 60 * 24 * 365; // 1 año

const enc = new TextEncoder();

function aHex(buf: ArrayBuffer) {
  return Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, "0")).join("");
}

// La clave depende del PIN: si cambiás el PIN, se cierran todas las sesiones.
async function clave() {
  const pin = process.env.APP_PIN ?? "";
  const secreto = process.env.SUPABASE_SECRET_KEY ?? "";
  if (!pin) throw new Error("Falta la variable APP_PIN");
  const material = await crypto.subtle.digest("SHA-256", enc.encode(`amodeco:${pin}:${secreto}`));
  return crypto.subtle.importKey("raw", material, { name: "HMAC", hash: "SHA-256" }, false, [
    "sign",
  ]);
}

async function firmar(texto: string) {
  return aHex(await crypto.subtle.sign("HMAC", await clave(), enc.encode(texto)));
}

function igualSeguro(a: string, b: string) {
  if (a.length !== b.length) return false;
  let r = 0;
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}

export async function crearToken() {
  const vence = Math.floor(Date.now() / 1000) + DURACION_SEG;
  return `${vence}.${await firmar(String(vence))}`;
}

export async function tokenValido(token: string | undefined) {
  if (!token) return false;
  const [vence, firma] = token.split(".");
  if (!vence || !firma || Number(vence) < Date.now() / 1000) return false;
  try {
    return igualSeguro(firma, await firmar(vence));
  } catch {
    return false;
  }
}

export async function pinCorrecto(pin: string) {
  const real = process.env.APP_PIN ?? "";
  if (!real) return false;
  // Compara hashes para no filtrar el largo del PIN.
  const [a, b] = await Promise.all([
    crypto.subtle.digest("SHA-256", enc.encode(pin)),
    crypto.subtle.digest("SHA-256", enc.encode(real)),
  ]);
  return igualSeguro(aHex(a), aHex(b));
}
