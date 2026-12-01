import type { TranslationKey } from "./en";
import { uiId } from "./parts/ui.id";
import { autopsyId } from "./parts/autopsy.id";
import { certId } from "./parts/cert.id";

export const id: Record<TranslationKey, string> = {
  ...uiId,
  ...autopsyId,
  ...certId,
  "app.title": "Morgue Drawer",
  "app.tagline": "Tarik laci. Temui langganan yang kamu lupakan.",
  "lang.switch": "Bahasa",
  "currency.label": "Mata uang",

  "status.alive": "Hidup",
  "status.life_support": "Alat bantu hidup",
  "status.deceased": "Mati",
  "status.zombie": "Zombie",
  "status.resuscitated": "Dihidupkan kembali",

  "action.autopsy": "Autopsi",
  "action.declare_dead": "Nyatakan mati",
  "action.resuscitate": "Hidupkan kembali",
  "action.report_zombie": "Masih ditagih?",
  "action.recancel": "Sudah dibatalkan lagi",
  "action.add": "Tambah jenazah",

  "tag.perMonth": "{amount} / bulan",
  "tag.age": "Berusia {months} bulan",
  "tag.lastUsed": "Terakhir dipakai {date}",
  "tag.neverUsed": "Tidak pernah dipakai",

  "board.monthly": "Pengeluaran per bulan",
  "board.yearly": "Pengeluaran per tahun",
  "board.saved": "Dihemat per tahun",

  "autopsy.title": "Laporan autopsi",
  "autopsy.disclaimer":
    "Panduan umum saja. Periksa halaman pembatalan resmi layanan tersebut.",
  "autopsy.script": "Pesan yang bisa kamu kirim",

  "cert.title": "Surat Kematian",
  "cert.download": "Unduh surat",

  "form.name": "Nama",
  "form.amount": "Jumlah",
  "form.cycle": "Siklus tagihan",
  "form.paste": "Tempel daftar (satu baris per langganan)",
  "form.submit": "Tambah",

  "cycle.weekly": "Mingguan",
  "cycle.monthly": "Bulanan",
  "cycle.yearly": "Tahunan",

  "empty.title": "Kamar mayat masih kosong.",
  "empty.hint": "Tambahkan langganan pertama untuk membuka laci.",
};
