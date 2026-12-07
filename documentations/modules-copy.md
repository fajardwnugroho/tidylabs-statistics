# Modul Peta Belajar — Copy Review

Sumber: `content/library.json` → di-generate ke `content/roadmaps/data-analytics.json`.

Edit teks di kolom **Usulan** lalu kirim balik file ini; saya map ke `library.json` tanpa mengubah struktur.

Status hanya: `published` · `dev` · `planned`.

## Ringkasan modul

| # | ID | Slug | Title | Subtitle | Status | Stage |
|---|---|---|---|---|---|---|
| 1 | `ms-1` | `analytical-mindset` | Analytical Mindset | Cara berpikir & membaca kode | published | Fondasi |
| 2 | `ms-2` | `understanding-data` | Understanding Data | Grain, tipe & provenance | published | Fondasi |
| 3 | `ms-3` | `data-cleaning` | Data Cleaning & Preparation | Pembersihan yang bisa dibuktikan | published | Siapkan & Jelajah |
| 4 | `ms-4` | `exploratory-analysis` | Exploratory Data Analysis | Sebaran, kelompok & outlier | published | Siapkan & Jelajah |
| 5 | `ms-5` | `statistical-reasoning` | Statistical Reasoning | Ketidakpastian & signifikansi | planned | Putuskan |
| 6 | `ms-6` | `business-communication` | Business Analytics & Communication | Memo: angka, konteks, keputusan | planned | Putuskan |
| 7 | `ms-7` | `vibe-analytics` | Vibe Analytics | Vibe & agentic analytics | planned | Vibe & Kirim |
| 8 | `ms-8` | `capstone` | Practical Capstone Project | Kasus end-to-end & audit log | planned | Vibe & Kirim |

## Detail per modul

### 1 · ms-1 — Analytical Mindset

- **Slug (URL):** `/learn/analytical-mindset`
- **Subtitle:** Cara berpikir & membaca kode
- **Status:** published  ·  **Stage:** Fondasi
- **Summary:** Frame pertanyaan bisnis dan periksa kode AI sebelum percaya.
- **Objectives (apa yang user dapat):**
  - Merumuskan pertanyaan bisnis yang bisa dijawab
  - Menentukan bukti yang cukup sebelum menganalisis
  - Memeriksa kode AI sebelum mempercayainya
- **Prasyarat:** — (mulai di sini)
- **Lessons:** `r.why-read-code`, `r.anatomy`

### 2 · ms-2 — Understanding Data

- **Slug (URL):** `/learn/understanding-data`
- **Subtitle:** Grain, tipe & provenance
- **Status:** published  ·  **Stage:** Fondasi
- **Summary:** Grain, tipe, dan provenance: apa yang diwakili satu baris.
- **Objectives (apa yang user dapat):**
  - Membaca grain dan tipe kolom
  - Mengenali satuan, kategori, dan nilai hilang
  - Memilih pertanyaan yang sesuai tipe data
- **Prasyarat:** ms-1
- **Lessons:** `r.data-frame`

### 3 · ms-3 — Data Cleaning & Preparation

- **Slug (URL):** `/learn/data-cleaning`
- **Subtitle:** Pembersihan yang bisa dibuktikan
- **Status:** published  ·  **Stage:** Siapkan & Jelajah
- **Summary:** Pipeline pembersihan yang bisa dibuktikan dan dijalankan ulang.
- **Objectives (apa yang user dapat):**
  - Pipeline pembersihan yang bisa dijalankan ulang
  - Menangani duplikat, nilai mustahil, dan pelanggaran logika
  - Membuktikan hasil bersih identik dengan referensi
- **Prasyarat:** ms-2
- **Lessons:** `analysis.ingest-validate`

### 4 · ms-4 — Exploratory Data Analysis

- **Slug (URL):** `/learn/exploratory-analysis`
- **Subtitle:** Sebaran, kelompok & outlier
- **Status:** published  ·  **Stage:** Siapkan & Jelajah
- **Summary:** Sebaran, kelompok, dan outlier — jangan berhenti di rata-rata.
- **Objectives (apa yang user dapat):**
  - Membaca sebaran, spread, dan outlier
  - Membandingkan kelompok, bukan hanya mean
  - Menyebut ketidakpastian dalam temuan
- **Prasyarat:** ms-2, ms-3
- **Lessons:** `analysis.distrust-averages`, `analysis.beyond-average`

### 5 · ms-5 — Statistical Reasoning

- **Slug (URL):** `/learn/statistical-reasoning`
- **Subtitle:** Ketidakpastian & signifikansi
- **Status:** planned  ·  **Stage:** Putuskan
- **Summary:** Ketidakpastian, interval, dan beda signifikansi vs dampak.
- **Objectives (apa yang user dapat):**
  - Menghitung dan menafsirkan interval kepercayaan
  - Membedakan signifikansi statistik dan dampak bisnis
  - Merancang dan membaca A/B test
- **Prasyarat:** ms-4
- **Lessons:** — (belum ada)

### 6 · ms-6 — Business Analytics & Communication

- **Slug (URL):** `/learn/business-communication`
- **Subtitle:** Memo: angka, konteks, keputusan
- **Status:** planned  ·  **Stage:** Putuskan
- **Summary:** Memo yang dibaca: angka, konteks, keputusan.
- **Objectives (apa yang user dapat):**
  - (belum ada)
- **Prasyarat:** ms-4
- **Lessons:** — (belum ada)

### 7 · ms-7 — Vibe Analytics

- **Slug (URL):** `/learn/vibe-analytics`
- **Subtitle:** Vibe & agentic analytics
- **Status:** planned  ·  **Stage:** Vibe & Kirim
- **Summary:** AI sebagai copilot dengan rencana, izin, dan verifikasi.
- **Objectives (apa yang user dapat):**
  - (belum ada)
- **Prasyarat:** ms-6
- **Lessons:** — (belum ada)

### 8 · ms-8 — Practical Capstone Project

- **Slug (URL):** `/learn/capstone`
- **Subtitle:** Kasus end-to-end & audit log
- **Status:** planned  ·  **Stage:** Vibe & Kirim
- **Summary:** Satu kasus end-to-end dengan audit log.
- **Objectives (apa yang user dapat):**
  - (belum ada)
- **Prasyarat:** ms-6, ms-7
- **Lessons:** — (belum ada)

## Cara revisi

1. Ubah teks di tabel dan/atau bagian detail.
2. Untuk ubah status: sebutkan modul + status baru (mis. `ms-5 → dev`).
3. Kirim balik file `.md` ini.

