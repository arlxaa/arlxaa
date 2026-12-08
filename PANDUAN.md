# 🦈 Panduan profil pixel (dark mode + Sucipto)

## 1. Pasang di GitHub

1. Buat repo **baru** dengan nama **persis sama dengan username GitHub kamu**
   (contoh: username `lele` → repo `lele/lele`). Pilih **Public**, jangan centang "Add a README".
2. Upload **semua isi** folder ini (termasuk folder `.github`), lewat salah satu cara:
   - **Web:** di halaman repo baru klik *uploading an existing file*, lalu seret semua file & folder ke sana → *Commit changes*.
   - **Git (PowerShell):**
     ```powershell
     git init -b main
     git add .
     git commit -m "✨ pixel profile"
     git remote add origin https://github.com/USERNAME/USERNAME.git
     git push -u origin main
     ```
3. Buka tab **Actions** di repo → workflow **✨ refresh pixel profile** akan jalan sendiri (±1 menit).
   Setelah itu kartu stats dan ular kontribusi berisi data asli kamu. Kalau belum jalan, klik **Run workflow**.

## 2. Ganti isinya

| Mau ganti | Caranya |
| --- | --- |
| Nama, kalimat yang diketik, kartu status, bar CODING/MATCHA/… | edit `profile.config.json` (boleh langsung di GitHub, ikon ✏️). Action menggambar ulang otomatis. |
| Nama di bawah hiu | `mascot.caption` di `profile.config.json` (default `Sucipto`) |
| Foto asli Sucipto | ganti file `assets/sucipto.jpg` (atau arahkan `mascot.photo` ke file lain). JPG/PNG kecil ±300 px, bentuk melebar paling pas |
| Kartu *Meet Sucipto* | `mascot.info` (4 baris), `mascot.level`, `mascot.friendship` (0–5 hati), `mascot.says`, `mascot.photoCaption` |
| Jumlah bahasa di kartu stats | `stats.maxLanguages` (maksimal 6) |
| Ikon tech stack | di `README.md`, ubah daftar `?i=html,css,js,...` ([daftar ikon](https://github.com/tandpfun/skill-icons#icons-list)) |
| Link sosmed | di `README.md`, hapus tanda `<!--` dan `-->` di blok *socials*, lalu isi link kamu |
| Warna bar | `pink`, `yellow`, `lavender`, `mint`, `aqua`, `cyan`, `blue`, `matcha` |

Karakter yang didukung font pixel: huruf, angka, tanda baca umum, `♥ ★ ▶ · °`, dan 🦈 (tampil sebagai Sucipto mini).

## 3. Cek di komputer sendiri (opsional, perlu Node.js)

```powershell
node scripts/build-assets.mjs
node scripts/stats.mjs --demo
node scripts/preview.mjs
```

Lalu buka `preview.html` di browser.

Stats dihitung ulang setiap hari jam 07:17 WIB. Mau kontribusi di repo private ikut dihitung? Buat *personal access token*,
simpan sebagai secret `STATS_TOKEN` di **Settings → Secrets and variables → Actions**.
