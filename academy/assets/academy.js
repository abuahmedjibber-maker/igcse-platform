/* Dr. Jibber’s Academy: free plan, trial, membership and access codes.
   Used by platform.html and game.html. Needs config.js and codes.js.
   This runs in the student's browser, so it keeps honest people honest.
   It is not real protection: see LAUNCH.md, "When to build real accounts". */
(function () {
  "use strict";
  var KEY = "jibber_academy_access_v1", DAY = 864e5, A = window.ACADEMY, F = window.FREE_LIMITS;
  var GAME = typeof BANK !== "undefined" && typeof COURSE === "undefined";

  function read() { try { var v = JSON.parse(localStorage.getItem(KEY)); return v && typeof v === "object" ? v : {}; } catch (e) { return {}; } }
  function write(o) { try { localStorage.setItem(KEY, JSON.stringify(o)); return true; } catch (e) { return false; } }
  function h(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function date(t) { return new Date(t).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }); }
  function plan(id) { return A.plans.filter(function (p) { return p.id === id; })[0]; }

  /* Time comes from the codes entered on this device. Taking a code out of codes.js ends it, e.g. after a refund. */
  function until(a) {
    var u = 0;
    (Array.isArray(a.codes) ? a.codes : []).forEach(function (c) {
      var id = window.ACADEMY_CODES ? window.ACADEMY_CODES[c.x] : c.p, p = plan(id);
      if (p) u = Math.max(c.t, u) + p.days * DAY;
    });
    return u;
  }
  function status() {
    var a = read(), now = Date.now(), u = until(a);
    if (u > now) return { full: true, kind: "member", until: u, left: Math.ceil((u - now) / DAY) };
    var end = a.trial ? a.trial + A.freeTrialDays * DAY : 0;
    if (end > now) return { full: true, kind: "trial", until: end, left: Math.ceil((end - now) / DAY) };
    return { full: false, kind: a.codes && a.codes.length ? "ended" : a.trial ? "trialover" : "free", until: u || end };
  }
  function label(s) {
    return s.kind === "member" ? "Member until " + date(s.until)
      : s.kind === "trial" ? "Free trial: " + s.left + (s.left === 1 ? " day" : " days") + " left"
      : s.kind === "ended" ? "Membership ended" : s.kind === "trialover" ? "Free trial ended" : "Free plan";
  }

  /* ---------- what is locked ---------- */
  function at(list, id) { for (var i = 0; i < list.length; i++) if (list[i].id === id) return i; return -1; }
  function locked(v, p) {
    if (!p || status().full) return false;
    if (GAME) return { rush: 1, boss: 1, challenge: 1, team: 1, duel: 1, solo: 1 }[p] ? ["solo", "duel", "team", "challenge", "rush", "boss"].indexOf(p) >= F.games : false;
    if (v === "lesson") { for (var i = 0; i < COURSE.length; i++) if (at(COURSE[i].lessons, p) >= 0) return i >= F.units; return false; }
    if (v === "reading") return at(READING, p) >= F.reading;
    if (v === "listening") return at(LISTENING, p) >= F.listening;
    if (v === "speaking") return at(SPEAKING, p) >= F.speaking;
    if (v === "writing") return at(WRITING, p) >= F.writing;
    if (v === "cards") return at(VOCAB, p) >= F.vocab;
    if (v === "exam") return at(EXAMS, p) >= F.exams;
    return false;
  }

  /* ---------- contact and payment ---------- */
  function contact(text) {
    if (A.whatsapp) return { href: "https://wa.me/" + A.whatsapp.replace(/\D/g, "") + "?text=" + encodeURIComponent(text), name: "WhatsApp" };
    if (A.email) return { href: "mailto:" + A.email + "?subject=" + encodeURIComponent(A.name) + "&body=" + encodeURIComponent(text), name: "email" };
    return null;
  }
  function planHTML(p) {
    var c = contact("Hello " + A.teacher + ", I would like the " + p.name + " plan (" + A.currency + " " + p.price + ")."), pay = p.checkoutUrl, href = pay || (c && c.href);
    return '<div class="ja-plan' + (p.popular ? " pop" : "") + '">' + (p.popular ? '<i>Recommended</i>' : "") + "<b>" + h(p.name) + "</b><strong>" + h(A.currency) + " " + p.price + "</strong><span>" + h(p.covers) +
      (p.perMonth !== p.price ? "<br>About " + h(A.currency) + " " + p.perMonth + " a month" : "") + "</span>" +
      (href ? '<a class="ja-b' + (p.popular ? " go" : "") + '" href="' + h(href) + '" target="_blank" rel="noopener">' + (pay ? "Pay online" : "Ask by " + c.name) + "</a>" : "") + "</div>";
  }

  /* ---------- the membership window ---------- */
  var box = null, from = null;
  function close() { if (!box) return; box.remove(); box = null; document.removeEventListener("keydown", keys, true); if (from && from.focus) from.focus(); }
  function keys(e) {
    if (e.key === "Escape") { e.stopPropagation(); close(); return; }
    if (e.key !== "Tab") return;
    var f = box.querySelectorAll("a[href],button:not([disabled]),input"), first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }
  function open(why) {
    close(); from = document.activeElement;
    var s = status(), a = read(), canTry = !a.trial && !s.full, any = A.plans.some(function (p) { return p.checkoutUrl; }) || contact("");
    box = document.createElement("div"); box.className = "ja-o";
    box.innerHTML = '<div class="ja-w" role="dialog" aria-modal="true" aria-labelledby="jaT"><button class="ja-x" aria-label="Close">×</button>' +
      '<h2 id="jaT">' + h(why || (s.kind === "member" ? "You are a member" : "Membership")) + "</h2>" +
      '<p class="ja-s">' + h(label(s)) + "</p>" +
      (canTry ? '<div class="ja-t"><p><b>Try everything for ' + A.freeTrialDays + " days.</b> No card and no account. When it ends you go back to the free plan, and your work stays.</p>" +
        '<button class="ja-b go" id="jaTry">Start my free trial</button></div>' : "") +
      "<h3>" + (s.kind === "member" ? "Add more time" : "Plans") + '</h3><div class="ja-ps">' + A.plans.map(planHTML).join("") + "</div>" +
      '<p class="ja-n">' + (any ? "After you pay, " + h(A.teacher) + " sends you an access code. Nothing renews by itself." : "Online payment opens soon. Ask " + h(A.teacher) + " for an access code.") +
      " Under 18? Please ask a parent first. " + A.refundDays + "-day money-back guarantee.</p>" +
      '<form id="jaF"><label for="jaC">Have an access code?</label><div><input id="jaC" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="JA-XXXXX-XXXXX"><button class="ja-b">Unlock</button></div><p id="jaM" role="status"></p></form></div>';
    document.body.appendChild(box);
    box.onclick = function (e) { if (e.target === box) close(); };
    box.querySelector(".ja-x").onclick = close;
    var t = box.querySelector("#jaTry");
    if (t) t.onclick = function () {
      var o = read(); if (o.trial) return close();
      o.trial = Date.now();
      if (!write(o)) { msg("This browser is not saving data. Turn off private browsing and try again."); return; }
      done("Your free trial has started. Everything is open for " + A.freeTrialDays + " days.");
    };
    box.querySelector("#jaF").onsubmit = function (e) { e.preventDefault(); redeem(box.querySelector("#jaC").value); };
    document.addEventListener("keydown", keys, true);
    (t || box.querySelector(".ja-x")).focus();
  }
  function msg(t) { var m = box && box.querySelector("#jaM"); if (m) m.textContent = t; }
  function done(t) { close(); paint(); if (typeof toast === "function") toast(t, 4200); if (!GAME && typeof go === "function" && window.DB && DB.name) go(VIEW, VPARAM, true); }

  /* ---------- access codes ---------- */
  function clean(c) { return String(c).toUpperCase().replace(/[^A-Z0-9]/g, "").replace(/^JA/, "").replace(/O/g, "0").replace(/[IL]/g, "1"); }
  function hash(code) {
    var enc = new TextEncoder();
    return crypto.subtle.importKey("raw", enc.encode(clean(code)), "PBKDF2", false, ["deriveBits"]).then(function (k) {
      return crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: enc.encode("jibber-academy-codes"), iterations: 150000 }, k, 128);
    }).then(function (b) { return Array.prototype.map.call(new Uint8Array(b), function (x) { return ("0" + x.toString(16)).slice(-2); }).join(""); });
  }
  function redeem(code) {
    if (clean(code).length !== 10) { msg("A code has ten letters and numbers after JA. Please check it."); return; }
    if (!window.crypto || !crypto.subtle) { msg("Codes need a secure page. Open the site with https."); return; }
    msg("Checking…");
    hash(code).then(function (x) {
      var p = plan((window.ACADEMY_CODES || {})[x]), o = read();
      if (!p) { msg("This code is not correct. Check each letter, or ask for a new one."); return; }
      if ((o.codes || []).some(function (c) { return c.x === x; })) { msg("This code has already been used on this device."); return; }
      o.codes = (o.codes || []).concat({ x: x, p: p.id, t: Date.now() });
      if (!write(o)) { msg("This browser is not saving data. Turn off private browsing and try again."); return; }
      done("Welcome! You are a member until " + date(until(o)) + ".");
    }).catch(function () { msg("The code could not be checked. Please try again."); });
  }

  /* ---------- locks on the page ---------- */
  function target(el) {
    var c = el.getAttribute("onclick") || "", m = c.match(/^go\('(\w+)',\s*'(\w+)'\)/);
    if (GAME) { m = c.match(/^startMode\('(\w+)'\)/); return m ? ["mode", m[1]] : c === "go('challenge')" ? ["mode", "challenge"] : null; }
    return m ? [m[1], m[2]] : null;
  }
  function paint() {
    var els = document.querySelectorAll("[onclick]"), i, t, on;
    for (i = 0; i < els.length; i++) {
      t = target(els[i]); if (!t) continue;
      on = locked(t[0], t[1]);
      if (els[i].classList.contains("ja-l") !== on) {
        els[i].classList.toggle("ja-l", on);
        var k = els[i].querySelector(".ja-k");
        if (on && !k) els[i].insertAdjacentHTML("beforeend", '<span class="ja-k">🔒<span class="ja-h"> Members only</span></span>');
        if (!on && k) k.remove();
      }
    }
    var s = status(), c = document.querySelectorAll(".ja-chip");
    for (i = 0; i < c.length; i++) if (c[i].textContent !== label(s)) c[i].textContent = label(s);
  }
  document.addEventListener("click", function (e) {
    var el = e.target.closest && e.target.closest("[onclick]"), t = el && target(el);
    if (t && locked(t[0], t[1])) { e.preventDefault(); e.stopImmediatePropagation(); open("This one is for members"); }
  }, true);

  window.JA = { status: status, label: label, locked: locked, open: open, redeem: redeem, hash: hash, paint: paint, contact: contact };

  function start() {
    if (!GAME) {
      var _go = go;
      go = function (v, p, n) { if (locked(v, p)) { open("This one is for members"); if (!document.querySelector(".view:not(.hide)")) _go("home", null, true); return; } return _go(v, p, n); };
      var _lib = RENDER.library;
      RENDER.library = function () {
        _lib.apply(this, arguments);
        if (status().full) return;
        var cards = $("v-library").querySelectorAll(".card");
        for (var i = F.library; i < LIBRARY.length && i < cards.length; i++)
          cards[i].innerHTML = '<button class="btn" onclick="JA.open(\'This one is for members\')">🔒 Open with membership</button>';
      };
    }
    new MutationObserver(function () { clearTimeout(start.t); start.t = setTimeout(paint, 30); }).observe(document.body, { childList: true, subtree: true });
    paint();
    window.addEventListener("storage", function (e) { if (e.key === KEY) paint(); });
    if (location.hash === "#membership") { history.replaceState(null, "", location.pathname); setTimeout(open, 250); }
  }
  start();
  if ("serviceWorker" in navigator && /^http/.test(location.protocol)) window.addEventListener("load", function () { navigator.serviceWorker.register("sw.js").catch(function () {}); });
})();
