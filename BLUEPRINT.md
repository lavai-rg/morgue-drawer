# Morgue Drawer: Blueprint

Kategori Kiroween 2026: **Costume Contest** (UI yang tetap berfungsi).
Batas submit: 4 Des 2026, 14.00 PT. Proyek harus dibuat selama periode submit.

## 1. Ringkasan
Aplikasi web untuk memeriksa dan membatalkan langganan. Setiap langganan adalah laci di kamar mayat. Pengguna menarik laci, melihat "jenazah" lengkap dengan toe tag (nama, biaya, usia, terakhir dipakai), lalu memutuskan: nyatakan mati (batalkan), atau hidupkan kembali (pertahankan).

Nilai nyata di balik tema:
- Menunjukkan total biaya langganan tak terpakai per bulan dan per tahun.
- Memberi panduan dan naskah pembatalan per layanan.
- Mendeteksi "zombie": langganan yang sudah dinyatakan mati tetapi masih menagih.

Tanpa login bank. Semua data tersimpan di browser pengguna.

## 2. Pengguna dan masalah
- Pengguna: orang dengan 5-20 langganan (streaming, aplikasi, cloud, gym, game, VPN).
- Masalah: lupa apa yang masih ditagih, sulit mencari cara berhenti, tidak tahu total biayanya.
- Asumsi yang perlu divalidasi: pengguna global berbahasa Inggris (juri) dan pengguna Indonesia. Mata uang USD atau IDR. Tanyakan ke 5 orang sebelum demo apakah mereka bisa menyebut total langganannya.

## 3. Lingkup (MVP 3 hari)
Wajib:
1. Tambah langganan manual (form) dan tempel daftar teks (satu baris per langganan).
2. Tampilan kamar mayat: grid laci, animasi tarik laci, toe tag.
3. Aksi per laci: Autopsi, Nyatakan mati, Hidupkan kembali.
4. Papan tulis total: biaya per bulan, per tahun, dan "dihemat setelah dikubur".
5. Deteksi zombie lewat tombol "Masih ditagih?".
6. Surat kematian (kartu PNG) yang bisa diunduh.
7. Penyimpanan lokal dan ekspor/impor JSON.
8. Dua bahasa antarmuka: **Inggris (utama, bawaan)** dan Indonesia (kedua), dengan tombol pengalih di pojok layar. Lihat bagian 8a.

Opsional (potong bila waktu habis):
- Impor CSV mutasi dan deteksi pola berulang.
- Suara berderit (mati secara bawaan).
- Naskah AI. Bila API tidak dipakai, gunakan templat offline.

Di luar lingkup: akun, sinkronisasi antarperangkat, akses bank, pembatalan otomatis, notifikasi push.

## 4. Alur utama
1. Pengguna masuk. Kamar mayat kosong dengan satu laci kosong bertanda "Tambah jenazah".
2. Pengguna menambah langganan. Laci baru muncul dan berderit masuk ke grid.
3. Pengguna menarik laci. Terlihat toe tag, indikator denyut, dan tiga tombol.
4. Autopsi: panel samping berisi langkah pembatalan dan naskah singkat.
5. Nyatakan mati: laci menutup, status berubah menjadi Mati, dan papan tulis menambah angka hemat.
6. Surat kematian dibuat dan bisa diunduh.
7. Tanggal tagihan berikutnya lewat dan pengguna menekan "Masih ditagih?". Status berubah menjadi Zombie dan laci bergetar merah.

## 5. Model data
```ts
type Cycle = "weekly" | "monthly" | "yearly";
type Status = "alive" | "life_support" | "deceased" | "zombie" | "resuscitated";

interface Subscription {
  id: string;
  name: string;
  amount: number;          // satuan terkecil mata uang (sen USD / rupiah), bilangan bulat
  currency: "USD" | "IDR";
  cycle: Cycle;
  startedAt: string;       // ISO date
  lastUsedAt?: string;     // ISO date
  nextChargeAt?: string;   // ISO date
  status: Status;
  declaredDeadAt?: string;
  note?: string;
  cancelUrl?: string;
  steps: { text: string; done: boolean }[];
}
```

Aturan turunan:
- `monthlyAmount`: weekly x 52 / 12, monthly x 1, yearly / 12, dibulatkan ke rupiah.
- `ageMonths`: selisih bulan dari `startedAt` sampai hari ini.
- `pulse` (0-100): turun seiring waktu sejak `lastUsedAt`. 100 bila dipakai dalam 7 hari, 0 bila lebih dari 90 hari atau tidak pernah dipakai. Status `life_support` disarankan saat pulse di bawah 30.
- `savedPerYear`: jumlah `monthlyAmount * 12` untuk semua status `deceased`.

## 6. Mesin status
- alive -> life_support (otomatis saat pulse di bawah 30, atau manual)
- alive / life_support -> deceased (Nyatakan mati)
- life_support -> resuscitated (Hidupkan kembali, pengguna memberi alasan)
- deceased -> zombie (Masih ditagih?)
- zombie -> deceased (Sudah dibatalkan ulang)
- Tidak ada transisi dari deceased ke alive selain lewat zombie.

## 7. Layar dan komponen
- **MorgueRoom:** grid laci, latar logam gelap, lampu berkedip pelan.
- **Drawer:** panel depan (nama, label status) dan panel dalam saat ditarik.
- **ToeTag:** kartu tali dengan nama, biaya per bulan, usia, terakhir dipakai.
- **PulseMeter:** garis denyut EKG, datar bila pulse 0.
- **AutopsyPanel:** langkah pembatalan, tautan, naskah, dan daftar centang.
- **Chalkboard:** total bulanan, tahunan, dan angka hemat.
- **DeathCertificate:** kartu yang dirender ke canvas dan diunduh sebagai PNG.
- **AddBodyForm / PasteImport:** tambah satu atau banyak langganan.

## 8. Desain visual
- Warna: abu baja gelap, hijau pucat untuk lampu, merah kusam untuk zombie.
- Font: monospace untuk label, serif tipis untuk surat kematian.
- Animasi: tarik laci memakai CSS transform dan transition 400-600 ms.
- Aksesibilitas:
  - Hormati `prefers-reduced-motion` dengan mengganti animasi laci menjadi fade.
  - Semua aksi bisa dicapai lewat keyboard.
  - Kontras teks di atas 4,5:1.
  - Status tidak hanya diwakili warna; tambahkan teks dan ikon.

## 8a. Bahasa dan mata uang
Keputusan: bahasa utama **Inggris**, bahasa kedua **Indonesia**.

- Bahasa bawaan: `en`. Pengguna bisa pindah ke `id` lewat tombol EN | ID, dan pilihannya disimpan di `localStorage`.
- Implementasi tanpa library: kamus `en.ts` dan `id.ts` dengan kunci yang sama, fungsi `t(key, vars)`, dan tipe TypeScript yang memastikan kedua kamus punya kunci identik.
- Semua teks tampil dari kamus, termasuk label toe tag, pesan galat, langkah autopsi, templat naskah, dan teks surat kematian (canvas).
- Teks tema ("Declare dead", "Resuscitate", "Autopsy", "Zombie") dipertahankan sebagai istilah bahasa Inggris utama. Versi Indonesia: "Nyatakan mati", "Hidupkan kembali", "Autopsi", "Zombie".
- Mata uang: pengaturan terpisah dari bahasa. Bawaan USD saat bahasa `en` dan IDR saat bahasa `id`, tetapi pengguna bisa mengubahnya. Format memakai `Intl.NumberFormat`. Nilai disimpan dalam satuan terkecil (sen untuk USD, rupiah untuk IDR).
- Tanggal diformat dengan `Intl.DateTimeFormat` sesuai bahasa.
- Pengujian: tes memastikan kunci `en` dan `id` identik, dan tidak ada kunci kosong. Hook `on-save` menjalankan tes ini saat kamus berubah.
- Konten Devpost, README, dan video demo ditulis dalam bahasa Inggris. Bagian Indonesia cukup di antarmuka dan README singkat bagian akhir.

## 9. Teknologi
- Vite + React + TypeScript.
- State: reducer sederhana, tanpa library state.
- Penyimpanan: `localStorage` dengan versi skema.
- Pengujian: Vitest, fast-check untuk properti.
- Hosting: GitHub Pages atau Netlify (statis).
- AI opsional: satu panggilan ke API model untuk naskah. Bila gagal atau tanpa kunci, pakai templat offline berdasarkan kategori layanan.

Alasan memilih statis dan lokal: tanpa server, tanpa kunci rahasia di klien, dan demo tidak bisa gagal karena jaringan.

## 10. Keamanan dan privasi
- Data tidak meninggalkan perangkat, kecuali panggilan AI opsional. Bila dipakai, kirim hanya nama layanan, bukan nominal atau catatan.
- Kunci API tidak boleh disimpan di kode klien. Bila AI dipakai, gunakan fungsi serverless kecil atau lewati.
- Escape semua teks pengguna saat dirender, termasuk di kartu canvas.
- Validasi impor JSON dan tempel teks: batasi ukuran, tolak tipe yang tidak dikenal.
- Bukan nasihat hukum atau keuangan. Tampilkan satu kalimat penafian di panel autopsi.

## 11. Pengujian
Properti yang diuji dengan fast-check:
- `monthlyAmount` tidak pernah negatif dan monoton terhadap `amount`.
- Impor JSON lalu ekspor menghasilkan data yang sama (round-trip).
- Transisi status hanya yang diizinkan di bagian 6.
- `savedPerYear` sama dengan jumlah `monthlyAmount * 12` untuk status deceased.
- Parser tempel teks tidak melempar galat untuk input acak.

Pengujian manual:
- Layar sempit (ponsel), keyboard saja, dan `prefers-reduced-motion`.

## 12. Cara memakai Kiro (poin penilaian)
Struktur berkas:
```
.kiro/
  specs/
    morgue-core/        requirements.md, design.md, tasks.md
    drawer-ui/          requirements.md, design.md, tasks.md
    death-certificate/  requirements.md, design.md, tasks.md
  steering/
    product.md          tujuan, bahasa, nada "kamar mayat tapi ramah"
    design-system.md    warna, font, animasi, aksesibilitas
    data-rules.md       aturan bagian 5 dan 6
  hooks/
    on-save-run-tests   jalankan Vitest saat file domain disimpan
    on-save-a11y-check  periksa atribut aria dan alt pada komponen
```
Tunjukkan di video: satu spec menghasilkan tugas, steering menjaga gaya, hook menjalankan tes otomatis.

## 13. Rencana 3 hari
**Hari 1: Fondasi**
- Spec dan steering.
- Model data, mesin status, perhitungan biaya, penyimpanan lokal, dan pengujian properti.
- Form tambah dan tempel daftar.

**Hari 2: Tampilan**
- MorgueRoom, Drawer, ToeTag, PulseMeter, Chalkboard.
- AutopsyPanel dengan templat langkah offline.
- Aksi status dan deteksi zombie.

**Hari 3: Poles dan kirim**
- Surat kematian PNG.
- Aksesibilitas dan reduced motion.
- Deploy, README, video demo 2-3 menit, dan formulir Devpost.
- Potong fitur opsional yang belum selesai.

## 14. Skrip demo (2-3 menit)
1. (0:00) Tempel lima langganan sekaligus. Lima laci muncul.
2. (0:25) Tarik satu laci, tunjukkan toe tag dan denyut yang datar.
3. (0:45) Buka autopsi, tunjukkan langkah pembatalan.
4. (1:05) Nyatakan mati. Papan tulis naik: "Dihemat Rp X per tahun".
5. (1:30) Tekan "Masih ditagih?" pada langganan lain. Laci berubah menjadi zombie.
6. (1:50) Unduh surat kematian.
7. (2:10) Tampilkan struktur `.kiro` dan satu hook yang menjalankan tes.

## 15. Daftar periksa Devpost
- [ ] Pilih kategori Costume Contest.
- [ ] URL aplikasi yang bisa diakses publik.
- [ ] Repositori publik dengan folder `.kiro` tidak diabaikan di `.gitignore`.
- [ ] Video demo.
- [ ] Deskripsi: masalah, solusi, cara memakai Kiro, tantangan.
- [ ] Pastikan proyek dimulai setelah 30 Okt 2026.
- [ ] Maksimal 3 anggota tim.

## 16. Risiko dan pemotongan
| Risiko | Dampak | Mitigasi |
|---|---|---|
| Animasi laci rumit | Waktu habis di CSS | Mulai dari transform sederhana, polesan terakhir |
| AI gagal atau lambat | Demo macet | Templat offline sebagai jalur utama |
| Panduan pembatalan tidak akurat | Pengguna salah arah | Templat umum per kategori dan penafian, jangan klaim langkah spesifik per merek |
| Terlalu mirip proyek lain | Kurang unik | Pembeda: zombie detection dan surat kematian |
| Waktu 3 hari | Fitur tidak selesai | Potong impor CSV dan suara dulu |

## 17. Pertanyaan terbuka
- Bahasa antarmuka: **sudah diputuskan**, Inggris utama dan Indonesia kedua (bagian 8a).
- Pakai AI untuk naskah atau templat offline saja? (Asumsi: offline dulu.)
- Siapa saja anggota tim dan pembagian tugasnya?
