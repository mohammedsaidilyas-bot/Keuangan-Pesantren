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
    const hasil=[];

    for (let i=1;i<data.length;i++) {
      const row=data[i];
      const jenis=cJenis>=0?norm(row[cJenis]):"";
      const sumber=cSumber>=0?norm(row[cSumber]):"";
      const periode=cPeriode>=0?norm(row[cPeriode]):"";
      const tanggal=cTanggal>=0?row[cTanggal]:"";
      if (!jenis.includes("pengeluaran")) continue;
      const sumberSPP=sumber==="spp" || sumber.indexOf("spp ")===0 || sumber.indexOf("dana spp")!==-1;
      if (!sumberSPP) continue;
      // Jika kolom periode terisi, periode tersebut menjadi acuan utama.
      // Bulan tanggal hanya digunakan bila kolom periode kosong.
      let cocok = false;
      if (periode) {
        cocok = periode === target;
      } else if (tanggal instanceof Date && !isNaN(tanggal)) {
        cocok = bulanTanggal(tanggal) === target;
      }
      if (!cocok) continue;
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
