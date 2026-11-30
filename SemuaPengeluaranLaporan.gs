/** Mengembalikan SELURUH pengeluaran (SPP dan Kas) untuk laporan, tanpa batas terbaru. */
function getSemuaPengeluaranLaporan() {
  try {
    const ss=SpreadsheetApp.getActiveSpreadsheet();
    const sh=ss.getSheetByName("keuangan");
    if(!sh) return {success:false,message:'Sheet "keuangan" tidak ditemukan',transaksi:[]};
    const values=sh.getDataRange().getValues();
    if(values.length<2) return {success:true,transaksi:[],total:0,jumlahTransaksi:0};
    const h=values[0].map(v=>String(v||"").trim().toLowerCase());
    const find=(...names)=>{for(const n of names){const i=h.indexOf(n.toLowerCase());if(i>=0)return i;}return -1;};
    const cT=find("tanggal"),cJ=find("jenis","tipe"),cK=find("keterangan","uraian"),cN=find("jumlah","nominal"),cS=find("sumber","asal"),cP=find("periode","priode"),cC=find("catatan","keterangan tambahan");
    if(cJ<0||cN<0||cS<0) return {success:false,message:"Kolom Jenis/Jumlah/Sumber tidak ditemukan",transaksi:[]};
    const out=[];
    for(let i=1;i<values.length;i++){
      const r=values[i], jenis=String(r[cJ]||"").trim().toLowerCase();
      if(!jenis.includes("pengeluaran")) continue;
      let tanggal=r[cT];
      if(tanggal instanceof Date&&!isNaN(tanggal)) tanggal=Utilities.formatDate(tanggal,Session.getScriptTimeZone(),"yyyy-MM-dd");
      else tanggal=String(tanggal||"");
      out.push({tanggal,keterangan:cK>=0?r[cK]:"",jumlah:Number(r[cN])||0,sumber:String(r[cS]||""),periode:cP>=0?r[cP]:"",catatan:cC>=0?r[cC]:""});
    }
    const total=out.reduce((a,t)=>a+(Number(t.jumlah)||0),0);
    return {success:true,transaksi:out,total,jumlahTransaksi:out.length};
  } catch(e){return {success:false,message:e.message,transaksi:[],total:0};}
}