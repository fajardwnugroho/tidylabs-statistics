# Workflow — Copy Review

Sumber data: `content/workflow.json` (dirender oleh `web/src/components/Workflow.astro`).
Edit teks di kolom **Usulan** lalu kirim balik file ini; saya akan memetakannya ke JSON + render.

## Section header

- **Title:** Workflow analyst
- **Lead:** Tujuh tahap yang sama di setiap modul. Kesalahan paling mahal terjadi di tahap yang dilewati.

## Tahap (title / subtitle / detail)

| # | ID | Title (label di kotak) | Subtitle (baris kecil) | Pertanyaan penentu | Artefak | Kenapa penting | Modul |
|---|---|---|---|---|---|---|---|
| 1 | `frame` | Frame | pertanyaan bisnis | Keputusan apa yang bergantung pada jawaban ini? | Pertanyaan tertulis + definisi metrik | Tanpa keputusan yang jelas, analisis bisa benar tapi tidak berguna. | analytical-mindset |
| 2 | `ingest` | Ingest | tarik data | Satu baris ini mewakili apa? (grain) | Data frame + catatan provenance | Grain salah membuat semua agregasi di atasnya salah. | understanding-data |
| 3 | `validate` | Validate | profil & kepercayaan | Kalau angka ini salah, dari mana asalnya? | Daftar masalah data | Duplikat, nilai mustahil, dan tipe salah lolos kalau tidak diperiksa. | data-cleaning |
| 4 | `explore` | Explore | EDA | Apa yang membantah asumsi saya? | Distribusi, perbandingan grup | Mean tunggal menyembunyikan sebaran dan kelompok. | exploratory-analysis |
| 5 | `choose` | Butuh model? | pilih alat | Butuh model, atau cukup deskriptif? | Keputusan sadar | Model untuk pertanyaan yang cukup dijawab median adalah pemborosan. | statistical-reasoning |
| 6 | `revalidate` | Validate hasil | cek sensitivitas | Kalau 3 baris saya buang, kesimpulan berubah? | Cek sensitivitas | Klaim yang runtuh saat satu baris dibuang bukan temuan. | business-communication |
| 7 | `communicate` | Communicate | memo | Penerima bisa bertindak tanpa buka R? | Memo / dashboard | Analisis benar tapi tidak dipakai = gagal. | business-communication |

> Catatan: Tahap 5 adalah **decision node** (bentuk diamond) dan hanya menampilkan title (subtitle disembunyikan). Title/subtitle step lain tampil normal.

## Detail per tahap (untuk revisi panjang)

### 1 · frame
- **Title:** Frame
- **Subtitle:** pertanyaan bisnis
- **Pertanyaan penentu:** Keputusan apa yang bergantung pada jawaban ini?
- **Artefak:** Pertanyaan tertulis + definisi metrik
- **Kenapa penting:** Tanpa keputusan yang jelas, analisis bisa benar tapi tidak berguna.

### 2 · ingest
- **Title:** Ingest
- **Subtitle:** tarik data
- **Pertanyaan penentu:** Satu baris ini mewakili apa? (grain)
- **Artefak:** Data frame + catatan provenance
- **Kenapa penting:** Grain salah membuat semua agregasi di atasnya salah.

### 3 · validate
- **Title:** Validate
- **Subtitle:** profil & kepercayaan
- **Pertanyaan penentu:** Kalau angka ini salah, dari mana asalnya?
- **Artefak:** Daftar masalah data
- **Kenapa penting:** Duplikat, nilai mustahil, dan tipe salah lolos kalau tidak diperiksa.

### 4 · explore
- **Title:** Explore
- **Subtitle:** EDA
- **Pertanyaan penentu:** Apa yang membantah asumsi saya?
- **Artefak:** Distribusi, perbandingan grup
- **Kenapa penting:** Mean tunggal menyembunyikan sebaran dan kelompok.

### 5 · choose (decision)
- **Title:** Butuh model?
- **Subtitle:** pilih alat *(disembunyikan di diamond)*
- **Pertanyaan penentu:** Butuh model, atau cukup deskriptif?
- **Artefak:** Keputusan sadar
- **Kenapa penting:** Model untuk pertanyaan yang cukup dijawab median adalah pemborosan.

### 6 · revalidate
- **Title:** Validate hasil
- **Subtitle:** cek sensitivitas
- **Pertanyaan penentu:** Kalau 3 baris saya buang, kesimpulan berubah?
- **Artefak:** Cek sensitivitas
- **Kenapa penting:** Klaim yang runtuh saat satu baris dibuang bukan temuan.

### 7 · communicate
- **Title:** Communicate
- **Subtitle:** memo
- **Pertanyaan penentu:** Penerima bisa bertindak tanpa buka R?
- **Artefak:** Memo / dashboard
- **Kenapa penting:** Analisis benar tapi tidak dipakai = gagal.

## Label panah & loop (opsional, untuk referensi)

- Panah utama: berurutan 1 → 7.
- Percabangan: **ya** (5 → 6), **tidak** (5 → 7, garis putus-putus).
- Loop: **grain salah** (3 → 2), **ada anomali** (4 → 3), **asumsi gagal** (6 → 4).

## Cara revisi

1. Ubah teks di tabel dan/atau bagian "Detail per tahap".
2. (Opsional) tambahkan kolom **Usulan** berisi teks baru.
3. Kirim balik file `.md` ini. Saya akan terapkan ke `content/workflow.json` tanpa mengubah bentuk diagram.
