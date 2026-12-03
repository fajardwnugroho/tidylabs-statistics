-- === FILE: _shortcodes/metrik.lua ===
-- Satu kartu metrik di header bab:
--
--   {{< metrik label="Bab" nilai="00.1" >}}
--
-- Harus berdiri di barisnya sendiri agar jadi block, lalu dibungkus
-- ::: {.metrik-grid} ... :::

function metrik(args, kwargs)
  local label = pandoc.utils.stringify(kwargs["label"] or "")
  local nilai = pandoc.utils.stringify(kwargs["nilai"] or "")
  return pandoc.Div({
    pandoc.Span({ pandoc.Str(label) }, pandoc.Attr("", { "label" })),
    pandoc.Span({ pandoc.Str(nilai) }, pandoc.Attr("", { "nilai" })),
  }, pandoc.Attr("", { "metrik" }))
end