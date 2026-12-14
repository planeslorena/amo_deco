# Amo Deco · Pedidos y Caja

App simple para anotar pedidos (sin clientes fijos) y llevar la caja.

- **Pedidos:** qué pidió, nombre de quien pidió, precio total, seña, estado, fecha de entrega y pago del resto al entregar.
- **Caja:** las señas y los pagos finales entran solos como ingresos. Los egresos (y otros ingresos) se cargan a mano. Muestra ingresos, egresos y balance por mes y un resumen del año.
- **Calculadora:** acceso directo en el menú al link del proveedor (se cambia en *Ajustes*).
- **Login:** solo vos entrás, con tu email y contraseña.

Hecha con Next.js + Supabase, para publicar gratis en Vercel.

---

## Puesta en marcha (una sola vez)

### 1. Crear la base de datos en Supabase

1. Entrá a https://supabase.com, iniciá sesión y tocá **New project**.
   - Nombre: `amo-deco`. Elegí una contraseña de base de datos (guardala) y la región **South America (São Paulo)**.
2. Cuando termine de crearse, andá a **SQL Editor** (menú izquierdo) → **New query**.
3. Copiá todo el contenido del archivo [`supabase/schema.sql`](supabase/schema.sql), pegalo y tocá **Run**. Tiene que decir *Success*.
4. Creá tu usuario: **Authentication → Users → Add user → Create new user**. Poné tu email y una contraseña, y tildá **Auto Confirm User**.
5. Cerrá el registro para que nadie más pueda crearse cuenta: **Authentication → Sign In / Providers** → apagá **Allow new users to sign up** → **Save**.
6. Copiá las dos claves que vas a necesitar en Vercel: tocá el botón **Connect** arriba (o **Project Settings → API Keys** y **Data API**):
   - **Project URL** (algo como `https://abcd1234.supabase.co`)
   - **Publishable key** (empieza con `sb_publishable_…`; en proyectos viejos se llama *anon public key*)

### 2. Publicar en Vercel

1. Entrá a https://vercel.com e iniciá sesión con tu cuenta de GitHub.
2. **Add New… → Project** → elegí el repositorio `amo-deco` → **Import**.
3. Abrí **Environment Variables** y agregá:
   | Nombre | Valor |
   | --- | --- |
   | `NEXT_PUBLIC_SUPABASE_URL` | el Project URL |
   | `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | la Publishable key |
4. Tocá **Deploy**. En un par de minutos te da un link tipo `amo-deco.vercel.app`.
5. Entrá con el email y la contraseña del paso 1.4. Tip: en el celu, "Agregar a pantalla de inicio" para tenerla como app.

Cada vez que se suba un cambio al repo, Vercel lo publica solo.

---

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
