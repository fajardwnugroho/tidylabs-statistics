# === FILE: R/00-1-kenapa-baca-kode.R ===
# Kode pendamping bab 00.1 — "Kenapa Analyst Perlu Bisa Membaca Kode".
# Isinya empat bug diam yang dibahas di bab, plus kebiasaan `n` sebelum/sesudah.
# Jalankan dari root proyek: source("R/00-1-kenapa-baca-kode.R")

library(tidyverse)

tips <- read_csv("data/tips.csv", show_col_types = FALSE)


# ---- Kasus A: filter yang diam-diam membuang data -----------------------
# `total_bill < 40` bukan membersihkan data kotor; ia membuang 10 transaksi
# nyata (outlier yang dibahas di 01.1).

nrow(tips)                                   # 244
nrow(filter(tips, total_bill < 40))          # 234

c(mean_asli    = mean(tips$total_bill),      # 19.78594
  mean_filter  = mean(tips$total_bill[tips$total_bill < 40]),  # 18.70735
  median_asli  = median(tips$total_bill),    # 17.795
  median_filter = median(tips$total_bill[tips$total_bill < 40])) # 17.385


# ---- Kasus B: rata-rata dari rata-rata ----------------------------------
# mean() atas empat rata-rata hari memberi bobot sama ke setiap hari,
# padahal n-nya berbeda jauh (Fri 19, Sat 87, Sun 76, Thur 62).

per_hari <- tips |>
  group_by(day) |>
  summarise(n = n(), rata = mean(total_bill), .groups = "drop")

per_hari

mean(per_hari$rata)      # 19.17143  <- bukan rata-rata 244 transaksi
mean(tips$total_bill)    # 19.78594  <- yang benar

# Kalau memang harus dari tabel agregat, bobot dengan n:
sum(per_hari$n * per_hari$rata) / sum(per_hari$n)   # 19.78594


# ---- Kasus C: dua definisi "persentase tip" -----------------------------

mean(tips$tip / tips$total_bill) * 100   # 16.08026  "rata-rata per transaksi"
sum(tips$tip) / sum(tips$total_bill) * 100  # 15.15358  "dari total uang masuk"


# ---- Kasus D: distinct() tanpa jejak ------------------------------------

nrow(tips)             # 244
nrow(distinct(tips))   # 243  <- 1 baris duplikat, tanpa catatan


# ---- Kebiasaan: cetak n sebelum dan sesudah -----------------------------

jejak <- function(df_baru, df_lama = tips, label = "transformasi") {
  selisih <- nrow(df_lama) - nrow(df_baru)
  cat(sprintf("%-28s %3d -> %3d baris (hilang %d, %.1f%%)\n",
              label, nrow(df_lama), nrow(df_baru), selisih,
              100 * selisih / nrow(df_lama)))
  df_baru
}

tips |>
  filter(total_bill < 40) |>
  jejak(label = "filter(total_bill < 40)") |>
  distinct() |>
  jejak(label = "  lalu distinct()")


# ---- Versi yang bisa dipertanggungjawabkan ------------------------------
# Dua kolom `n` adalah satu-satunya hal yang membedakan output analyst dari
# output kolega di bab ini.

tips |>
  summarise(
    n          = n(),
    rata_bill  = mean(total_bill),
    persen_tip = sum(tip) / sum(total_bill) * 100
  )


# ---- Latihan ------------------------------------------------------------

# Soal 1: rata-rata dari rata-rata, pada kolom tip
tips |>
  group_by(day) |>
  summarise(rata = mean(tip), .groups = "drop") |>
  pull(rata) |>
  mean()                     # 2.9386
mean(tips$tip)               # 2.9983

# Soal 2: berapa baris yang dibuang tiap filter
sapply(list(
  total_bill_lt40 = \(d) filter(d, total_bill < 40),
  tanpa_fri       = \(d) filter(d, day != "Fri"),
  size_gt2        = \(d) filter(d, size > 2)
), \(f) nrow(tips) - nrow(f(tips)))    # 10, 19, 129

# Soal 3: dua definisi persen tip
c(rata_dari_rasio = mean(tips$tip / tips$total_bill) * 100,   # 16.08
  rasio_dari_total = sum(tips$tip) / sum(tips$total_bill) * 100)  # 15.15