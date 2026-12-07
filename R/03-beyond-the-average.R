# Tidy Labs — Modern Analytics Workflow
# 01.3 · Beyond the Average
# Reproduces the summary table and figure used in the chapter.
# Environment: R 4.6, readr 2.x, dplyr 1.1.x, ggplot2 3.5.x, scales 1.3.x
# Input: data/penguins.csv (344 rows; 342 complete bill/mass pairs).

library(readr)
library(dplyr)
library(ggplot2)

penguins <- read_csv("data/penguins.csv", show_col_types = FALSE)

# 1. Complete cases for the two variables in the figure.
plot_data <- penguins |>
  filter(!is.na(bill_length_mm), !is.na(body_mass_g))

nrow(penguins)     # 344
nrow(plot_data)    # 342

# 2. Counts and means by species.
species_summary <- plot_data |>
  group_by(species) |>
  summarise(
    n = n(),
    mean_mass_g = mean(body_mass_g),
    mean_bill_mm = mean(bill_length_mm),
    .groups = "drop"
  )

species_summary
# Adelie     151   3701.  38.8
# Chinstrap   68   3733.  48.8
# Gentoo     123   5076.  47.5

# 3. Pearson correlation, overall and within species.
cor(plot_data$bill_length_mm, plot_data$body_mass_g)          # ~0.595
plot_data |>
  group_by(species) |>
  summarise(r = cor(bill_length_mm, body_mass_g), .groups = "drop")
# Adelie 0.549 · Chinstrap 0.514 · Gentoo 0.669

# 4. The figure: bill length against body mass.
p <- ggplot(plot_data, aes(bill_length_mm, body_mass_g, colour = species)) +
  geom_point(alpha = 0.8, size = 2) +
  scale_colour_manual(values = c(
    "Adelie" = "#6339D6",
    "Chinstrap" = "#15966A",
    "Gentoo" = "#C77D36"
  )) +
  labs(
    x = "Bill length (mm)",
    y = "Body mass (g)",
    colour = NULL,
    title = "Bill length against body mass",
    subtitle = "Palmer Penguins · 342 complete cases"
  ) +
  theme_minimal(base_size = 12)

ggsave("penguins-bill-mass.png", p, width = 7.6, height = 4.4, dpi = 150)
