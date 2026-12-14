-- Amo Deco: pegar todo esto en Supabase > SQL Editor > New query > Run

-- PEDIDOS
create table if not exists public.pedidos (
  id bigint generated always as identity primary key,
  creado_el timestamptz not null default now(),
  fecha_pedido date not null default current_date,
  comprador text not null,
  producto text not null,
  precio_total numeric(12,2) not null default 0,
  sena numeric(12,2) not null default 0,
  estado text not null default 'pendiente'
    check (estado in ('pendiente','en_produccion','listo','entregado','cancelado')),
  fecha_entrega date,
  saldo_pagado numeric(12,2) not null default 0,
  fecha_pago_saldo date,
  notas text
);

-- CAJA (ingresos y egresos)
create table if not exists public.movimientos (
  id bigint generated always as identity primary key,
  creado_el timestamptz not null default now(),
  fecha date not null default current_date,
  tipo text not null check (tipo in ('ingreso','egreso')),
  concepto text not null,
  monto numeric(12,2) not null check (monto >= 0),
  -- 'sena' y 'saldo' se generan solos desde los pedidos; 'manual' los cargás vos
  origen text not null default 'manual' check (origen in ('manual','sena','saldo')),
  pedido_id bigint references public.pedidos(id) on delete cascade,
  unique (pedido_id, origen)
);

-- AJUSTES (por ahora, el link de la calculadora)
create table if not exists public.ajustes (
  clave text primary key,
  valor text
);
insert into public.ajustes (clave, valor) values ('calculadora_url', 'https://areamaker.com.ar/calculadora')
  on conflict (clave) do nothing;

-- Sincroniza automáticamente la seña y el saldo de cada pedido con la caja
create or replace function public.sync_pedido_caja() returns trigger
language plpgsql as $$
begin
  -- Seña
  if new.sena > 0 then
    insert into public.movimientos (fecha, tipo, concepto, monto, origen, pedido_id)
    values (new.fecha_pedido, 'ingreso',
            'Seña: ' || new.producto || ' (' || new.comprador || ')',
            new.sena, 'sena', new.id)
    on conflict (pedido_id, origen) do update
      set monto = excluded.monto, concepto = excluded.concepto, fecha = excluded.fecha;
  else
    delete from public.movimientos where pedido_id = new.id and origen = 'sena';
  end if;

  -- Resto (pago al entregar)
  if new.saldo_pagado > 0 then
    insert into public.movimientos (fecha, tipo, concepto, monto, origen, pedido_id)
    values (coalesce(new.fecha_pago_saldo, current_date), 'ingreso',
            'Pago final: ' || new.producto || ' (' || new.comprador || ')',
            new.saldo_pagado, 'saldo', new.id)
    on conflict (pedido_id, origen) do update
      set monto = excluded.monto, concepto = excluded.concepto, fecha = excluded.fecha;
  else
    delete from public.movimientos where pedido_id = new.id and origen = 'saldo';
  end if;

  return new;
end $$;

drop trigger if exists pedidos_sync_caja on public.pedidos;
create trigger pedidos_sync_caja
  after insert or update on public.pedidos
  for each row execute function public.sync_pedido_caja();

-- Intentos fallidos de PIN (para frenar a quien quiera adivinarlo)
create table if not exists public.intentos_login (
  id bigint generated always as identity primary key,
  fecha timestamptz not null default now()
);

-- Seguridad: nadie puede leer ni escribir desde afuera.
-- La app entra solo desde el servidor con la clave secreta, que saltea estas reglas.
alter table public.pedidos enable row level security;
alter table public.movimientos enable row level security;
alter table public.ajustes enable row level security;
alter table public.intentos_login enable row level security;
drop policy if exists "solo logueados" on public.pedidos;
drop policy if exists "solo logueados" on public.movimientos;
drop policy if exists "solo logueados" on public.ajustes;

-- Permisos: solo el servidor (clave secreta = rol service_role) puede usar las tablas.
-- Los proyectos nuevos de Supabase no dan estos permisos solos.
grant usage on schema public to service_role;
grant select, insert, update, delete on public.pedidos, public.movimientos,
  public.ajustes, public.intentos_login to service_role;
grant usage, select on all sequences in schema public to service_role;
grant execute on function public.sync_pedido_caja() to service_role;
