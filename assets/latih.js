/* Mesin latihan: derajat bebas dan tabel ANOVA bolong, soal baru tanpa habis. */
(function () {
  "use strict";
  var akar = document.getElementById("mesin-latih"); if (!akar) return;

  /* ---------- sebaran F (untuk menampilkan f tabel) ---------- */
  function lnG(x) {
    var c = [76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, 0.001208650973866179, -0.000005395239384953];
    var y = x, t = x + 5.5, s = 1.000000000190015; t -= (x + 0.5) * Math.log(t);
    for (var j = 0; j < 6; j++) s += c[j] / ++y;
    return -t + Math.log(2.5066282746310005 * s / x);
  }
  function cf(a, b, x) {
    var m, m2, aa, del, qab = a + b, qap = a + 1, qam = a - 1, c = 1, d = 1 - qab * x / qap, T = 1e-30;
    if (Math.abs(d) < T) d = T; d = 1 / d; var h = d;
    for (m = 1; m <= 200; m++) {
      m2 = 2 * m; aa = m * (b - m) * x / ((qam + m2) * (a + m2));
      d = 1 + aa * d; if (Math.abs(d) < T) d = T; c = 1 + aa / c; if (Math.abs(c) < T) c = T; d = 1 / d; h *= d * c;
      aa = -(a + m) * (qab + m) * x / ((a + m2) * (qap + m2));
      d = 1 + aa * d; if (Math.abs(d) < T) d = T; c = 1 + aa / c; if (Math.abs(c) < T) c = T; d = 1 / d; del = d * c; h *= del;
      if (Math.abs(del - 1) < 3e-9) break;
    }
    return h;
  }
  function ib(a, b, x) {
    if (x <= 0) return 0; if (x >= 1) return 1;
    var bt = Math.exp(lnG(a + b) - lnG(a) - lnG(b) + a * Math.log(x) + b * Math.log(1 - x));
    return x < (a + 1) / (a + b + 2) ? bt * cf(a, b, x) / a : 1 - bt * cf(b, a, 1 - x) / b;
  }
  function ftabel(al, d1, d2) {
    var lo = 0, hi = 1000, i, m;
    for (i = 0; i < 80; i++) { m = (lo + hi) / 2; if (ib(d2 / 2, d1 / 2, d2 / (d2 + d1 * m)) > al) lo = m; else hi = m; }
    return (lo + hi) / 2;
  }

  /* ---------- bantuan ---------- */
  function acak(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function pilih(x) { return x[acak(0, x.length - 1)]; }
  function tulis(v, d) { var s = (Math.round(v * 1e6) / 1e6).toFixed(d == null ? 2 : d); if (s.indexOf(".") > -1 && d == null) s = s.replace(/0+$/, "").replace(/\.$/, ""); return s.replace(".", ",").replace("-", "−"); }
  function baca(s) { s = String(s).trim().replace(/−/g, "-").replace(/\s/g, ""); if (!s) return NaN; if (s.indexOf(",") > -1) s = s.replace(/\./g, "").replace(",", "."); return Number(s); }
  function el(t, c, h) { var e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; }

  /* ---------- soal derajat bebas ---------- */
  var CERITA = {
    rtl: [["merek lampu", "lampu"], ["jenis pupuk", "petak"], ["metode belajar", "siswa"], ["resep roti", "adonan"], ["jenis oli", "mesin"]],
    blok: [["pupuk", "blok tanah"], ["cara kerja", "operator"], ["merek ban", "mobil"], ["obat", "kelompok umur"]],
    fak: [["jenis mesin", "shift"], ["suhu", "tekanan"], ["jenis kopi", "suhu air"], ["bahan", "kecepatan"]]
  };
  function soalDB() {
    var J = [
      function () {
        var c = pilih(CERITA.rtl), a = acak(3, 7), n = acak(3, 8), N = a * n;
        return { t: "<b>RTL.</b> " + a + " " + c[0] + " diuji, masing-masing pada " + n + " " + c[1] + ".",
          b: [["Perlakuan", a - 1, a + " − 1"], ["Galat", N - a, N + " − " + a], ["Total", N - 1, N + " − 1"]] };
      },
      function () {
        var c = pilih(CERITA.rtl), a = acak(3, 5), u = [], N = 0, i; for (i = 0; i < a; i++) { u.push(acak(3, 9)); N += u[i]; }
        return { t: "<b>RTL tidak seimbang.</b> " + a + " " + c[0] + " diuji. Banyaknya " + c[1] + ": " + u.join(", ") + ".",
          b: [["Perlakuan", a - 1, a + " − 1"], ["Galat", N - a, "jumlah data " + u.join(" + ") + " = " + N + ", lalu " + N + " − " + a], ["Total", N - 1, N + " − 1"]] };
      },
      function () {
        var c = pilih(CERITA.blok), k = acak(3, 6), b = acak(3, 7);
        return { t: "<b>RBTL.</b> " + k + " " + c[0] + " dicoba sekali di tiap " + c[1] + ". Ada " + b + " " + c[1] + ".",
          b: [["Perlakuan", k - 1, k + " − 1"], ["Blok", b - 1, b + " − 1"], ["Galat", (k - 1) * (b - 1), (k - 1) + " × " + (b - 1)], ["Total", k * b - 1, k * b + " − 1"]] };
      },
      function () {
        var r = acak(4, 7);
        return { t: "<b>Bujur sangkar Latin.</b> " + r + " perlakuan, " + r + " baris, " + r + " kolom.",
          b: [["Baris", r - 1, r + " − 1"], ["Kolom", r - 1, r + " − 1"], ["Perlakuan", r - 1, r + " − 1"], ["Galat", (r - 1) * (r - 2), (r - 1) + " × " + (r - 2)], ["Total", r * r - 1, r * r + " − 1"]] };
      },
      function () {
        var c = pilih(CERITA.fak), a = acak(2, 5), b = acak(2, 4), n = acak(2, 5);
        return { t: "<b>Faktorial dua faktor.</b> " + a + " level " + c[0] + " (A) × " + b + " level " + c[1] + " (B), " + n + " ulangan tiap kombinasi.",
          b: [["Faktor A", a - 1, a + " − 1"], ["Faktor B", b - 1, b + " − 1"], ["Interaksi AB", (a - 1) * (b - 1), (a - 1) + " × " + (b - 1)], ["Galat", a * b * (n - 1), a + " × " + b + " × " + (n - 1)], ["Total", a * b * n - 1, a * b * n + " − 1"]] };
      },
      function () {
        var a = 2, b = acak(2, 3), c = acak(2, 4), n = acak(2, 3), N = a * b * c * n;
        return { t: "<b>Faktorial tiga faktor.</b> A = " + a + " level, B = " + b + " level, C = " + c + " level, " + n + " ulangan.",
          b: [["Faktor C", c - 1, c + " − 1"], ["Interaksi BC", (b - 1) * (c - 1), (b - 1) + " × " + (c - 1)], ["Interaksi ABC", (a - 1) * (b - 1) * (c - 1), (a - 1) + " × " + (b - 1) + " × " + (c - 1)], ["Galat", a * b * c * (n - 1), a + " × " + b + " × " + c + " × " + (n - 1)], ["Total", N - 1, N + " − 1"]] };
      },
      function () {
        var k = acak(2, 4), n = acak(2, 4), m = Math.pow(2, k);
        return { t: "<b>Faktorial 2 pangkat " + k + "</b> dengan " + n + " ulangan.",
          b: [["Tiap efek (misalnya A)", 1, "dua level, jadi 2 − 1"], ["Banyaknya efek yang bisa dihitung", m - 1, m + " − 1"], ["Galat", m * (n - 1), m + " × " + (n - 1)], ["Total", m * n - 1, m * n + " − 1"]] };
      },
      function () {
        var a = acak(2, 5), n = acak(4, 8), N = a * n;
        return { t: "<b>ANCOVA.</b> " + a + " kelompok, masing-masing " + n + " data, satu kovariat.",
          b: [["Kovariat", 1, "satu kemiringan yang ditaksir"], ["Perlakuan", a - 1, a + " − 1"], ["Galat", N - a - 1, N + " − " + a + " − 1"]] };
      },
      function () {
        var p = acak(2, 5), n = acak(12, 30);
        return { t: "<b>Regresi berganda.</b> " + p + " prediktor, " + n + " data.",
          b: [["Regresi", p, "sama dengan banyaknya prediktor"], ["Galat sisa", n - p - 1, n + " − " + p + " − 1"], ["Total", n - 1, n + " − 1"]] };
      }
    ];
    var s = pilih(J)(); s.jenis = "db"; return s;
  }

  /* ---------- soal tabel ANOVA bolong ---------- */
  function soalTabel() {
    var a = acak(3, 6), n = acak(3, 6), N = a * n, rg = pilih([2, 3, 4, 5, 6, 8, 10]), f = pilih([0.5, 0.8, 1.2, 1.5, 2, 2.5, 3, 3.5, 4, 5, 6, 8]);
    var V = { dbA: a - 1, dbG: N - a, dbT: N - 1, rkG: rg, f: f, rkA: f * rg }; V.jkA = V.rkA * V.dbA; V.jkG = rg * V.dbG; V.jkT = V.jkA + V.jkG;
    var P = [
      { tahu: ["jkA", "jkT"], t: a + " perlakuan, masing-masing " + n + " ulangan." },
      { tahu: ["dbA", "dbT", "rkA", "rkG"], t: "Sebagian output ANOVA satu faktor terhapus." },
      { tahu: ["f", "rkG", "dbA", "dbG"], t: "Sebagian output ANOVA satu faktor terhapus." },
      { tahu: ["jkA", "rkA", "jkT", "dbT"], t: "Sebagian output ANOVA satu faktor terhapus." }
    ], p = pilih(P), ft = ftabel(0.05, V.dbA, V.dbG);
    var cara = {
      dbA: "banyaknya perlakuan − 1" + (p.tahu.indexOf("rkA") > -1 && p.tahu.indexOf("jkA") > -1 ? ", atau JK ÷ RK = " + tulis(V.jkA) + " ÷ " + tulis(V.rkA) : " = " + a + " − 1"),
      dbG: V.dbT + " − " + V.dbA, dbT: p.tahu.indexOf("dbG") > -1 ? V.dbA + " + " + V.dbG : N + " − 1",
      jkA: p.tahu.indexOf("rkA") > -1 || p.tahu.indexOf("f") > -1 ? "RK × db = " + tulis(V.rkA) + " × " + V.dbA : "",
      jkG: p.tahu.indexOf("jkT") > -1 ? tulis(V.jkT) + " − " + tulis(V.jkA) : "RK × db = " + tulis(V.rkG) + " × " + V.dbG,
      jkT: tulis(V.jkA) + " + " + tulis(V.jkG), rkA: p.tahu.indexOf("f") > -1 ? "f × RK galat = " + tulis(V.f) + " × " + tulis(V.rkG) : "JK ÷ db = " + tulis(V.jkA) + " ÷ " + V.dbA,
      rkG: "JK ÷ db = " + tulis(V.jkG) + " ÷ " + V.dbG, f: "RK perlakuan ÷ RK galat = " + tulis(V.rkA) + " ÷ " + tulis(V.rkG)
    };
    return { jenis: "tabel", t: "<b>Lengkapi tabelnya.</b> " + p.t + " f tabel 5% = " + tulis(ft, 2) + ".", V: V, tahu: p.tahu, cara: cara, nyata: f > ft, ft: ft };
  }

  /* ---------- tampilan ---------- */
  var mode = "db", S = null, skor = { b: 0, n: 0 }, sudah = false;
  var NM = { dbA: "db perlakuan", dbG: "db galat", dbT: "db total", jkA: "JK perlakuan", jkG: "JK galat", jkT: "JK total", rkA: "RK perlakuan", rkG: "RK galat", f: "f hitung" };
  akar.innerHTML = '<div class="ml__m" role="group" aria-label="Jenis latihan"><button type="button" data-m="db" aria-pressed="true">Derajat bebas</button><button type="button" data-m="tabel" aria-pressed="false">Tabel ANOVA bolong</button></div>' +
    '<p class="ml__t"></p><div class="ml__i"></div><div class="ml__a"><button type="button" class="btn btn--primary" data-a="cek">Periksa</button><button type="button" class="btn btn--ghost" data-a="kunci">Lihat jawaban</button><button type="button" class="btn btn--ghost" data-a="baru">Soal baru</button></div><div class="ml__h" aria-live="polite"></div>';
  var T = akar.querySelector(".ml__t"), I = akar.querySelector(".ml__i"), H = akar.querySelector(".ml__h");
  function masuk(k, nm) { return '<input inputmode="decimal" autocomplete="off" data-k="' + k + '" aria-label="' + nm + '" placeholder="?">'; }
  function baru() {
    S = mode === "db" ? soalDB() : soalTabel(); sudah = false; H.innerHTML = ""; T.innerHTML = S.t;
    if (S.jenis === "db") {
      I.innerHTML = '<div class="tablewrap"><table class="rapat"><thead><tr><th>Sumber</th><th class="num">db</th></tr></thead><tbody>' + S.b.map(function (r, i) { return "<tr><td>" + r[0] + '</td><td class="num">' + masuk(i, "db " + r[0]) + "</td></tr>"; }).join("") + "</tbody></table></div>";
    } else {
      var c = function (k) { return S.tahu.indexOf(k) > -1 ? "<b>" + tulis(S.V[k]) + "</b>" : masuk(k, NM[k]); };
      I.innerHTML = '<div class="tablewrap"><table class="rapat"><thead><tr><th>Sumber</th><th class="num">JK</th><th class="num">db</th><th class="num">RK</th><th class="num">f hitung</th></tr></thead><tbody>' +
        '<tr><td>Perlakuan</td><td class="num">' + c("jkA") + '</td><td class="num">' + c("dbA") + '</td><td class="num">' + c("rkA") + '</td><td class="num">' + c("f") + "</td></tr>" +
        '<tr><td>Galat</td><td class="num">' + c("jkG") + '</td><td class="num">' + c("dbG") + '</td><td class="num">' + c("rkG") + "</td><td></td></tr>" +
        '<tr><td>Total</td><td class="num">' + c("jkT") + '</td><td class="num">' + c("dbT") + "</td><td></td><td></td></tr></tbody></table></div>" +
        '<label class="ml__k">Kesimpulan: <select data-k="putusan"><option value="">pilih…</option><option value="1">Perlakuan berpengaruh nyata</option><option value="0">Belum terbukti berpengaruh</option></select></label>';
    }
  }
  function nilai(k) { return S.jenis === "db" ? S.b[+k][1] : S.V[k]; }
  function cek() {
    var ok = 0, isi = 0, all = I.querySelectorAll("[data-k]");
    Array.prototype.forEach.call(all, function (e) {
      var k = e.getAttribute("data-k"), v, b; e.classList.remove("ok", "no");
      if (e.tagName === "SELECT") { if (e.value === "") return; isi++; b = (e.value === "1") === S.nyata; }
      else { v = baca(e.value); if (isNaN(v)) return; isi++; b = Math.abs(v - nilai(k)) <= Math.max(0.011, Math.abs(nilai(k)) * 0.005); }
      e.classList.add(b ? "ok" : "no"); if (b) ok++;
    });
    if (!isi) { H.innerHTML = "<p>Isi dulu kotaknya, lalu tekan Periksa.</p>"; return; }
    if (isi < all.length) { H.innerHTML = "<p>" + ok + " dari " + isi + " yang diisi sudah benar. Masih ada " + (all.length - isi) + " kotak kosong.</p>"; return; }
    var penuh = ok === all.length; if (!sudah) { skor.n++; if (penuh) skor.b++; sudah = true; }
    H.innerHTML = "<p><b>" + (penuh ? "Benar semua!" : ok + " dari " + all.length + " benar.") + "</b> " + (penuh ? "" : "Kotak merah masih keliru. ") + "Skor sesi ini: " + skor.b + " dari " + skor.n + " soal sempurna sekali coba.</p>";
  }
  function kunci() {
    sudah = true;
    Array.prototype.forEach.call(I.querySelectorAll("[data-k]"), function (e) {
      e.classList.remove("ok", "no"); if (e.tagName === "SELECT") e.value = S.nyata ? "1" : "0"; else e.value = tulis(nilai(e.getAttribute("data-k")));
    });
    var L = S.jenis === "db" ? S.b.map(function (r) { return "<li>" + r[0] + " = " + r[2] + " = <b>" + r[1] + "</b></li>"; })
      : ["dbA", "dbT", "dbG", "rkA", "jkA", "jkG", "jkT", "rkG", "f"].filter(function (k) { return S.tahu.indexOf(k) < 0; }).map(function (k) { return "<li>" + NM[k] + ": " + S.cara[k] + " = <b>" + tulis(S.V[k]) + "</b></li>"; })
        .concat("<li>f hitung " + tulis(S.V.f) + (S.nyata ? " &gt; " : " &lt; ") + "f tabel " + tulis(S.ft, 2) + ", jadi perlakuan <b>" + (S.nyata ? "berpengaruh nyata" : "belum terbukti berpengaruh") + "</b></li>");
    H.innerHTML = "<p><b>Caranya:</b></p><ul>" + L.join("") + "</ul>";
  }
  akar.addEventListener("click", function (e) {
    var m = e.target.closest("[data-m]"), a = e.target.closest("[data-a]");
    if (m) { mode = m.getAttribute("data-m"); Array.prototype.forEach.call(akar.querySelectorAll("[data-m]"), function (x) { x.setAttribute("aria-pressed", String(x === m)); }); baru(); }
    if (a) ({ cek: cek, kunci: kunci, baru: baru })[a.getAttribute("data-a")]();
  });
  akar.addEventListener("keydown", function (e) { if (e.key === "Enter" && e.target.tagName === "INPUT") { e.preventDefault(); cek(); } });
  baru();
})();
