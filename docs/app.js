(function () {
  "use strict";
  var $ = function (s) { return document.querySelector(s); }, D, W = 0.6, A, B;
  var pct = function (x, d) { return (x >= 0 ? "+" : "") + (x * 100).toFixed(d == null ? 1 : d) + "%"; };

  /* same maths as pipeline/dd.py */
  function drawdown(v) {
    var peak = 0, best = 0, bp = 0, bt = 0, i, hi = v[0];
    for (i = 0; i < v.length; i++) { if (v[i] > v[peak]) peak = i; var dd = v[i] / v[peak] - 1; if (dd < best) { best = dd; bp = peak; bt = i; } if (v[i] > hi) hi = v[i]; }
    var rec = null; if (best < 0) for (i = bt + 1; i < v.length; i++) if (v[i] >= v[bp]) { rec = i; break; }
    return { maxDD: best, peak: bp, trough: bt, rec: rec, finalDD: v[v.length - 1] / hi - 1, total: v[v.length - 1] / v[0] - 1 };
  }
  function blend(s, a, w) { return s.map(function (x, i) { return w * x / s[0] + (1 - w) * a[i] / a[0]; }); }

  function slice() {
    var a = $("#from").value, b = $("#to").value, ix = [];
    D.dates.forEach(function (d, i) { if (d >= a && d <= b) ix.push(i); });
    return ix;
  }
  function render() {
    var ix = slice(), svg = $("#chart");
    if (ix.length < 2) { $("#stats").innerHTML = "<div class='stat'><small>No data</small><b>Pick a longer window</b></div>"; svg.innerHTML = ""; return; }
    var dates = ix.map(function (i) { return D.dates[i]; }), spy = ix.map(function (i) { return D.SPY[i]; }), agg = ix.map(function (i) { return D.AGG[i]; });
    var v = blend(spy, agg, W), r = drawdown(v), vs = spy.map(function (x) { return x / spy[0]; }), va = agg.map(function (x) { return x / agg[0]; });
    var ds = drawdown(vs), da = drawdown(va);
    $("#h1").innerHTML = r.maxDD <= -.05 ? "It went<br>" + Math.abs(r.maxDD * 100).toFixed(0) + "% under." : "Barely<br>got wet.";
    $("#stats").innerHTML =
      stat("Total return", pct(r.total), dates[0] + " to " + dates[dates.length - 1], r.total < 0) +
      stat("Worst drawdown", pct(r.maxDD), "SPY alone " + pct(ds.maxDD, 0) + ", AGG alone " + pct(da.maxDD, 0), true) +
      stat("Peak → trough", sd(dates[r.peak]) + " → " + sd(dates[r.trough]), (r.trough - r.peak) + " sessions down", false) +
      stat("Recovery", r.rec == null ? "Not recovered" : fd(dates[r.rec]), r.rec == null ? "ends " + pct(r.finalDD) + " below its high" : (r.rec - r.trough) + " sessions back up", r.rec == null) +
      stat("Final drawdown", pct(r.finalDD), "last day vs highest day", r.finalDD < -.0005);
    chart(dates, v.map(function (x) { return x * 100; }), vs.map(function (x) { return x * 100; }), va.map(function (x) { return x * 100; }), r);
  }
  function stat(k, v, s, neg) { return "<div class='stat'><small>" + k + "</small><b" + (neg ? " class='neg'" : "") + ">" + v + "</b><em>" + s + "</em></div>"; }
  function sd(d) { return new Date(d + "T00:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "2-digit", timeZone: "UTC" }); }
  function fd(d) { return new Date(d + "T00:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }); }

  function chart(dates, v, s, a, r) {
    var w = 1000, h = 520, L = 46, R = 14, T = 14, split = 330, bot = 490, n = dates.length;
    var all = v.concat(s, a), lo = Math.floor(Math.min.apply(0, all) / 10) * 10, hi = Math.ceil(Math.max.apply(0, all) / 10) * 10;
    var X = function (i) { return L + i / (n - 1) * (w - L - R); }, Y = function (x) { return T + (1 - (x - lo) / (hi - lo)) * (split - T); };
    var path = function (arr) { return arr.map(function (x, i) { return (i ? "L" : "M") + X(i).toFixed(1) + " " + Y(x).toFixed(1); }).join(""); };
    var out = "", st; for (st = lo; st <= hi; st += 10) out += "<line class='grid' x1='" + L + "' x2='" + w + "' y1='" + Y(st) + "' y2='" + Y(st) + "'/><text x='4' y='" + (Y(st) + 4) + "'>" + st + "</text>";
    out += "<path d='" + path(a) + "' fill='none' stroke='#7f9a6b' stroke-width='1.5'/><path d='" + path(s) + "' fill='none' stroke='#d99a2b' stroke-width='1.5'/><path d='" + path(v) + "' fill='none' stroke='#0b3f5e' stroke-width='2.6'/>";
    // underwater panel
    var hv = [], m = v[0]; v.forEach(function (x) { m = Math.max(m, x); hv.push(x / m - 1); });
    var dmin = Math.min(-.1, r.maxDD - .02), U = function (d) { return split + 36 + (d / dmin) * (bot - split - 36); };
    out += "<text x='4' y='" + (split + 28) + "'>0%</text><line class='grid' x1='" + L + "' x2='" + w + "' y1='" + U(0) + "' y2='" + U(0) + "'/><text x='4' y='" + (bot + 4) + "'>" + (dmin * 100).toFixed(0) + "%</text><text x='" + L + "' y='" + (split + 22) + "' style='fill:#c8432b'>UNDERWATER</text>";
    out += "<path d='M" + X(0) + " " + U(0) + hv.map(function (d, i) { return "L" + X(i).toFixed(1) + " " + U(d).toFixed(1); }).join("") + "L" + X(n - 1) + " " + U(0) + "Z' fill='rgba(200,67,43,.35)' stroke='#c8432b' stroke-width='1'/>";
    var ms = [[r.peak, "peak", "#0b3f5e"], [r.trough, "trough", "#c8432b"]]; if (r.rec != null) ms.push([r.rec, "recovered", "#1b6f9a"]);
    ms.forEach(function (m2) { var x = X(m2[0]); out += "<line x1='" + x + "' x2='" + x + "' y1='" + T + "' y2='" + bot + "' stroke='" + m2[2] + "' stroke-dasharray='4 4' stroke-opacity='.7'/><circle cx='" + x + "' cy='" + Y(v[m2[0]]) + "' r='5' fill='" + m2[2] + "'/><text x='" + Math.min(x + 6, w - 70) + "' y='" + (T + 12) + "' style='fill:" + m2[2] + "'>" + m2[1] + "</text>"; });
    var step = Math.max(1, Math.floor(n / 6)); for (var i = 0; i < n; i += step) out += "<text x='" + X(i) + "' y='" + (h - 6) + "'>" + dates[i].slice(0, 7) + "</text>";
    out += "<line id='cur' y1='" + T + "' y2='" + bot + "' stroke='#0d2233' stroke-opacity='.5' visibility='hidden'/>";
    $("#chart").innerHTML = out;
    var tip = $("#tip"), box = $(".chartbox");
    function move(e) {
      var b = $("#chart").getBoundingClientRect(), cx = (e.clientX - b.left) / b.width * w, i = Math.max(0, Math.min(n - 1, Math.round((cx - L) / (w - L - R) * (n - 1))));
      var c = $("#cur"); c.setAttribute("x1", X(i)); c.setAttribute("x2", X(i)); c.setAttribute("visibility", "visible");
      tip.hidden = false; tip.textContent = dates[i] + "  60/40 " + v[i].toFixed(1) + "  SPY " + s[i].toFixed(1) + "  AGG " + a[i].toFixed(1) + "  under " + (hv[i] * 100).toFixed(1) + "%";
      var px = (X(i) / w) * b.width; tip.style.left = Math.min(px + 12, b.width - tip.offsetWidth - 4) + "px"; tip.style.top = "8px";
    }
    var sv = $("#chart"); sv.onpointermove = move; sv.onpointerleave = function () { tip.hidden = true; var c = $("#cur"); if (c) c.setAttribute("visibility", "hidden"); };
  }

  function selftest() {
    var v = [100, 120, 90, 108], r = drawdown(v);
    $("#selftest").textContent = "drawdown([100, 120, 90, 108])\n  total        " + pct(r.total, 1) + "   (expect +8.0%)\n  worst        " + pct(r.maxDD, 1) + "  (expect -25.0%)\n  final        " + pct(r.finalDD, 1) + "  (expect -10.0%)\n  peak index   " + r.peak + ", trough index " + r.trough + ", recovery " + (r.rec == null ? "none" : r.rec);
  }

  fetch("data/prices.json").then(function (r) { return r.json(); }).then(function (d) {
    D = d; var last = d.dates[d.dates.length - 1];
    $("#from").min = $("#to").min = d.dates[0]; $("#from").max = $("#to").max = last;
    function set(a, b) { $("#from").value = a; $("#to").value = b; }
    set("2007-10-01", "2009-03-31");
    document.querySelectorAll("#presets button").forEach(function (b) { b.onclick = function () {
      document.querySelectorAll("#presets button").forEach(function (x) { x.setAttribute("aria-selected", x === b); });
      if (b.dataset.a !== "custom") set(b.dataset.a, b.dataset.b); else $("#from").focus(); render(); }; });
    ["from", "to"].forEach(function (id) { $("#" + id).onchange = function () {
      document.querySelectorAll("#presets button").forEach(function (x, i) { x.setAttribute("aria-selected", i === 2); }); render(); }; });
    $("#w").oninput = function () { W = this.value / 100; $("#wv").textContent = this.value; render(); };
    render(); selftest();
  });
  /* pour scroll: the water level in the page rises as you read down */
  function pour() { var el = $("#water"); function u() { var p = scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight); el.style.setProperty("--lvl", FX.reduced() ? .04 : (0.04 + p * .5).toFixed(3)); } addEventListener("scroll", u, { passive: true }); u(); }
  pour();
})();
