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