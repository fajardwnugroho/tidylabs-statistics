# === FILE: data/README.md ===
# Dataset: Restaurant Tipping Data (`tips.csv`)

Dataset kecil yang dipakai di seluruh materi S-F1. Tidak ada data pribadi, tidak
ada data sensitif — semua barisnya adalah catatan transaksi restoran yang sudah
dianonimkan sejak awal publikasi.

## Ringkasan cepat

| Item | Nilai |
|---|---|
| Nama | Restaurant Tipping Data ("tips") |
| Baris | 244 |
| Kolom | 7 |
| Format berkas | CSV, header baris pertama, tanpa index |
| Penggunaan di sesi ini | S-F1 · Statistik Deskriptif |

Karena hanya 244 baris, dataset ini cukup untuk dibuka di memori. Tidak perlu
database atau sampling — semua hitungan di sesi ini jalan di laptop biasa dalam
hitungan milidetik.

## Kolom

| Kolom | Tipe | Satuan / nilai | Catatan |
|---|---|---|---|
| `total_bill` | numerik kontinu | USD | Nilai tagihan satu meja (makanan + minuman, belum termasuk tip) |
| `tip` | numerik kontinu | USD | Tip yang diberikan untuk transaksi tersebut |
| `sex` | kategorikal (2 level) | `Female`, `Male` | Jenis kelamin pemesan/pembayar yang tercatat |
| `smoker` | kategorikal (2 level) | `No`, `Yes` | Apakah meja berada di area merokok |
| `day` | kategorikal (4 level) | `Thur`, `Fri`, `Sat`, `Sun` | Hari transaksi |
| `time` | kategorikal (2 level) | `Lunch`, `Dinner` | Sesi makan |
| `size` | integer (1–6) | jumlah orang | Ukuran rombongan di meja |

Catatan penting yang akan kita pakai di sesi: `day`, `time`, `sex`, dan `smoker`
dibaca R sebagai `character`, bukan `factor`. Itu bukan bug — untuk tabel
frekuensi dan `count()` hasilnya sama. Konversi ke factor baru relevan kalau
kamu butuh urutan level yang eksplisit (misalnya `Thur < Fri < Sat < Sun`).

`size` adalah integer, tapi secara statistik ia lebih jujur diperlakukan sebagai
variabel **diskret/ordinal**, bukan kontinu. Mean `size` = 2.57 "orang" secara
teknis benar tapi tidak informatif; median dan tabel frekuensi lebih masuk akal.

## Sumber

Dataset ini berasal dari buku *Practical Data Analysis: Case Studies in Business
Statistics* (Bryant & Smith, 1995), lalu dipopulerkan lewat pustaka Python
`seaborn` sebagai dataset contoh bawaan.

- Halaman Kaggle: <https://www.kaggle.com/datasets/ranjeetjain3/seaborn-tips-dataset>
- Mirror di repo `seaborn-data` (yang dipakai untuk mengambil berkas di folder ini):
  <https://raw.githubusercontent.com/mwaskom/seaborn-data/master/tips.csv>

## Lisensi

Berkas di folder ini diambil dari mirror `seaborn-data`. Halaman Kaggle untuk
dataset ini menandainya sebagai **CC0: Public Domain**. Sebelum memakai ulang
untuk keperluan komersial (misalnya distribusi ulang dalam produk berbayar),
verifikasi ulang status lisensinya di halaman Kaggle di atas — labeling lisensi
di mirror pihak ketiga bisa berubah.

Untuk keperluan materi pembelajaran seperti sesi ini, tidak ada masalah.

## Cara unduh ulang

Kalau berkas ini hilang atau ingin dipastikan identik, jalankan dari root proyek:

```bash
curl -sSL -o data/tips.csv \
  https://raw.githubusercontent.com/mwaskom/seaborn-data/master/tips.csv
```

Cek integritas cepat setelah unduh:

```bash
wc -l data/tips.csv     # harus 245 (244 data + 1 header)
head -2 data/tips.csv
```

Atau dari R:

```r
readr::read_csv("https://raw.githubusercontent.com/mwaskom/seaborn-data/master/tips.csv")
```

## Kalau mau pakai versi Kaggle langsung

Kaggle mewajibkan login untuk unduh, jadi tidak bisa di-`curl` langsung. Kalau
kamu memang perlu versi asli dari Kaggle:

1. Unduh `tips.csv` dari halaman Kaggle di atas.
2. Timpa `data/tips.csv` di proyek ini.
3. Render ulang sesi ini — angka di narasi dihitung ulang otomatis saat render,
   tapi komentar output yang di-*hard-code* mungkin bergeser sedikit kalau
   versinya berbeda. Bandingkan dengan `summary(tips)` sebelum mengubah narasi.
---

# Dataset kedua: `tips_messy.csv`

**Bukan untuk analisis nyata.** File ini sengaja dirusak untuk latihan
pembersihan di bab 01.2.

## Isinya

Delapan jenis kerusakan, semuanya **reversibel** — artinya file ini bisa
dibersihkan kembali menjadi `tips.csv`:

| # | Kerusakan | Bentuk konkret |
|---|---|---|
| 1 | Baris ringkasan Excel | `TOTAL,4827.77,...` dan `AVERAGE,19.79,...` di akhir file |
| 2 | Baris kosong | 2 baris kosong di tengah |
| 3 | Duplikat | 3 baris digandakan (satu duplikat asli dari `tips.csv` tetap ada) |
| 4 | Tipe salah | `total_bill` dan `tip` bertipe teks: `"$16.99"` |
| 5 | Kategori kotor | `day` punya 12 penulisan untuk 4 hari (`Sat`, `sat`, `SAT`) |
| 6 | Spasi liar | `sex` dan `smoker` punya leading/trailing space |
| 7 | Nilai mustahil | `size = 0` dan `size = 99` |
| 8 | Pelanggaran logika | 2 baris dengan `tip > total_bill` (nilai tertukar) |

255 baris, 7 kolom. Setelah dibersihkan dengan benar: **243 baris**.

Kenapa 243 dan bukan 244? Karena `tips.csv` sendiri berisi satu duplikat
persis (ditemukan di bab 01.1). `tips.csv` = 244 baris = 243 transaksi unik.

## Yang TIDAK dirusak

Tidak ada nilai yang dihilangkan atau diganti menjadi `NA`. Ini keputusan
sadar: missing value **tidak reversibel** — sekali hilang, informasinya tidak
bisa dipulihkan. Dataset ini hanya memuat kerusakan yang bisa diperbaiki,
sehingga pembaca bisa membuktikan hasil bersihnya identik dengan referensi.

## Regenerate

```bash
Rscript R/99-generate-messy.R
```

Skrip itu membuat ulang file ini secara deterministik (`set.seed`) dan
**memverifikasi reversibilitasnya sendiri**. Kalau verifikasi gagal, skrip
berhenti dengan error — jadi file yang di-commit selalu bisa dibersihkan
kembali.

## Cara membersihkan (jawaban bab 01.2)

```r
library(tidyverse)

bersih <- read_csv("data/tips_messy.csv", show_col_types = FALSE) |>
  # 1. buang baris kosong
  filter(if_any(everything(), ~ !is.na(.x))) |>
  # 2. parse kolom teks menjadi angka
  mutate(
    total_bill = suppressWarnings(parse_number(total_bill)),
    tip        = suppressWarnings(parse_number(tip))
  ) |>
  # 3. buang baris TOTAL/AVERAGE
  filter(!is.na(total_bill), !is.na(tip), !is.na(size)) |>
  # 4. tukar kembali tip/total_bill yang tertukar
  mutate(.tb = if_else(tip > total_bill, tip, total_bill),
         tip = if_else(tip > total_bill, total_bill, tip),
         total_bill = .tb) |>
  select(-.tb) |>
  # 5. buang nilai mustahil
  filter(size >= 1, size <= 6, total_bill > 0) |>
  # 6. normalisasi DULU, baru distinct
  mutate(day    = str_to_title(str_trim(day)),
         sex    = str_trim(sex),
         smoker = str_trim(smoker)) |>
  distinct()

nrow(bersih)   # 243
```

---

# Dataset ketiga: `penguins.csv`

Dataset **Palmer Penguins** untuk bab eksplorasi (`01.3 · Beyond the Average`).

| Item | Nilai |
|---|---|
| Baris | 344 |
| Kolom | 8 |
| Lengkap untuk `bill_length_mm` + `body_mass_g` | 342 |
| Spesies | Adelie 151 · Chinstrap 68 · Gentoo 123 |

Kolom: `species`, `island`, `bill_length_mm`, `bill_depth_mm`, `flipper_length_mm`,
`body_mass_g`, `sex`, `year`. Satu baris = satu penguin dewasa yang diukur.
Dua baris tidak punya pasangan panjang paruh dan massa tubuh yang lengkap.

Sumber: Palmer Station Antarctica LTER, dipopulerkan lewat paket R `palmerpenguins`.
Lisensi data: CC0. Berkas di sini dibaca langsung sebagai CSV, bukan lewat paket,
supaya build tidak menambah dependensi dan sandbox `{webr}` tetap ringan.

Verifikasi cepat:

```bash
wc -l data/penguins.csv          # 345 (344 data + header)
Rscript -e 'd <- read.csv("data/penguins.csv"); sum(!is.na(d$bill_length_mm) & !is.na(d$body_mass_g))'  # 342
```
