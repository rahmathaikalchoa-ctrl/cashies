import "server-only";
import ExcelJS from "exceljs";
import { WALLET_TYPE_LABEL, type Wallet } from "@/types/domain";
import { EXPORT_HEADERS, type ExportRow } from "./format";

const RUPIAH = '"Rp"#,##0';

function isoToExcelDate(iso: string): Date {
  const [y, m, d] = iso.slice(0, 10).split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

function styleHeader(ws: ExcelJS.Worksheet) {
  const header = ws.getRow(1);
  header.font = { bold: true };
  header.alignment = { vertical: "middle" };
  ws.views = [{ state: "frozen", ySplit: 1 }];
}

/**
 * Workbook ekspor: sheet "Transaksi" (sel teks di XLSX disimpan sebagai teks, bukan rumus,
 * jadi aman dari formula injection) dan sheet "Dompet" (saldo saat diekspor).
 */
export async function buildXlsx(rows: ExportRow[], wallets: Wallet[], generatedAt: string): Promise<ArrayBuffer> {
  const wb = new ExcelJS.Workbook();
  wb.creator = "Cashies";
  wb.created = new Date(generatedAt);

  const tx = wb.addWorksheet("Transaksi");
  tx.columns = [
    { header: EXPORT_HEADERS[0], key: "date", width: 12, style: { numFmt: "dd/mm/yyyy" } },
    { header: EXPORT_HEADERS[1], key: "type", width: 13 },
    { header: EXPORT_HEADERS[2], key: "amount", width: 15, style: { numFmt: RUPIAH } },
    { header: EXPORT_HEADERS[3], key: "category", width: 20 },
    { header: EXPORT_HEADERS[4], key: "wallet", width: 16 },
    { header: EXPORT_HEADERS[5], key: "toWallet", width: 16 },
    { header: EXPORT_HEADERS[6], key: "note", width: 36 },
    { header: EXPORT_HEADERS[7], key: "createdAt", width: 18 },
  ];
  for (const r of rows) tx.addRow({ ...r, date: isoToExcelDate(r.date) });
  styleHeader(tx);
  if (rows.length) tx.autoFilter = { from: "A1", to: `H${rows.length + 1}` };

  const ws = wb.addWorksheet("Dompet");
  ws.columns = [
    { header: "Dompet", key: "name", width: 20 },
    { header: "Jenis", key: "type", width: 12 },
    { header: "Saldo awal", key: "initial", width: 16, style: { numFmt: RUPIAH } },
    { header: "Saldo sekarang", key: "balance", width: 16, style: { numFmt: RUPIAH } },
    { header: "Status", key: "status", width: 12 },
  ];
  for (const w of wallets) {
    ws.addRow({
      name: w.name,
      type: WALLET_TYPE_LABEL[w.type],
      initial: w.initialBalance,
      balance: w.balance,
      status: w.isArchived ? "Diarsipkan" : "Aktif",
    });
  }
  styleHeader(ws);

  return wb.xlsx.writeBuffer() as Promise<ArrayBuffer>;
}
