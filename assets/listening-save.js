/*!
 * IGCSE Educational Platform — keeps listening answers safe
 * Loaded after a listening test's own script. Saves the name, class, answers and
 * number of plays on this device, and puts them back after a reload.
 *   data-key   where the test keeps its result (the draft sits next to it)
 *   data-exam  mid-terms and finals: the draft is removed on submission, so the
 *              next student on a shared computer never sees a marked paper
 */
(function () {
  "use strict";
  var me = document.currentScript, KEY = me.getAttribute("data-key"), DK = KEY + "-draft", EXAM = me.hasAttribute("data-exam");
  var restoring = false, gone = false;

  function read(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }
  function drop() { gone = true; try { localStorage.removeItem(DK); } catch (e) {} }
  function values() {
    return Q.map(function (q, i) {
      if (q.type === "t") return $("#a" + i).value;
      var c = document.querySelector("input[name=a" + i + "]:checked");
      return c ? +c.value : "";
    });
  }
  function keep() {
    if (restoring || gone) return;
    var a = values(), old = read(DK);
    var heard = teacher ? (old && old.p) || {} : Object.assign({}, plays);   /* a teacher's plays never use up a student's */
    var used = a.some(function (v) { return v !== ""; }) || $("#nm").value.trim() || Object.keys(heard).some(function (k) { return heard[k] > 0; });
    if (!used) return;
    try { localStorage.setItem(DK, JSON.stringify({ n: $("#nm").value, c: $("#cl").value, a: a, p: heard, d: submitted ? 1 : 0, t: submitted && old && old.t || Date.now() })); } catch (e) {}
  }
  function button(text, fn) {
    var b = document.createElement("button");
    b.type = "button"; b.className = "btn ghost"; b.textContent = text; b.onclick = fn;
    return b;
  }
  function restart() { drop(); location.reload(); }
  function again() {
    var b = button("Try this test again", restart), p = document.createElement("p");
    p.style.margin = "14px 0 0"; p.appendChild(b); $("#res").appendChild(p);
  }

  var markNow = mark;
  mark = function () {
    markNow();
    if (EXAM) drop(); else { keep(); again(); }
  };

  var d = read(DK);
  if (d && Array.isArray(d.a) && d.a.length === Q.length) {
    restoring = true;
    $("#nm").value = d.n || ""; $("#cl").value = d.c || "";
    Q.forEach(function (q, i) {
      var v = d.a[i];
      if (v === "" || v == null) return;
      if (q.type === "t") $("#a" + i).value = v;
      else { var r = document.querySelector("input[name=a" + i + '][value="' + (+v) + '"]'); if (r) r.checked = true; }
    });
    Object.keys(plays).forEach(function (id) { plays[id] = Math.min(2, +(d.p && d.p[id]) || 0); refresh(id); });
    if (d.d && !EXAM) {
      /* show the marked paper again without writing a new result or moving the page */
      var was = null, res = $("#res");
      try { was = localStorage.getItem(KEY); } catch (e) {}
      res.scrollIntoView = function () {};
      markNow(); again();
      delete res.scrollIntoView;
      try { if (was !== null) localStorage.setItem(KEY, was); } catch (e) {}
    } else {
      $("#cnt").textContent = answered() + " of " + Q.length + " answered";
      var note = document.createElement("div");
      note.className = "notice"; note.setAttribute("role", "status"); note.id = "keptNote";
      note.style.cssText = "display:flex;flex-wrap:wrap;gap:8px 14px;align-items:center;justify-content:space-between;margin:12px 0";
      var s = document.createElement("span");
      s.textContent = "Your saved answers are back" + (d.n ? ", " + d.n : "") + ". Not you?";
      var sure = false, b = button("Start again", function () {
        if (sure) return restart();
        sure = true; b.textContent = "Delete these answers?";
      });
      note.appendChild(s); note.appendChild(b);
      document.querySelector(".who").insertAdjacentElement("afterend", note);
    }
    restoring = false;
  }

  document.addEventListener("input", keep);
  document.addEventListener("change", keep);
  document.addEventListener("click", function () { setTimeout(keep, 0); });
  window.addEventListener("pagehide", keep);
})();
