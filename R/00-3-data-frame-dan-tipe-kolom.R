# === FILE: R/00-3-data-frame-dan-tipe-kolom.R ===
# Kode pendamping bab 00.3 — "Data Frame: Tabel yang Bisa Ditanya".
# Alur: grain -> tipe kolom -> tipe menentukan pertanyaan -> cara ambil kolom.
# Jalankan dari root proyek: source("R/00-3-data-frame-dan-tipe-kolom.R")

library(tidyverse)

tips <- read_csv("data/tips.csv", show_col_types = FALSE)


# ---- 3.1 Grain: satu baris mewakili apa? --------------------------------

nrow(tips)                                   # 244
sum(tips$size)                               # 627 orang, bukan 244
round(sum(tips$size) / nrow(tips), 2)        # 2.57 orang per meja

c(per_meja  = mean(tips$tip),                # 2.998
  per_orang = sum(tips$tip) / sum(tips$size)) # 1.167

# Jumlah baris selalu diperiksa, bukan diasumsikan:
nrow(tips)                                   # 244
nrow(distinct(tips))                         # 243 — ada satu duplikat


# ---- 3.2 Tiga tipe yang akan kamu temui ---------------------------------

glimpse(tips)          # <dbl> untuk angka, <chr> untuk teks

tibble(
  kolom      = names(tips),
  tipe       = sapply(tips, \(k) class(k)[1]),
  nilai_unik = sapply(tips, n_distinct)
)
# total_bill 229 nilai unik dari 244 -> kontinu
# sex 2, day 4, size 6        -> kategori / diskret


# ---- 3.3 Tipe menentukan pertanyaan yang boleh --------------------------

mean(tips$sex)          # NA + warning: argument is not numeric or logical
summary(tips$day)       # Length/N.unique/Min.nchar — bukan isi kategori
count(tips, day)        # yang kamu butuhkan untuk kolom teks

# size boleh dirata-ratakan, tapi pantaskah?
mean(tips$size)         # 2.57
median(tips$size)       # 2
count(tips, size)       # 156 dari 244 meja isinya tepat 2 orang


# ---- 3.4 Tiga cara mengambil satu kolom ---------------------------------

class(tips$tip)         # "numeric" — vektor, panjang 244
class(tips[["tip"]])    # "numeric" — sama
class(tips["tip"])      # "tbl_df"  — data frame satu kolom

length(tips)            # 7   <- jumlah KOLOM, bukan baris
length(tips$tip)        # 244 <- panjang satu kolom
nrow(tips)              # 244 <- satu-satunya jawaban benar untuk jumlah baris

ncol(tips[-1])          # 6   <- satu indeks = kolom
nrow(tips[-1, ])        # 243 <- ada koma = baris

# Akses dari variabel:
kolom_penting <- c("total_bill", "tip", "size")
sapply(kolom_penting, \(k) round(mean(tips[[k]]), 2))
# tips$k TIDAK bekerja di sini: ia mencari kolom yang benar-benar bernama "k"

# Jebakan: mean() pada tabel, bukan isinya
mean(tips["total_bill"])   # NA + warning

# Partial matching: tibble menolak menebak, data.frame lama menebak
tips$tot                          # NULL + warning
head(as.data.frame(tips)$tot, 3)  # diam-diam mengambil total_bill


# ---- 3.5 character vs factor --------------------------------------------

sort(unique(tips$day))     # "Fri" "Sat" "Sun" "Thur" — urut abjad

hari <- factor(tips$day, levels = c("Thur", "Fri", "Sat", "Sun"))
levels(hari)               # "Thur" "Fri" "Sat" "Sun" — urut hari


# ---- Bagian 4: lima panggilan, urutan tetap ------------------------------

glimpse(tips)
str(tips, give.attr = FALSE)   # baris pertama: spc_tbl_ [244 x 7]
head(tips, 3)

tips |>
  group_by(day) |>
  summarise(
    meja           = n(),
    orang          = sum(size),
    tip_per_meja   = round(mean(tip), 2),
    tip_per_orang  = round(sum(tip) / sum(size), 2)
  )


# ---- Latihan ------------------------------------------------------------

# Soal 1: kolom mana yang bisa dirata-ratakan
tibble(
  kolom     = names(tips),
  rata_rata = round(sapply(tips, \(k) suppressWarnings(mean(k))), 2)
)

# Soal 2: length(tips) = 7
c(panjang_list    = length(tips),
  nrow            = nrow(tips),
  dari_dimensi    = dim(tips)[1],
  dari_satu_kolom = length(tips$tip))

# Soal 3: kenapa mean(tips["tip"]) NA
mean(tips["tip"])    # NA — tabel, bukan vektor
mean(tips[["tip"]])  # 2.998