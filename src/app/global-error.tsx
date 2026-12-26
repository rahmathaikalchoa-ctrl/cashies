"use client";

/** Cadangan bila layout utama sendiri gagal. Harus punya <html>/<body> sendiri, tanpa CSS global. */
export default function GlobalError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang="id">
      <body style={{ fontFamily: "system-ui, sans-serif", display: "grid", placeItems: "center", minHeight: "100dvh", margin: 0 }}>
        <title>Terjadi kesalahan · Cashies</title>
        <div style={{ textAlign: "center", padding: 24 }}>
          <p style={{ fontSize: 18, fontWeight: 600 }}>Terjadi kesalahan</p>
          <p style={{ color: "#555", fontSize: 14 }}>Aplikasi gagal dimuat. Coba lagi sebentar.</p>
          <button
            type="button"
            onClick={() => retry()}
            style={{ marginTop: 12, height: 44, padding: "0 24px", borderRadius: 999, border: 0, background: "#111", color: "#fff" }}
          >
            Coba lagi
          </button>
        </div>
      </body>
    </html>
  );
}
