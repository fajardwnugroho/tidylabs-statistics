# === FILE: README.md ===
# Statistik buat Data Analyst — pakai R

Modul pembelajaran statistik praktis untuk data analyst, dalam format Quarto
website. Sesi pertama (S-F1 · Deskriptif) sudah lengkap dan siap render;
sesi berikutnya sudah punya slot di navbar dan sidebar.

## Isi

| Path | Keterangan |
|---|---|
| `_quarto.yml` | Konfigurasi website: navbar, sidebar seri, format HTML |
| `index.qmd` | Landing page + roadmap seri |
| `sessions/s-f1-deskriptif.qmd` | Konten utama S-F1 |
| `sessions/s-f1-cheatsheet.qmd` | Cheatsheet 1 halaman S-F1 |
| `R/s-f1-deskriptif.R` | Script R bersih — semua kode statistik sesi ini |
| `data/tips.csv` | Restaurant Tipping Data (244 baris) |
| `data/README.md` | Sumber, deskripsi kolom, lisensi |
| `assets/style.scss` | Styling ringan di atas tema cosmo |

Draft promosi (`marketing/`) sengaja tidak ada di repo ini — filenya disimpan
lokal di luar git.

## Prasyarat

- R 4.2 atau lebih baru
- Quarto 1.4 atau lebih baru (`quarto --version`)
- Paket R:

```r
install.packages(c("tidyverse", "plotly", "DT", "scales"))
```

## Render

Dari root proyek:

```bash
quarto render
```

Hasil ada di `_site/`. Buka `_site/index.html` di browser.

Untuk pengembangan, pakai preview dengan auto-reload:

```bash
quarto preview
```

Preview membuka browser dan me-render ulang setiap kali kamu menyimpan `.qmd`
atau `.scss`.

### Kalau render gagal

**`File ... not found: data/tips.csv`** — kamu menjalankan dari working
directory yang salah. `_quarto.yml` menyetel `execute-dir: project`, jadi
render **harus** dijalankan dari root proyek. Cek dengan `ls data/tips.csv`.

**Error SCSS "doesn't contain at least one layer boundary"** — `style.scss`
harus punya penanda seperti `/*-- scss:defaults --*/`. Checked in.

**Widget tidak muncul di HTML** — pastikan `embed-resources: false` di
`_quarto.yml`. Kalau `true`, JS widget di-inline dan sebagian htmlwidgets
rusak.

**Quarto crash dengan `Module not found ... yaml-intelligence-resources.json`**
— instalasi Quarto kamu tidak lengkap (ekstraksi terhenti, beberapa file tidak
pernah tertulis). Ini bukan masalah proyek. Cara paling aman: unduh ulang dari
<https://quarto.org/docs/get-started/> atau, di macOS:

```bash
brew install --cask quarto          # kalau sebelumnya lewat brew
# atau unduh .pkg dari quarto.org lalu install ulang
```

**Catatan untuk proyek ini:** mesin tempat proyek ini dibangun mengalami
kerusakan itu — 107 file hilang (termasuk `preview/quarto-preview.js`, jadi
`quarto preview` juga gagal). Sudah diperbaiki dengan memulihkan file yang
hilang dari arsip 1.9.37 resmi, memverifikasi `differ=0` terhadap instalasi
(artinya versinya identik, hanya ada file yang belum tertulis), lalu
`quarto render` dan `quarto preview` diuji ulang dan berjalan bersih.

## Deploy

Situs ini di-deploy ke **GitHub Pages** dan disajikan di
<https://stats.fajardwnugroho.com>.

### Cara kerjanya

`.github/workflows/publish.yml` berjalan setiap push ke `main`: menyiapkan
Quarto + R, meng-install paket, `quarto render`, lalu mengunggah `_site/`
sebagai artifact GitHub Pages. Tidak ada output yang di-commit.

`freeze: auto` di `_quarto.yml` menyimpan hasil komputasi ke `_freeze/`
(**di-commit**). Render ulang hanya mengeksekusi dokumen yang berubah, jadi
build CI tetap cepat. Kalau suatu saat kamu mengubah isi chunk R, kosongkan
`_freeze/` untuk memaksa eksekusi ulang — atau biarkan `freeze: auto` yang
mendeteksi sendiri lewat hash sumber.

### Update konten

```bash
# edit .qmd
git add -A
git commit -m "S-F2: bab distribusi"
git push
```

Workflow akan segera jalan. Pantau dengan `gh run watch`.

Deploy ulang tanpa perubahan commit (misalnya setelah memperbaiki setting repo):
Actions → *Publish site* → *Run workflow* (`gh workflow run publish.yml`).

### DNS (Hostinger)

`fajardwnugroho.com` dikelola lewat nameserver Hostinger. Yang dibutuhkan hanya
satu record, di hPanel → Domains → DNS / Nameservers → DNS Records:

| Type | Name | Target | TTL |
|---|---|---|---|
| CNAME | `stats` | `fajardwnugroho.github.io` | 3600 |

Apex `fajardwnugroho.com` tetap menunjuk Vercel dan tidak perlu diubah.

`CNAME` di root proyek berisi `stats.fajardwnugroho.com`; Quarto menyalinnya ke
`_site/` sebagai site resource. Tanpa file itu, custom domain di GitHub Pages
akan ter-reset setiap deploy.

Setelah DNS terverifikasi, HTTPS ditegakkan lewat pengaturan Pages
(*Enforce HTTPS*). Sertifikat diterbitkan otomatis oleh GitHub.

### Kalau pindah host

Quarto mendukung provider lain. Untuk Connect Cloud, perhatikan bahwa
**custom domain hanya tersedia di plan Enhanced ke atas** — plan Free hanya
memberi URL `*.share.connect.posit.cloud`. Alternatif gratis dengan custom
domain: Netlify atau Cloudflare Pages.

### Sebelum push: checklist

- [ ] `quarto render` bersih tanpa warning
- [ ] Semua widget tampil saat dibuka dari `_site/` lewat HTTP server lokal
      (`python3 -m http.server` di folder `_site`)
- [ ] Link internal tidak ada yang 404 (klik navbar + sidebar)
- [ ] Belum ada sesi berikutnya ditambahkan ke navbar sebelum halamannya ada

## Menambah sesi berikutnya

Struktur ini sengaja disiapkan supaya sesi baru tidak butuh refactor:

1. Buat `sessions/s-f2-distribusi.qmd` dengan front matter:

   ```yaml
   ---
   title: "S-F2 · Distribusi & Sampling"
   subtitle: "Foundational · 90 menit"
   sidebar: seri
   ---
   ```

2. Tambahkan ke sidebar di `_quarto.yml`, di bawah `section: "Fondasi (F)"`:

   ```yaml
   - sessions/s-f2-distribusi.qmd
   ```

3. Pindahkan entri "Segera" yang sesuai di navbar `right` → jadikan link
   biasa di `left`.
4. Update tabel roadmap di `index.qmd`.

Tidak ada yang perlu diubah di format, tema, atau struktur folder.

## Komentar (opsional)

Slot Giscus sudah disiapkan di `assets/giscus.html` tapi **tidak aktif
secara default**. Selama tidak diaktifkan, situs berjalan normal tanpa
kotak komentar.

### Mengaktifkan Giscus

1. Kunjungi <https://giscus.app>, isi repo GitHub publik kamu, pilih kategori
   diskusi, lalu salin snippet `<script>` yang dihasilkan.
2. Ganti isi `<div id="giscus-slot">` di `assets/giscus.html` dengan snippet
   tersebut.
3. Di `_quarto.yml`, pada bagian `format.html`, hapus tanda `#` di depan
   baris `# include-after-body: assets/giscus.html`.
4. `quarto render`.

Untuk Utterances, caranya sama — ganti script-nya saja. Kalau tidak butuh
komentar, biarkan semuanya apa adanya; tidak ada yang rusak.

## Lisensi

Kode dan materi: bebas dipakai untuk pembelajaran. Dataset `tips` berlisensi
CC0 (lihat [`data/README.md`](data/README.md)).