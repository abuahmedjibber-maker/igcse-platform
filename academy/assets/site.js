/* Fills in names, prices and contact details from config.js. */
(function () {
  "use strict";
  var A = window.ACADEMY; if (!A) return;
  function h(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function all(q, f) { Array.prototype.forEach.call(document.querySelectorAll(q), f); }
  all("[data-c]", function (e) { var v = A[e.getAttribute("data-c")]; if (v != null) e.textContent = v; });
  var wa = A.whatsapp && "https://wa.me/" + String(A.whatsapp).replace(/\D/g, ""), ml = A.email && "mailto:" + A.email;
  var links = (wa ? '<a href="' + h(wa) + '">WhatsApp</a>' : "") + (ml ? ' <a href="' + h(ml) + '">' + h(A.email) + "</a>" : "");
  all("[data-contact]", function (e) { e.innerHTML = links; });
  all("[data-contact-line]", function (e) { if (links) e.innerHTML = "<b>Contact:</b> " + links; else e.remove(); });
  all("[data-if-contact]", function (e) { if (!links) e.remove(); });
  if (!links && !A.plans.some(function (p) { return p.checkoutUrl; })) all("[data-if-closed]", function (e) { e.hidden = false; });
  all("[data-plans]", function (e) {
    e.innerHTML = A.plans.map(function (p) {
      var href = p.checkoutUrl || "platform.html#membership";
      return '<div class="pl' + (p.popular ? " pop" : "") + '"><span class="tag">' + (p.popular ? "Recommended" : "") + "</span><h3>" + h(p.name) + '</h3><div class="pr">' + h(A.currency) + " " + p.price + "</div><p>" + h(p.covers) + "." + (p.perMonth !== p.price ? " About " + h(A.currency) + " " + p.perMonth + " a month." : "") +
        '</p><a class="b' + (p.popular ? " go" : "") + '" href="' + h(href) + '">Choose ' + h(p.name.toLowerCase()) + "</a></div>";
    }).join("");
  });
  all("[data-price]", function (e) { var p = A.plans.filter(function (p) { return p.id === e.getAttribute("data-price"); })[0]; if (p) e.textContent = p.price; });
  /* one real question on the home page */
  var t = document.getElementById("try"); if (!t) return;
  var o = t.querySelectorAll("button.o"), f = t.querySelector(".fb");
  Array.prototype.forEach.call(o, function (b) {
    b.onclick = function () {
      var ok = b.hasAttribute("data-a");
      Array.prototype.forEach.call(o, function (x) { x.disabled = true; if (x.hasAttribute("data-a")) x.classList.add("right"); });
      if (!ok) b.classList.add("wrong");
      f.innerHTML = "<b>" + (ok ? "Correct." : "Not this one.") + "</b> The woman liked the small size, so they disagree about that. They both think the ticket cost too much: “I know. Half that would have been fair.”";
    };
  });
})();
