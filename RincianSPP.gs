/**
 * RINCIAN PENGELUARAN SPP - FILE TERPISAH
 * Membaca semua transaksi pengeluaran SPP pada sheet "keuangan".
 * Tidak mengubah atau menghapus data Sheet.
 */

function getRincianPengeluaranSPP(periodeDiminta) {
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = ss.getSheetByName("keuangan");
    if (!sheet) return { success:false, message:'Sheet "keuangan" tidak ditemukan', transaksi:[], total:0 };

    const data = sheet.getDataRange().getValues();
    if (data.length < 2) return { success:true, periode:periodeDiminta, transaksi:[], total:0, jumlahTransaksi:0 };

    const header = data[0].map(x => String(x).trim().toLowerCase());
    function cariKolom(nama, alternatif) {
      for (const item of [nama].concat(alternatif || [])) {
        const idx = header.indexOf(item.toLowerCase());
        if (idx !== -1) return idx;
      }
      return -1;
    }

    const cTanggal=cariKolom("tanggal",[]);
    const cJenis=cariKolom("jenis",["tipe"]);
    const cKet=cariKolom("keterangan",["uraian"]);
    const cJumlah=cariKolom("jumlah",["nominal"]);
    const cSumber=cariKolom("sumber",["asal"]);
    const cPeriode=cariKolom("periode",["priode"]);
    const cCatatan=cariKolom("catatan",["keterangan tambahan"]);

    const norm=x=>String(x==null?"":x).trim().toLowerCase();
    const bulan=["januari","februari","maret","april","mei","juni","juli","agustus","september","oktober","november","desember"];
    function bulanTanggal(x) {
      if (x instanceof Date && !isNaN(x)) return bulan[x.getMonth()];
      return norm(x);
    }
    const target=norm(periodeDiminta);
    function cocokBulan(periode, tanggal) { if (!target) return true; if (periode && (periode===target || periode.includes(target) || target.includes(periode))) return true; const bt=bulan.indexOf(target.split(/[\\s-]+/)[0]); if (bt>=0 && tanggal instanceof Date && !isNaN(tanggal)) return tanggal.getMonth()===bt; if (bt>=0 && periode) return periode.includes(bulan[bt]); return false; }
    const hasil=[];

    for (let i=1;i<data.length;i++) {
      const row=data[i];
      const jenis=cJenis>=0?norm(row[cJenis]):"";
      const sumber=cSumber>=0?norm(row[cSumber]):"";
      const periode=cPeriode>=0?norm(row[cPeriode]):"";
      const tanggal=cTanggal>=0?row[cTanggal]:"";
      const jenisPengeluaran=jenis.includes("pengeluaran") || jenis.includes("keluar") || jenis.includes("expense");
      const sumberSPP=sumber==="spp" || sumber.indexOf("spp")!==-1 || sumber.indexOf("dana")!==-1 && sumber.indexOf("spp")!==-1;
      // Ambil transaksi SPP dari sumber, dengan toleransi variasi label jenis/sumber.
      if (!sumberSPP || (jenis && !jenisPengeluaran)) continue;
      if (!cocokBulan(periode, tanggal)) continue;
      hasil.push({
        tanggal: tanggal,
        keterangan: cKet>=0?row[cKet]:"",
        jumlah: cJumlah>=0?row[cJumlah]:0,
        periode: cPeriode>=0?row[cPeriode]:"",
        catatan: cCatatan>=0?row[cCatatan]:""
      });
    }
    const total=hasil.reduce((sum,item)=>sum+(Number(item.jumlah)||0),0);
    return {success:true, periode:periodeDiminta, transaksi:hasil, total:total, jumlahTransaksi:hasil.length};
  } catch(error) {
    return {success:false, message:error.message, transaksi:[], total:0};
  }
}
