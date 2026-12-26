-- 1) Indeks yang menutup FK komposit (saran Supabase advisor "unindexed foreign keys").
--    Indeks satu kolom lama diganti indeks (kolom, user_id) yang cocok dengan FK-nya.
drop index if exists public.transactions_wallet_idx;
drop index if exists public.transactions_to_wallet_idx;
drop index if exists public.transactions_category_idx;

create index transactions_wallet_user_idx    on public.transactions (wallet_id, user_id);
create index transactions_to_wallet_user_idx on public.transactions (to_wallet_id, user_id) where to_wallet_id is not null;
create index transactions_category_user_idx  on public.transactions (category_id, user_id) where category_id is not null;

create index budgets_category_user_idx on public.budgets (category_id, user_id);
create index budgets_category_kind_idx on public.budgets (category_id, category_kind);

-- 2) Jenis kategori (income/expense) tidak boleh diubah bila sudah dipakai transaksi.
--    Aplikasi sudah mengecek ini, tapi trigger menjaga juga dari panggilan API langsung,
--    supaya tidak ada transaksi pengeluaran yang menunjuk kategori pemasukan.
create or replace function public.guard_category_kind_change()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.kind is distinct from old.kind
     and exists (select 1 from public.transactions t where t.category_id = old.id) then
    raise exception 'Jenis kategori tidak bisa diubah karena sudah dipakai transaksi';
  end if;
  return new;
end;
$$;

create trigger categories_guard_kind before update of kind on public.categories
  for each row execute function public.guard_category_kind_change();
