-- Tes RLS & integritas data. Jalankan: npm run db:test  (butuh `supabase start`)
begin;
create extension if not exists pgtap with schema extensions;
select plan(14);

-- Dua user: A dan B
insert into auth.users (id, email, raw_user_meta_data) values
  ('aaaaaaaa-0000-0000-0000-000000000001', 'a@test.local', '{"full_name":"A"}'),
  ('bbbbbbbb-0000-0000-0000-000000000002', 'b@test.local', '{"full_name":"B"}');

-- Onboarding otomatis
select is((select count(*)::int from public.profiles where id = 'aaaaaaaa-0000-0000-0000-000000000001'), 1, 'trigger membuat profile');
select is((select count(*)::int from public.categories where user_id = 'aaaaaaaa-0000-0000-0000-000000000001'), 12, 'trigger membuat 12 kategori (10 default + 2 sistem)');
select is((select count(*)::int from public.wallets where user_id = 'aaaaaaaa-0000-0000-0000-000000000001'), 1, 'trigger membuat dompet Tunai');

-- Simpan id milik B untuk percobaan serangan oleh A
create temp table b_ids as
  select
    (select id from public.wallets where user_id = 'bbbbbbbb-0000-0000-0000-000000000002' limit 1) as wallet_id,
    (select id from public.categories where user_id = 'bbbbbbbb-0000-0000-0000-000000000002' and kind = 'expense' and not is_system limit 1) as category_id;
create temp table a_ids as
  select
    (select id from public.wallets where user_id = 'aaaaaaaa-0000-0000-0000-000000000001' limit 1) as wallet_id,
    (select id from public.categories where user_id = 'aaaaaaaa-0000-0000-0000-000000000001' and kind = 'expense' and not is_system limit 1) as expense_cat,
    (select id from public.categories where user_id = 'aaaaaaaa-0000-0000-0000-000000000001' and kind = 'income' and not is_system limit 1) as income_cat,
    (select id from public.categories where user_id = 'aaaaaaaa-0000-0000-0000-000000000001' and is_system limit 1) as system_cat;
grant select on b_ids, a_ids to authenticated;

-- Login sebagai A
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"aaaaaaaa-0000-0000-0000-000000000001","role":"authenticated"}', true);

select is((select count(*)::int from public.wallets), 1, 'A hanya melihat dompetnya sendiri');
select is((select count(*)::int from public.categories where user_id = 'bbbbbbbb-0000-0000-0000-000000000002'), 0, 'A tidak melihat kategori B');

select throws_ok(
  $$ insert into public.wallets (user_id, name) values ('bbbbbbbb-0000-0000-0000-000000000002', 'Curian') $$,
  '42501', null, 'A tidak bisa membuat dompet atas nama B');

select throws_ok(
  $$ insert into public.transactions (user_id, type, amount, wallet_id, category_id)
     select 'aaaaaaaa-0000-0000-0000-000000000001', 'expense', 1000, b.wallet_id, a.expense_cat from b_ids b, a_ids a $$,
  '23503', null, 'A tidak bisa memakai dompet milik B (FK komposit)');

select throws_ok(
  $$ insert into public.transactions (user_id, type, amount, wallet_id, category_id)
     select 'aaaaaaaa-0000-0000-0000-000000000001', 'expense', 1000, a.wallet_id, b.category_id from b_ids b, a_ids a $$,
  '23503', null, 'A tidak bisa memakai kategori milik B (FK komposit)');

select throws_ok(
  $$ insert into public.transactions (user_id, type, amount, wallet_id, category_id)
     select 'aaaaaaaa-0000-0000-0000-000000000001', 'expense', 1000, wallet_id, income_cat from a_ids $$,
  'P0001', null, 'kategori income tidak bisa dipakai untuk expense');

select throws_ok(
  $$ insert into public.transactions (user_id, type, amount, wallet_id, to_wallet_id)
     select 'aaaaaaaa-0000-0000-0000-000000000001', 'transfer', 1000, wallet_id, wallet_id from a_ids $$,
  '23514', null, 'transfer ke dompet yang sama ditolak');

select throws_ok(
  $$ update public.categories set name = 'Ubah' where id = (select system_cat from a_ids) $$,
  'P0001', null, 'kategori sistem tidak bisa diubah');

-- Transaksi valid + saldo & ringkasan
insert into public.transactions (user_id, type, amount, wallet_id, category_id)
  select 'aaaaaaaa-0000-0000-0000-000000000001', 'income', 100000, wallet_id, income_cat from a_ids;
insert into public.transactions (user_id, type, amount, wallet_id, category_id)
  select 'aaaaaaaa-0000-0000-0000-000000000001', 'expense', 30000, wallet_id, expense_cat from a_ids;
insert into public.transactions (user_id, type, amount, wallet_id, category_id)
  select 'aaaaaaaa-0000-0000-0000-000000000001', 'expense', 5000, wallet_id, system_cat from a_ids
  where (select kind from public.categories where id = system_cat) = 'expense';

select is((select balance from public.get_wallet_balances() limit 1), 100000::bigint - 30000
  - coalesce((select sum(amount) from public.transactions where category_id = (select system_cat from a_ids)), 0)::bigint,
  'saldo = awal + masuk − keluar (termasuk penyesuaian)');

select is(
  (public.get_monthly_summary(public.today_jakarta() - 1, public.today_jakarta() + 1) ->> 'expense')::bigint,
  30000::bigint, 'ringkasan tidak menghitung kategori sistem');

-- Login sebagai B: tidak melihat transaksi A
select set_config('request.jwt.claims', '{"sub":"bbbbbbbb-0000-0000-0000-000000000002","role":"authenticated"}', true);
select is((select count(*)::int from public.transactions), 0, 'B tidak melihat transaksi A');

select * from finish();
rollback;
