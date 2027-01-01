/*!
 * IGCSE Educational Platform — site navigation bar
 * Adds a slim, consistent bar to every content page: the school mark, a
 * breadcrumb back to the section hub, and a link to the full library.
 *
 * Usage (path is relative to the page):
 *   <script src="../../assets/platform.js" defer></script>
 * Options, as attributes on the script tag:
 *   data-mode="bar"   (default) a bar at the very top of the page, in the normal flow
 *   data-mode="float" a small round "home" button fixed to a corner, for full-screen pages
 *   data-position="bottom-left|bottom-right|top-left|top-right"  (float mode, default bottom-left)
 *   data-label="Short page name"  (optional; otherwise taken from the page's <h1> or <title>)
 * The bar is hidden when the page is printed.
 */
(function () {
  "use strict";
  var me = document.currentScript || (function () {
    var s = document.getElementsByTagName("script");
    for (var i = s.length - 1; i >= 0; i--) if (/assets\/platform\.js/.test(s[i].src)) return s[i];
    return null;
  })();
  if (!me || window.__lisPlatformBar) return;
  window.__lisPlatformBar = true;

  var root = new URL("../", me.src);                 // site root (folder above /assets/)
  var mode = me.getAttribute("data-mode") || "bar";
  var pos = me.getAttribute("data-position") || "bottom-left";
  if (mode === "none") return;

  var SECTIONS = {
    "app": "Study app",
    "lessons": "Interactive lessons",
    "worksheets": "Live worksheets",
    "listening": "Listening tests",
    "reading-tests": "Reading tests",
    "writing-tasks": "Writing studios",
    "grammar": "Grammar labs",
    "speaking": "Speaking",
    "geography6": "Geography 6"
  };
  var SUB = { "tenses": "The 12 tenses", "conditionals": "Conditionals" };

  function rel() {
    var here = location.href.split("#")[0].split("?")[0];
    var base = root.href;
    return here.indexOf(base) === 0 ? here.slice(base.length) : "";
  }
  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }
  function pageLabel() {
    var l = me.getAttribute("data-label");
    if (l) return l;
    var h = document.querySelector("h1");
    var t = h && h.textContent.replace(/\s+/g, " ").trim();
    if (!t || t.length > 70) {
      t = (document.title || "").split(/\s[·|]\s/)[0]
        .replace(/^IGCSE ESL (Reading|Writing Studio|Grammar)\s[–-]\s/, "")
        .replace(/^Geography 6 Reading\s[–-]\s/, "").trim();
    }
    return t;
  }

  var parts = rel().replace(/index\.html$/, "").split("/").filter(Boolean);
  var crumbs = [];
  if (parts.length && SECTIONS[parts[0]]) {
    var depth = parts.length;
    crumbs.push({ name: SECTIONS[parts[0]], href: depth > 1 ? new URL(parts[0] + "/", root).href : null });
    if (parts[0] === "grammar" && SUB[parts[1]]) {
      crumbs.push({ name: SUB[parts[1]], href: depth > 2 ? new URL("grammar/" + parts[1] + "/", root).href : null });
      if (depth > 2) crumbs.push({ name: pageLabel(), href: null });
    } else if (depth > 1) {
      crumbs.push({ name: pageLabel(), href: null });
    }
  }

  var css =
    ".lisbar,.lisbar *{box-sizing:border-box}" +
    ".lisbar{position:relative;z-index:9990;display:flex;align-items:center;gap:14px;min-height:42px;padding:6px max(14px,env(safe-area-inset-left));" +
    "background:#0C1528;color:rgba(255,255,255,.78);font:600 13px/1.3 Figtree,system-ui,-apple-system,'Segoe UI',Roboto,Arial,sans-serif;" +
    "letter-spacing:0;text-align:left;box-shadow:inset 0 -2px 0 #E9A23B}" +
    ".lisbar a{color:#fff;text-decoration:none}" +
    ".lisbar a:hover{text-decoration:underline;text-underline-offset:3px}" +
    ".lisbar a:focus-visible,.lisfab:focus-visible{outline:3px solid #E9A23B;outline-offset:2px;border-radius:6px}" +
    ".lisbar-home{display:inline-flex;align-items:center;gap:9px;flex:none;font-weight:800;white-space:nowrap}" +
    ".lisbar-home img{width:26px;height:26px;border-radius:50%;background:#fff;display:block}" +
    ".lisbar ol{display:flex;align-items:center;gap:0;margin:0;padding:0;list-style:none;min-width:0;overflow:hidden}" +
    ".lisbar li{flex:none;white-space:nowrap;margin:0;padding:0}" +
    ".lisbar li:before{content:'\\203A';margin:0 9px;color:rgba(255,255,255,.4);font-weight:700}" +
    ".lisbar li[aria-current]{flex:0 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;color:rgba(255,255,255,.72)}" +
    ".lisbar-all{margin-left:auto;flex:none;display:inline-flex;align-items:center;gap:6px;padding:5px 11px;border-radius:8px;" +
    "background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.18);font-weight:700;white-space:nowrap}" +
    ".lisbar-all:hover{background:rgba(255,255,255,.18);text-decoration:none!important}" +
    ".lisbar-me+.lisbar-all{margin-left:-6px}" +
    "@media (max-width:640px){.lisbar-home span,.lisbar-all span{display:none}.lisbar li:first-child:before{margin-left:2px}}" +
    "@media (max-width:400px){.lisbar li:not([aria-current]):not(:first-child){display:none}}" +
    ".lisfab{position:fixed;z-index:9990;display:grid;place-items:center;width:44px;height:44px;border-radius:50%;" +
    "background:#0C1528;color:#fff;box-shadow:0 0 0 2px #E9A23B,0 6px 18px rgba(0,0,0,.28);text-decoration:none;opacity:.92;transition:opacity .15s,transform .15s}" +
    ".lisfab:hover{opacity:1;transform:scale(1.06)}" +
    ".lisfab svg{width:21px;height:21px}" +
    ".lisfab.bl{left:14px;bottom:14px}.lisfab.br{right:14px;bottom:14px}.lisfab.tl{left:14px;top:14px}.lisfab.tr{right:14px;top:14px}" +
    "@media print{.lisbar,.lisfab{display:none!important}}";

  var home = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M10 21v-6h4v6"/></svg>';
  var grid = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true">' +
    '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>';

  var chart = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M5 20v-7M12 20V4M19 20v-11"/></svg>';

  function mount() {
    if (document.querySelector(".lisbar,.lisfab")) return;
    var st = document.createElement("style");
    st.textContent = css;
    document.head.appendChild(st);

    if (mode === "float") {
      var a = document.createElement("a");
      a.className = "lisfab " + ({ "bottom-left": "bl", "bottom-right": "br", "top-left": "tl", "top-right": "tr" }[pos] || "bl");
      a.href = root.href;
      a.title = "IGCSE Educational Platform — home";
      a.setAttribute("aria-label", "IGCSE Educational Platform home page");
      a.innerHTML = home;
      document.body.appendChild(a);
      return;
    }

    var nav = document.createElement("nav");
    nav.className = "lisbar";
    nav.setAttribute("aria-label", "Platform");
    var html = '<a class="lisbar-home" href="' + esc(root.href) + '" aria-label="IGCSE Educational Platform home page"><img src="' + esc(new URL("assets/lis-mark-96.png", root).href) +
      '" alt="" width="26" height="26"><span>IGCSE Educational Platform</span></a>';
    if (crumbs.length) {
      html += '<ol aria-label="You are here">';
      for (var i = 0; i < crumbs.length; i++) {
        var c = crumbs[i], last = i === crumbs.length - 1;
        html += last && !c.href ? '<li aria-current="page">' + esc(c.name) + "</li>"
          : '<li><a href="' + esc(c.href || "#") + '">' + esc(c.name) + "</a></li>";
      }
      html += "</ol>";
    }
    html += '<a class="lisbar-all lisbar-me" href="' + esc(new URL("my-learning/", root).href) + '" aria-label="My learning">' + chart + "<span>My learning</span></a>";
    html += '<a class="lisbar-all" href="' + esc(root.href) + '#library" aria-label="All resources">' + grid + "<span>All resources</span></a>";
    nav.innerHTML = html;
    document.body.insertBefore(nav, document.body.firstChild);
  }

  if (document.body) mount();
  else document.addEventListener("DOMContentLoaded", mount);
})();
