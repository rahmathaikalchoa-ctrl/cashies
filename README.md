# Cashies

Web app mobile-first untuk mencatat pemasukan & pengeluaran pribadi dan melihat ringkasan bulanan.
Spesifikasi lengkap: [`cashies.md`](./cashies.md) (PRD).

**Stack:** Next.js 16 (App Router, TypeScript strict) · Supabase (PostgreSQL + Auth + RLS) · Tailwind v4 + shadcn/ui · Zod · Vitest · deploy di Vercel.

## Development lokal

Butuh Node ≥ 20.9. Supabase lokal juga butuh Docker Desktop (opsional, kamu bisa langsung pakai proyek Supabase Cloud).

```bash
npm install
cp .env.example .env.local      # isi URL & key Supabase
npm run dev                     # http://localhost:3000
```

| Perintah | Fungsi |
| --- | --- |
| `npm test` | Unit test (money, period) |
| `npm run typecheck` / `npm run lint` | Cek tipe & lint |
| `npm run db:start` | Jalankan Supabase lokal (Docker) |
| `npm run db:reset` | Terapkan ulang migrasi + `seed.sql` di lokal (akun demo `demo@cashies.local` / `password123`) |
| `npm run db:test` | Tes RLS & integritas data (pgTAP) di database lokal |
| `npm run db:push` | Kirim migrasi ke proyek Supabase yang di-link |
| `npm run db:types` | Generate ulang `src/types/database.ts` dari proyek yang di-link |

## Deploy ke Vercel + Supabase

Kode di-deploy oleh Vercel, sedangkan **skema database dikirim ke Supabase lewat migrasi** (`supabase/migrations`). Data pengguna (kategori default, dompet "Tunai") dibuat otomatis oleh trigger saat mendaftar. `seed.sql` hanya untuk lokal dan tidak pernah masuk ke produksi.

### 1. Buat proyek Supabase
1. Di [supabase.com](https://supabase.com), buat proyek baru dengan region **Southeast Asia (Singapore)**, supaya dekat dengan region Vercel `sin1` di `vercel.json`.
2. Simpan **Database password** dan **Project ref** (bagian dari URL `https://<ref>.supabase.co`).

### 2. Kirim skema database (sekali di awal)
```bash
npx supabase login
npx supabase link --project-ref <ref>
npm run db:push        # menjalankan supabase/migrations/*.sql ke produksi
npm run db:types       # opsional: sinkronkan tipe TypeScript
```

### 3. Push ke GitHub lalu import di Vercel
1. Push repo ke GitHub, lalu buka Vercel → **Add New Project** → import repo. Framework terdeteksi otomatis sebagai Next.js.
2. Isi **Environment Variables** (Production + Preview), atau pasang integrasi **Supabase** di Vercel Marketplace yang mengisinya otomatis:

   | Nama | Nilai |
   | --- | --- |
   | `NEXT_PUBLIC_SUPABASE_URL` | `https://<ref>.supabase.co` |
   | `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Supabase → Settings → API Keys → publishable |
   | `SUPABASE_SECRET_KEY` | secret key (hanya server; dipakai untuk hapus akun) |

3. Deploy. Catat URL produksi, misalnya `https://cashies.vercel.app`.

### 4. Atur URL auth di Supabase
Supabase → Authentication → URL Configuration:
- **Site URL:** `https://cashies.vercel.app`
- **Redirect URLs:** `https://cashies.vercel.app/**` dan `https://*-<akun-vercel>.vercel.app/**` (untuk preview deploy)

Login Google: Authentication → Providers → Google, isi Client ID & Secret dari Google Cloud Console. Authorized redirect URI-nya `https://<ref>.supabase.co/auth/v1/callback`.

### Akun login dengan username (opsional)
Selain email, login juga menerima username. Username dipetakan ke email internal `<username>@cashies.local`. Untuk membuat akunnya, isi di `.env.local`:
```
SUPABASE_SECRET_KEY=sb_secret_...
NEW_USER_USERNAME=namakamu
NEW_USER_PASSWORD=passwordkamu
```
Lalu jalankan `npm run user:create`, dan hapus kedua baris `NEW_USER_*` setelah akunnya berhasil dibuat.

**Lupa password?** Akun username memakai email `@cashies.local` yang tidak bisa menerima email reset. Isi `NEW_USER_USERNAME` dan `NEW_USER_PASSWORD` (password baru) di `.env.local`, jalankan `npm run user:password`, lalu hapus lagi kedua baris itu.

**Backup:** Supabase gratis tidak menyimpan backup otomatis. Unduh **Lainnya → Ekspor & backup → Semua transaksi** tiap akhir bulan.

### 5. Migrasi otomatis (opsional, direkomendasikan)
Workflow `.github/workflows/db-migrate.yml` menjalankan `supabase db push` setiap ada perubahan di `supabase/migrations/**` pada branch `main`. Isi GitHub → Settings → Secrets → Actions:
- `SUPABASE_ACCESS_TOKEN`: dari supabase.com/dashboard/account/tokens
- `SUPABASE_DB_PASSWORD`
- `SUPABASE_PROJECT_ID`: project ref

Alur perubahan skema: buat file baru `npx supabase migration new <nama>`, uji dengan `npm run db:reset` + `npm run db:test`, lalu merge ke `main`. GitHub Action memigrasi database dan Vercel men-deploy kode.

> Catatan: proyek Supabase free tier di-pause setelah 7 hari tidak aktif. Buka dashboard Supabase untuk mengaktifkannya lagi.

## Struktur

```
src/app/          routing (tipis): (auth), (app), auth/callback, manifest
src/features/     logika per fitur: auth, dashboard, profile, transactions, wallets, …
src/components/   ui/ (shadcn) & layout/ (BottomNav, MonthPicker)
src/lib/          money.ts, period.ts, supabase/{client,server,proxy,admin}.ts
src/proxy.ts      refresh sesi + guard login (pengganti middleware.ts di Next 16)
supabase/         migrations/, seed.sql (lokal), tests/ (pgTAP)
tests/unit/       Vitest
```
