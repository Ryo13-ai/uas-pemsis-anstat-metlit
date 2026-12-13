/* Simulasi ujian pilihan ganda: soal diambil acak dari bank di halaman yang sama,
   jawaban baru diperiksa di akhir, lalu nilai per topik dan pembahasan ditampilkan. */
(function () {
  "use strict";
  var akar = document.getElementById("ujian"); if (!akar) return;
  var bank = Array.prototype.slice.call(document.querySelectorAll(".pg")).filter(function (p) { return !p.closest("#ujian"); });
  if (!bank.length) return;
  var judul = akar.getAttribute("data-judul") || "Simulasi ujian";
  var KUNCI = "uas3-ujian-" + location.pathname.split("/").pop();

  /* nama topik diambil dari tombol saring, kalau ada */
  var namaTopik = {};
  Array.prototype.forEach.call(document.querySelectorAll("#qfilter button[data-filter]"), function (b) { namaTopik[b.getAttribute("data-filter")] = b.textContent.trim(); });
  function topikDari(p) { return (p.getAttribute("data-topic") || "lain").split(" ")[0]; }

  function kocok(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function ambil(n) {
    var grup = {}, urut = [];
    bank.forEach(function (p) { var t = topikDari(p); if (!grup[t]) { grup[t] = []; urut.push(t); } grup[t].push(p); });
    urut.forEach(function (t) { kocok(grup[t]); });
    var hasil = [], i = 0;
    if (!n || n >= bank.length) return kocok(bank.slice());
    while (hasil.length < n) { var g = grup[urut[i % urut.length]]; if (g.length) hasil.push(g.shift()); i++; }
    return kocok(hasil);
  }
  function jam(d) { var m = Math.floor(d / 60), s = d % 60; return (m < 10 ? "0" : "") + m + ":" + (s < 10 ? "0" : "") + s; }
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }

  /* ---------- riwayat ---------- */
  function bacaRiwayat() { try { return JSON.parse(localStorage.getItem(KUNCI) || "[]"); } catch (e) { return []; } }
  function tulisRiwayat() {
    var r = bacaRiwayat(), w = akar.querySelector(".ujian__riwayat"); if (!w) return;
    if (!r.length) { w.textContent = "Belum ada riwayat simulasi di perangkat ini."; return; }
    w.innerHTML = "Riwayat terakhir: " + r.slice(-5).reverse().map(function (x) { return "<b>" + x.b + "/" + x.n + "</b> (" + Math.round(100 * x.b / x.n) + "%, " + x.t + ")"; }).join(" · ");
  }
  tulisRiwayat();

  /* ---------- layar ujian ---------- */
  var layar, daftar, mulaiPada, detak, selesai = false, soal = [];

  function mulai(n) {
    soal = ambil(n); selesai = false;
    layar = el("div", "uj"); layar.setAttribute("role", "dialog"); layar.setAttribute("aria-modal", "true"); layar.setAttribute("aria-label", judul);
    var bar = el("div", "uj__bar");
    bar.innerHTML = '<b class="uj__judul">' + judul + '</b><span class="uj__prog"></span><span class="uj__jam" aria-label="Waktu berjalan">00:00</span>' +
      '<button type="button" class="uj__sel">Selesai &amp; periksa</button><button type="button" class="uj__x" aria-label="Keluar dari simulasi">✕</button>';
    var isi = el("div", "uj__isi");
    var info = el("p", "uj__info", "Pilih satu jawaban di setiap soal. Jawaban <b>belum diperiksa</b> sampai kamu menekan <b>Selesai &amp; periksa</b>, jadi boleh diganti. Saran waktu: sekitar <b>" + Math.max(1, Math.round(soal.length * 1)) + " menit</b> (1 menit per soal).");
    var hasil = el("div", "uj__hasil"); hasil.hidden = true;
    daftar = el("div", "uj__soal");
    soal.forEach(function (asli, i) {
      var p = asli.cloneNode(true); p.removeAttribute("id"); p.classList.remove("done", "benar"); p.hidden = false;
      var a = p.querySelector(".pg__a"); if (a) a.parentNode.removeChild(a);
      var nomor = p.querySelector(".pg__n"); if (nomor) nomor.textContent = (i + 1) + ".";
      Array.prototype.forEach.call(p.querySelectorAll(".pg__b"), function (b) { b.classList.remove("ok", "no", "pilih"); b.setAttribute("aria-pressed", "false"); });
      p._asli = asli; daftar.appendChild(p);
    });
    var bawah = el("div", "uj__bawah", '<button type="button" class="btn btn--primary uj__sel2">Selesai &amp; periksa</button>');
    isi.appendChild(info); isi.appendChild(hasil); isi.appendChild(daftar); isi.appendChild(bawah);
    layar.appendChild(bar); layar.appendChild(isi); document.body.appendChild(layar);
    document.documentElement.classList.add("uj-buka");

    daftar.addEventListener("click", function (e) {
      if (selesai) return;
      var b = e.target.closest(".pg__b"); if (!b) return;
      var p = b.closest(".pg");
      Array.prototype.forEach.call(p.querySelectorAll(".pg__b"), function (x) { x.classList.toggle("pilih", x === b); x.setAttribute("aria-pressed", String(x === b)); });
      p.classList.add("dijawab"); kemajuan();
    });
    bar.querySelector(".uj__sel").addEventListener("click", minta);
    bawah.querySelector(".uj__sel2").addEventListener("click", minta);
    bar.querySelector(".uj__x").addEventListener("click", keluar);
    mulaiPada = Date.now();
    detak = setInterval(function () { bar.querySelector(".uj__jam").textContent = jam(Math.floor((Date.now() - mulaiPada) / 1000)); }, 1000);
    kemajuan(); layar.scrollTop = 0; bar.querySelector(".uj__sel").focus();
  }

  function kemajuan() {
    var j = daftar.querySelectorAll(".pg.dijawab").length;
    layar.querySelector(".uj__prog").textContent = j + " / " + soal.length + " terjawab";
  }

  function minta() {
    if (selesai) return;
    var kosong = soal.length - daftar.querySelectorAll(".pg.dijawab").length;
    var lama = layar.querySelector(".uj__tanya"); if (lama) lama.parentNode.removeChild(lama);
    if (kosong > 0) {
      var t = el("div", "uj__tanya", "Masih ada <b>" + kosong + " soal</b> yang belum dijawab. Soal kosong dihitung salah. " +
        '<button type="button" class="btn btn--primary">Tetap periksa</button> <button type="button" class="btn btn--ghost">Kembali mengerjakan</button>');
      layar.querySelector(".uj__isi").insertBefore(t, layar.querySelector(".uj__hasil"));
      var bs = t.querySelectorAll("button");
      bs[0].addEventListener("click", function () { t.parentNode.removeChild(t); periksa(); });
      bs[1].addEventListener("click", function () { t.parentNode.removeChild(t); var k = daftar.querySelector(".pg:not(.dijawab)"); if (k) k.scrollIntoView({ block: "center" }); });
      layar.scrollTop = 0; return;
    }
    periksa();
  }

  function periksa() {
    selesai = true; clearInterval(detak);
    var detik = Math.floor((Date.now() - mulaiPada) / 1000), benar = 0, per = {}, urut = [];
    Array.prototype.forEach.call(daftar.querySelectorAll(".pg"), function (p) {
      var pil = p.querySelector(".pg__b.pilih"), ok = p.querySelector("[data-ok]"), t = topikDari(p._asli);
      if (!per[t]) { per[t] = { b: 0, n: 0 }; urut.push(t); }
      per[t].n++; p.classList.add("done");
      if (ok) ok.classList.add("ok");
      if (pil && pil.hasAttribute("data-ok")) { benar++; per[t].b++; p.classList.add("benar"); }
      else { p.classList.add("salah"); if (pil) pil.classList.add("no"); else p.classList.add("kosong"); }
      var a = p._asli.querySelector(".pg__a"); if (a) { var c = a.cloneNode(true); c.open = !p.classList.contains("benar"); p.appendChild(c); }
      Array.prototype.forEach.call(p.querySelectorAll(".pg__b"), function (x) { x.classList.remove("pilih"); });
    });
    /* urutkan rincian menurut urutan bab di tombol saring */
    var urutBab = Object.keys(namaTopik);
    urut.sort(function (x, y) { return urutBab.indexOf(x) - urutBab.indexOf(y); });
    var n = soal.length, pct = Math.round(100 * benar / n);
    var kata = pct >= 85 ? "Sangat siap. Pertahankan!" : pct >= 70 ? "Sudah baik. Ulangi bab yang nilainya paling rendah." : pct >= 50 ? "Lumayan, tetapi masih banyak yang tertukar. Baca lagi bagian \"Istilah yang sering tertukar\" di tiap bab." : "Baca ulang ringkasan tiap bab dulu, lalu coba lagi.";
    var baris = urut.map(function (t) { var x = per[t]; return "<tr><td>" + (namaTopik[t] || t) + '</td><td class="num">' + x.b + " / " + x.n + '</td><td class="num">' + Math.round(100 * x.b / x.n) + "%</td></tr>"; }).join("");
    var h = layar.querySelector(".uj__hasil");
    h.innerHTML = '<div class="uj__nilai"><span>Nilaimu</span><b>' + benar + " / " + n + "</b><i>" + pct + "%</i></div>" +
      '<p class="uj__kata">' + kata + " Waktu: <b>" + jam(detik) + "</b>.</p>" +
      '<div class="tablewrap"><table><thead><tr><th>Topik</th><th class="num">Benar</th><th class="num">Persen</th></tr></thead><tbody>' + baris + "</tbody></table></div>" +
      '<div class="uj__aksi"><button type="button" class="btn btn--ghost" data-a="salah" aria-pressed="false">Tampilkan yang salah saja</button>' +
      '<button type="button" class="btn btn--primary" data-a="lagi">Ulangi dengan soal baru</button><button type="button" class="btn btn--ghost" data-a="tutup">Tutup</button></div>';
    h.hidden = false;
    layar.querySelector(".uj__sel").hidden = true; layar.querySelector(".uj__bawah").hidden = true;
    layar.querySelector(".uj__prog").textContent = "Selesai: " + benar + " benar";
    h.addEventListener("click", function (e) {
      var b = e.target.closest("button[data-a]"); if (!b) return;
      var a = b.getAttribute("data-a");
      if (a === "salah") { var on = b.getAttribute("aria-pressed") !== "true"; b.setAttribute("aria-pressed", String(on)); b.textContent = on ? "Tampilkan semua soal" : "Tampilkan yang salah saja"; daftar.classList.toggle("hanya-salah", on); }
      if (a === "lagi") { var m = soal.length; tutup(); mulai(m); }
      if (a === "tutup") tutup();
    });
    var r = bacaRiwayat(), d = new Date();
    r.push({ b: benar, n: n, t: d.getDate() + "/" + (d.getMonth() + 1) + " " + jam(d.getHours() * 60 + d.getMinutes()).replace(/^(\d+):(\d+)$/, "$1.$2") });
    try { localStorage.setItem(KUNCI, JSON.stringify(r.slice(-20))); } catch (e) {}
    tulisRiwayat(); layar.scrollTop = 0;
  }

  function keluar() {
    if (selesai) { tutup(); return; }
    var lama = layar.querySelector(".uj__tanya"); if (lama) lama.parentNode.removeChild(lama);
    var t = el("div", "uj__tanya", "Keluar sekarang? Jawabanmu tidak akan diperiksa. " +
      '<button type="button" class="btn btn--primary">Ya, keluar</button> <button type="button" class="btn btn--ghost">Lanjut mengerjakan</button>');
    layar.querySelector(".uj__isi").insertBefore(t, layar.querySelector(".uj__hasil"));
    var bs = t.querySelectorAll("button");
    bs[0].addEventListener("click", tutup);
    bs[1].addEventListener("click", function () { t.parentNode.removeChild(t); });
    layar.scrollTop = 0;
  }

  function tutup() {
    clearInterval(detak);
    if (layar && layar.parentNode) layar.parentNode.removeChild(layar);
    document.documentElement.classList.remove("uj-buka");
    var b = akar.querySelector("button[data-n]"); if (b) b.focus();
  }

  akar.addEventListener("click", function (e) {
    var b = e.target.closest("button[data-n]"); if (!b) return;
    mulai(parseInt(b.getAttribute("data-n"), 10) || 0);
  });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && layar && layar.parentNode) keluar(); });
  Array.prototype.forEach.call(akar.querySelectorAll("button[data-n]"), function (b) {
    var n = parseInt(b.getAttribute("data-n"), 10) || 0;
    if (n > bank.length) b.hidden = true;
    if (!n) b.textContent = "Semua (" + bank.length + " soal)";
  });
})();
