-- Anggaran berlaku terus: satu nilai per kategori untuk setiap periode sampai diubah/dihapus
-- (keputusan Fase 2). Kolom period beserta unique & check-nya dihapus; tabel masih kosong.
alter table public.budgets drop column period;

alter table public.budgets
  add constraint budgets_user_category_key unique (user_id, category_id);

-- Indeks (category_id, user_id) dari migrasi sebelumnya tetap menutup FK komposit.
comment on table public.budgets is
  'Anggaran pengeluaran per kategori, berlaku untuk setiap periode (siklus bulan) sampai diubah.';
