-- Data contoh HANYA untuk development lokal (`supabase db reset`).
-- Tidak pernah dijalankan di produksi. Kategori default & dompet "Tunai" untuk user baru
-- dibuat oleh trigger handle_new_user di migrasi, bukan di file ini.
--
-- Akun demo: demo@cashies.local / password123

insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, recovery_token, email_change_token_new, email_change
) values (
  '00000000-0000-0000-0000-000000000000',
  '11111111-1111-1111-1111-111111111111',
  'authenticated', 'authenticated', 'demo@cashies.local',
  crypt('password123', gen_salt('bf')), now(),
  '{"provider":"email","providers":["email"]}', '{"full_name":"Demo"}', now(), now(),
  '', '', '', ''
);

insert into auth.identities (id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
values (
  gen_random_uuid(), '11111111-1111-1111-1111-111111111111', '11111111-1111-1111-1111-111111111111',
  '{"sub":"11111111-1111-1111-1111-111111111111","email":"demo@cashies.local"}', 'email', now(), now(), now()
);

-- Dompet tambahan + beberapa transaksi bulan berjalan
do $$
declare
  uid  uuid := '11111111-1111-1111-1111-111111111111';
  cash uuid;
  bank uuid;
  ewal uuid;
  d    date := public.today_jakarta();
begin
  select id into cash from public.wallets where user_id = uid and name = 'Tunai';
  insert into public.wallets (user_id, name, type, initial_balance, icon, color)
    values (uid, 'BCA', 'bank', 2000000, 'landmark', '#257de0') returning id into bank;
  insert into public.wallets (user_id, name, type, initial_balance, icon, color)
    values (uid, 'GoPay', 'ewallet', 150000, 'smartphone', '#00b894') returning id into ewal;

  insert into public.transactions (user_id, type, amount, wallet_id, category_id, occurred_at, note)
  select uid, 'income', 4500000, bank, c.id, date_trunc('month', d)::date, 'Gaji'
    from public.categories c where c.user_id = uid and c.name = 'Gaji';

  insert into public.transactions (user_id, type, amount, wallet_id, category_id, occurred_at, note)
  select uid, 'expense', v.amount, v.wallet, c.id, d - v.days_ago, v.note
    from (values
      ('Makan', 25000::bigint, ewal, 0, 'Makan siang'),
      ('Transport', 15000::bigint, ewal, 1, 'Ojek'),
      ('Kos/Rumah', 1200000::bigint, bank, 2, 'Kos bulan ini'),
      ('Hiburan', 60000::bigint, cash, 3, 'Nonton')
    ) as v(cat, amount, wallet, days_ago, note)
    join public.categories c on c.user_id = uid and c.name = v.cat and c.kind = 'expense';

  insert into public.transactions (user_id, type, amount, wallet_id, to_wallet_id, occurred_at, note)
    values (uid, 'transfer', 300000, bank, cash, d, 'Tarik tunai');
end $$;
