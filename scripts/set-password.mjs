// Ganti password akun login-username (akun @cashies.local tidak bisa reset lewat email).
// Pemakaian: npm run user:password
// Membaca dari .env.local:
//   NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SECRET_KEY   (koneksi admin)
//   NEW_USER_USERNAME, NEW_USER_PASSWORD            (akun & password barunya)
// Hapus NEW_USER_* dari .env.local setelah selesai.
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
if (!username) die("NEW_USER_USERNAME belum diisi di .env.local.");
if (!password || password.length < 6) die("NEW_USER_PASSWORD minimal 6 karakter.");

const email = username.includes("@") ? username : `${username}@${DOMAIN}`;
const admin = createClient(url, secret, { auth: { autoRefreshToken: false, persistSession: false } });

// Cari user berdasarkan email (bertahap per halaman)
let user = null;
for (let page = 1; !user; page++) {
  const { data, error } = await admin.auth.admin.listUsers({ page, perPage: 200 });
  if (error) die(`Gagal membaca daftar akun: ${error.message}`);
  user = data.users.find((u) => u.email?.toLowerCase() === email);
  if (data.users.length < 200) break;
}
if (!user) die(`Akun "${username}" tidak ditemukan.`);

const { error } = await admin.auth.admin.updateUserById(user.id, { password });
if (error) die(`Gagal mengganti password: ${error.message}`);

console.log(`✓ Password akun "${username}" sudah diganti.`);
console.log("  Hapus NEW_USER_USERNAME & NEW_USER_PASSWORD dari .env.local sekarang.");
