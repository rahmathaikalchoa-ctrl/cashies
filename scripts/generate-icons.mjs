// Buat ikon PNG PWA dari bentuk ikon Cashies. Jalankan ulang bila desain ikon berubah:
//   node scripts/generate-icons.mjs
import sharp from "sharp";

const BG = "#0f172a";
const C = (stroke = 64) =>
  `<path d="M341 171A120 120 0 1 0 341 341" fill="none" stroke="#fff" stroke-width="${stroke}" stroke-linecap="round"/>`;

// "any": sudut membulat. "maskable" & Apple: kotak penuh (OS yang membulatkan), logo di zona aman.
const rounded = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" rx="112" fill="${BG}"/>${C()}</svg>`;
const square = (scale) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" fill="${BG}"/><g transform="translate(256 256) scale(${scale}) translate(-256 -256)">${C()}</g></svg>`;

const out = [
  ["public/icons/icon-192.png", rounded, 192],
  ["public/icons/icon-512.png", rounded, 512],
  ["public/icons/maskable-512.png", square(0.8), 512],
  ["public/icons/apple-touch-icon.png", square(0.9), 180],
];

for (const [file, svg, size] of out) {
  await sharp(Buffer.from(svg)).resize(size, size).png().toFile(file);
  console.log(`✓ ${file} (${size}×${size})`);
}
