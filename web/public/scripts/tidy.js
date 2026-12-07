(function () {
  'use strict';

  var SPRITE = '<svg xmlns="http://www.w3.org/2000/svg" style="position:absolute;width:0;height:0;overflow:hidden" aria-hidden="true">' +
    '<symbol id="i-search" viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></symbol>' +
    '<symbol id="i-moon" viewBox="0 0 24 24"><path d="M21 12.8A8.5 8.5 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z"/></symbol>' +
    '<symbol id="i-sun" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></symbol>' +
    '<symbol id="i-menu" viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h16"/></symbol>' +
    '<symbol id="i-x" viewBox="0 0 24 24"><path d="m6 6 12 12M18 6 6 18"/></symbol>' +
    '<symbol id="i-arrow" viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></symbol>' +
    '<symbol id="i-back" viewBox="0 0 24 24"><path d="M19 12H5M11 6l-6 6 6 6"/></symbol>' +
    '<symbol id="i-check" viewBox="0 0 24 24"><path d="m4 12.5 5 5L20 6.5"/></symbol>' +
    '<symbol id="i-copy" viewBox="0 0 24 24"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/></symbol>' +
    '<symbol id="i-route" viewBox="0 0 24 24"><circle cx="6" cy="19" r="2.4"/><circle cx="18" cy="5" r="2.4"/><path d="M8.4 19H14a4 4 0 0 0 0-8H9a4 4 0 0 1 0-8h6.6"/></symbol>' +
    '<symbol id="i-book" viewBox="0 0 24 24"><path d="M4 4.5A1.5 1.5 0 0 1 5.5 3H19v18H5.5A1.5 1.5 0 0 1 4 19.5Z"/><path d="M8 3v18M11 8h5M11 12h3"/></symbol>' +
    '<symbol id="i-code" viewBox="0 0 24 24"><path d="m8 6-6 6 6 6M16 6l6 6-6 6"/></symbol>' +
    '<symbol id="i-spark" viewBox="0 0 24 24"><path d="M12 3v4M12 17v4M3 12h4M17 12h4M6.3 6.3l2.5 2.5M15.2 15.2l2.5 2.5M6.3 17.7l2.5-2.5M15.2 8.8l2.5-2.5"/></symbol>' +
    '<symbol id="i-chart" viewBox="0 0 24 24"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></symbol>' +
    '<symbol id="i-terminal" viewBox="0 0 24 24"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m6 9 3 3-3 3M12 15h5"/></symbol>' +
    '<symbol id="i-layers" viewBox="0 0 24 24"><path d="m12 2 9 5-9 5-9-5Z"/><path d="m3 12 9 5 9-5M3 17l9 5 9-5"/></symbol>' +
    '<symbol id="i-clock" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></symbol>' +
    '<symbol id="i-users" viewBox="0 0 24 24"><circle cx="9" cy="8" r="3.4"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M17 5.2a3.4 3.4 0 0 1 0 6.6M18.5 14.4A6 6 0 0 1 22 20"/></symbol>' +
    '<symbol id="i-briefcase" viewBox="0 0 24 24"><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M3 12h18"/></symbol>' +
    '<symbol id="i-graduation" viewBox="0 0 24 24"><path d="m2 8 10-4 10 4-10 4Z"/><path d="M6 10.5V16c0 1.7 2.7 3 6 3s6-1.3 6-3v-5.5M22 8v7"/></symbol>' +
    '<symbol id="i-download" viewBox="0 0 24 24"><path d="M12 3v12M7 11l5 5 5-5M4 20h16"/></symbol>' +
    '<symbol id="i-shield" viewBox="0 0 24 24"><path d="M12 3 4 6v6c0 5 3.4 8 8 9 4.6-1 8-4 8-9V6Z"/><path d="m8.5 12 2.5 2.5 4.5-5"/></symbol>' +
    '<symbol id="i-flask" viewBox="0 0 24 24"><path d="M9 3h6M10 3v6L4.5 19a1.6 1.6 0 0 0 1.4 2.4h12.2A1.6 1.6 0 0 0 19.5 19L14 9V3"/><path d="M7 15h10"/></symbol>' +
    '<symbol id="i-git" viewBox="0 0 24 24"><circle cx="6" cy="5" r="2.4"/><circle cx="6" cy="19" r="2.4"/><circle cx="18" cy="9" r="2.4"/><path d="M6 7.4v9.2M18 11.4c0 3-3 3.2-6 3.4s-6 .8-6 1.8"/></symbol>' +
    '<symbol id="i-mail" viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></symbol>' +
    '</svg>';

  var body = document.body;
  body.insertAdjacentHTML('afterbegin', SPRITE);

  function each(sel, fn) { Array.prototype.forEach.call(document.querySelectorAll(sel), fn); }

  /* theme */
  var root = document.documentElement;
  function effectiveDark() {
    var a = root.getAttribute("data-theme");
    if (a) return a === "dark";
    try {
      return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
    } catch (e) { return false; }
  }
  /* Dark mode hidden: do not restore a saved dark theme. */
  root.setAttribute('data-theme', 'light');
  function paintTheme() {
    var dark = effectiveDark();
    each('[data-theme-toggle]', function (btn) {
      btn.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
      var use = btn.querySelector('use');
      if (use) use.setAttribute('href', dark ? '#i-sun' : '#i-moon');
    });
  }
  each('[data-theme-toggle]', function (btn) {
    btn.addEventListener('click', function () {
      var dark = effectiveDark();
      root.setAttribute('data-theme', dark ? 'light' : 'dark');
      try { localStorage.setItem('tl-theme', dark ? 'light' : 'dark'); } catch (e) {}
      paintTheme();
    });
  });
  paintTheme();

  /* mobile nav */
  var panel = document.getElementById('mobile-panel');
  each('[data-nav-toggle]', function (btn) {
    btn.addEventListener('click', function () {
      if (!panel) return;
      var open = panel.classList.toggle('open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      var use = btn.querySelector('use');
      if (use) use.setAttribute('href', open ? '#i-x' : '#i-menu');
    });
  });

  /* search */
  var dialog = document.getElementById('search-dialog');
  var input = dialog ? dialog.querySelector('input') : null;
  var results = dialog ? dialog.querySelector('.search-results') : null;
  function openSearch() {
    if (!dialog) return;
    dialog.classList.add('open');
    dialog.setAttribute('aria-hidden', 'false');
    if (input) { input.value = ''; filter(''); setTimeout(function () { input.focus(); }, 30); }
  }
  function closeSearch() {
    if (!dialog) return;
    dialog.classList.remove('open');
    dialog.setAttribute('aria-hidden', 'true');
  }
  function filter(q) {
    if (!results) return;
    q = q.toLowerCase().trim();
    var shown = 0;
    each('.search-results li', function (li) {
      var hit = !q || li.textContent.toLowerCase().indexOf(q) > -1;
      li.hidden = !hit;
      if (hit) shown++;
    });
    var empty = dialog.querySelector('.search-empty');
    if (empty) empty.hidden = shown > 0;
  }
  each('[data-search-open]', function (b) { b.addEventListener('click', openSearch); });
  /* Search is hidden for now: only wire the dialog when a trigger exists. */
  if (dialog && document.querySelector('[data-search-open]')) {
    dialog.addEventListener('click', function (e) {
      if (e.target === dialog || e.target.closest('[data-search-close]')) closeSearch();
    });
    if (input) input.addEventListener('input', function () { filter(input.value); });
    each('.search-results a', function (a) { a.addEventListener('click', closeSearch); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && dialog.classList.contains('open')) closeSearch();
      if (e.key === '/' && !/INPUT|TEXTAREA/.test((e.target.tagName || '')) && !dialog.classList.contains('open')) {
        e.preventDefault(); openSearch();
      }
    });
  }

  /* copy code */
  each('[data-copy]', function (btn) {
    btn.addEventListener('click', function () {
      var target = document.getElementById(btn.getAttribute('data-copy'));
      if (!target) return;
      var text = target.innerText;
      var done = function () {
        var label = btn.querySelector('span');
        var old = label ? label.textContent : '';
        btn.classList.add('copied');
        if (label) label.textContent = 'Copied';
        setTimeout(function () { btn.classList.remove('copied'); if (label) label.textContent = old; }, 1600);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, done);
      } else {
        var ta = document.createElement('textarea');
        ta.value = text; document.body.appendChild(ta); ta.select();
        try { document.execCommand('copy'); } catch (e) {}
        document.body.removeChild(ta); done();
      }
    });
  });

  /* reader scroll progress + toc */
  var progress = document.getElementById('read-progress');
  var prose = document.getElementById('chapter-body');
  if (progress && prose) {
    var onScroll = function () {
      var rect = prose.getBoundingClientRect();
      var start = rect.top + window.scrollY;
      var end = start + rect.height - window.innerHeight * 0.7;
      var pct = Math.min(1, Math.max(0, (window.scrollY - start + window.innerHeight * 0.4) / (end - start)));
      progress.style.width = (pct * 100).toFixed(2) + '%';
      var heads = prose.querySelectorAll('h2[id], figure[id]');
      var activeId = '';
      Array.prototype.forEach.call(heads, function (h) {
        if (h.getBoundingClientRect().top < 140) activeId = h.id;
      });
      if (heads.length && !activeId) activeId = heads[0].id;
      each('.toc-list a', function (a) {
        a.classList.toggle('active', a.getAttribute('href') === '#' + activeId);
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* roadmap progress */
  var msList = document.querySelector('[data-progress-root]');
  if (msList) {
    var KEY = 'tl-progress:' + (msList.getAttribute('data-progress-root') || 'roadmap');
    var state = {};
    try { state = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { state = {}; }
    var items = Array.prototype.slice.call(document.querySelectorAll('.milestone[data-ms]'));
    var fill = document.getElementById('progress-fill');
    var val = document.getElementById('progress-val');
    var cont = document.getElementById('continue-btn');
    var nextNote = document.getElementById('next-note');
    function render() {
      var done = 0;
      var next = null;
      items.forEach(function (el) {
        var id = el.getAttribute('data-ms');
        var isDone = !!state[id];
        el.classList.toggle('done', isDone);
        var btn = el.querySelector('.ms-toggle');
        if (btn) {
          btn.setAttribute('aria-pressed', isDone ? 'true' : 'false');
          var span = btn.querySelector('span');
          if (span) span.textContent = isDone ? 'Completed' : 'Mark done';
        }
        if (isDone) done++;
        else if (!next && el.getAttribute('data-status') === 'published') next = el;
      });
      var pct = items.length ? Math.round(done / items.length * 100) : 0;
      if (fill) fill.style.width = pct + '%';
      if (val) val.textContent = pct + '%';
      items.forEach(function (el) {
        el.classList.toggle('is-next', el === next);
      });
      if (cont) {
        if (next) {
          cont.setAttribute('href', '#' + next.id);
          cont.textContent = done ? 'Continue learning' : 'Start learning';
        } else {
          cont.setAttribute('href', '#roadmap-top');
          cont.textContent = 'Review path';
        }
      }
      if (nextNote) {
        if (next) {
          nextNote.innerHTML = 'Up next: <b>' + (next.querySelector('h3') ? next.querySelector('h3').textContent : '') + '</b>';
        } else {
          nextNote.innerHTML = '<b>All published milestones marked complete.</b> Nice work.';
        }
      }
    }
    each('.ms-toggle', function (btn) {
      btn.addEventListener('click', function () {
        var id = btn.getAttribute('data-ms-toggle');
        state[id] = !state[id];
        try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
        render();
      });
    });
    var reset = document.getElementById('reset-progress');
    if (reset) {
      reset.addEventListener('click', function () {
        state = {};
        try { localStorage.removeItem(KEY); } catch (e) {}
        render();
      });
    }
    render();
  }

  /* product filters */
  var catalog = document.getElementById('catalog');
  if (catalog) {
    each('[data-filter]', function (btn) {
      btn.addEventListener('click', function () {
        var cat = btn.getAttribute('data-filter');
        each('[data-filter]', function (b) { b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'); });
        each('.cat-card', function (card) {
          card.hidden = cat !== 'all' && card.getAttribute('data-cat') !== cat;
        });
      });
    });
  }

  /* newsletter */
  each('form[data-newsletter]', function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var note = form.parentElement.querySelector('[data-newsletter-note]');
      if (note) { note.textContent = 'Thanks — check your inbox to confirm. (Prototype: no email is sent.)'; note.hidden = false; }
      form.reset();
    });
  });
})();
