/* 30-second summary for busy recruiters; project names are read from the page itself */
(function () {
  "use strict";
  var cta = document.querySelector(".hero .cta");
  if (!cta || !window.HTMLDialogElement) return;
  var ar = document.documentElement.lang === "ar";
  var t = ar
    ? { open: "ملخص في 30 ثانية", role: "مصمم UI/UX", work: "المشاريع", talk: "كلمني على واتساب", all: "شوف التفاصيل", close: "إغلاق" }
    : { open: "30-second summary", role: "UI/UX Designer", work: "Projects", talk: "Message me on WhatsApp", all: "See the details", close: "Close" };
  var st = document.createElement("style");
  st.textContent =
    ".msq-open{display:block;margin:14px auto 0;padding:8px 4px;border:0;background:none;color:var(--acc);font:inherit;font-weight:700;text-decoration:underline;cursor:pointer}" +
    ".msq{width:min(440px,92vw);max-height:85vh;padding:24px;border-radius:22px;border:1px solid var(--ln2);background:var(--sf);color:var(--tx);text-align:start}.msq::backdrop{background:rgba(0,0,0,.65)}" +
    ".msq[open]{animation:msqIn .3s cubic-bezier(.3,1.4,.5,1)}@keyframes msqIn{from{translate:0 30px;scale:.95}}" +
    ".msq h2{margin:0;font-size:24px}.msq h3{margin:18px 0 8px;font-size:14px;color:var(--acc)}.msq p{margin:4px 0;color:var(--tx2)}.msq ul{margin:0;padding-inline-start:18px}" +
    ".msq-act{display:flex;flex-wrap:wrap;gap:8px;margin-top:20px}.msq-act>*{padding:11px 18px;border-radius:30px;border:1px solid var(--ln2);background:none;color:var(--tx);font:inherit;font-weight:700;text-decoration:none;cursor:pointer}" +
    ".msq-act .msq-main{background:var(--btn);border-color:var(--btn);color:var(--btn-tx)}";
  document.head.appendChild(st);
  function el(tag, cls, text, parent) { var e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; parent.appendChild(e); return e; }
  var open = el("button", "msq-open", t.open, cta.parentNode); open.type = "button";
  cta.parentNode.insertBefore(open, cta.nextSibling);
  var d = el("dialog", "msq", "", document.body); d.setAttribute("aria-label", t.open);
  el("h2", "", ar ? "محمد شيبوب" : "Mohammed Shyiboub", d); el("p", "", t.role, d);
  el("h3", "", t.work, d);
  var ul = el("ul", "", "", d);
  [].forEach.call(document.querySelectorAll("#projects .case h3"), function (h) { el("li", "", h.textContent.trim(), ul); });
  var act = el("div", "msq-act", "", d);
  var wa = el("a", "msq-main", t.talk, act); wa.href = "https://wa.me/201095631734"; wa.target = "_blank"; wa.rel = "noopener";
  var more = el("a", "", t.all, act); more.href = "#projects"; more.addEventListener("click", function () { d.close(); });
  var x = el("button", "", t.close, act); x.type = "button"; x.addEventListener("click", function () { d.close(); });
  d.addEventListener("click", function (e) { if (e.target === d) d.close(); });
  open.addEventListener("click", function () { d.showModal(); });
})();
