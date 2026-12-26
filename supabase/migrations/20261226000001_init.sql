-- Cashies — skema awal
-- Uang disimpan sebagai BIGINT rupiah utuh. Saldo dompet tidak disimpan, selalu dihitung.
-- Semua tabel milik user memakai RLS + FK komposit (id, user_id) supaya user tidak bisa
-- mereferensikan dompet/kategori milik user lain.

-- ============================================================
-- Enum
-- ============================================================
create type public.tx_type as enum ('income', 'expense', 'transfer');
create type public.category_kind as enum ('income', 'expense');
create type public.wallet_type as enum ('cash', 'bank', 'ewallet');

-- ============================================================
-- Helper: tanggal hari ini di Asia/Jakarta
-- ============================================================
create or replace function public.today_jakarta()
returns date
language sql
stable
set search_path = ''
as $$
  select (now() at time zone 'Asia/Jakarta')::date;
$$;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- ============================================================
-- profiles
-- ============================================================
create table public.profiles (
  id              uuid primary key references auth.users(id) on delete cascade,
  display_name    text,
  month_start_day smallint not null default 1 check (month_start_day between 1 and 28),
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

create trigger profiles_updated_at before update on public.profiles
  for each row execute function public.set_updated_at();

-- ============================================================
-- wallets
-- ============================================================
create table public.wallets (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null references auth.users(id) on delete cascade,
  name            text not null check (char_length(name) between 1 and 50),
  type            public.wallet_type not null default 'cash',
  initial_balance bigint not null default 0,
  icon            text,
  color           text,
  is_archived     boolean not null default false,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  unique (id, user_id)
);

create index wallets_user_idx on public.wallets (user_id);
create trigger wallets_updated_at before update on public.wallets
  for each row execute function public.set_updated_at();

-- ============================================================
-- categories
-- ============================================================
create table public.categories (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users(id) on delete cascade,
  name        text not null check (char_length(name) between 1 and 50),
  kind        public.category_kind not null,
  icon        text,
  color       text,
  is_archived boolean not null default false,
  -- Kategori sistem (mis. "Penyesuaian Saldo"): tidak bisa diubah/diarsip user,
  -- dan dikecualikan dari ringkasan pemasukan/pengeluaran.
  is_system   boolean not null default false,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  unique (id, user_id),
  unique (id, kind)
);

create index categories_user_idx on public.categories (user_id);
create trigger categories_updated_at before update on public.categories
  for each row execute function public.set_updated_at();

-- Kategori sistem tidak boleh diubah/dihapus lewat API (service role / trigger tetap bisa).
create or replace function public.protect_system_category()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if old.is_system and current_setting('role', true) = 'authenticated' then
    raise exception 'Kategori sistem tidak dapat diubah atau dihapus';
  end if;
  if tg_op = 'DELETE' then
    return old;
  end if;
  if new.is_system and not old.is_system and current_setting('role', true) = 'authenticated' then
    raise exception 'Tidak dapat menjadikan kategori sebagai kategori sistem';
  end if;
  return new;
end;
$$;

create trigger categories_protect_system before update or delete on public.categories
  for each row execute function public.protect_system_category();

create or replace function public.block_system_category_insert()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.is_system and current_setting('role', true) = 'authenticated' then
    raise exception 'Tidak dapat membuat kategori sistem';
  end if;
  return new;
end;
$$;

create trigger categories_block_system_insert before insert on public.categories
  for each row execute function public.block_system_category_insert();

-- ============================================================
-- transactions
-- ============================================================
create table public.transactions (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null references auth.users(id) on delete cascade,
  type          public.tx_type not null,
  amount        bigint not null check (amount > 0),
  wallet_id     uuid not null,
  to_wallet_id  uuid,
  category_id   uuid,
  occurred_at   date not null default public.today_jakarta(),
  note          text check (note is null or char_length(note) <= 200),
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),

  -- FK komposit: dompet & kategori harus milik user yang sama
  foreign key (wallet_id, user_id)    references public.wallets (id, user_id),
  foreign key (to_wallet_id, user_id) references public.wallets (id, user_id),
  foreign key (category_id, user_id)  references public.categories (id, user_id),

  -- transfer <=> ada dompet tujuan, dan tujuan berbeda dari asal
  check ((type = 'transfer') = (to_wallet_id is not null)),
  check (to_wallet_id is null or to_wallet_id <> wallet_id),
  -- transfer tanpa kategori; income/expense wajib kategori
  check ((type = 'transfer') = (category_id is null))
);

create index transactions_user_date_idx
  on public.transactions (user_id, occurred_at desc, created_at desc, id desc);
create index transactions_wallet_idx on public.transactions (wallet_id);
create index transactions_to_wallet_idx on public.transactions (to_wallet_id);
create index transactions_category_idx on public.transactions (category_id);

create trigger transactions_updated_at before update on public.transactions
  for each row execute function public.set_updated_at();

-- Jenis kategori harus cocok dengan tipe transaksi
create or replace function public.check_transaction_category()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  v_kind public.category_kind;
begin
  if new.category_id is null then
    return new;
  end if;
  select kind into v_kind from public.categories where id = new.category_id;
  if v_kind::text <> new.type::text then
    raise exception 'Jenis kategori (%) tidak cocok dengan tipe transaksi (%)', v_kind, new.type;
  end if;
  return new;
end;
$$;

create trigger transactions_check_category before insert or update on public.transactions
  for each row execute function public.check_transaction_category();

-- ============================================================
-- budgets
-- period = label siklus "YYYY-MM": bulan tempat siklus DIMULAI
-- (mis. month_start_day = 25: 25 Nov – 24 Des = '2026-11').
-- ============================================================
create table public.budgets (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null references auth.users(id) on delete cascade,
  category_id   uuid not null,
  category_kind public.category_kind not null default 'expense' check (category_kind = 'expense'),
  period        text not null check (period ~ '^\d{4}-(0[1-9]|1[0-2])$'),
  amount        bigint not null check (amount > 0),
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  foreign key (category_id, user_id)       references public.categories (id, user_id),
  -- hanya kategori expense
  foreign key (category_id, category_kind) references public.categories (id, kind),
  unique (user_id, category_id, period)
);

create trigger budgets_updated_at before update on public.budgets
  for each row execute function public.set_updated_at();

-- ============================================================
-- RLS
-- ============================================================
alter table public.profiles     enable row level security;
alter table public.wallets      enable row level security;
alter table public.categories   enable row level security;
alter table public.transactions enable row level security;
alter table public.budgets      enable row level security;

create policy "own profile select" on public.profiles
  for select to authenticated using (id = (select auth.uid()));
create policy "own profile update" on public.profiles
  for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));

create policy "own rows" on public.wallets
  for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

create policy "own rows" on public.categories
  for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

create policy "own rows" on public.transactions
  for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

create policy "own rows" on public.budgets
  for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

-- ============================================================
-- Onboarding: profile + kategori default + kategori sistem + dompet Tunai
-- ============================================================
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name', split_part(new.email, '@', 1))
  );

  insert into public.categories (user_id, name, kind, icon, color, is_system) values
    (new.id, 'Makan',      'expense', 'utensils',        '#f47230', false),
    (new.id, 'Transport',  'expense', 'bus',             '#257de0', false),
    (new.id, 'Kos/Rumah',  'expense', 'house',           '#6a4ce2', false),
    (new.id, 'Kuliah',     'expense', 'graduation-cap',  '#00b894', false),
    (new.id, 'Hiburan',    'expense', 'gamepad-2',       '#ee7fac', false),
    (new.id, 'Tagihan',    'expense', 'receipt',         '#ec4647', false),
    (new.id, 'Lainnya',    'expense', 'circle-ellipsis', '#64748b', false),
    (new.id, 'Gaji',       'income',  'briefcase',       '#008a17', false),
    (new.id, 'Freelance',  'income',  'laptop',          '#f2a600', false),
    (new.id, 'Lainnya',    'income',  'circle-ellipsis', '#64748b', false),
    (new.id, 'Penyesuaian Saldo', 'income',  'scale', '#94a3b8', true),
    (new.id, 'Penyesuaian Saldo', 'expense', 'scale', '#94a3b8', true);

  insert into public.wallets (user_id, name, type, icon, color)
  values (new.id, 'Tunai', 'cash', 'wallet', '#008a17');

  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ============================================================
-- Fungsi agregasi (SECURITY INVOKER → tetap tunduk RLS)
-- ============================================================

-- Saldo semua dompet milik user saat ini
create or replace function public.get_wallet_balances()
returns table (
  wallet_id   uuid,
  name        text,
  type        public.wallet_type,
  icon        text,
  color       text,
  is_archived boolean,
  balance     bigint
)
language sql
stable
security invoker
set search_path = ''
as $$
  select
    w.id, w.name, w.type, w.icon, w.color, w.is_archived,
    (w.initial_balance + coalesce(sum(
      case
        when t.type = 'income'   and t.wallet_id = w.id    then t.amount
        when t.type = 'expense'  and t.wallet_id = w.id    then -t.amount
        when t.type = 'transfer' and t.wallet_id = w.id    then -t.amount
        when t.type = 'transfer' and t.to_wallet_id = w.id then t.amount
        else 0
      end
    ), 0))::bigint as balance
  from public.wallets w
  left join public.transactions t
    on t.wallet_id = w.id or t.to_wallet_id = w.id
  where w.user_id = (select auth.uid())
  group by w.id
  order by w.is_archived, w.created_at;
$$;

-- Ringkasan untuk rentang tanggal [p_start, p_end] (inklusif).
-- Transfer & kategori sistem (penyesuaian saldo) tidak dihitung sebagai masuk/keluar.
create or replace function public.get_monthly_summary(p_start date, p_end date)
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  with tx as (
    select t.type, t.amount, t.occurred_at, t.category_id
    from public.transactions t
    join public.categories c on c.id = t.category_id
    where t.user_id = (select auth.uid())
      and t.occurred_at between p_start and p_end
      and t.type in ('income', 'expense')
      and not c.is_system
  ),
  totals as (
    select
      coalesce(sum(amount) filter (where type = 'income'), 0)::bigint  as income,
      coalesce(sum(amount) filter (where type = 'expense'), 0)::bigint as expense
    from tx
  ),
  by_cat as (
    select c.id, c.name, c.icon, c.color, sum(tx.amount)::bigint as total
    from tx join public.categories c on c.id = tx.category_id
    where tx.type = 'expense'
    group by c.id
  ),
  daily as (
    select
      occurred_at as day,
      coalesce(sum(amount) filter (where type = 'income'), 0)::bigint  as income,
      coalesce(sum(amount) filter (where type = 'expense'), 0)::bigint as expense
    from tx
    group by occurred_at
  )
  select jsonb_build_object(
    'income',  totals.income,
    'expense', totals.expense,
    'net',     totals.income - totals.expense,
    -- ORDER BY di dalam jsonb_agg: urutan CTE tidak dijamin terbawa ke agregat
    'byCategory', coalesce((select jsonb_agg(jsonb_build_object(
        'categoryId', id, 'name', name, 'icon', icon, 'color', color, 'total', total)
        order by total desc, name) from by_cat), '[]'::jsonb),
    'daily', coalesce((select jsonb_agg(jsonb_build_object(
        'date', day, 'income', income, 'expense', expense)
        order by day) from daily), '[]'::jsonb)
  )
  from totals;
$$;

-- ============================================================
-- Grant: hanya role authenticated
-- Ditulis eksplisit: proyek Supabase bisa diset tidak otomatis membuka tabel baru
-- ke Data API. RLS di atas tetap membatasi baris per user.
-- ============================================================
grant usage on schema public to authenticated;
revoke all on public.profiles, public.wallets, public.categories, public.transactions, public.budgets from anon;
grant select, update on public.profiles to authenticated;
grant select, insert, update, delete on public.wallets, public.categories, public.transactions, public.budgets to authenticated;

revoke all on function public.get_wallet_balances() from public, anon;
revoke all on function public.get_monthly_summary(date, date) from public, anon;
grant execute on function public.get_wallet_balances() to authenticated;
grant execute on function public.get_monthly_summary(date, date) to authenticated;
revoke all on function public.handle_new_user() from public, anon, authenticated;
