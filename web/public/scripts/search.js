// Pagefind-backed search for the Tidy Labs search dialog.
// Falls back to the static list when /pagefind/ is not built (dev mode).
(function () {
  var dialog = document.getElementById("search-dialog");
  if (!dialog) return;

  var input = dialog.querySelector('input[type="search"]');
  var list = dialog.querySelector(".search-results");
  var empty = dialog.querySelector(".search-empty");
  var status = dialog.querySelector(".search-status");
  if (!input || !list) return;

  var staticHTML = list.innerHTML;
  var pagefind = null;
  var loading = false;
  var seq = 0;
  var active = -1;

  function esc(value) {
    return String(value)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;");
  }

  function setStatus(text) {
    if (status) {
      status.textContent = text || "";
      status.hidden = !text;
    }
  }

  async function ensurePagefind() {
    if (pagefind) return pagefind;
    if (loading) return null;
    loading = true;
    setStatus("Memuat indeks…");
    try {
      pagefind = await import("/pagefind/pagefind.js");
    } catch (e) {
      pagefind = null;
    }
    loading = false;
    setStatus("");
    return pagefind;
  }

  function items() {
    return Array.prototype.slice.call(list.querySelectorAll("li"));
  }

  function setActive(index) {
    var rows = items();
    if (!rows.length) return;
    active = (index + rows.length) % rows.length;
    rows.forEach(function (li, i) {
      var on = i === active;
      li.classList.toggle("is-active", on);
      var a = li.querySelector("a");
      if (a) a.setAttribute("aria-selected", on ? "true" : "false");
    });
    var current = rows[active];
    if (current && current.scrollIntoView) {
      current.scrollIntoView({ block: "nearest" });
    }
  }

  function resetActive() {
    active = -1;
    items().forEach(function (li) {
      li.classList.remove("is-active");
      var a = li.querySelector("a");
      if (a) a.setAttribute("aria-selected", "false");
    });
  }

  function render(results) {
    if (!results.length) {
      list.innerHTML = "";
      if (empty) empty.hidden = false;
      return;
    }
    if (empty) empty.hidden = true;
    list.innerHTML = results
      .map(function (item) {
        var hint = (item.hint || "").replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim().slice(0, 110);
        return (
          '<li role="option" aria-selected="false"><a href="' +
          esc(item.href) +
          '"><span class="r-label">' +
          esc(item.label) +
          '</span><span class="r-hint">' +
          esc(hint) +
          "</span></a></li>"
        );
      })
      .join("");
    resetActive();
  }

  function labelFor(d) {
    if (d.meta && d.meta.title) return d.meta.title;
    var el = document.createElement("div");
    el.innerHTML = d.excerpt || "";
    var text = el.textContent || "";
    return text.trim().split(".")[0].slice(0, 60) || d.url;
  }

  async function run(query) {
    if (!query) {
      list.innerHTML = staticHTML;
      if (empty) empty.hidden = true;
      setStatus("");
      resetActive();
      return;
    }
    var my = ++seq;
    var pf = await ensurePagefind();
    if (!pf || my !== seq) return;

    var result;
    try {
      result = await pf.search(query);
    } catch (e) {
      return;
    }
    if (my !== seq) return;

    var data = await Promise.all(
      result.results.slice(0, 8).map(function (r) {
        return r.data();
      })
    );
    if (my !== seq) return;

    var out = data.map(function (d) {
      return { href: d.url, label: labelFor(d), hint: d.excerpt || "" };
    });
    if (!out.length) setStatus("Tidak ada hasil untuk “" + query + "”.");
    else setStatus(out.length + " hasil");
    render(out);
  }

  var timer;
  input.addEventListener("input", function () {
    clearTimeout(timer);
    var q = input.value.trim();
    timer = setTimeout(function () {
      run(q);
    }, 140);
  });

  input.addEventListener("keydown", function (event) {
    var rows = items();
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActive(active + 1);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive(active - 1);
    } else if (event.key === "Enter") {
      var row = rows[active >= 0 ? active : 0];
      var link = row && row.querySelector("a");
      if (link && link.getAttribute("href") && link.getAttribute("href") !== "#") {
        event.preventDefault();
        window.location.href = link.getAttribute("href");
      }
    }
  });

  document.querySelectorAll("[data-search-open]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      setTimeout(function () {
        run(input.value.trim());
      }, 60);
    });
  });
})();
