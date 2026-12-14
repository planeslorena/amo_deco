# Amo Deco · Pedidos y Caja

App simple para anotar pedidos (sin clientes fijos) y llevar la caja.

- **Pedidos:** qué pidió, nombre de quien pidió, precio total, seña, estado, fecha de entrega y pago del resto al entregar.
- **Caja:** las señas y los pagos finales entran solos como ingresos. Los egresos (y otros ingresos) se cargan a mano. Muestra ingresos, egresos y balance por mes y un resumen del año.
- **Calculadora:** acceso directo en el menú al link del proveedor (se cambia en *Ajustes*).
- **Ingreso con PIN:** un código numérico que elegís vos. El celu queda recordado por un año, así que casi nunca lo tenés que volver a poner.

Hecha con Next.js + Supabase, para publicar gratis en Vercel.

---

## Puesta en marcha (una sola vez)

### 1. Crear la base de datos en Supabase

1. Entrá a https://supabase.com, iniciá sesión y tocá **New project**.
   - Nombre: `amo-deco`. Elegí una contraseña de base de datos (guardala) y la región **South America (São Paulo)**.
2. Cuando termine de crearse, andá a **SQL Editor** (menú izquierdo) → **New query**.
3. Copiá todo el contenido del archivo [`supabase/schema.sql`](supabase/schema.sql), pegalo y tocá **Run**. Tiene que decir *Success*.
4. Copiá los dos datos que vas a necesitar en Vercel. Tocá el botón **Connect** arriba (o **Project Settings → Data API** y **Project Settings → API Keys**):
   - **Project URL** (algo como `https://abcd1234.supabase.co`)
   - **Secret key** (empieza con `sb_secret_…`; en proyectos viejos se llama *service_role key*). **Esta clave es privada:** solo va en Vercel, no la compartas ni la pegues en otro lado.

### 2. Publicar en Vercel

1. Entrá a https://vercel.com e iniciá sesión con tu cuenta de GitHub.
2. **Add New… → Project** → elegí el repositorio `amo-deco` → **Import**.
3. Abrí **Environment Variables** y agregá:
   | Nombre | Valor |
   | --- | --- |
   | `SUPABASE_URL` | el Project URL |
   | `SUPABASE_SECRET_KEY` | la Secret key |
   | `APP_PIN` | el PIN que quieras usar para entrar (6 dígitos o más, que no sea tu DNI ni tu fecha de nacimiento) |
4. Tocá **Deploy**. En un par de minutos te da un link tipo `amo-deco.vercel.app`.
5. Entrá con tu PIN. Tip: en el celu, "Agregar a pantalla de inicio" para tenerla como app.

Cada vez que se suba un cambio al repo, Vercel lo publica solo.

### Sobre el PIN

- Después de 5 intentos fallidos, el ingreso se bloquea 15 minutos (para que nadie lo pueda adivinar probando).
- Para **cambiar el PIN**: en Vercel, **Settings → Environment Variables** → editá `APP_PIN` → después **Deployments → ⋯ → Redeploy**. Al cambiarlo se cierra la sesión en todos los dispositivos.
- Para salir en un dispositivo, tocá **Salir** en el menú.

---

## Si dice "permission denied for table …"

1. Volvé a correr `supabase/schema.sql` entero en el SQL Editor (se puede correr las veces que quieras, no borra datos). Al final da los permisos que faltan.
2. Revisá en Vercel (**Settings → Environment Variables**) que `SUPABASE_SECRET_KEY` empiece con `sb_secret_` (o, si es una clave larga `eyJ…`, que sea la *service_role* y no la *anon*). Si la cambiás, hacé **Redeploy**.

## Cómo funciona la caja

- Al crear o editar un pedido con seña, se crea/actualiza un ingreso "Seña: …" con la fecha del pedido.
- Al tocar **Marcar entregado**, se registra el monto cobrado como ingreso "Pago final: …" con esa fecha.
- Si borrás un pedido, se borran también sus ingresos.
- Los movimientos que vienen de pedidos se corrigen desde el pedido; los cargados a mano se borran con la ✕.

## Para desarrollar en tu compu (opcional)

```bash
cp .env.example .env.local   # y completar con tus claves
npm install
npm run dev
```
