# === FILE: R/01-analytical-mindset.R ===
# Kode pendamping bab 01.1 — "Membaca Angka yang Tidak Boleh Dipercaya".
# Urutannya mengikuti alur bab: Validate → Explore → Memo.
# Jalankan dari root proyek: source("R/01-analytical-mindset.R")

library(tidyverse)
library(plotly)

tips <- read_csv("data/tips.csv", show_col_types = FALSE)


# ---- Tahap 3: VALIDATE --------------------------------------------------
# Sebelum percaya angka apa pun, periksa apakah data layak dihitung.

colSums(is.na(tips))          # 0 di semua kolom
sum(duplicated(tips))         # 1 baris ganda

# 243 transaksi unik dari 244 baris. Kesimpulan statistik tidak berubah,
# tapi angka yang dilaporkan berubah.
nrow(tips)                    # 244
nrow(distinct(tips))          # 243


# ---- Tahap 4: EXPLORE — posisi ------------------------------------------
# Mean ditarik outlier; median tidak.

mean(tips$total_bill)         # 19.78594
median(tips$total_bill)       # 17.795

# Heuristik skew: 3*(mean-median)/sd. 0.67 = skew sedang.
3 * (mean(tips$total_bill) - median(tips$total_bill)) / sd(tips$total_bill)


# ---- Tahap 4: EXPLORE — sebaran -----------------------------------------
# SD tercemar outlier; IQR tidak.

var(tips$total_bill)          # 79.25  (dollar^2, tidak pernah dilaporkan)
sd(tips$total_bill)           # 8.90
quantile(tips$total_bill, c(0.25, 0.50, 0.75))
IQR(tips$total_bill)          # 10.78


# ---- Tahap 6: VALIDATE HASIL — dua aturan outlier -----------------------
# Tukey fences memakai kuartil (robust); z-score memakai mean & SD (tercemar).

q1  <- quantile(tips$total_bill, 0.25)
q3  <- quantile(tips$total_bill, 0.75)
iqr <- q3 - q1

batas_bawah <- q1 - 1.5 * iqr   # -2.82
batas_atas  <- q3 + 1.5 * iqr   # 40.30

tips |> filter(total_bill > batas_atas) |> arrange(desc(total_bill))
# 9 baris, dari 40.55 sampai 50.81

z <- (tips$total_bill - mean(tips$total_bill)) / sd(tips$total_bill)
sum(abs(z) > 3)                 # hanya 4

# Profil outlier: bukan error data, tapi segmen pelanggan.
tips |>
  filter(total_bill > batas_atas) |>
  count(time, day) |>
  arrange(desc(n))
# Dinner Sat 4, Dinner Sun 3, Lunch Thur 2


# ---- Visual: histogram dengan mean & median -----------------------------
# Arah ekornya adalah pelajarannya, bukan tinggi batangnya.

p_hist <- ggplot(
  tips,
  aes(x = total_bill,
      text = paste0("Rentang: $", round(after_stat(xmin), 0),
                    " sampai $", round(after_stat(xmax), 0),
                    "<br>Jumlah: ", after_stat(count), " transaksi"))
) +
  geom_histogram(binwidth = 3, fill = "grey78", color = "white") +
  geom_vline(xintercept = mean(tips$total_bill), color = "#1F6F8B",
             linetype = "dashed", linewidth = 1) +
  geom_vline(xintercept = median(tips$total_bill), color = "#D97706",
             linewidth = 1) +
  labs(x = "Total bill (USD)", y = "Jumlah transaksi") +
  theme_minimal(base_size = 12)

ggplotly(p_hist, tooltip = "text")


# ---- Visual: boxplot per hari -------------------------------------------
# Titik merah = outlier menurut Tukey 1.5 x IQR.

p_box <- ggplot(
  tips,
  aes(x = day, y = total_bill,
      text = paste0("$", total_bill, "<br>", day, " · ", time,
                    "<br>", size, " orang"))
) +
  geom_boxplot(fill = "grey92", color = "#34495e", outlier.shape = 16,
               outlier.size = 2, outlier.color = "#C0392B", width = 0.6) +
  labs(x = NULL, y = "Total bill (USD)") +
  theme_minimal(base_size = 12)

ggplotly(p_box, tooltip = "text")


# ---- Latihan: jawaban cepat ---------------------------------------------
# Soal 1 — tip vs total_bill, mana lebih skewed?
tibble(
  kolom  = c("total_bill", "tip"),
  mean   = c(mean(tips$total_bill), mean(tips$tip)),
  median = c(median(tips$total_bill), median(tips$tip)),
  sd     = c(sd(tips$total_bill), sd(tips$tip))
) |>
  mutate(skew = round(3 * (mean - median) / sd, 3))
# total_bill 0.67 (sedang), tip 0.21 (ringan)

# Soal 3 — Tukey vs z-score pada tip
qt3 <- quantile(tips$tip, 0.75)
qi  <- IQR(tips$tip)
zt  <- (tips$tip - mean(tips$tip)) / sd(tips$tip)

c(tukey = sum(tips$tip > qt3 + 1.5 * qi),   # 9
  zscore = sum(abs(zt) > 3))                # 3

# Soal 4 — hari tersibuk, dipisah lunch/dinner
tips |>
  count(day, time) |>
  pivot_wider(names_from = time, values_from = n, values_fill = 0)