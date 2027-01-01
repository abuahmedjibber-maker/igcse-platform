/*!
 * IGCSE Educational Platform — progress reader
 * Every activity already saves its own result on the student's device. This file
 * reads those results (it never changes them) and describes them in one format:
 *   {state:"new"|"started"|"done", pct:0-100|null, note:"…"}
 * Needs assets/catalog.js, which tools/build_home.py generates.
 */
(function () {
  "use strict";
  function raw(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function json(k) { try { var v = JSON.parse(raw(k)); return v === undefined ? null : v; } catch (e) { return null; } }
  function num(x) { return typeof x === "number" && isFinite(x) ? x : null; }
  function pc(a, b) { return b ? Math.max(0, Math.min(100, Math.round(a / b * 100))) : 0; }
  function filled(o) {
    if (!o || typeof o !== "object") return 0;
    return Object.keys(o).filter(function (k) { var v = o[k]; return Array.isArray(v) ? v.length : v !== "" && v != null && v !== false; }).length;
  }
  function NEW() { return { state: "new", pct: null, note: "" }; }
  function started(note) { return { state: "started", pct: null, note: note || "Started" }; }
  function done(p, note) { return { state: "done", pct: p, note: note || "" }; }

  var READ = {
    "lessons": function (c) {
      var best = num(json(c.k + "-best")), slide = num(json(c.k));
      if (best !== null && best > 0) return done(pc(best, 100), "Quiz best " + pc(best, 100) + "%");
      return slide !== null && slide > 1 ? started("Slide " + slide + " reached") : NEW();
    },
    "worksheets": function (c) {
      var s = json(c.k), b = s && s.best && typeof s.best === "object" ? s.best : null;
      var ids = b ? Object.keys(b).filter(function (k) { return b[k] && num(b[k].pct) !== null; }) : [];
      if (!ids.length) return NEW();
      var avg = Math.round(ids.reduce(function (t, k) { return t + b[k].pct; }, 0) / ids.length);
      return ids.length >= 6 ? done(pc(avg, 100), "6 of 6 worksheets") : started(ids.length + " of 6 worksheets · " + avg + "%");
    },
    "listening": function (c) {
      var r = json(c.k), d = json(c.k + "-draft"), n;
      if (r && num(r.best) !== null && num(r.m)) return done(pc(r.best, r.m), r.best + " / " + r.m);
      n = d && Array.isArray(d.a) ? filled(d.a) : 0;
      return n ? started(n + (n === 1 ? " answer" : " answers") + " saved") : NEW();
    },
    "test": function (c) {
      var s = json(c.k);
      if (!s) return NEW();
      if (s.submitted && s.res && num(s.res.total) !== null) return done(pc(s.res.total, c.m), s.res.total + " / " + c.m);
      var n = filled(s.ans || s.a);
      return n ? started(n + (n === 1 ? " answer" : " answers") + " saved") : NEW();
    },
    "history": function (c) {
      var s = json(c.k);
      if (!s) return NEW();
      var h = (Array.isArray(s.history) ? s.history : []).map(function (x) { return x && num(x.score); }).filter(function (x) { return x !== null; });
      if (h.length) {
        var b = Math.max.apply(null, h);
        return done(pc(b, c.m), "Best " + b + " / " + c.m + (h.length > 1 ? " · " + h.length + " attempts" : ""));
      }
      var n = filled(s.ans);
      if (n >= c.m && num(s.score) !== null) return done(pc(s.score, c.m), s.score + " / " + c.m);
      return n ? started(n + " of " + c.m + " answered") : NEW();
    },
    "app": function () {
      var s = json("igcse_platform_v1");
      if (!s || !s.name) return NEW();
      var n = s.lessons ? Object.keys(s.lessons).filter(function (k) { return s.lessons[k] && s.lessons[k].done; }).length : 0;
      return started(n + (n === 1 ? " lesson" : " lessons") + " finished");
    }
  };
  READ["reading-tests"] = READ["geography6"] = READ["writing-tasks"] = READ.test;
  READ["grammar"] = READ["speaking"] = READ.history;

  function read(c) { try { return (READ[c.s] || NEW)(c); } catch (e) { return NEW(); } }

  /* The name the student typed on any activity. */
  function name() {
    var a = json("igcse_platform_v1");
    if (a && typeof a.name === "string" && a.name.trim()) return a.name.trim().slice(0, 40);
    var n = raw("lis-student-name");
    if (n) { try { n = JSON.parse(n); } catch (e) {} if (typeof n === "string" && n.trim()) return n.trim().slice(0, 40); }
    var cat = window.LIS_CATALOG || [];
    for (var i = 0; i < cat.length; i++) {
      var s = json(cat[i].k), v = s && (s.name || s.n);
      if (typeof v === "string" && v.trim()) return v.trim().slice(0, 40);
    }
    return "";
  }

  /* Storage keys that belong to the catalogue: used by backup and restore. */
  function owns(k) {
    if (k === "lis-student-name") return true;
    return (window.LIS_CATALOG || []).some(function (c) {
      if (k === c.k) return true;
      if (c.s === "lessons") return k === c.k + "-best" || k === c.k + "-known";
      if (c.s === "worksheets") return k.indexOf(c.k.replace(/\.v1$/, "")) === 0 && /write$/.test(k);
      return false;
    });
  }
  window.LISProgress = { read: read, name: name, owns: owns };
})();
