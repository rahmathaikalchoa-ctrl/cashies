# PRD & Struktur Proyek — Cashies

> Dokumen acuan untuk membangun Cashies. Baca seluruhnya sebelum menulis kode; ikuti stack, model data, dan struktur folder di sini.
>
> Terakhir diperbarui: 26 Des 2026 (pertanyaan terbuka dijawab, model data diperketat, Next.js 16 `proxy.ts`)

## 1. Ringkasan produk

Cashies adalah web app mobile-first untuk mencatat pemasukan dan pengeluaran pribadi, lalu melihat ringkasannya per bulan: berapa uang masuk, keluar, sisa, dan ke mana larinya.

**Masalah.** Pencatatan keuangan pribadi biasanya gagal karena dua hal: input terlalu lama (buka Excel, cari baris, isi kolom) dan hasilnya tidak langsung terbaca (harus bikin rumus atau grafik sendiri). Akibatnya pencatatan berhenti di minggu kedua.

**Solusi.** Input transaksi dalam hitungan detik dari HP, dan dashboard bulanan yang langsung menjawab "bulan ini aku boros di mana?".

**Target pengguna.** Satu pengguna (pemilik proyek). Pendaftaran umum ditutup (keputusan 27 Des 2026); akun dibuat lewat `npm run user:create`. Skema tetap multi-user (RLS + FK komposit), jadi pendaftaran bisa dibuka nanti dengan `NEXT_PUBLIC_ENABLE_SIGNUP=true` + SMTP sendiri.

**Mata uang & bahasa.** Rupiah (IDR) saja, tanpa desimal; UI berbahasa Indonesia.

## 2. Tujuan, metrik & non-goals

Cashies berhasil kalau mencatat transaksi lebih cepat daripada membuka Excel, dan pengguna tetap mencatat sampai akhir bulan.

| Tujuan | Metrik | Target |
| --- | --- | --- |
| Input cepat | Waktu dari buka app sampai transaksi tersimpan | ≤ 10 detik, ≤ 3 ketukan |
| Konsisten dipakai | Hari dengan minimal 1 transaksi per bulan | ≥ 20 hari |
| Ringkasan jelas | Dashboard bulan berjalan tampil di HP (4G) | ≤ 1,5 detik |
| Data akurat | Selisih saldo app vs saldo nyata di akhir bulan | Rp0 setelah rekonsiliasi |

**Non-goals (tidak dikerjakan di versi ini):**

- Sinkronisasi otomatis dengan rekening bank / e-wallet (open banking)
- Portofolio investasi, saham, kripto
- Multi-mata uang
- Aplikasi native Android/iOS (cukup PWA)
- Fitur keuangan bersama (dompet keluarga/pasangan)

## 3. Persona & user stories

**Persona utama — "Mahasiswa yang juga bekerja".** Punya gaji bulanan, uang masuk tambahan dari proyek freelance, dan pengeluaran rutin (kos/cicilan, makan, bensin, kuliah). Pegang uang di beberapa tempat: tunai, rekening bank, e-wallet. Ingin tahu sisa uang sampai gajian berikutnya.

| ID | Sebagai pengguna, saya ingin… | Supaya… | Prioritas |
| --- | --- | --- | --- |
| US-01 | mencatat pengeluaran dengan nominal, kategori, dan dompet dalam satu layar | pencatatan tidak terasa merepotkan | P0 |
| US-02 | mencatat pemasukan (gaji, freelance, lainnya) | tahu total uang masuk bulan ini | P0 |
| US-03 | memindahkan uang antar dompet (mis. tarik tunai dari bank) | saldo tiap dompet tetap benar tanpa terhitung sebagai pengeluaran | P0 |
| US-04 | melihat total masuk, keluar, dan selisih bulan ini | tahu apakah bulan ini surplus atau defisit | P0 |
| US-05 | melihat pengeluaran per kategori dalam grafik | tahu pos paling boros | P0 |
| US-06 | pindah ke bulan sebelumnya | membandingkan dengan bulan lalu | P0 |
| US-07 | mengedit dan menghapus transaksi | memperbaiki salah input | P0 |
| US-08 | memasang anggaran per kategori per bulan | diingatkan sebelum kebablasan | P1 |
| US-09 | mencari dan memfilter transaksi | menemukan transaksi lama dengan cepat | P1 |
| US-10 | mengekspor transaksi sebulan ke CSV/Excel | bisa diolah atau diarsipkan | P1 |
| US-11 | transaksi rutin tercatat otomatis (langganan, cicilan) | tidak lupa mencatat yang berulang | P2 |
| US-12 | mengetik "makan siang 25rb gopay" lalu terisi otomatis | input secepat chat | P2 |

## 4. Fitur & requirement fungsional

MVP (P0) cukup enam modul: akun, dompet, kategori, transaksi, dashboard bulanan, dan navigasi periode. Sisanya menyusul setelah MVP dipakai sendiri minimal sebulan.

| Modul | Requirement | Prioritas |
| --- | --- | --- |
| Autentikasi | Daftar & login email/password dan Google; logout; reset password | P0 |
| Dompet | CRUD dompet (Tunai, Bank, E-wallet) dengan saldo awal; saldo berjalan dihitung dari transaksi | P0 |
| Kategori | Kategori default saat daftar (Makan, Transport, Kos/Rumah, Kuliah, Hiburan, Tagihan, Gaji, Freelance, Lainnya); tambah/ubah/arsip kategori sendiri dengan ikon & warna | P0 |
| Transaksi | Tipe: pemasukan, pengeluaran, transfer; field: nominal, tanggal, dompet, kategori, catatan; edit & hapus | P0 |
| Dashboard bulanan | Kartu total masuk, keluar, selisih; saldo semua dompet; bar horizontal pengeluaran per kategori (terbesar dulu, maks. 6 + "Lainnya"; menggantikan donut karena lebih mudah dibandingkan); grafik pengeluaran harian + garis rata-rata; 5 transaksi terakhir | P0 |
| Periode | Pemilih bulan (‹ Nov 2026 ›); semua angka mengikuti bulan terpilih | P0 |
| Anggaran | Batas per kategori yang **berlaku terus tiap periode sampai diubah** (tidak perlu diisi ulang tiap bulan); progress bar periode berjalan; kuning ≥ 80%, merah ≥ 100% (selalu dengan label/persen, bukan warna saja) | P1 ✅ |
| Riwayat & filter | Daftar transaksi dikelompokkan per tanggal; filter tipe/kategori/dompet (dompet asal atau tujuan transfer); pencarian catatan & nama kategori di semua periode; "Tampilkan lebih banyak" per 100 transaksi. Semua filter tersimpan di URL | P1 ✅ |
| Ekspor | Unduh XLSX (exceljs, server) dan CSV ramah Excel Indonesia (pemisah `;`, BOM UTF-8) per periode atau semua data; sel teks diamankan dari CSV/formula injection. Juga berfungsi sebagai **backup manual** | P1 ✅ |
| Awal bulan custom | Siklus bulan mulai tanggal gajian (mis. tgl 25), bukan selalu tgl 1; diatur di Lainnya → Profil & periode | P1 ✅ |
| PWA | Bisa di-install ke home screen: ikon PNG 192/512 + maskable + apple-touch-icon, shortcut "Catat transaksi" | P1 ✅ |
| Transaksi rutin | Aturan berulang (harian/mingguan/bulanan) yang membuat transaksi otomatis | P2 |
| Input cepat AI | Teks bebas → nominal, kategori, dompet terisi; scan struk | P2 |
| Laporan tahunan | Perbandingan 12 bulan, rata-rata pengeluaran per kategori | P2 |

**Aturan bisnis penting:**

1. Nominal selalu disimpan positif; tanda +/− ditentukan oleh tipe transaksi.
2. Transfer tidak dihitung sebagai pemasukan maupun pengeluaran di dashboard, hanya memindahkan saldo.
3. Saldo dompet = saldo awal + pemasukan − pengeluaran ± transfer; tidak disimpan sebagai angka yang bisa diedit langsung.
4. Kategori yang sudah dipakai tidak bisa dihapus, hanya diarsipkan.
5. Transfer harus ke dompet yang berbeda dan tidak punya kategori. Jenis kategori harus cocok dengan tipe transaksi (kategori pemasukan hanya untuk pemasukan).
6. Koreksi saldo ("sesuaikan saldo") dicatat sebagai transaksi dengan **kategori sistem "Penyesuaian Saldo"** (ada versi pemasukan & pengeluaran). Kategori sistem tidak bisa diubah/diarsip, dan tidak dihitung di total masuk/keluar maupun grafik kategori, tapi tetap memengaruhi saldo dompet.
7. Biaya admin transfer dicatat sebagai transfer + pengeluaran terpisah (kategori Tagihan).
8. Periode: label `YYYY-MM` = bulan tempat siklus **dimulai**. Dengan awal bulan tgl 25, periode `2026-11` = 25 Nov – 24 Des 2026. Semua tanggal memakai zona Asia/Jakarta.

## 5. Requirement non-fungsional

| Aspek | Requirement |
| --- | --- |
| Keamanan | Row Level Security di semua tabel: user hanya bisa membaca/menulis datanya sendiri; HTTPS; secret hanya di environment variable server |
| Privasi | Tidak ada pelacak pihak ketiga; fitur hapus akun beserta semua datanya |
| Performa | Dashboard ≤ 1,5 detik di 4G; agregasi bulanan dihitung di database, bukan di browser |
| Mobile-first | Didesain untuk lebar 360–430 px dulu; bottom navigation; tombol tambah (FAB) selalu terlihat; target sentuh ≥ 44 px |
| Aksesibilitas | Kontras warna AA; jangan hanya mengandalkan warna merah/hijau untuk masuk/keluar (pakai tanda +/− dan label) |
| Format | Rupiah dengan pemisah titik (Rp1.250.000); tanggal format Indonesia; zona waktu Asia/Jakarta |
| Keandalan | Supabase free tier **tidak punya backup otomatis**: backup lewat ekspor manual dari Pengaturan (disarankan tiap akhir bulan); validasi input di client dan server |
| Kualitas kode | TypeScript strict; validasi skema dengan Zod; unit test untuk perhitungan saldo & ringkasan |

## 6. Alur pengguna & sitemap

```mermaid
flowchart TD
    A[Buka Cashies] --> B{Sudah login?}
    B -- belum --> C[Login / Daftar]
    C -- akun baru --> D[Buat dompet pertama]
    C -- akun lama --> E
    D --> E[Dashboard bulan ini]
    B -- ya --> E
    E -- tombol + --> F[Form transaksi]
    F --> G[Tersimpan, saldo diperbarui]
    G -- kembali dengan angka terbaru --> E
    E -- menu bawah --> H[Riwayat transaksi]
    E -- menu bawah --> I[Dompet dan saldo]
    E -- menu bawah --> J[Anggaran]
    E -- menu bawah --> K[Pengaturan]
```

Dashboard adalah pusat: setiap login berakhir di sana, dan form transaksi dibuka dari tombol + lalu kembali ke dashboard dengan angka terbaru.

| Route | Halaman | Isi utama | Prioritas |
| --- | --- | --- | --- |
| `/login`, `/register` | Autentikasi | Email/password, tombol Google | P0 |
| `/dashboard` | Dashboard | Pemilih bulan, kartu ringkasan, bar per kategori, grafik pengeluaran harian, transaksi terakhir | P0 |
| (bottom sheet) | Form transaksi | Tab Keluar/Masuk/Transfer, keypad nominal, kategori, dompet, tanggal, catatan | P0 |
| `/transaksi` | Riwayat | Daftar per tanggal, filter, pencarian | P0 (filter P1) |
| `/transaksi/[id]` | Detail | Edit & hapus transaksi | P0 |
| `/dompet` | Dompet | Daftar dompet + saldo, tambah/arsip | P0 |
| `/kategori` | Kategori | Kelola kategori masuk & keluar | P0 |
| `/anggaran` | Anggaran | Batas per kategori, progress bulan berjalan | P1 |
| `/pengaturan` | Pengaturan | Nama tampilan, awal bulan, ekspor/backup data. Reset password lewat `npm run user:password` (akun username tidak punya email asli); hapus akun ditunda selama app dipakai sendiri | P1 |

## 7. Model data

Lima tabel inti di PostgreSQL; semua punya `user_id` untuk RLS, dan uang disimpan sebagai `BIGINT` rupiah utuh (tanpa float, supaya tidak ada selisih pembulatan).

**Penting (keamanan):** pengecekan foreign key tidak tunduk pada RLS. Karena itu `wallets` dan `categories` punya `unique (id, user_id)`, dan `transactions`/`budgets` mereferensikannya dengan FK komposit `(wallet_id, user_id)`. Dengan begitu user tidak bisa memakai dompet atau kategori milik user lain. Skema lengkapnya ada di `supabase/migrations/20261226000001_init.sql`.

| Tabel | Kolom utama | Catatan |
| --- | --- | --- |
| `profiles` | `id` (= auth.users.id), `display_name`, `month_start_day` (1–28), `created_at` | Dibuat otomatis saat daftar lewat trigger |
| `wallets` | `id`, `user_id`, `name`, `type` (cash/bank/ewallet), `initial_balance`, `icon`, `color`, `is_archived` | Saldo berjalan dihitung, tidak disimpan |
| `categories` | `id`, `user_id`, `name`, `kind` (income/expense), `icon`, `color`, `is_archived`, `is_system` | Kategori default + 2 kategori sistem "Penyesuaian Saldo" dibuat trigger `handle_new_user` saat daftar (juga dompet "Tunai") |
| `transactions` | `id`, `user_id`, `type` (income/expense/transfer), `amount`, `wallet_id`, `to_wallet_id`, `category_id`, `occurred_at` (date), `note`, `created_at`, `updated_at` | `to_wallet_id` wajib jika transfer; `category_id` wajib jika bukan transfer |
| `budgets` | `id`, `user_id`, `category_id`, `amount` | Satu anggaran per kategori (unique `user_id`, `category_id`), berlaku untuk setiap periode sampai diubah/dihapus; hanya kategori expense. Kolom `period` di migrasi awal akan dihapus lewat migrasi Fase 2 (tabel masih kosong) |
| `recurring_rules` (P2) | `id`, `user_id`, template transaksi, `frequency`, `next_run_at` | Dijalankan oleh cron harian |

Contoh DDL tabel inti:

```sql
create type tx_type as enum ('income', 'expense', 'transfer');

create table transactions (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null references auth.users(id) on delete cascade,
  type          tx_type not null,
  amount        bigint not null check (amount > 0),
  wallet_id     uuid not null,
  to_wallet_id  uuid,
  category_id   uuid,
  occurred_at   date not null default today_jakarta(),  -- bukan current_date (UTC)
  note          text,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  foreign key (wallet_id, user_id)    references wallets (id, user_id),
  foreign key (to_wallet_id, user_id) references wallets (id, user_id),
  foreign key (category_id, user_id)  references categories (id, user_id),
  check ((type = 'transfer') = (to_wallet_id is not null)),
  check (to_wallet_id is null or to_wallet_id <> wallet_id),
  check ((type = 'transfer') = (category_id is null))
);
-- + trigger: jenis kategori harus = tipe transaksi; trigger updated_at

create index on transactions (user_id, occurred_at desc, created_at desc, id desc);

alter table transactions enable row level security;
create policy "own rows" on transactions
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());
```

Ringkasan bulanan dan saldo dompet dibuat sebagai fungsi SQL (`get_monthly_summary(p_start, p_end)`, `get_wallet_balances()`) supaya agregasi terjadi di database.

## 8. Tech stack & arsitektur

Satu codebase Next.js full stack di Vercel dengan Supabase sebagai database dan auth: tanpa server terpisah, gratis di skala pribadi, dan RLS menjaga data per pengguna.

```mermaid
flowchart LR
    subgraph HP[HP pengguna]
        BR["Browser / PWA<br/>React + Tailwind, shadcn/ui, Recharts"]
    end
    subgraph VC[Next.js di Vercel]
        MW["Middleware<br/>cek sesi, refresh token"]
        RSC["Server Components<br/>baca data, render halaman"]
        SA["Server Actions<br/>tulis data, validasi Zod"]
        RH["Route Handler<br/>/api/export, /api/cron"]
    end
    subgraph SB[Supabase]
        AU["Auth<br/>email + Google OAuth"]
        FN["Fungsi SQL<br/>ringkasan dan saldo"]
        PG[("PostgreSQL + RLS<br/>data hanya milik user")]
    end
    AI["API AI (P2)<br/>isi otomatis dari teks"]
    CR["Vercel Cron (P2)<br/>buat transaksi rutin"]
    BR <-- HTTPS --> MW
    MW --> AU
    RSC --> FN
    FN --> PG
    SA --> PG
    RH --> PG
    SA -.-> AI
    CR -.-> RH
```

Browser tidak pernah memakai service key; semua tulis lewat Server Actions, dan RLS tetap menolak akses ke baris milik user lain walau ada bug di kode aplikasi. Kotak putus-putus adalah fase 2.

| Lapisan | Pilihan | Alasan |
| --- | --- | --- |
| Framework | Next.js (App Router) + TypeScript | Frontend dan backend dalam satu repo; Server Actions mengurangi boilerplate API |
| UI | Tailwind CSS + shadcn/ui, ikon Lucide | Cepat dibangun, komponen bisa dimodifikasi, cocok mobile-first |
| Grafik | HTML/CSS (tanpa library) | Bar kategori & grafik harian cukup dengan CSS; bundle tetap kecil untuk target ≤ 1,5 detik. Recharts bisa ditambah bila perlu grafik kompleks (laporan tahunan P2) |
| Form & validasi | React Hook Form + Zod | Skema Zod dipakai ulang di client dan server |
| Database & auth | Supabase (PostgreSQL, Auth, RLS) | Postgres asli, login Google siap pakai, free tier cukup |
| Tanggal | date-fns (locale `id`) | Rentang bulan dan format tanggal Indonesia |
| Testing | Vitest (unit), Playwright (e2e) | Uji perhitungan uang dan alur tambah transaksi |
| Deploy | Vercel + Supabase Cloud | Preview deploy per branch, CI dari GitHub |

Alternatif bila tidak ingin bergantung pada Supabase: Prisma/Drizzle + PostgreSQL (Neon) + Auth.js — lebih fleksibel, tapi RLS diganti dengan filter `user_id` di setiap query.

## 9. Struktur folder proyek

Kode dikelompokkan per fitur (`features/`), sementara `app/` hanya berisi routing dan halaman tipis yang memanggil fitur.

```text
cashies/
├─ src/
│  ├─ app/
│  │  ├─ (auth)/
│  │  │  ├─ login/page.tsx
│  │  │  └─ register/page.tsx
│  │  ├─ (app)/
│  │  │  ├─ layout.tsx            # bottom nav + guard sesi
│  │  │  ├─ dashboard/page.tsx
│  │  │  ├─ transaksi/page.tsx
│  │  │  ├─ transaksi/[id]/page.tsx
│  │  │  ├─ dompet/page.tsx
│  │  │  ├─ kategori/page.tsx
│  │  │  ├─ anggaran/page.tsx
│  │  │  └─ pengaturan/page.tsx
│  │  ├─ api/export/route.ts      # unduh CSV/XLSX
│  │  ├─ auth/callback/route.ts   # callback OAuth Google
│  │  ├─ layout.tsx
│  │  ├─ manifest.ts              # PWA
│  │  └─ globals.css
│  ├─ features/
│  │  ├─ transactions/
│  │  │  ├─ actions.ts            # server actions: create/update/delete
│  │  │  ├─ queries.ts            # list, detail
│  │  │  ├─ schema.ts             # Zod
│  │  │  └─ components/           # TransactionForm, TransactionList
│  │  ├─ wallets/
│  │  ├─ categories/
│  │  ├─ budgets/
│  │  └─ dashboard/              # SummaryCards, CategoryDonut, DailyFlowChart
│  ├─ components/
│  │  ├─ ui/                     # shadcn/ui
│  │  └─ layout/                 # BottomNav, MonthPicker, Fab
│  ├─ lib/
│  │  ├─ supabase/{client,server,proxy,admin}.ts
│  │  ├─ money.ts                # formatRupiah, parseRupiah
│  │  └─ period.ts               # rentang bulan & awal bulan custom
│  ├─ types/database.ts          # hasil generate dari Supabase
│  └─ proxy.ts                   # Next.js 16: pengganti middleware.ts
├─ supabase/
│  ├─ migrations/20261226000001_init.sql
│  ├─ tests/rls.test.sql         # pgTAP: uji RLS 2 akun
│  └─ seed.sql                   # data demo, HANYA lokal
├─ tests/
│  ├─ unit/                      # money, period, summary
│  └─ e2e/                       # alur tambah transaksi
├─ public/icons/
├─ .env.example
└─ package.json
```

## 10. Desain API / server actions

Mutasi lewat Server Actions (divalidasi Zod di server), bacaan lewat query di Server Component; hanya ekspor yang butuh Route Handler.

| Nama | Jenis | Input | Output |
| --- | --- | --- | --- |
| `createTransaction` | Server Action | `type`, `amount`, `walletId`, `toWalletId?`, `categoryId?`, `occurredAt`, `note?` | transaksi baru; revalidate dashboard |
| `updateTransaction` | Server Action | `id` + field yang diubah | transaksi terbaru |
| `deleteTransaction` | Server Action | `id` | `{ ok: true }` |
| `listTransactions` | Query | `period`, filter `type/categoryId/walletId`, `q`, `cursor` | daftar per tanggal + `nextCursor` |
| `getMonthlySummary` | Query (RPC SQL) | `period` | `income`, `expense`, `net`, `byCategory[]`, `daily[]` |
| `getWalletBalances` | Query (RPC SQL) | — | `[{ walletId, name, balance }]` |
| `upsertWallet` / `archiveWallet` | Server Action | data dompet / `id` | dompet |
| `upsertCategory` / `archiveCategory` | Server Action | data kategori / `id` | kategori |
| `upsertBudget` | Server Action | `categoryId`, `period`, `amount` | anggaran |
| `GET /api/export` | Route Handler | `?period=2026-11&format=csv\|xlsx` | file unduhan |

Semua action mengembalikan bentuk seragam `{ ok: true, data } | { ok: false, error }` supaya form bisa menampilkan pesan galat yang konsisten.

## 11. Roadmap & checklist sebelum coding

MVP ditargetkan sekitar 4 minggu (estimasi untuk dikerjakan di sela kuliah), lalu dipakai sendiri 30 hari sebelum fitur P1 dimulai.

```mermaid
flowchart LR
    F0["Fase 0 - Fondasi (±1 minggu)<br/>repo + CI GitHub<br/>proyek Supabase<br/>migrasi skema + RLS<br/>layout + bottom nav"]
    G1{{"Gate: fondasi siap<br/>RLS lolos uji 2 akun"}}
    F1["Fase 1 - MVP / P0 (±3 minggu)<br/>auth + onboarding<br/>dompet, kategori<br/>form transaksi<br/>dashboard bulanan"]
    G2{{"Gate: MVP live<br/>dipakai sendiri 30 hari"}}
    F2["Fase 2 - P1 (±2 minggu)<br/>anggaran<br/>riwayat + filter<br/>ekspor CSV/XLSX<br/>PWA<br/>awal bulan custom"]
    G3{{"Gate: P1 stabil<br/>saldo cocok tiap akhir bulan"}}
    F3["Fase 3 - P2 (setelah P1 stabil)<br/>transaksi rutin<br/>input cepat AI<br/>laporan tahunan"]
    F0 --> G1 --> F1 --> G2 --> F2 --> G3 --> F3
```
Durasi adalah estimasi.

Setiap fase baru dimulai setelah kriteria gate di bawahnya terpenuhi; durasi adalah perkiraan dan bisa disesuaikan.

**Checklist sebelum mulai coding:**

- [x] Jawab pertanyaan terbuka di bagian 12, terutama awal bulan dan pribadi vs publik
- [ ] Wireframe 4 layar inti: dashboard, form transaksi, riwayat, dompet
- [x] Tetapkan daftar kategori default beserta ikon dan warna (di trigger `handle_new_user`)
- [x] Scaffold proyek: Next.js 16 + TypeScript + Tailwind v4 + shadcn/ui
- [ ] Buat repo GitHub & push
- [ ] Buat proyek Supabase, aktifkan Google OAuth, isi `.env.local`
- [x] Tulis migrasi init (tabel, enum, index, RLS, FK komposit, fungsi agregasi)
- [ ] Uji RLS dengan 2 akun (`npm run db:test`, butuh Docker + Supabase lokal)
- [x] Tulis `money.ts` dan `period.ts` beserta unit test-nya lebih dulu
- [ ] Hubungkan repo ke Vercel untuk preview deploy (panduan di README)

## 12. Risiko, asumsi & pertanyaan terbuka

| Risiko | Dampak | Mitigasi |
| --- | --- | --- |
| Malas/lupa mencatat | Data bolong, dashboard tidak akurat | Form input ≤ 3 ketukan, nominal default fokus; pengingat harian (P2) |
| Saldo app tidak cocok dengan saldo nyata | Kepercayaan ke app hilang | Saldo selalu dihitung dari transaksi; fitur "sesuaikan saldo" yang membuat transaksi koreksi |
| Data keuangan bocor | Privasi pengguna | RLS di semua tabel, tes kebijakan RLS, tanpa service key di client |
| Scope creep (AI, laporan, dsb.) | MVP tidak pernah rilis | Kunci daftar P0; fitur baru masuk backlog sampai MVP dipakai sebulan |

**Asumsi:** satu pengguna = satu akun; semua transaksi dalam rupiah; pemakaian utama dari HP.

**Pertanyaan terbuka:**

- [x] Cashies hanya untuk pribadi, atau dibuka untuk umum di fase 2? → **Siap multi-user sejak awal** (RLS + FK komposit, onboarding per user).
- [x] Awal bulan: selalu tanggal 1, atau mengikuti tanggal gajian? → **`month_start_day` didukung sejak Fase 0** (default 1); UI pengaturannya di P1.
- [ ] Domain dan hosting: subdomain Vercel cukup, atau beli domain sendiri? → Sementara subdomain Vercel; tidak memblokir.
- [x] Perlu impor data lama dari Excel di MVP? → **Tidak**, masuk backlog P1 bersama ekspor.
- [x] Model "sesuaikan saldo"? → **Kategori sistem "Penyesuaian Saldo"** (aturan bisnis no. 6).
