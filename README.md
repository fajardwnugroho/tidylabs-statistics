# === FILE: README.md ===
# Modern Analytics Workflow

> **Direction (2026):** the product is becoming **Tidy Labs** (`tidylabs.id`) — a platform
> around this book (roadmaps, products, services). See `documentations/master-plan.md` and
> `documentations/prompt-design.md`. The Astro platform app lives in `web/`; the Quarto book
> remains the flagship learning content. Some commands below still describe the book build only.

Situs edukasi berbasis Quarto untuk analyst yang bekerja bersama AI: cara
memvalidasi output LLM dengan fundamental statistik, lalu menerjemahkannya
jadi keputusan bisnis.

Delapan Part, urut dari nol sampai bisa mengirim analisis ke stakeholder.
Bab 00.1, 01.1, dan 01.2 sudah lengkap dan siap render; sisanya tampil di
sidebar sebagai placeholder (tidak ada link mati).

## Isi

| Path | Keterangan |
|---|---|
| `_quarto.yml` | Konfigurasi website: navbar, sidebar 8 Part, format HTML, search |
| `index.qmd` | Landing page: hero, kerangka 7 tahap, roadmap 8 Part |
| `sessions/part-0/00-1-kenapa-baca-kode.qmd` | Bab 00.1 — bug diam dalam kode AI |
| `sessions/part-1/01-analytical-mindset.qmd` | Bab 01.1 — konten utama, formula 5-bagian |
| `sessions/part-1/02-ingest-validate.qmd` | Bab 01.2 — ingest & validasi data kotor |
| `sessions/cheatsheets/01-cheatsheet-validation.qmd` | Cheatsheet validasi output AI |
| `R/00-1-kenapa-baca-kode.R` | Script R pendamping bab 00.1 |
| `R/01-analytical-mindset.R` | Script R pendamping bab 01.1 |
| `R/99-generate-messy.R` | Generator deterministik `data/tips_messy.csv` |
| `data/tips.csv` | Restaurant Tipping Data (244 baris) |
| `data/README.md` | Sumber, deskripsi kolom, lisensi |
| `assets/style.scss` | Token + komponen visual: metrik, prompt, ai-raw, verdict, memo, akd |
| `assets/fonts.html` | Pemuat font (Source Serif 4, Source Sans 3, JetBrains Mono) |
| `_filters/komponen.lua` | Filter Pandoc: menambahkan label ke div komponen |
| `_shortcodes/metrik.lua` | Shortcode `{{< metrik >}}` untuk kartu metrik |
| `_extensions/r-wasm/live/` | Extension `quarto-live` v0.2.0 (vendored, bukan dari main) |

Folder `sessions/` dikelompokkan per Part (`part-0/`, `part-1/`, ...) supaya
dengan ~45 bab nanti tetap terbaca. Link dibuat rekursif lewat
`render: "sessions/**/*.qmd"`.

Draft promosi (`marketing/`) sengaja tidak ada di repo ini — filenya disimpan
lokal di luar git.

## Formula tiap bab

Setiap bab mengikuti lima bagian yang sama:

1. **The Business Ask** — pertanyaan stakeholder yang samar.
2. **The AI Copilot** — output mentah LLM yang terlihat benar.
3. **The Fundamental Check** — kenapa output itu menyesatkan.
4. **Manual R Execution** — kode pembuktian, `code-fold: true`.
5. **The Business Memo** — Angka → Konteks → Keputusan.

Setiap bab juga diberi label **tahap workflow** (Frame, Ingest, Validate,
Explore, Pilih alat, Validate hasil, Communicate) supaya keterampilan yang
dilatih jelas.

## Prasyarat

- R 4.2 atau lebih baru
- Quarto 1.4 atau lebih baru (`quarto --version`)
- Paket R:

```r
install.packages(c("tidyverse", "plotly", "DT", "scales"))
```

Sandbox `{webr}` tidak butuh R di mesin pembaca — R-nya diunduh browser dari
CDN saat *Run Code* pertama. Yang dibutuhkan hanya koneksi internet, dan
sabarnya: paket-paket dplyr/readr/ggplot2 baru selesai dimuat setelah 60–150
detik. Setelah itu hasilnya muncul dalam beberapa detik.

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

## Menambah bab berikutnya

Struktur ini sengaja disiapkan supaya bab baru tidak butuh refactor:

1. Buat file di folder Part-nya, misal `sessions/part-1/02-ingest-validate.qmd`,
   dengan front matter:

   ```yaml
   ---
   title: "01.2 · Dari Data Mentah ke Data yang Bisa Dipercaya"
   subtitle: "PART 1 · Ingest & Validation · 90 menit"
   sidebar: seri
   toc: true
   toc-depth: 3
   format:
     html:
       code-fold: true
   ---
   ```

2. Di `_quarto.yml`, ganti entri `text:` yang sesuai di sidebar menjadi path:

   ```yaml
   # sebelum
   - text: "01.2 · Dari Data Mentah ke Data yang Bisa Dipercaya"
   # sesudah
   - sessions/part-1/02-ingest-validate.qmd
   ```

3. Update tabel roadmap di `index.qmd` (status `Segera` → `**Tersedia**`
   dengan tautan).
4. Tambahkan script R pendamping di `R/` kalau bab itu punya kode.

Tidak ada yang perlu diubah di format, tema, atau struktur folder.

### Menambah sandbox R yang bisa dijalankan pembaca

Tiap bab punya satu sel `{webr}` di bagian **Coba sendiri**, tepat sebelum
Bagian 5. Sel ini dijalankan di browser pembaca lewat WebAssembly — tidak ada
server R, dan angka yang keluar harus sama dengan output statis di atasnya.

Tiga hal yang wajib, ketiganya mudah terlupa:

1. **Front matter** memakai `format: live-html`, bukan blok `format: html:`
   per-bab. Blok `format.html` lokal akan menimpa format proyek dan mematikan
   sandbox.
2. **Satu baris di bawah front matter:**

   ```markdown
   {{< include ../../_extensions/r-wasm/live/_knitr.qmd >}}
   ```

3. **Sel `{webr}` dengan `autorun: false`** supaya pembaca yang menekan
   *Run Code*:

   ````markdown
   ```{webr}
   #| autorun: false
   #| label: sandbox-01-2
   library(dplyr)
   library(readr)
   ```
   ````

Paket yang dimuat diatur di `_quarto.yml` → `format.live-html.webr.packages`.
Jangan ganti ke `tidyverse`: meta-paket itu menarik ~90 paket ke browser dan
membuat *Run Code* pertama menunggu menit-menitan.

Data tersedia di sandbox karena **dua** entri terpisah: `resources: [data]` di
level proyek (menyalin ke `_site/`) dan `format.live-html.webr.resources`
(mengunggah ke VFS browser). Tanpa yang kedua, `read_csv("data/tips.csv")`
gagal 404 di browser walau file ada di `_site/`.

Kalau sel memakai `cat(..., "\n")`, **tulis sebagai escape** `\n` di dalam
string. Contoh di bawah salah karena newline-nya jadi literal:

```markdown
cat("baris:", n, "        <- JANGAN
")
```

Newline literal memotong argumen dan `cat()` hanya mencetak sampai baris
pertama. Penyebabnya tidak terlihat di HTML hasil render — yang terlihat hanya
output pendek.

### Definition of done sebuah bab

- [ ] `quarto render` bersih, tanpa warning
- [ ] Kelima bagian formula ada dan berurutan
- [ ] Label tahap workflow tercantum
- [ ] Widget plotly hidup, dengan `fig-alt` + fallback teks
- [ ] Semua chunk `code-fold: true` dan tertutup default
- [ ] Angka di prosa cocok dengan output render terakhir
- [ ] Sandbox `{webr}` menghasilkan angka yang sama dengan output statis
- [ ] Latihan punya hint **dan** solusi, keduanya collapsible
- [ ] Memo memakai format Angka → Konteks → Keputusan
- [ ] Link internal tidak 404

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