# === FILE: R/00-2-anatomi-baris-r.R ===
# Kode pendamping bab 00.2 — "Anatomi Satu Baris R".
# Mengikuti alur bab: baca dengan laporan -> bedah komponen -> tiga kegagalan diam.
# Jalankan dari root proyek: source("R/00-2-anatomi-baris-r.R")

library(tidyverse)

# Working directory HARUS root proyek, karena semua path di seri ini relatif.
getwd()


# ---- Bagian 1: baca DENGAN laporan ---------------------------------------
# Biarkan pesannya muncul sekali. Baca. Baru setelah itu matikan.

tips <- read_csv("data/tips.csv")

# Pesan itu memberi: Rows 244, Columns 7, Delimiter ",", chr (4), dbl (3).
# Empat kolom teks: sex, smoker, day, time. Tiga kolom angka: total_bill, tip, size.


# ---- Komponen: nama, assignment, fungsi, argumen -------------------------

# 1. Nama objek salah ketik -> bukan error, tapi objek baru
tipss <- read_csv("data/tips.csv", show_col_types = FALSE)
exists("tips")    # TRUE
exists("tipss")   # TRUE  <- dua objek, isinya sama, nama berbeda

# 2. Tanda kutip membedakan teks dari nama objek
is.character("data/tips.csv")            # TRUE

# -> tanpa tanda kutip, R mencari VARIABEL bernama tips.csv:
#    read_csv(data/tips.csv)
#    Error: object 'tips.csv' not found


# ---- Bagian 3.3: path relatif dihitung dari working directory -----------

file.exists("data/tips.csv")   # TRUE
file.exists("tips.csv")        # FALSE
file.exists("./data/tips.csv") # TRUE — bentuk eksplisit, isi sama


# ---- Bagian 3.4: notifikasi bukan error ---------------------------------

spec(tips)$cols     # keputusan tipe lengkap yang dibuat readr
problems(tips)      # 0 baris = tidak ada yang gagal di-parse


# ---- Bagian 3.5: tiga kegagalan DIAM ------------------------------------

# (1) col_names kurang dari jumlah kolom -> 245 baris, semua karakter
pendek <- read_csv("data/tips.csv", c("total_bill", "tip", "sex"),
                   show_col_types = FALSE)
dim(pendek)                               # 245 x 7
all(sapply(pendek, is.character))         # TRUE — semuanya teks
pendek[1, 1:3]                            # baris pertama = header
mean(pendek$total_bill)                   # NA + warning, bukan error

# (2) col_types memaksa tipe salah -> data frame valid, satu kolom tak terhitung
salah_tipe <- read_csv("data/tips.csv",
                       col_types = cols(size = col_character()),
                       show_col_types = FALSE)
class(salah_tipe$size)[1]                 # "character"
mean(salah_tipe$size)                     # NA + warning

# (3) argumen masuk ke posisi salah -> argumen ke-2 adalah col_names
names(formals(read_csv))[1:3]             # file, col_names, col_types
posisi <- read_csv("data/tips.csv", NA, show_col_types = FALSE)
names(posisi)                             # X1 .. X7
dim(posisi)


# ---- Penangkap: satu fungsi kecil ---------------------------------------

kolom_tips <- c("total_bill", "tip", "sex", "smoker", "day", "time", "size")
tipe_tips  <- c(total_bill = "numeric", tip = "numeric", sex = "character",
                smoker = "character",  day = "character", time = "character",
                size = "numeric")

# Mengembalikan NAMA pemeriksaan yang gagal, bukan TRUE/FALSE
periksa_data <- function(df, harapan_n, harapan_kolom, harapan_tipe) {
  tipe_aktual <- sapply(df, function(k) class(k)[1])
  hasil <- c(
    n_benar       = nrow(df) == harapan_n,
    kolom_sama    = identical(sort(names(df)), sort(harapan_kolom)),
    tanpa_masalah = nrow(problems(df)) == 0,
    tipe_benar    = identical(tipe_aktual, harapan_tipe[names(tipe_aktual)])
  )
  names(hasil)[!hasil]
}

periksa_data(tips, 244, kolom_tips, tipe_tips)
# character(0) — tidak ada yang gagal

periksa_data(pendek, 244, kolom_tips, tipe_tips)
# "n_benar" "kolom_sama" "tipe_benar"

periksa_data(salah_tipe, 244, kolom_tips, tipe_tips)
# "tipe_benar" — satu-satunya yang menangkap col_types yang dipaksa

data_valid <- function(df) length(periksa_data(df, 244, kolom_tips, tipe_tips)) == 0
c(tips_benar = data_valid(tips), pendek_salah = data_valid(pendek))


# ---- Bagian 4: urutan yang selalu sama ----------------------------------

glimpse(tips)
problems(tips)

tibble(
  pemeriksaan = c("jumlah baris", "jumlah kolom", "baris gagal di-parse"),
  nilai       = c(nrow(tips), ncol(tips), nrow(problems(tips))),
  harapan     = c(244, 7, 0),
  cocok       = nilai == harapan
)


# ---- Latihan ------------------------------------------------------------

# Soal 1: baca pesan read_csv tanpa show_col_types
read_csv("data/tips.csv")

# Soal 3: versi ringkas
c(tips_benar = data_valid(tips), pendek_salah = data_valid(pendek))

# Soal 4: argumen berdasarkan posisi
read_csv("data/tips.csv", FALSE, show_col_types = FALSE) |> names()
# argumen ke-2 = col_names; FALSE berarti "tidak ada header" -> X1..X7, 245 baris

# Soal 5: reproduksi kasus rekan
data_rekan <- read_csv("data/tips.csv", c("total_bill", "tip", "sex"),
                       skip = 1, show_col_types = FALSE)
dim(data_rekan)
glimpse(data_rekan)        # total_bill ada di <chr>, bukan <dbl>
mean(data_rekan$total_bill) # NA + warning: "argument is not numeric or logical"