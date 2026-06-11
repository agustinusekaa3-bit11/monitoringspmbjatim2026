# Perbaikan Error Deploy Vercel

## Error

```text
Couldn't find any `pages` or `app` directory. Please create one under the project root
```

## Penyebab

Project lokal ini memiliki folder `app/`, tetapi Vercel tidak menemukannya saat build. Ini berarti isi repository GitHub yang di-import ke Vercel belum sama dengan folder project lokal, atau pengaturan **Root Directory** di Vercel salah.

Folder lokal yang wajib ada di root project:

```text
app/
components/
data/
lib/
scripts/
package.json
package-lock.json
next.config.mjs
postcss.config.js
tailwind.config.ts
tsconfig.json
vercel.json
.vercelignore
.gitignore
README.md
```

## Checklist sebelum upload ke GitHub

Pastikan root repository GitHub berisi langsung file/folder berikut, bukan berada di dalam subfolder lain:

```text
app/layout.tsx
app/page.tsx
app/globals.css
app/api/dashboard/route.ts
components/dashboard-client.tsx
components/school-map.tsx
lib/data.ts
lib/types.ts
lib/mock-data.ts
data/rankings-cache.json
data/target-schools.json
data/target-smk-majors.json
scripts/sync.ts
scripts/sync-hourly.ts
package.json
package-lock.json
next.config.mjs
vercel.json
```

Jika GitHub hanya berisi `package.json`, `README.md`, atau file konfigurasi tanpa folder `app/`, maka Vercel pasti gagal build.

## Cara Upload yang Benar via GitHub Web

1. Buka repository GitHub:
   ```text
   https://github.com/agustinusekaa3-bit11/spmbjatimmonitoring2026
   ```

2. Pastikan Anda berada di halaman root repository, bukan di dalam folder tertentu.

3. Klik **Add file** → **Upload files**.

4. Upload seluruh isi folder project lokal:
   ```text
   c:\Users\AGUSTINUS CAHYA EKA\Desktop\AI DATABASE\spmb-jatim-stats-monitor
   ```

5. Jangan upload folder pembungkusnya saja. Yang harus masuk ke root GitHub adalah isi foldernya:
   ```text
   app/
   components/
   data/
   lib/
   scripts/
   package.json
   ...
   ```

6. Jangan upload folder/file berikut:
   ```text
   .next/
   node_modules/
   .vercel/
   server-out.log
   server-err.log
   tsconfig.tsbuildinfo
   ```

7. Commit perubahan.

8. Redeploy di Vercel.

## Setting Vercel yang Benar

Di Vercel Project Settings:

- Framework Preset: `Next.js`
- Root Directory: kosong/default atau `./`
- Install Command: `npm install`
- Build Command: `npm run build`
- Output Directory: kosong/default

Jika Root Directory diisi nama folder yang tidak memiliki `app/`, hapus isinya dan set ke default.

## Cara Upload via Git Command

Jika repository belum ada di folder lokal ini, jalankan dari folder project:

```bash
git init
git branch -M main
git remote add origin https://github.com/agustinusekaa3-bit11/spmbjatimmonitoring2026.git
git add app components data lib scripts .gitignore .vercelignore README.md next-env.d.ts next.config.mjs package-lock.json package.json postcss.config.js tailwind.config.ts tsconfig.json vercel.json
git commit -m "Fix Vercel deploy root project structure"
git push -u origin main --force
```

> Catatan: `--force` hanya gunakan jika repository GitHub memang ingin diganti dengan isi project lokal ini.

## Verifikasi Lokal

Build lokal sudah dapat diverifikasi dengan:

```bash
npm run build
```

Jika build lokal sukses tetapi Vercel gagal dengan error `app/pages directory not found`, maka masalahnya hampir pasti ada pada isi repository GitHub atau Root Directory Vercel, bukan pada kode aplikasi.