# === FILE: R/99-generate-messy.R ===
# Membuat data/tips_messy.csv dari data/tips.csv.
#
# File ini SENGAJA rusak, dan kerusakannya reversibel: bab 01.2 meminta
# pembaca membersihkannya lalu membandingkan hasilnya dengan tips.csv.
# Kalau hasil bersih mereka berbeda, ada langkah yang salah.
#
# Jalankan dari root proyek:  Rscript R/99-generate-messy.R
#
# Pelajaran teknis yang dipakai untuk membuat file ini:
#   1. distinct() memotong 243 (duplikat asli hilang) — pakai penanda baris.
#   2. paste0() pada double membuang presisi — pakai sprintf("%.2f").
#   3. Verifikasi dengan all.equal(tolerance = 1e-9), bukan identical().

library(tidyverse)

set.seed(2026)

tips_bersih <- read_csv("data/tips.csv", show_col_types = FALSE)
stopifnot(nrow(tips_bersih) == 244, ncol(tips_bersih) == 7)


# --- 1. Penanda baris asal ------------------------------------------------
# Kolom .rid bukan bagian dari data publik; ia hanya memungkinkan kita
# membuktikan reversibilitas. Baris dengan .rid < 0 adalah baris buatan.
tips_berid <- tips_bersih |> mutate(.rid = row_number())


# --- 2. Duplikat buatan ---------------------------------------------------
# Ambil 3 baris dan tandai sebagai duplikat.
idx_dup   <- c(17, 88, 201)
duplikat  <- tips_berid[idx_dup, ] |> mutate(.rid = -1L)


# --- 3. Nilai mustahil ----------------------------------------------------
# size = 0 dan size = 99 tidak mungkin untuk satu meja.
mustahil_rendah <- tips_berid[41, ] |> mutate(size = 0,  .rid = -2L)
mustahil_tinggi <- tips_berid[152, ] |> mutate(size = 99, .rid = -3L)


# --- 4. Pelanggaran logika -----------------------------------------------
# Tip lebih besar dari tagihan. Ini "kerusakan" yang paling menarik, karena
# jawabannya bukan otomatis dibuang: mungkin pelanggan memang memberi tip
# sangat besar. Tapi dalam kasus ini kita buat sebagai error input nyata,
# supaya pembaca bisa membuktikan pembersihannya reversibel.
#
# Caranya: tukar nilai tip dan total_bill pada baris tertentu, sehingga
# tip > total_bill. Pembersihan = tukar kembali. Reversibel.
logika <- tips_berid[c(60, 173), ] |>
  mutate(
    tmp        = total_bill,
    total_bill = tip,
    tip        = tmp
  ) |>
  select(-tmp) |>
  mutate(.rid = -4L)


# --- 5. Gabungkan semua baris --------------------------------------------
gabung <- bind_rows(tips_berid, duplikat, mustahil_rendah, mustahil_tinggi, logika)


# --- 6. Rusak tipe & format ----------------------------------------------
# sprintf("%.2f") wajib: paste0() pada double membuang presisi dan membuat
# dokumen tidak reversibel (ditemukan saat preflight).
kotor <- gabung |>
  mutate(
    total_bill = paste0("$", sprintf("%.2f", total_bill)),
    tip        = paste0("$", sprintf("%.2f", tip))
  )


# --- 7. Kategori kotor ----------------------------------------------------
# Variasi penulisan yang realistis dari ekspor spreadsheet.
kotor <- kotor |>
  mutate(
    # Variasi yang benar-benar reversibel: str_to_title(str_trim(x))
    # mengembalikan semuanya. Jangan mengubah hari menjadi hari LAIN —
    # itu tidak bisa dipulihkan dan menghasilkan duplikat palsu.
    day = case_when(
      row_number() %% 17 == 0                    ~ str_to_upper(day),
      row_number() %% 11 == 0                    ~ str_to_lower(day),
      row_number() %% 7  == 0                    ~ paste0(" ", day, " "),
      TRUE                                       ~ day
    ),
    # Spasi liar juga di kolom kategorikal lain
    sex    = if_else(row_number() %% 13 == 0, paste0(sex, " "), sex),
    smoker = if_else(row_number() %% 19 == 0, paste0(" ", smoker), smoker)
  )
# CATATAN: tidak ada NA yang disisipkan.
#
# Ini keputusan sadar, dan justru salah satu pelajaran bab 01.2. Nilai kosong
# TIDAK reversibel: sekali "$45.00" diganti NA, informasinya hilang selamanya.
# Karena itu "membersihkan" tidak bisa memulihkannya — hanya ingestion yang
# bisa, dengan menolak file yang tidak lengkap.
#
# Artinya dataset ini hanya memuat kerusakan yang *bisa* dipulihkan, sehingga
# pembaca bisa membuktikan hasil bersihnya identik dengan tips.csv. Missing
# value tetap dibahas di bab, tapi sebagai hal yang harus dicegah di hulu.


# --- 8. Baris kosong di tengah -------------------------------------------
baris_kosong <- tibble(
  total_bill = NA_character_, tip = NA_character_, sex = NA_character_,
  smoker = NA_character_, day = NA_character_, time = NA_character_,
  size = NA_real_, .rid = -9L
)

kotor <- bind_rows(kotor[1:120, ], baris_kosong, baris_kosong, kotor[121:nrow(kotor), ])


# --- 9. Baris ringkasan ala Excel ----------------------------------------
# Ini yang paling sering terjadi: baris TOTAL ikut ter-ekspor sebagai data.
ringkasan <- tibble(
  total_bill = c("TOTAL", "AVERAGE"),
  tip        = c(as.character(round(sum(tips_bersih$total_bill), 2)),
                 as.character(round(mean(tips_bersih$total_bill), 2))),
  sex        = NA_character_, smoker = NA_character_,
  day        = NA_character_, time   = NA_character_,
  size       = NA_real_,     .rid    = -8L
)

kotor <- bind_rows(kotor, ringkasan)


# --- 10. Acak urutan baris -----------------------------------------------
# supaya pembaca tidak bisa memakai posisi baris sebagai petunjuk.
kotor <- kotor |> slice_sample(n = nrow(kotor))


# --- 11. Tulis ------------------------------------------------------------
# .rid TIDAK ikut ditulis. Kolom itu hanya penanda internal untuk membuktikan
# reversibilitas di skrip ini; kalau ikut terbit, ia membocorkan jawaban
# (pembaca tinggal membuang .rid < 0). Yang dirilis adalah CSV 7 kolom.
rilis <- kotor |> select(-.rid)
write_csv(rilis, "data/tips_messy.csv", na = "")

cat("data/tips_messy.csv ditulis:", nrow(rilis), "baris,",
    ncol(rilis), "kolom\n")
cat("Baris data asli:", sum(kotor$.rid > 0),
    "| duplikat buatan:", sum(kotor$.rid == -1L),
    "| baris buatan lain:", sum(kotor$.rid <= -2L), "\n")


# --- 12. Bukti reversibilitas --------------------------------------------
# Ini yang harus direproduksi pembaca di bab 01.2 — TANPA bantuan .rid.
# Urutannya dipulihkan dengan mengurutkan ulang berdasarkan seluruh kolom,
# karena pembaca tidak punya penanda baris.
#
# PENTING: baca ulang dari file, bukan dari objek di memori. Yang diuji
# adalah CSV-nya, bukan tibble-nya.
kotor_dibaca <- read_csv("data/tips_messy.csv", show_col_types = FALSE)

bersih <- kotor_dibaca |>
  # Buang baris kosong (semua kolom NA).
  filter(if_any(everything(), ~ !is.na(.x))) |>
  # Parse dulu, baru buang yang gagal parse. Baris TOTAL/AVERAGE punya teks
  # di kolom total_bill, jadi is.na() saja tidak cukup — parse_number()
  # mengubahnya jadi NA dengan warning.
  mutate(
    total_bill = suppressWarnings(parse_number(total_bill)),
    tip        = suppressWarnings(parse_number(tip)),
    day        = str_to_title(str_trim(day)),
    sex        = str_trim(sex),
    smoker     = str_trim(smoker)
  ) |>
  # Baris ringkasan Excel tidak punya size, jadi hilang di sini juga.
  filter(!is.na(total_bill), !is.na(tip), !is.na(size)) |>
  # Pelanggaran logika: tip > total_bill. Tukar kembali.
  # Ini baris yang harus DIPUTUSKAN, bukan di-auto-drop. Di sini kita tukar
  # karena kita tahu keduanya tertukar saat input. Pakai kolom sementara
  # supaya kedua nilai ditukar bersamaan, bukan berurutan.
  mutate(.tb = if_else(tip > total_bill, tip, total_bill),
         tip = if_else(tip > total_bill, total_bill, tip),
         total_bill = .tb) |>
  select(-.tb) |>
  # Buang nilai mustahil
  filter(size >= 1, size <= 6, total_bill > 0) |>
  # Buang duplikat (3 baris buatan + 1 duplikat asli = 4 baris)
  distinct() |>
  # Pulihkan urutan asli. Pembaca tidak punya penanda baris, jadi mereka
  # membandingkan isi yang sudah diurutkan, bukan posisi.
  arrange(total_bill, tip, sex, smoker, day, time, size)

cek <- function(a, b, apa) {
  ok <- isTRUE(all.equal(a, b, tolerance = 1e-9, check.attributes = FALSE))
  cat(sprintf("%-28s %s\n", apa, if (ok) "OK" else "GAGAL"))
  ok
}

cat("\n--- Bukti reversibilitas ---\n")
cat("Catatan: numerik dibandingkan dengan toleransi 1e-9, bukan identical().\n")
cat("CSV round-trip menambah noise floating-point ~1e-15.\n")
cat("Pembanding diurutkan dulu: pembaca tidak punya penanda urutan.\n\n")

# Pembanding: tips.csv, TAPI dengan kebijakan duplikat yang sama.
#
# tips.csv sendiri berisi satu duplikat persis (ditemukan di bab 01.1).
# Jadi "bersih" yang benar adalah 243 baris unik, bukan 244. Kalau kita
# membandingkan ke tips.csv apa adanya, hasil yang benar akan terlihat salah.
tips_urut <- tips_bersih |>
  distinct() |>
  arrange(total_bill, tip, sex, smoker, day, time, size)

cat("Referensi: tips.csv", nrow(tips_bersih), "baris →",
    nrow(tips_urut), "baris unik (1 duplikat asli).\n")

# Numerik: toleransi wajib. CSV menulis "35.26" dan membacanya kembali
# sebagai double yang berbeda di bit terakhir.
hasil <- c(
  cek(nrow(bersih), nrow(tips_urut), "jumlah baris"),
  cek(names(bersih), names(tips_urut), "nama kolom"),
  cek(map_chr(bersih, ~ class(.x)[1]),
      map_chr(tips_urut, ~ class(.x)[1]), "tipe kolom"),
  cek(bersih |> select(where(is.numeric)),
      tips_urut |> select(where(is.numeric)), "nilai numerik (tol 1e-9)"),
  cek(bersih |> select(where(is.character)),
      tips_urut |> select(where(is.character)), "nilai kategorikal")
)

if (!all(hasil)) {
  stop("Data kotor TIDAK reversibel. Periksa langkah di atas.")
}
cat("\nSemua cek lolos: tips_messy.csv bisa dipulihkan ke tips.csv.\n")