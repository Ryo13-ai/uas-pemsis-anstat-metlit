/* =========================================================================
   Peta konsep interaktif. Sumber datanya adalah daftar bertingkat <ul class="mm__src">
   yang sudah ada di halaman, jadi tanpa JavaScript pun isinya tetap terbaca.
   ========================================================================= */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";

  function baca(li, depth, warna) {
    var t = li.querySelector(":scope > a, :scope > b"), d = li.querySelector(":scope > span"), ul = li.querySelector(":scope > ul");
    var n = { t: t.textContent.trim(), url: t.tagName === "A" ? t.getAttribute("href") : "", d: d ? d.textContent.trim() : "", depth: depth, kids: [], open: false, warna: warna };
    if (ul) Array.prototype.forEach.call(ul.children, function (c, i) {
      var k = baca(c, depth + 1, depth === 0 ? i % 6 : warna); k.up = n; n.kids.push(k);
    });
    return n;
  }
  function tiap(n, f) { f(n); n.kids.forEach(function (k) { tiap(k, f); }); }
  function hitung(n) { var c = 0; tiap(n, function () { c++; }); return c; }

  function Peta(el) {
    var src = el.querySelector(".mm__src"), mini = el.classList.contains("mm--mini");
    var akar = baca(src.children[0], 0, 0), total = hitung(akar), skala = 1, pilih = akar;
    var bar = document.createElement("div"); bar.className = "mm__bar";
    bar.innerHTML = "<b></b>" +
      '<button type="button" data-a="mode">Mode daftar</button>' +
      '<button type="button" data-a="buka">Buka semua</button><button type="button" data-a="tutup">Ringkas</button>' +
      '<button type="button" class="sq" data-a="kecil" aria-label="Perkecil">−</button><button type="button" class="sq" data-a="besar" aria-label="Perbesar">+</button>' +
      '<button type="button" data-a="pas">Paskan</button>';
    bar.querySelector("b").textContent = el.dataset.judul || "Peta konsep";
    var view = document.createElement("div"); view.className = "mm__view"; view.tabIndex = 0;
    view.setAttribute("aria-label", "Peta konsep, geser untuk melihat bagian lain");
    var size = document.createElement("div"); size.className = "mm__size";
    var stage = document.createElement("div"); stage.className = "mm__stage";
    var svg = document.createElementNS(NS, "svg");
    stage.appendChild(svg); size.appendChild(stage); view.appendChild(size);
    var info = document.createElement("div"); info.className = "mm__info"; info.setAttribute("aria-live", "polite");
    el.insertBefore(info, src); el.insertBefore(view, info); el.insertBefore(bar, view);

    tiap(akar, function (n) {
      var b = document.createElement("button"); b.type = "button";
      b.className = "mm__n l" + Math.min(n.depth, 3) + (n.depth ? " k" + n.warna : "");
      var s = document.createElement("span"); s.textContent = n.t; b.appendChild(s);
      if (n.kids.length && n.depth) { var e = document.createElement("em"); e.textContent = n.kids.length; b.appendChild(e); }
      if (n.kids.length) b.setAttribute("aria-expanded", "false");
      b.addEventListener("click", function () {
        if (geser) return;
        if (n.kids.length && (pilih === n || !n.open) && n.depth) n.open = !n.open;
        pilih = n; stage.classList.add("anim"); gambar(n);
      });
      n.el = b; b.style.visibility = "hidden"; stage.appendChild(b);
    });

    function buka(dalam) { tiap(akar, function (n) { n.open = n.depth < dalam; }); }
    function satuSisi() { return mini || view.clientWidth < 760; }

    function tinggi(n) {
      var g = n.depth === 0 ? 16 : 9;
      if (!n.open || !n.kids.length) return (n.H = n.h);
      var s = 0; n.kids.forEach(function (k) { s += tinggi(k); });
      return (n.H = Math.max(n.h, s + g * (n.kids.length - 1)));
    }
    function taruh(n, x, y, arah, anak) {
      n.x = x; n.y = y; n.arah = arah;
      var ks = anak || n.kids; if (!n.open || !ks.length) return;
      var g = n.depth === 0 ? 16 : 9, s = 0;
      ks.forEach(function (k) { s += k.H; }); s += g * (ks.length - 1);
      var cy = y + n.h / 2 - s / 2, gap = n.depth === 0 ? 64 : 42;
      ks.forEach(function (k) {
        taruh(k, arah > 0 ? x + n.w + gap : x - gap - k.w, cy + k.H / 2 - k.h / 2, arah); cy += k.H + g;
      });
    }

    function gambar(jangkar) {
      var sebelum = jangkar ? { x: (jangkar.x || 0) * skala - view.scrollLeft, y: (jangkar.y || 0) * skala - view.scrollTop } : null;
      tiap(akar, function (n) { n.tampak = !n.up || (n.up.tampak && n.up.open); });
      tiap(akar, function (n) { n.w = n.el.offsetWidth; n.h = n.el.offsetHeight; });
      tinggi(akar);
      if (satuSisi()) taruh(akar, 0, 0, 1);
      else {
        var ka = [], ki = [], tk = 0, tl = 0, sum = 0;
        akar.kids.forEach(function (k) { sum += k.H; });
        akar.kids.forEach(function (k) { if (tk + k.H / 2 <= sum / 2 || !ka.length) { ka.push(k); tk += k.H; } else { ki.push(k); tl += k.H; } });
        taruh(akar, 0, 0, 1, ka); taruh(akar, 0, 0, -1, ki);
      }
      var x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, P = 22;
      tiap(akar, function (n) { if (n.tampak) { x0 = Math.min(x0, n.x); y0 = Math.min(y0, n.y); x1 = Math.max(x1, n.x + n.w); y1 = Math.max(y1, n.y + n.h); } });
      var W = x1 - x0 + 2 * P, H = y1 - y0 + 2 * P;
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      svg.setAttribute("width", W); svg.setAttribute("height", H);
      tiap(akar, function (n) {
        n.x += P - x0; n.y += P - y0;
        n.el.style.visibility = n.tampak ? "visible" : "hidden";
        n.el.classList.toggle("kiri", n.arah < 0 && n.depth > 0);
        n.el.classList.toggle("sel", n === pilih); n.el.classList.toggle("open", n.open);
        if (n.kids.length) n.el.setAttribute("aria-expanded", String(n.open));
        if (n.tampak) n.el.style.transform = "translate(" + n.x + "px," + n.y + "px)";
        else if (n.up) n.el.style.transform = "translate(" + n.up.x + "px," + n.up.y + "px)";
      });
      tiap(akar, function (n) {
        if (!n.tampak || !n.up) return;
        var p = n.up, r = n.arah > 0, ax = r ? p.x + p.w : p.x, ay = p.y + p.h / 2, bx = r ? n.x : n.x + n.w, by = n.y + n.h / 2, m = (bx - ax) / 2;
        var e = document.createElementNS(NS, "path");
        e.setAttribute("d", "M" + ax + " " + ay + " C" + (ax + m) + " " + ay + " " + (bx - m) + " " + by + " " + bx + " " + by);
        e.setAttribute("class", "k" + n.warna); svg.appendChild(e);
      });
      stage._W = W; stage._H = H; ukur();
      if (sebelum) { view.scrollLeft = jangkar.x * skala - sebelum.x; view.scrollTop = jangkar.y * skala - sebelum.y; }
      tulis();
    }
    function ukur() {
      stage.style.transform = "scale(" + skala + ")";
      stage.style.width = stage._W + "px"; stage.style.height = stage._H + "px";
      size.style.width = stage._W * skala + "px"; size.style.height = stage._H * skala + "px";
    }
    function tengah() {
      view.scrollLeft = satuSisi() ? 0 : (akar.x + akar.w / 2) * skala - view.clientWidth / 2;
      view.scrollTop = (akar.y + akar.h / 2) * skala - view.clientHeight / 2;
    }
    function zoom(s) {
      var cx = (view.scrollLeft + view.clientWidth / 2) / skala, cy = (view.scrollTop + view.clientHeight / 2) / skala;
      skala = Math.min(1.6, Math.max(.35, s)); ukur();
      view.scrollLeft = cx * skala - view.clientWidth / 2; view.scrollTop = cy * skala - view.clientHeight / 2;
    }
    function tulis() {
      var jejak = [], n = pilih.up; while (n) { jejak.unshift(n.t); n = n.up; }
      info.innerHTML = "<small></small><strong></strong><p></p>";
      info.children[0].textContent = jejak.length ? jejak.join(" › ") : (window.innerWidth < 640 ? "Geser peta ke kiri-kanan untuk melihat semuanya, atau tekan Mode daftar. " : "") + "Klik kotak untuk membuka cabang dan membaca penjelasannya";
      info.children[1].textContent = pilih.t; info.children[2].textContent = pilih.d;
      if (pilih.url) { var a = document.createElement("a"); a.href = pilih.url; a.textContent = "Buka materinya →"; info.appendChild(a); }
    }

    bar.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      var a = b.dataset.a;
      if (a === "buka") { buka(99); gambar(); tengah(); }
      if (a === "tutup") { buka(1); pilih = akar; gambar(); tengah(); }
      if (a === "besar") zoom(skala * 1.2);
      if (a === "kecil") zoom(skala / 1.2);
      if (a === "pas") { zoom(Math.min(1, (view.clientWidth - 8) / stage._W, (view.clientHeight - 8) / stage._H)); tengah(); }
      if (a === "mode") {
        var d = el.classList.toggle("daftar"); b.textContent = d ? "Mode peta" : "Mode daftar";
        Array.prototype.forEach.call(bar.querySelectorAll("button:not([data-a=mode])"), function (x) { x.hidden = d; });
        if (!d) { gambar(); tengah(); }
      }
    });

    /* geser dengan tetikus; di layar sentuh cukup digulir biasa */
    var geser = false, mulai = null;
    view.addEventListener("pointerdown", function (e) { if (e.pointerType === "mouse" && e.button === 0) mulai = { x: e.clientX, y: e.clientY, l: view.scrollLeft, t: view.scrollTop }; });
    window.addEventListener("pointermove", function (e) {
      if (!mulai) return;
      var dx = e.clientX - mulai.x, dy = e.clientY - mulai.y;
      if (!geser && Math.abs(dx) + Math.abs(dy) > 6) { geser = true; view.classList.add("drag"); }
      if (geser) { view.scrollLeft = mulai.l - dx; view.scrollTop = mulai.t - dy; }
    });
    window.addEventListener("pointerup", function () { mulai = null; view.classList.remove("drag"); setTimeout(function () { geser = false; }, 0); });
    view.addEventListener("wheel", function (e) { if (e.ctrlKey) { e.preventDefault(); zoom(skala * (e.deltaY < 0 ? 1.1 : 1 / 1.1)); } }, { passive: false });

    el.classList.add("ready");
    var lebar = 0;
    function mulaiGambar() {
      if (!view.clientWidth || view.clientWidth === lebar) return;
      var baru = lebar === 0; lebar = view.clientWidth;
      if (baru) buka(mini && total <= 18 ? 99 : 1);
      gambar();
      if (baru && mini) { var s = Math.min(1, (view.clientWidth - 8) / stage._W, 552 / stage._H); if (s >= .74) { skala = s; ukur(); } }
      tengah();
    }
    mulaiGambar();
    if ("ResizeObserver" in window) new ResizeObserver(mulaiGambar).observe(view);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (view.clientWidth) { gambar(); tengah(); } });
  }

  function boot() {
    Array.prototype.forEach.call(document.querySelectorAll(".mm"), Peta);
    /* pemilih peta di halaman Peta Konsep */
    var bar = document.getElementById("pilihPeta"); if (!bar) return;
    function tampil(k, gulir) {
      var ada = false;
      Array.prototype.forEach.call(bar.children, function (b) { var on = b.dataset.peta === k; ada = ada || on; b.setAttribute("aria-selected", String(on)); });
      if (!ada) return;
      Array.prototype.forEach.call(document.querySelectorAll("[data-panel]"), function (p) { p.hidden = p.dataset.panel !== k; });
      if (gulir) history.replaceState(null, "", "#" + k);
    }
    bar.addEventListener("click", function (e) { var b = e.target.closest("button"); if (b) tampil(b.dataset.peta, true); });
    tampil((location.hash || "#pemsis").slice(1)); 
    if (!bar.querySelector('[aria-selected="true"]')) tampil("pemsis");
    window.addEventListener("hashchange", function () { tampil(location.hash.slice(1)); });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();
