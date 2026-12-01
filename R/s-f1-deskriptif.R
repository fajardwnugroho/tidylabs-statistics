# === FILE: R/s-f1-deskriptif.R ===
#
# S-F1 · Statistik Deskriptif
# Script bersih berisi semua kode statistik yang dipakai di
# sessions/s-f1-deskriptif.qmd. Jalankan dari root proyek:
#
#   source("R/s-f1-deskriptif.R")
#
# atau buka di Positron/RStudio dan jalankan baris per baris.
#
# Semua angka yang tercetak di sini identik dengan yang ada di materi.
# Kalau berbeda, kemungkinan besar kamu menjalankannya dari working
# directory yang salah (lihat catatan di Langkah 0).

# ---- 0. Setup ---------------------------------------------------------------

library(tidyverse)
library(plotly)
library(DT)

# Path relatif ke ROOT PROYEK, bukan ke folder R/.
tips <- read_csv("data/tips.csv", show_col_types = FALSE)


# ---- 1. Kenali data ---------------------------------------------------------

glimpse(tips)
# Rows: 244
# Columns: 7
# $ total_bill <dbl> 16.99, 10.34, 21.01, 23.68, ...
# $ tip        <dbl> 1.01, 1.66, 3.50, 3.31, ...
# $ sex        <chr> "Female", "Male", "Male", "Male", ...
# $ smoker     <chr> "No", "No", "No", "No", ...
# $ day        <chr> "Sun", "Sun", "Sun", "Sun", ...
# $ time       <chr> "Dinner", "Dinner", "Dinner", ...
# $ size       <int> 2, 3, 3, 2, 4, ...

summary(tips$total_bill)
#    Min. 1st Qu.  Median    Mean 3rd Qu.    Max.
#    3.07   13.35   17.80   19.79   24.13   50.81

# Tidak ada missing value
colSums(is.na(tips))
# total_bill        tip        sex     smoker        day       time       size
#          0          0          0          0          0          0          0


# ---- 2. Ukuran posisi: mean, median, skewness -------------------------------

mean(tips$total_bill)                     # 19.785943
median(tips$total_bill)                   # 17.795
mean(tips$total_bill) - median(tips$total_bill)   # 1.990943

# Heuristik Pearson untuk skewness
skew_heur <- 3 * (mean(tips$total_bill) - median(tips$total_bill)) /
  sd(tips$total_bill)
skew_heur                                 # 0.6709224

# Skewness sesungguhnya (momen ketiga) untuk pembanding
skew_moment <- function(x) {
  n <- length(x)
  m <- mean(x)
  s <- sd(x)
  sum((x - m)^3) / n / s^3
}
skew_moment(tips$total_bill)              # 1.119318
skew_moment(tips$tip)                     # 1.447482


# ---- 3. Ukuran sebaran: variance, SD, IQR -----------------------------------

var(tips$total_bill)                      # 79.252939  (satuan: dolar kuadrat)
sd(tips$total_bill)                       # 8.902412
IQR(tips$total_bill)                      # 10.78

quantile(tips$total_bill, c(0.25, 0.5, 0.75))
#    25%    50%    75%
# 13.3475 17.7950 24.1275

# Ringkasan sebaran untuk beberapa kolom sekaligus
tips |>
  summarise(
    across(
      c(total_bill, tip),
      list(
        mean   = mean,
        median = median,
        sd     = sd,
        iqr    = IQR
      ),
      .names = "{.col}_{.fn}"
    )
  )
#   total_bill_mean total_bill_median total_bill_sd total_bill_iqr
# 1        19.78594            17.795      8.902412          10.78
#   tip_mean tip_median   tip_sd tip_iqr
# 1 2.998279        2.9 1.383638  1.5625


# ---- 4. Visual: histogram + mean/median -------------------------------------

p_hist_statis <- ggplot(tips, aes(x = total_bill)) +
  geom_histogram(binwidth = 3, fill = "grey80", color = "white") +
  geom_vline(aes(xintercept = mean(total_bill), color = "Mean"),
             linewidth = 1, linetype = "dashed") +
  geom_vline(aes(xintercept = median(total_bill), color = "Median"),
             linewidth = 1) +
  scale_color_manual(values = c(Mean = "#1F6F8B", Median = "#D97706"),
                     name = NULL) +
  labs(x = "Total bill (USD)", y = "Jumlah transaksi") +
  theme_minimal(base_size = 12) +
  theme(legend.position = "top")

print(p_hist_statis)


# ---- 5. Visual: boxplot per hari --------------------------------------------

tips_day_fct <- tips |>
  mutate(day = factor(day, levels = c("Thur", "Fri", "Sat", "Sun")))

p_box_day <- tips_day_fct |>
  plot_ly(
    x = ~day, y = ~total_bill, type = "box",
    color = ~day, colors = "Set2",
    boxpoints = "suspectedoutliers",
    hovertemplate = "<b>%{x}</b><br>Nilai: $%{y:.2f}<extra></extra>"
  ) |>
  layout(
    showlegend = FALSE,
    xaxis = list(title = ""),
    yaxis = list(title = "Total bill (USD)"),
    hovermode = "closest"
  )

print(p_box_day)


# ---- 6. Deteksi outlier: Tukey fences vs z-score ----------------------------

q1  <- quantile(tips$total_bill, 0.25)    # 13.3475
q3  <- quantile(tips$total_bill, 0.75)    # 24.1275
iqr <- IQR(tips$total_bill)               # 10.78

batas_bawah <- q1 - 1.5 * iqr             # -2.8225
batas_atas  <- q3 + 1.5 * iqr             # 40.2975

outlier_tukey <- tips |>
  filter(total_bill < batas_bawah | total_bill > batas_atas) |>
  arrange(desc(total_bill)) |>
  select(total_bill, tip, day, time, size)

outlier_tukey
#   total_bill   tip day  time   size
# 1      50.81 10.00 Sat  Dinner     3
# 2      48.33  9.00 Sat  Dinner     4
# 3      48.27  3.00 Sat  Dinner     4
# 4      48.17  5.00 Sat  Dinner     4
# 5      45.35  3.50 Sun  Dinner     3
# 6      44.30  6.50 Sat  Dinner     4
# 7      43.11  5.00 Sat  Dinner     4
# 8      41.19  5.00 Thur Lunch      5
# 9      40.55  7.00 Sun  Dinner     2

# Z-score
z <- (tips$total_bill - mean(tips$total_bill)) / sd(tips$total_bill)

sum(abs(z) > 3)                           # 4
sum(abs(z) > 2)                           # 14
max(z)                                    # 3.484905


# ---- 7. Data kategorikal: tabel frekuensi ----------------------------------

table(tips$day)
#  Fri  Sat  Sun Thur
#   19   87   76   62

prop.table(table(tips$time))
#    Dinner     Lunch
# 0.7213115 0.2786885

# Versi tidy — bentuk yang dipakai di laporan
tips |>
  count(day) |>
  mutate(pct = round(100 * n / sum(n), 1)) |>
  arrange(desc(n))
#   day      n   pct
# 1 Sat     87  35.7
# 2 Sun     76  31.1
# 3 Thur    62  25.4
# 4 Fri     19   7.8

# Frekuensi silang: time x day
tips |>
  count(time, day) |>
  pivot_wider(names_from = day, values_from = n, values_fill = 0)
#   time     Fri   Sat   Sun  Thur
# 1 Dinner    12    87    76     1
# 2 Lunch      7     0     0    61


# ---- 8. Case end-to-end: ringkasan dan bootstrap ----------------------------

ringkasan <- tips |>
  summarise(
    n           = n(),
    mean_bill   = mean(total_bill),
    median_bill = median(total_bill),
    q1_bill     = quantile(total_bill, 0.25),
    q3_bill     = quantile(total_bill, 0.75),
    iqr_bill    = IQR(total_bill),
    sd_bill     = sd(total_bill)
  )

ringkasan
#    n mean_bill median_bill q1_bill q3_bill iqr_bill  sd_bill
# 1 244  19.78594       17.795 13.3475 24.1275    10.78 8.902412

# Per hari, lengkap dengan n
ringkasan_hari <- tips |>
  group_by(day) |>
  summarise(
    n      = n(),
    q1     = quantile(total_bill, 0.25),
    median = median(total_bill),
    q3     = quantile(total_bill, 0.75),
    iqr    = IQR(total_bill),
    .groups = "drop"
  ) |>
  arrange(desc(median))

ringkasan_hari
#   day      n    q1 median    q3   iqr
# 1 Sun     76 14.99  19.63 25.60 10.61
# 2 Sat     87 13.91  18.24 24.74 10.84
# 3 Thur    62 12.44  16.20 20.16  7.71
# 4 Fri     19 12.10  15.38 21.75  9.66

# Apakah selisih Sun vs Sat kokoh?
set.seed(4821)

sun <- tips$total_bill[tips$day == "Sun"]
sat <- tips$total_bill[tips$day == "Sat"]

selisih_boot <- replicate(2000, {
  median(sample(sun, replace = TRUE)) - median(sample(sat, replace = TRUE))
})

median(sun) - median(sat)                        # 1.39
quantile(selisih_boot, c(0.025, 0.975))
#      2.5%     97.5%
# -2.161094  4.449783
mean(selisih_boot <= 0)                          # 0.264
# -> CI mencakup nol: selisih tidak cukup kokoh untuk diklaim.


# ---- 9. Tabel frekuensi interaktif (DT) ------------------------------------

tabel_dt <- tips |>
  count(day, time, name = "jumlah") |>
  mutate(persen = round(100 * jumlah / sum(jumlah), 1)) |>
  arrange(desc(jumlah)) |>
  datatable(
    caption = "Frekuensi transaksi per hari & sesi makan (n = 244)",
    rownames = FALSE,
    options = list(pageLength = 8, dom = "tp", ordering = TRUE)
  ) |>
  formatRound("persen", digits = 1)

print(tabel_dt)


# ---- 10. Jawaban latihan ---------------------------------------------------

# Soal 1: skewness tip
3 * (mean(tips$tip) - median(tips$tip)) / sd(tips$tip)   # 0.213
# Heuristik bilang lebih simetris dari total_bill, padahal momen ketiga
# tip (1.45) > total_bill (1.12). Heuristik gagal pada ekor ekstrem.

# Soal 2: IQR tip per smoker
tips |>
  group_by(smoker) |>
  summarise(
    n      = n(),
    q1     = quantile(tip, 0.25),
    median = median(tip),
    q3     = quantile(tip, 0.75),
    iqr    = IQR(tip),
    .groups = "drop"
  )
#   smoker     n    q1 median    q3   iqr
# 1 No       151  2.00   2.74  3.50  1.50
# 2 Yes       93  2.00   3.00  3.68  1.68
# Selisih median $0.26 jauh di dalam IQR -> tidak layak dilaporkan.

# Soal 3: outlier tip dengan Tukey fences
qt1 <- quantile(tips$tip, 0.25)     # 2.0000
qt3 <- quantile(tips$tip, 0.75)     # 3.5625
iqt <- IQR(tips$tip)                # 1.5625
c(bawah = qt1 - 1.5 * iqt, atas = qt3 + 1.5 * iqt)
# bawah  atas
# -0.34375  5.90625

sum(tips$tip < qt1 - 1.5 * iqt | tips$tip > qt3 + 1.5 * iqt)   # 9

# Soal 4: lunch vs dinner
tips |>
  group_by(time) |>
  summarise(
    n      = n(),
    q1     = quantile(total_bill, 0.25),
    median = median(total_bill),
    q3     = quantile(total_bill, 0.75),
    iqr    = IQR(total_bill),
    .groups = "drop"
  )
#   time       n    q1 median    q3   iqr
# 1 Dinner   176 14.40  18.40 25.30 10.80
# 2 Lunch     68 12.20  16.00 19.50  7.30

# Keterbatasan: lunch hanya di Thur & Fri, dinner tersebar 4 hari.
tips |>
  filter(day == "Thur") |>
  group_by(time) |>
  summarise(n = n(), median = median(total_bill), .groups = "drop")
#   time       n median
# 1 Dinner     1  18.78   <- n terlalu kecil
# 2 Lunch     61  16.00

# Soal 5: size dan belanja per orang
tips |>
  count(size) |>
  mutate(pct = round(100 * n / sum(n), 1))
#   size   n   pct
# 1    1   4   1.6
# 2    2 156  63.9
# 3    3  38  15.6
# 4    4  37  15.2
# 5    5   5   2.0
# 6    6   4   1.6

tips |>
  mutate(per_orang = total_bill / size) |>
  group_by(size) |>
  summarise(
    n            = n(),
    median_bill  = median(total_bill),
    median_orang = median(per_orang),
    .groups = "drop"
  )
#   size     n median_bill median_orang
# 1    1     4        7.92         7.92
# 2    2   156       15.37         7.69
# 3    3    38       20.37         6.79
# 4    4    37       25.89         6.47
# 5    5     5       29.85         5.97
# 6    6     4       32.05         5.34
# Belanja per orang turun seiring ukuran meja -> diskon volume alami.

# Soal 6: tabel ringkasan "jujur"
tibble(
  kolom  = c("total_bill", "tip"),
  n      = nrow(tips),
  median = c(median(tips$total_bill), median(tips$tip)),
  q1     = c(quantile(tips$total_bill, .25), quantile(tips$tip, .25)),
  q3     = c(quantile(tips$total_bill, .75), quantile(tips$tip, .75)),
  iqr    = c(IQR(tips$total_bill), IQR(tips$tip)),
  mean   = c(mean(tips$total_bill), mean(tips$tip)),
  sd     = c(sd(tips$total_bill), sd(tips$tip))
) |>
  mutate(across(-kolom, \(x) round(x, 2)))

lapply(c("sex", "smoker", "day", "time"), \(k) {
  tips |> count(.data[[k]]) |> rename(nilai = !!k) |> mutate(variabel = k, .before = 1)
}) |>
  bind_rows()
#   variabel <nilai>  n
# 1 sex      Female  87
# 2 sex      Male   157
# 3 smoker   No     151
# 4 smoker   Yes     93
# 5 day      Fri     19
# 6 day      Sat     87
# 7 day      Sun     76
# 8 day      Thur    62
# 9 time     Dinner 176
# 10 time    Lunch   68