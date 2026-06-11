# SPMB Jatim Stats Monitor 2026

Webapp dashboard siap deploy untuk monitoring dan rekap nilai SPMB Jawa Timur 2026, berbahasa Indonesia, berdasarkan PRD. Fokus utama aplikasi:

- Rekap per sekolah SMA/SMK: nilai tertinggi, nilai terendah, jarak domisili terdekat, dan jarak domisili terjauh.
- Data utama difokuskan untuk semua SMA/SMK di Kota Surabaya, Kota Malang, Kabupaten Malang, Kota Batu, Kota Pasuruan, Kabupaten Pasuruan, Kabupaten Jember, dan Kabupaten Jombang.
- Filter SMA/SMK, wilayah, jalur pendaftaran, dan nama sekolah/wilayah.
- Grafik distribusi nilai dan rata-rata nilai per jalur.
- Peta interaktif lokasi sekolah Jawa Timur.
- API dashboard `GET /api/dashboard`.
- Auto-refresh tampilan setiap 60 detik dan tombol sinkronisasi manual.
- Script sinkronisasi cache dari halaman pemeringkatan domisili SMA/SMK resmi.
- Tampilan dashboard tidak menampilkan nama siswa; data peserta hanya dipakai untuk agregasi statistik sekolah.

> Catatan: halaman publik pemeringkatan SPMB Jatim dikirim sebagai Next.js SPA, sehingga HTML awal tidak berisi tabel ranking statis. Dashboard menggunakan cache hasil sinkronisasi API internal resmi SPMB Jatim di `data/rankings-cache.json`. Data demo hanya dipakai jika cache resmi belum tersedia atau kosong.

## Menjalankan Lokal

```bash
npm install
npm run dev
```

Buka `http://localhost:3000`.

## Build Production

```bash
npm run build
npm run start
```

## Cakupan Wilayah Utama

Dashboard otomatis memprioritaskan data sekolah SMA/SMK dari wilayah berikut:

- Kota Surabaya
- Kota Malang
- Kabupaten Malang
- Kota Batu
- Kota Pasuruan
- Kabupaten Pasuruan
- Kabupaten Jember
- Kabupaten Jombang

Jika cache resmi berisi sekolah dari wilayah lain, data utama tetap disaring ke delapan wilayah tersebut. Jika cache belum tersedia, fallback demo juga sudah berisi contoh SMA dan SMK dari seluruh wilayah prioritas.

## Sinkronisasi Data Sumber Resmi

Dashboard membaca cache lokal `data/rankings-cache.json` jika tersedia. Halaman publik pemeringkatan resmi dikirim sebagai Next.js SPA tanpa tabel HTML statis pada respons awal, sehingga script sinkronisasi mengambil data dari endpoint API internal yang dipakai halaman tersebut. Metadata cache dan inspeksi live tetap diarahkan ke halaman pemeringkatan resmi:
- SMA: `https://spmbjatim.net/pemeringkatan/ranking-domisili-sma/`
- SMK: `https://spmbjatim.net/pemeringkatan/ranking-domisili-smk/`

Script sinkronisasi mengambil JSON dari layanan data yang dipakai halaman pemeringkatan tersebut, menghitung ranking per sekolah/jurusan, mengambil nilai akhir dan jarak domisili jika tersedia, mengonsolidasikan SMK per sekolah, lalu menyimpan hasilnya sebagai cache lokal siap dibaca dashboard. Jika `data/target-schools.json` tersedia, sinkronisasi difokuskan hanya ke sekolah target dari whitelist tersebut.

### Update Otomatis Tiap 1 Jam

Aplikasi sudah disiapkan agar cache dapat diperbarui otomatis setiap 1 jam dengan scheduler lokal:

```bash
npm run sync:hourly
```

Mode ini akan:
- menjalankan sinkronisasi pertama saat start,
- mengulangi sinkronisasi setiap 60 menit,
- menolak overlap jika proses sebelumnya masih berjalan.

Untuk menjalankan dashboard sekaligus scheduler sinkronisasi:

```bash
npm run start:with-sync
```

Jika Anda menjalankan di VPS atau server production, praktik terbaiknya adalah:
- jalankan `npm run sync` via cron / scheduled task setiap 1 jam, atau
- gunakan `npm run sync:hourly` sebagai proses worker tersendiri jika environment mendukung proses background yang stabil.

Contoh cron Linux:
```bash
0 * * * * cd /path/spmb-jatim-stats-monitor && npm run sync
```

Contoh Windows Task Scheduler:
- Jalankan `npm run sync` setiap 1 jam
- Atau jalankan `npm run sync:hourly` sebagai service/proses terus-menerus

```bash
npm run sync
```

Secara default script memindai ID SMA `1-1200` dan ID jurusan SMK `1-2500`, lalu menyimpan sekolah/ranking yang mengembalikan data valid. Untuk uji cepat atau membatasi pemindaian:

```bash
set SPMB_SMA_IDS=1-50
set SPMB_SMK_MAJOR_IDS=1-100
npm run sync
```

Variabel opsional:

- `SPMB_SMA_IDS` — daftar/rentang ID sekolah SMA, contoh `1,2,10-50`.
- `SPMB_SMK_MAJOR_IDS` — daftar/rentang ID jurusan SMK, contoh `1-2500`.
- `SPMB_SMA_MAX_ID` — batas atas default SMA jika `SPMB_SMA_IDS` tidak diisi.
- `SPMB_SMK_MAJOR_MAX_ID` — batas atas default SMK jika `SPMB_SMK_MAJOR_IDS` tidak diisi.
- `SPMB_SYNC_CONCURRENCY` — jumlah request paralel, default `12`.

Jika cache resmi belum ada atau kosong, aplikasi otomatis memakai data demo/fallback agar web tetap siap deploy. Jika cache resmi tersedia dan berisi ranking valid, dashboard menampilkan mode `OFFICIAL_API_CACHE` dan tidak memakai data demo.

## Deploy ke Vercel

Project sudah disiapkan untuk deploy publik permanen ke Vercel melalui file:

- `vercel.json` — konfigurasi framework Next.js, build command, region Singapura (`sin1`), dan header no-cache untuk API dashboard.
- `.vercelignore` — mengecualikan file lokal yang tidak perlu di-upload seperti `.next`, `node_modules`, log server, dan file environment lokal.
- `next.config.mjs` — konfigurasi Next.js yang kompatibel dengan Vercel.

### Cara Deploy via GitHub

1. Buat repository baru di GitHub, misalnya `spmb-jatim-stats-monitor`.
2. Upload/push semua file project ini ke repository tersebut.
3. Buka `https://vercel.com`.
4. Login dengan akun GitHub.
5. Klik **Add New Project**.
6. Pilih repository `spmb-jatim-stats-monitor`.
7. Gunakan setting berikut:
   - Framework Preset: `Next.js`
   - Install Command: `npm install`
   - Build Command: `npm run build`
   - Output Directory: kosongkan/default
8. Klik **Deploy**.
9. Setelah selesai, Vercel akan memberi link publik seperti:

```text
https://spmb-jatim-stats-monitor.vercel.app
```

Link tersebut bisa diakses banyak device dari jaringan mana pun selama aplikasi Vercel aktif.

### Catatan Sinkronisasi Data di Vercel

Vercel tidak menjalankan proses background terus-menerus seperti `npm run sync:hourly`. Untuk update data berkala di production, gunakan salah satu pendekatan berikut:

- Jalankan `npm run sync` di komputer/server lokal, lalu commit file `data/rankings-cache.json` terbaru ke GitHub agar Vercel redeploy.
- Gunakan GitHub Actions/Cron eksternal untuk menjalankan sinkronisasi dan commit cache.
- Gunakan n8n sebagai penjadwal eksternal, lalu arahkan hasilnya ke storage/API production jika ingin benar-benar real-time.

Jika tidak ada sinkronisasi berkala, dashboard tetap berjalan memakai cache resmi terakhir di `data/rankings-cache.json` atau fallback demo jika cache kosong.

## Struktur Penting

- `app/page.tsx` — halaman dashboard SSR.
- `components/dashboard-client.tsx` — filter, kartu statistik, grafik, tabel.
- `components/school-map.tsx` — peta Leaflet.
- `app/api/dashboard/route.ts` — endpoint JSON near real-time.
- `lib/data.ts` — inspeksi sumber resmi, pembacaan cache, agregasi nilai tertinggi/terendah dan jarak terdekat/terjauh per sekolah, histogram, summary.
- `scripts/sync.ts` — sinkronisasi cache ranking dari halaman pemeringkatan domisili SMA/SMK.

## Integrasi n8n

File workflow "Monitoring SPMB Jawa Timur 2026" dapat tetap dipakai sebagai penjadwal eksternal. Arahkan output workflow tersebut ke cache/penyimpanan yang sama dengan struktur `data/rankings-cache.json`, atau jalankan command `npm run sync` secara berkala di server/VPS agar dashboard selalu membaca data terbaru.
