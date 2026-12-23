/* digital business card: save the contact (.vcf) or share the portfolio */
(function () {
  "use strict";
  var contact = document.getElementById("contact");
  if (!contact) return;
  var ar = document.documentElement.lang === "ar";
  var t = ar
    ? { save: "احفظ رقمي", share: "شارك البورتفوليو", copied: "اتنسخ اللينك", fail: "انسخ اللينك من شريط العنوان" }
    : { save: "Save my contact", share: "Share portfolio", copied: "Link copied", fail: "Copy the link from the address bar" };
  function href(part) { var a = document.querySelector('a[href*="' + part + '"]'); return a ? a.href.split("?")[0] : ""; }
  var canon = document.querySelector('link[rel="canonical"]');
  var url = canon ? canon.href : location.href.split(/[?#]/)[0];
  var st = document.createElement("style");
  st.textContent = ".mscard{display:flex;flex-wrap:wrap;justify-content:center;gap:10px;padding:24px 20px 80px}" +
    ".mscard button{padding:12px 24px;border-radius:30px;border:1px solid var(--ln2);background:var(--sf);color:var(--tx);font:inherit;font-weight:700;cursor:pointer;transition:scale .15s}.mscard button:active{scale:.95}";
  document.head.appendChild(st);
  var box = document.createElement("div"); box.className = "mscard";
  function btn(text, fn) { var b = document.createElement("button"); b.type = "button"; b.textContent = text; b.addEventListener("click", function () { fn(b); }); box.appendChild(b); }
  btn(t.save, function () {
    var mail = "mohammedshyiboub@gmail.com", phone = href("wa.me/").split("wa.me/")[1];
    var lines = ["BEGIN:VCARD", "VERSION:3.0", "N:Shyiboub;Mohammed;;;", "FN:Mohammed Shyiboub", "TITLE:UI/UX Designer"];
    if (phone) lines.push("TEL;TYPE=CELL:+" + phone);
    if (mail) lines.push("EMAIL:" + mail);
    lines.push("URL:" + url, "END:VCARD");
    var a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([lines.join("\r\n")], { type: "text/vcard;charset=utf-8" }));
    a.download = "Mohammed-Shyiboub.vcf"; document.body.appendChild(a); a.click(); a.remove();
  });
  btn(t.share, function (b) {
    function note(m) { b.textContent = m; setTimeout(function () { b.textContent = t.share; }, 2000); }
    if (navigator.share) { navigator.share({ title: document.title, url: url }).catch(function () {}); return; }
    if (navigator.clipboard) navigator.clipboard.writeText(url).then(function () { note(t.copied); }, function () { note(t.fail); });
    else note(t.fail);
  });
  contact.appendChild(box);
})();
