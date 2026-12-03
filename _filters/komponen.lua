-- === FILE: _filters/komponen.lua ===
-- Memberi label pada komponen tulis. Penulis menulis fenced div biasa;
-- filter ini menambahkan span label di dalamnya supaya CSS tidak perlu
-- pseudo-element (yang tidak bisa di-copy dan tidak terbaca screen reader).
--
--   ::: {.memo label="Memo · ke Head of Operations"}
--   isi memo, Markdown biasa
--   :::
--
-- Komponen tanpa label (metrik) ditangani shortcode, lihat _shortcodes/.

local LABEL_CLASS = {
  ["prompt-box"] = "prompt-label",
  ["ai-raw"] = "ai-raw-label",
  ["verdict"] = "verdict-label",
  ["memo"] = "memo-label",
  ["akd"] = "akd-title",
}

local function span(text, cls)
  return pandoc.Span({ pandoc.Str(text) }, pandoc.Attr("", { cls }))
end

-- Di dalam .ai-raw setiap baris adalah baris baru yang disengaja, bukan
-- paragraf. SoftBreak diubah jadi LineBreak supaya spasi kolomnya terjaga.
local function keep_line_breaks(block)
  if block.t ~= "Para" then return block end
  local inlines = pandoc.Inlines({})
  for _, inline in ipairs(block.content) do
    if inline.t == "SoftBreak" then
      inlines:insert(pandoc.LineBreak())
    else
      inlines:insert(inline)
    end
  end
  block.content = inlines
  return block
end

function Div(el)
  local label = el.attributes["label"]
  el.attributes["label"] = nil

  for name, label_class in pairs(LABEL_CLASS) do
    if el.classes:includes(name) then
      if name == "ai-raw" then
        el.content = el.content:walk({ Para = keep_line_breaks })
      end
      if label and label ~= "" then
        el.content:insert(1, span(label, label_class))
      end
      return el
    end
  end
  return nil
end