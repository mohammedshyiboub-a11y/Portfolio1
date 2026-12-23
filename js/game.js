/* mini game before the contact section: pick the better design, learn the UX reason */
(function () {
  "use strict";
  var contact = document.getElementById("contact");
  if (!contact) return;
  var ar = document.documentElement.lang === "ar";
  var t = ar
    ? { title: "أنهي تصميم أحسن؟", sub: "3 جولات سريعة. المس التصميم اللي تختاره.", yes: "صح! ", no: "مش دي. ", next: "التالي", again: "العب تاني", score: "نتيجتك: ", pay: "ادفع الآن", cancel: "إلغاء", head: "طلبك جاهز", body: "هيوصلك خلال يومين." }
    : { title: "Which design is better?", sub: "3 quick rounds. Tap the one you’d ship.", yes: "Correct! ", no: "Not this one. ", next: "Next", again: "Play again", score: "Your score: ", pay: "Pay now", cancel: "Cancel", head: "Order confirmed", body: "Arriving in two days." };
  /* each round: [good, bad, reason] */
  var rounds = [
    ['<b class="g-btn">' + t.pay + "</b>", '<b class="g-btn g-faint">' + t.pay + "</b>",
      ar ? "التباين العالي بيخلي الكلام يتقري بسهولة، حتى في الشمس." : "Strong contrast keeps the label readable, even in sunlight."],
    ['<b class="g-btn">' + t.pay + '</b><span class="g-link">' + t.cancel + "</span>", '<b class="g-btn">' + t.pay + '</b><b class="g-btn">' + t.cancel + "</b>",
      ar ? "زرار أساسي واحد بيوضّح للمستخدم الخطوة المطلوبة." : "One primary button makes the next step obvious."],
    ["<strong>" + t.head + "</strong><small>" + t.body + "</small>", '<span class="g-flat">' + t.head + '</span><span class="g-flat">' + t.body + "</span>",
      ar ? "التدرّج في الحجم والوزن بيرتّب القراءة: العنوان الأول." : "Size and weight create hierarchy, so the title is read first."]
  ];
  var st = document.createElement("style");
  st.textContent =
    ".msg{max-width:640px;margin:0 auto;padding:64px 20px;text-align:center}.msg h2{font-size:clamp(28px,6vw,44px);margin:0 0 8px}.msg p{color:var(--tx2);margin:0 0 20px}" +
    ".msg-row{display:grid;grid-template-columns:1fr 1fr;gap:12px}.msg-card{min-height:150px;padding:14px;display:flex;flex-direction:column;justify-content:center;align-items:center;gap:10px;border-radius:18px;border:2px solid var(--ln2);background:var(--sf);color:var(--tx);font:inherit;cursor:pointer;transition:scale .15s}" +
    ".msg-card:active{scale:.96}.msg-card.ok{border-color:#3ddc84}.msg-card.bad{border-color:#ff6b6b}" +
    ".g-btn{display:block;padding:9px 18px;border-radius:30px;background:var(--btn);color:var(--btn-tx)}.g-faint{background:var(--sf2);color:var(--ln2)}.g-link{text-decoration:underline;color:var(--tx2)}" +
    ".msg-card strong{font-size:18px}.msg-card small{color:var(--tx2)}.g-flat{font-size:14px}" +
    ".msg-out{min-height:56px;margin:16px 0 8px!important;color:var(--tx)!important}.msg-next{padding:12px 28px;border-radius:30px;border:0;background:var(--btn);color:var(--btn-tx);font:inherit;font-weight:700;cursor:pointer}.msg-next[hidden]{display:none}";
  document.head.appendChild(st);
  var sec = document.createElement("section");
  sec.className = "msg"; sec.id = "game";
  sec.innerHTML = "<h2>" + t.title + "</h2><p>" + t.sub + '</p><div class="msg-row"></div><p class="msg-out" aria-live="polite"></p><button type="button" class="msg-next" hidden></button>';
  contact.parentNode.insertBefore(sec, contact);
  var row = sec.querySelector(".msg-row"), out = sec.querySelector(".msg-out"), next = sec.querySelector(".msg-next");
  var n = 0, score = 0;
  function round() {
    row.textContent = ""; out.textContent = (n + 1) + " / " + rounds.length; next.hidden = true;
    var r = rounds[n], order = Math.random() < 0.5 ? [0, 1] : [1, 0], done = false;
    var cards = order.map(function (k) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "msg-card"; b.innerHTML = r[k]; b.setAttribute("data-good", k === 0 ? "1" : "0"); row.appendChild(b);
      b.addEventListener("click", function () {
        if (done) return;
        done = true;
        cards.forEach(function (c) { c.classList.add(c.getAttribute("data-good") === "1" ? "ok" : "bad"); });
        if (k === 0) score++;
        out.textContent = (k === 0 ? t.yes : t.no) + r[2];
        if (n === rounds.length - 1) out.textContent += " " + t.score + score + " / " + rounds.length;
        next.textContent = n === rounds.length - 1 ? t.again : t.next; next.hidden = false;
      });
      return b;
    });
  }
  next.addEventListener("click", function () { n++; if (n === rounds.length) { n = 0; score = 0; } round(); });
  round();
})();
