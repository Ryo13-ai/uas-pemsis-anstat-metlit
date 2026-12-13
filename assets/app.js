/* =========================================================================
   Belajar UAS — perilaku situs
   ========================================================================= */
(function () {
  "use strict";

  /* ---------------- Tema terang / gelap ---------------- */
  var KEY = "uas3-theme";
  try {
    var st = localStorage.getItem(KEY);
    if (st === "dark" || st === "light") document.documentElement.setAttribute("data-theme", st);
  } catch (e) { /* mode privat */ }

  function currentTheme() {
    var a = document.documentElement.getAttribute("data-theme");
    if (a) return a;
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }

  function initTheme() {
    var btn = document.getElementById("themeToggle");
    if (!btn) return;
    function paint() {
      var dark = currentTheme() === "dark";
      btn.innerHTML = dark
        ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>'
        : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>';
      btn.setAttribute("aria-label", dark ? "Ganti ke mode terang" : "Ganti ke mode gelap");
      btn.setAttribute("title", dark ? "Mode terang" : "Mode gelap");
    }
    paint();
    btn.addEventListener("click", function () {
      var next = currentTheme() === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      try { localStorage.setItem(KEY, next); } catch (e) {}
      paint();
    });
  }

  /* ---------------- Daftar isi otomatis ---------------- */
  function slug(s) {
    return s.toLowerCase().replace(/[^\w\s-]/g, "").trim().replace(/\s+/g, "-").slice(0, 64);
  }

  function initTOC() {
    var host = document.getElementById("toc");
    var content = document.getElementById("content");
    if (!host || !content) return;

    var heads = content.querySelectorAll("h2, h3");
    if (!heads.length) return;

    var ol = document.createElement("ol"), items = [];
    Array.prototype.forEach.call(heads, function (h) {
      if (h.dataset.notoc !== undefined) return;
      if (!h.id) {
        var base = slug(h.textContent) || "bagian", id = base, n = 2;
        while (document.getElementById(id)) id = base + "-" + n++;
        h.id = id;
      }
      var li = document.createElement("li");
      if (h.tagName === "H3") li.className = "lvl3";
      var a = document.createElement("a");
      a.href = "#" + h.id;
      a.textContent = h.textContent.replace(/\s+/g, " ").trim();
      li.appendChild(a); ol.appendChild(li);
      items.push({ h: h, a: a });
    });
    host.appendChild(ol);

    var wrap = host.closest(".toc__wrap");
    if (wrap && window.matchMedia("(max-width: 1024px)").matches) wrap.open = false;

    if (!("IntersectionObserver" in window)) return;
    var vis = new Set();
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { e.isIntersecting ? vis.add(e.target) : vis.delete(e.target); });
      var best = null;
      items.forEach(function (it) {
        if (vis.has(it.h) && (!best || it.h.offsetTop < best.h.offsetTop)) best = it;
      });
      if (!best) {
        var y = window.scrollY + 110;
        items.forEach(function (it) { if (it.h.offsetTop <= y) best = it; });
      }
      items.forEach(function (it) { it.a.classList.toggle("is-active", it === best); });
      if (best) {
        var sc = wrap || host, r = best.a.getBoundingClientRect(), hr = sc.getBoundingClientRect();
        if (sc.scrollHeight > sc.clientHeight && (r.top < hr.top + 20 || r.bottom > hr.bottom - 20)) sc.scrollTop += r.top - hr.top - hr.height / 2.5;
      }
    }, { rootMargin: "-80px 0px -62% 0px", threshold: 0 });
    items.forEach(function (it) { io.observe(it.h); });
  }

  /* ---------------- Bar progres & tombol ke atas ---------------- */
  function initScrollUI() {
    var bar = document.getElementById("readbar"), top = document.getElementById("toTop");
    if (!bar && !top) return;
    var tick = false;
    function upd() {
      tick = false;
      var h = document.documentElement, max = h.scrollHeight - h.clientHeight;
      if (bar) bar.style.width = (max > 0 ? (h.scrollTop / max) * 100 : 0).toFixed(2) + "%";
      if (top) top.classList.toggle("show", h.scrollTop > 620);
    }
    window.addEventListener("scroll", function () {
      if (!tick) { tick = true; requestAnimationFrame(upd); }
    }, { passive: true });
    upd();
    if (top) top.addEventListener("click", function () { window.scrollTo({ top: 0, behavior: "smooth" }); });
  }

  /* ---------------- Buka / tutup semua pembahasan ---------------- */
  function initToggleAll() {
    var btn = document.getElementById("toggleAll");
    if (!btn) return;
    btn.addEventListener("click", function () {
      var ds = document.querySelectorAll("details.solve");
      var anyClosed = Array.prototype.some.call(ds, function (d) { return !d.open; });
      Array.prototype.forEach.call(ds, function (d) { d.open = anyClosed; });
      btn.textContent = anyClosed ? "Tutup semua pembahasan" : "Buka semua pembahasan";
    });
  }

  /* ---------------- Filter latihan soal ---------------- */
  function initFilter() {
    var bar = document.getElementById("qfilter");
    if (!bar) return;
    var cards = document.querySelectorAll(".qcard[data-topic], .pg[data-topic], [data-topik-judul]");
    var count = document.getElementById("qcount");
    function apply(t) {
      var n = 0;
      Array.prototype.forEach.call(cards, function (c) {
        var ok = t === "all" || (c.dataset.topic || c.dataset.topikJudul || "").split(" ").indexOf(t) > -1;
        c.hidden = !ok; if (ok && c.dataset.topic) n++;
      });
      if (count) count.textContent = n;
    }
    bar.addEventListener("click", function (e) {
      var b = e.target.closest("button");
      if (!b) return;
      Array.prototype.forEach.call(bar.querySelectorAll("button"), function (x) {
        x.setAttribute("aria-pressed", String(x === b));
      });
      apply(b.dataset.filter);
    });
    apply("all");
  }

  /* ---------------- Menu utama ---------------- */
  function initMenu() {
    var nav = document.getElementById("mainnav"), btn = document.getElementById("menuBtn");
    if (!nav) return;
    var dds = nav.querySelectorAll(".dd");
    function tutup(kec) { Array.prototype.forEach.call(dds, function (d) { if (d !== kec) { d.classList.remove("open"); d.firstElementChild.setAttribute("aria-expanded", "false"); } }); }
    Array.prototype.forEach.call(dds, function (d) {
      d.firstElementChild.addEventListener("click", function () {
        tutup(d); var o = d.classList.toggle("open"); d.firstElementChild.setAttribute("aria-expanded", String(o));
      });
    });
    document.addEventListener("click", function (e) { if (!e.target.closest(".dd") && !e.target.closest("#menuBtn")) tutup(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") { tutup(); if (btn) { nav.classList.remove("open"); btn.setAttribute("aria-expanded", "false"); } } });
    if (btn) btn.addEventListener("click", function () {
      var o = nav.classList.toggle("open"); btn.setAttribute("aria-expanded", String(o));
      var h = nav.querySelector(".dd.here"); if (o && h && !h.classList.contains("open")) h.firstElementChild.click();
    });
    var cur = document.querySelector('.subnav a[aria-current="page"]');
    if (cur) { var p = cur.parentElement; p.scrollLeft = cur.offsetLeft - p.clientWidth / 2 + cur.offsetWidth / 2; }
  }

  /* ---------------- Tandai sudah dipelajari ---------------- */
  var DK = "uas3-selesai";
  function bacaSelesai() { try { return JSON.parse(localStorage.getItem(DK) || "[]"); } catch (e) { return []; } }
  function cat() {
    var d = bacaSelesai();
    Array.prototype.forEach.call(document.querySelectorAll(".subnav a, .dd__p a, .course .bab a"), function (a) {
      a.classList.toggle("is-done", d.indexOf((a.getAttribute("href") || "").split("#")[0]) > -1);
    });
    Array.prototype.forEach.call(document.querySelectorAll("[data-maju]"), function (m) {
      var h = m.dataset.maju.split(" "), n = h.filter(function (x) { return d.indexOf(x) > -1; }).length;
      m.querySelector("i").style.width = (100 * n / h.length) + "%";
      m.nextElementSibling.textContent = n ? n + " dari " + h.length + " halaman sudah ditandai selesai" : h.length + " halaman";
    });
  }
  function initSelesai() {
    var b = document.getElementById("tandai");
    if (b) {
      var hal = b.dataset.hal;
      var lukis = function () { var on = bacaSelesai().indexOf(hal) > -1; b.setAttribute("aria-pressed", String(on)); b.textContent = on ? "✓ Sudah dipelajari" : "Tandai sudah dipelajari"; };
      b.addEventListener("click", function () {
        var d = bacaSelesai(), i = d.indexOf(hal); if (i > -1) d.splice(i, 1); else d.push(hal);
        try { localStorage.setItem(DK, JSON.stringify(d)); } catch (e) {}
        lukis(); cat();
      });
      lukis();
    }
    cat();
  }

  /* ---------------- Pilihan ganda ---------------- */
  function initPG() {
    var all = document.querySelectorAll(".pg"); if (!all.length) return;
    var sb = document.getElementById("skor");
    function hitung() {
      var j = 0, b = 0; Array.prototype.forEach.call(all, function (p) { if (p.classList.contains("done")) { j++; if (p.classList.contains("benar")) b++; } });
      if (sb) sb.querySelector("b").textContent = b + " benar dari " + j + " dijawab";
    }
    Array.prototype.forEach.call(all, function (p) {
      p.addEventListener("click", function (e) {
        var b = e.target.closest(".pg__b"); if (!b || p.classList.contains("done")) return;
        p.classList.add("done"); var ok = b.hasAttribute("data-ok"); p.classList.toggle("benar", ok);
        if (!ok) b.classList.add("no"); p.querySelector("[data-ok]").classList.add("ok");
        p.querySelector(".pg__a").open = true; hitung();
      });
    });
    if (sb) sb.querySelector("button").addEventListener("click", function () {
      Array.prototype.forEach.call(all, function (p) {
        p.classList.remove("done", "benar"); p.querySelector(".pg__a").open = false;
        Array.prototype.forEach.call(p.querySelectorAll(".pg__b"), function (b) { b.classList.remove("ok", "no"); });
      }); hitung();
    });
    hitung();
  }

  /* ---------------- Pencarian ---------------- */
  function initCari() {
    var btn = document.getElementById("bukaCari"), kotak = document.getElementById("cari"); if (!btn || !kotak) return;
    var inp = kotak.querySelector("input"), out = kotak.querySelector(".cari__h"), muat = false, idx = -1;
    function norm(s) { return s.toLowerCase(); }
    function buka() {
      kotak.classList.add("open"); inp.focus(); inp.select();
      if (!muat) { muat = true; var s = document.createElement("script"); s.src = kotak.dataset.src; s.onload = cari; document.body.appendChild(s); }
    }
    function tutup() { kotak.classList.remove("open"); btn.focus(); }
    function tanda(el, teks, kata) {
      var low = norm(teks), p = 0, i;
      while (p < teks.length) {
        var best = -1, w = ""; kata.forEach(function (k) { i = low.indexOf(k, p); if (i > -1 && (best < 0 || i < best)) { best = i; w = k; } });
        if (best < 0) { el.appendChild(document.createTextNode(teks.slice(p))); break; }
        el.appendChild(document.createTextNode(teks.slice(p, best))); var m = document.createElement("mark"); m.textContent = teks.slice(best, best + w.length); el.appendChild(m); p = best + w.length;
      }
    }
    function cari() {
      var q = norm(inp.value.trim()), kata = q.split(/\s+/).filter(Boolean); out.innerHTML = ""; idx = -1;
      if (!q || !window.CARI) { out.innerHTML = '<div class="cari__n">Ketik istilah, misalnya <b>derajat bebas</b>, <b>CATWOE</b>, atau <b>PRISMA</b>.</div>'; return; }
      var r = []; window.CARI.forEach(function (x) {
        var a = norm(x[1]), b = norm(x[3]), s = 0;
        for (var i = 0; i < kata.length; i++) { var k = kata[i], z = a.indexOf(k) > -1 ? (a.indexOf(k) === 0 ? 9 : 6) : (b.indexOf(k) > -1 ? 2 : (norm(x[0]).indexOf(k) > -1 ? 1 : 0)); if (!z) return; s += z; }
        if (a.indexOf(q) > -1) s += 8; r.push([s, x]);
      });
      r.sort(function (a, b) { return b[0] - a[0]; });
      if (!r.length) { out.innerHTML = '<div class="cari__n">Belum ketemu. Coba kata lain yang lebih pendek.</div>'; return; }
      r.slice(0, 24).forEach(function (o) {
        var x = o[1], a = document.createElement("a"); a.href = x[2];
        var s = document.createElement("small"); s.textContent = x[0]; a.appendChild(s);
        var b = document.createElement("b"); tanda(b, x[1], kata); a.appendChild(b);
        if (x[3]) { var t = document.createElement("span"); tanda(t, x[3], kata); a.appendChild(t); }
        a.addEventListener("click", function () { kotak.classList.remove("open"); }); out.appendChild(a);
      });
    }
    btn.addEventListener("click", buka); inp.addEventListener("input", cari);
    kotak.addEventListener("click", function (e) { if (e.target === kotak) tutup(); });
    document.addEventListener("keydown", function (e) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); buka(); }
      if (!kotak.classList.contains("open")) return;
      var as = out.querySelectorAll("a");
      if (e.key === "Escape") tutup();
      if ((e.key === "ArrowDown" || e.key === "ArrowUp") && as.length) {
        e.preventDefault(); idx = (idx + (e.key === "ArrowDown" ? 1 : -1) + as.length) % as.length;
        Array.prototype.forEach.call(as, function (a, i) { a.classList.toggle("on", i === idx); }); as[idx].scrollIntoView({ block: "nearest" });
      }
      if (e.key === "Enter" && as.length) as[Math.max(0, idx)].click();
    });
    cari();
  }

  /* ---------------- Buka pembahasan yang dituju tautan ---------------- */
  function initTuju() {
    function go() {
      var t = location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1)));
      if (!t) return; var d = t.closest("details"); while (d) { d.open = true; d = d.parentElement.closest("details"); }
    }
    go(); window.addEventListener("hashchange", go);
  }

  function boot() { initTheme(); initMenu(); initTOC(); initScrollUI(); initToggleAll(); initFilter(); initSelesai(); initPG(); initCari(); initTuju(); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
