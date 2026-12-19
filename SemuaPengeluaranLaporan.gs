/** Membaca transaksi pengeluaran SPP dan Kas dari sheet keuangan.
 * Sumber SPP tetap dibaca walaupun kolom Jenis memakai label selain "pengeluaran".
 * Baris pemasukan/penerimaan tetap dikecualikan. Tidak mengubah data sheet.
 */
function getSemuaPengeluaranLaporan() {
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sh = ss.getSheetByName("keuangan");
    if (!sh) return {success:false, message:'Sheet "keuangan" tidak ditemukan', transaksi:[]};

    const values = sh.getDataRange().getValues();
    if (values.length < 2) return {success:true, transaksi:[], total:0, jumlahTransaksi:0};

    const norm = v => String(v == null ? "" : v).normalize("NFKC").trim().toLowerCase();
    const headers = values[0].map(norm);
    const find = (...names) => {
      for (const name of names) {
        const i = headers.indexOf(norm(name));
        if (i >= 0) return i;
      }
      return -1;
    };

    const cT = find("tanggal", "date");
    const cJ = find("jenis", "tipe", "kategori", "type");
    const cK = find("keterangan", "uraian", "deskripsi", "description");
    const cN = find("jumlah", "nominal", "total", "amount");
    const cS = find("sumber", "asal", "source");
    const cP = find("periode", "priode", "bulan");
    const cC = find("catatan", "keterangan tambahan", "notes");

    if (cN < 0 || cS < 0) {
      return {success:false, message:"Kolom Jumlah/Nominal atau Sumber/Asal tidak ditemukan", transaksi:[]};
    }

    const out = [];
    for (let i = 1; i < values.length; i++) {
      const r = values[i];
      const jenis = cJ >= 0 ? norm(r[cJ]) : "";
      const sumber = norm(r[cS]);
      const isIncome = /pemasukan|pendapatan|penerimaan|\bmasuk\b|income|deposit/.test(jenis);
      if (isIncome) continue;

      const explicitExpense = /pengeluaran|\bkeluar\b|belanja|biaya|expense|debit/.test(jenis);
      const sourceSPP = sumber.includes("spp");
      const sourceKas = sumber.includes("kas");
      // Catat pengeluaran yang jelas, serta transaksi dari sumber SPP yang
      // jenisnya memakai istilah lain. Pemasukan sudah dikecualikan di atas.
      if (!explicitExpense && !sourceSPP) continue;
      if (!sourceSPP && !sourceKas && !explicitExpense) continue;

      let tanggal = cT >= 0 ? r[cT] : "";
      if (tanggal instanceof Date && !isNaN(tanggal)) {
        tanggal = Utilities.formatDate(tanggal, Session.getScriptTimeZone(), "yyyy-MM-dd");
      } else {
        tanggal = String(tanggal || "").trim();
      }

      const jumlahRaw = r[cN];
      const jumlah = typeof jumlahRaw === "number"
        ? jumlahRaw
        : Number(String(jumlahRaw || "").replace(/[^0-9,-]/g, "").replace(",", ".")) || 0;

      out.push({
        tanggal: tanggal,
        keterangan: cK >= 0 ? r[cK] : "",
        jumlah: Math.abs(jumlah),
        sumber: String(r[cS] || "").trim(),
        periode: cP >= 0 ? r[cP] : "",
        catatan: cC >= 0 ? r[cC] : ""
      });
    }

    const total = out.reduce((sum, t) => sum + (Number(t.jumlah) || 0), 0);
    return {success:true, transaksi:out, total:total, jumlahTransaksi:out.length};
  } catch (e) {
    return {success:false, message:e.message, transaksi:[], total:0};
  }
}
