/* project brief builder: three taps become a ready WhatsApp message */
(function () {
  "use strict";
  var contact = document.getElementById("contact");
  if (!contact) return;
  var PHONE = "201095631734";
  var ar = document.documentElement.lang === "ar";
  var t = ar
    ? { title: "ابدأ مشروعك", sub: "اختار من تحت، والرسالة هتتكتب لوحدها.", send: "ابعت على واتساب", hi: "أهلاً محمد، عندي مشروع:", steps: [
        ["محتاج تصميم إيه؟", ["تطبيق موبايل", "موقع", "لوحة تحكم", "دراسة UX"]],
        ["المشروع فين دلوقتي؟", ["فكرة لسه", "عندي تصميم ومحتاج تطوير", "منتج شغال"]],
        ["محتاجه إمتى؟", ["في أسرع وقت", "خلال شهر", "لسه مش محدد"]]] }
    : { title: "Start your project", sub: "Pick below and the message writes itself.", send: "Send on WhatsApp", hi: "Hi Mohammed, I have a project:", steps: [
        ["What do you need designed?", ["Mobile app", "Website", "Dashboard", "UX case study"]],
        ["Where is the project now?", ["Just an idea", "A design that needs work", "A live product"]],
        ["When do you need it?", ["As soon as possible", "Within a month", "Not sure yet"]]] };
  var st = document.createElement("style");
  st.textContent =
    ".msb{max-width:640px;margin:0 auto;padding:64px 20px;text-align:center}.msb h2{font-size:clamp(28px,6vw,44px);margin:0 0 8px}.msb>p{color:var(--tx2);margin:0 0 24px}" +
    ".msb fieldset{border:0;padding:0;margin:0 0 20px}.msb legend{width:100%;margin-bottom:10px;font-weight:700}.msb-row{display:flex;flex-wrap:wrap;justify-content:center;gap:8px}" +
    ".msb-row button{padding:10px 16px;border-radius:30px;border:1px solid var(--ln2);background:var(--sf);color:var(--tx);font:inherit;cursor:pointer;transition:scale .15s}.msb-row button:active{scale:.95}" +
    '.msb-row button[aria-pressed="true"]{background:var(--btn);border-color:var(--btn);color:var(--btn-tx);font-weight:700}' +
    ".msb-msg{white-space:pre-line;text-align:start;padding:16px;margin:0 0 16px;border-radius:16px;border:1px dashed var(--ln2);color:var(--tx2)}" +
    ".msb-send{display:inline-block;padding:14px 30px;border-radius:30px;background:var(--btn);color:var(--btn-tx);font-weight:700;text-decoration:none}.msb-send[aria-disabled]{opacity:.45;pointer-events:none}";
  document.head.appendChild(st);
  function el(tag, cls, text, parent) { var e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; parent.appendChild(e); return e; }
  var sec = document.createElement("section");
  sec.className = "msb"; sec.id = "start";
  el("h2", "", t.title, sec); el("p", "", t.sub, sec);
  var picks = [], msg, send;
  t.steps.forEach(function (step, i) {
    var f = el("fieldset", "", "", sec); el("legend", "", step[0], f);
    var row = el("div", "msb-row", "", f);
    step[1].forEach(function (option) {
      var b = el("button", "", option, row); b.type = "button"; b.setAttribute("aria-pressed", "false");
      b.addEventListener("click", function () {
        [].forEach.call(row.children, function (x) { x.setAttribute("aria-pressed", String(x === b)); });
        picks[i] = option; update();
      });
    });
  });
  msg = el("p", "msb-msg", "", sec);
  send = el("a", "msb-send", t.send, sec); send.target = "_blank"; send.rel = "noopener";
  function update() {
    var lines = [t.hi], ready = true;
    t.steps.forEach(function (step, i) { if (picks[i]) lines.push("• " + step[0] + " " + picks[i]); else ready = false; });
    msg.textContent = lines.join("\n");
    if (ready) { send.href = "https://wa.me/" + PHONE + "?text=" + encodeURIComponent(msg.textContent); send.removeAttribute("aria-disabled"); }
    else send.setAttribute("aria-disabled", "true");
  }
  update();
  contact.parentNode.insertBefore(sec, contact);
})();
