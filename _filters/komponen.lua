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
--
-- Tambahan (M0):
--   ::: {.figure-frame title="..." subtitle="..." takeaway="..." source="..."}
--   ![](gambar.png)
--   :::
--
--   ::: {.hint}
--   petunjuk
--   :::
--
--   ::: {.answer label="Solusi"}
--   jawaban
--   :::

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

-- Figure frame: header di atas gambar dengan title/subtitle/takeaway/source.
local function figure_frame(el)
  local a = el.attributes
  local inlines = pandoc.Inlines({})

  local function add(text, cls)
    if text and text ~= "" then
      inlines:insert(span(text, cls))
      inlines:insert(pandoc.LineBreak())
    end
  end

  add(a["title"], "figure-frame-title")
  add(a["subtitle"], "figure-frame-subtitle")
  add(a["takeaway"], "figure-frame-takeaway")
  add(a["source"], "figure-frame-source")

  for _, key in ipairs({ "title", "subtitle", "takeaway", "source" }) do
    a[key] = nil
  end

  if #inlines > 0 then
    -- Hapus LineBreak terakhir agar tidak ada baris kosong.
    inlines:remove(#inlines)
    local head = pandoc.Div({ pandoc.Para(inlines) },
      pandoc.Attr("", { "figure-frame-head" }))
    el.content:insert(1, head)
  end

  return el
end

-- Hint / Solution: <details> tertutup default, bisa dibuka dengan keyboard.
local function details(el, kind)
  local is_hint = (kind == "hint")
  local label = el.attributes["label"]
  if not label or label == "" then
    label = is_hint and "Hint" or "Solusi"
  end
  el.attributes["label"] = nil

  local open = pandoc.RawBlock("html",
    string.format('<details class="deco-%s">', kind))
  local summary = pandoc.RawBlock("html",
    string.format("<summary>%s</summary>", label))
  local body = pandoc.Div(el.content,
    pandoc.Attr("", { "deco-" .. kind .. "-body" }))
  local close = pandoc.RawBlock("html", "</details>")

  return { open, summary, body, close }
end

function Div(el)
  if el.classes:includes("hint") then
    return details(el, "hint")
  end
  if el.classes:includes("answer") then
    return details(el, "answer")
  end
  if el.classes:includes("figure-frame") then
    return figure_frame(el)
  end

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
