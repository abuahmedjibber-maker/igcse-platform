/* Level check: 20 questions, a report by skill, and where to start. */
(function () {
  "use strict";
  var KEY = "jibber_academy_check_v1";
  var SK = [
    { k: "gram", n: "Grammar", ic: "🔧", unit: 5, more: ["Practise grammar in Quick Drill", "go('drill')"] },
    { k: "vocab", n: "Vocabulary", ic: "💡", unit: 6, more: ["Learn a word set", "go('cards','v1')"] },
    { k: "read", n: "Reading", ic: "📖", unit: 1, more: ["Read a passage", "go('reading','r1')"] },
    { k: "summ", n: "Notes and summary", ic: "📝", unit: 1, lesson: "u2l4", more: ["Read a passage and make notes", "go('reading','r2')"] },
    { k: "w", n: "Writing", ic: "✍️", unit: 2, more: ["Write an email", "go('writing','w1')"] }
  ];
  function read() { try { return JSON.parse(localStorage.getItem(KEY)); } catch (e) { return null; } }
  function keep(o) { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {} }
  /* two easier and two harder questions for each skill, always the same ones */
  function pick(k) {
    var all = BANK.slice(0, BASEN).filter(function (q) { return q.type === "mcq" && (k === "w" ? q.t === "wmail" || q.t === "wart" : q.t === k); });
    function four(t) { var x = all.filter(function (q) { return q.tier === t; }); return [x[1], x[Math.floor(x.length * 2 / 3)]]; }
    return four("core").concat(four("ext")).filter(Boolean);
  }
  function items() { var o = []; SK.forEach(function (s) { pick(s.k).forEach(function (q) { o.push({ s: s.k, q: q }); }); }); return o; }
  function report(r) {
    var rows = SK.map(function (s) { return { s: s, c: r.by[s.k][0], n: r.by[s.k][1] }; });
    var weak = rows.slice().sort(function (a, b) { return a.c / a.n - b.c / b.n; }).slice(0, 2);
    var h = '<div class="card"><b>Your result by skill</b><p class="sub" style="margin:4px 0 14px">' + esc(r.date) + " · " + r.c + " of " + r.n + " correct</p>" +
      rows.map(function (x) { var p = pct(x.c, x.n); return '<div style="margin-bottom:13px"><div class="between" style="margin-bottom:5px"><span style="font-weight:600">' + x.s.ic + " " + x.s.n + '</span><span class="tiny">' + x.c + " / " + x.n + "</span></div>" + bar(p, p >= 75 ? "ok" : p >= 50 ? "" : "acc") + "</div>"; }).join("") +
      '<p class="tiny">This is a short guide for choosing where to start. It is not a Cambridge grade.</p></div>';
    h += '<div class="hd"><h3>Start here</h3></div>' + weak.map(function (x) {
      var u = COURSE[x.s.unit];
      return '<button class="rowitem" onclick="go(\'lesson\',\'' + (x.s.lesson || u.lessons[0].id) + '\')"><div class="ic">' + u.ic + '</div><div class="tx"><b>' + esc(u.t) + "</b><span>" + x.s.n + ": course unit " + (x.s.unit + 1) + '</span></div></button>' +
        '<button class="rowitem" onclick="' + x.s.more[1] + '"><div class="ic">' + x.s.ic + '</div><div class="tx"><b>' + x.s.more[0] + "</b><span>" + x.s.n + " practice</span></div></button>";
    }).join("");
    return h;
  }
  RENDER.check = function () {
    var r = read(), v = $("v-check");
    v.innerHTML = backBtn() + head("🧭 Level check", "20 questions, about 12 minutes. You see your strong and weak skills, and where to start.") + '<div id="ckB"></div>';
    var b = $("ckB");
    if (r && r.by) {
      b.innerHTML = report(r) + '<button class="btn gh" style="margin-top:14px" id="ckA">Take the level check again</button>';
      $("ckA").onclick = run;
    } else { b.innerHTML = '<div class="card"><p class="sub" style="margin:0 0 14px">Answer alone and without a dictionary. Nobody else sees the result.</p><button class="btn pri" id="ckA">Start the level check</button></div>'; $("ckA").onclick = run; }
    function run() {
      var it = items(), st = {};
      b.innerHTML = '<div class="card" id="ckQ"></div><div id="ckR"></div>';
      renderQuiz(it.map(function (x) { return x.q; }), $("ckQ"), function () {
        var by = {}, c = 0; SK.forEach(function (s) { by[s.k] = [0, 0]; });
        it.forEach(function (x, i) { by[x.s][1]++; if (st.res[i]) { by[x.s][0]++; c++; } });
        r = { by: by, c: c, n: it.length, date: new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }) };
        keep(r); addXP(30); $("ckR").innerHTML = report(r);
      }, "ck", st);
    }
  };
  var home = RENDER.home;
  RENDER.home = function () {
    home.apply(this, arguments);
    if (!read()) { var d = $("v-home").firstElementChild; if (d) d.insertAdjacentHTML("afterend", '<div class="card"><b>New here? Find your level first</b><p class="sub" style="margin:4px 0 12px">20 questions show you which skills to work on.</p><button class="btn pri sm auto" onclick="go(\'check\')">Take the level check</button></div>'); }
  };
})();
