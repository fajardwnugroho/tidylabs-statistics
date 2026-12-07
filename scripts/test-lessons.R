# Execute every published lesson's companion R script and verify the key
# statistical claims used in the prose. Run: Rscript scripts/test-lessons.R
# Exits non-zero if any script fails or any claim does not reconcile.

root <- normalizePath(".")
data_dir <- file.path(root, "data")
scripts <- c(
  "R/00-1-kenapa-baca-kode.R",
  "R/00-2-anatomi-baris-r.R",
  "R/00-3-data-frame-dan-tipe-kolom.R",
  "R/01-analytical-mindset.R",
  "R/03-beyond-the-average.R"
)

pass <- 0L
fail <- 0L
check <- function(label, ok) {
  if (isTRUE(ok)) {
    pass <<- pass + 1L
    cat(sprintf("  ok   %s\n", label))
  } else {
    fail <<- fail + 1L
    cat(sprintf("  FAIL %s\n", label))
  }
}

cat("== Execute lesson scripts ==\n")
for (s in scripts) {
  path <- file.path(root, s)
  if (!file.exists(path)) { check(paste("exists:", s), FALSE); next }
  # Run in a temp dir with a symlink to data/ so relative reads and any
  # generated files (e.g. ggsave) do not pollute the repo.
  tmp <- tempfile("lesson-"); dir.create(tmp)
  file.symlink(data_dir, file.path(tmp, "data"))
  owd <- setwd(tmp)
  ok <- tryCatch({
    sys.source(path, envir = new.env(parent = globalenv()))
    TRUE
  }, error = function(e) { cat("    error:", conditionMessage(e), "\n"); FALSE })
  setwd(owd)
  unlink(tmp, recursive = TRUE)
  check(paste("runs:", s), ok)
}

cat("\n== Verify claims (independent recomputation) ==\n")
suppressPackageStartupMessages({
  library(readr); library(dplyr)
})

tips <- read_csv(file.path(data_dir, "tips.csv"), show_col_types = FALSE)
check("tips rows = 244", nrow(tips) == 244)
check("tips unique rows = 243", nrow(distinct(tips)) == 243)
check("mean total_bill ~ 19.79", abs(mean(tips$total_bill) - 19.79) < 0.01)
check("median total_bill ~ 17.80", abs(median(tips$total_bill) - 17.80) < 0.01)
check("sd total_bill ~ 8.90", abs(sd(tips$total_bill) - 8.90) < 0.01)

peng <- read_csv(file.path(data_dir, "penguins.csv"), show_col_types = FALSE)
plot_data <- peng |> filter(!is.na(bill_length_mm), !is.na(body_mass_g))
check("penguins rows = 344", nrow(peng) == 344)
check("penguins complete cases = 342", nrow(plot_data) == 342)
sp <- plot_data |> count(species, sort = TRUE)
check("Adelie = 151", sp$n[sp$species == "Adelie"] == 151)
check("Chinstrap = 68", sp$n[sp$species == "Chinstrap"] == 68)
check("Gentoo = 123", sp$n[sp$species == "Gentoo"] == 123)
check("cor(bill, mass) ~ 0.595",
      abs(cor(plot_data$bill_length_mm, plot_data$body_mass_g) - 0.595) < 0.005)

messy <- read_csv(file.path(data_dir, "tips_messy.csv"), show_col_types = FALSE)
check("tips_messy rows = 255", nrow(messy) == 255)

cat(sprintf("\nResult: %d passed, %d failed\n", pass, fail))
if (fail > 0) quit(status = 1)
