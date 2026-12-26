// Buat akun login-username di Supabase (sudah terkonfirmasi, tanpa email).
// Pemakaian: npm run user:create
// Membaca dari .env.local:
//   NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SECRET_KEY   (koneksi admin)
//   NEW_USER_USERNAME, NEW_USER_PASSWORD            (akun yang dibuat)
// Hapus NEW_USER_* dari .env.local setelah akun berhasil dibuat.
import { createClient } from "@supabase/supabase-js";

const DOMAIN = "cashies.local"; // harus sama dengan src/lib/username.ts

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const secret = process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY;
const username = process.env.NEW_USER_USERNAME?.trim().toLowerCase();
const password = process.env.NEW_USER_PASSWORD;

function die(msg) {
  console.error(`✗ ${msg}`);
  process.exit(1);
}

if (!url || url.includes("example.supabase.co")) die("NEXT_PUBLIC_SUPABASE_URL belum diisi dengan URL proyek asli.");
if (!secret) die("SUPABASE_SECRET_KEY belum diisi di .env.local.");
if (!username || !/^[a-z0-9._-]{3,30}$/.test(username)) die("NEW_USER_USERNAME tidak valid (3–30 huruf kecil/angka/._-).");
if (!password || password.length < 6) die("NEW_USER_PASSWORD minimal 6 karakter.");

const email = `${username}@${DOMAIN}`;
const admin = createClient(url, secret, { auth: { autoRefreshToken: false, persistSession: false } });

const { data, error } = await admin.auth.admin.createUser({
  email,
  password,
  email_confirm: true,
  user_metadata: { full_name: username },
});

if (error) {
  if (/already|registered|exists/i.test(error.message)) {
    console.log(`• Akun "${username}" sudah ada. Tidak ada yang diubah.`);
    process.exit(0);
  }
  die(`Gagal membuat akun: ${error.message}`);
}

const uid = data.user.id;
const [{ count: cats }, { count: wallets }] = await Promise.all([
  admin.from("categories").select("*", { count: "exact", head: true }).eq("user_id", uid),
  admin.from("wallets").select("*", { count: "exact", head: true }).eq("user_id", uid),
]);

console.log(`✓ Akun "${username}" dibuat (${email}).`);
console.log(`  Onboarding otomatis: ${cats ?? 0} kategori, ${wallets ?? 0} dompet.`);
if (!cats) console.log("  ⚠ Kategori kosong: pastikan migrasi sudah dijalankan (npm run db:push).");
console.log("  Hapus NEW_USER_USERNAME & NEW_USER_PASSWORD dari .env.local sekarang.");
