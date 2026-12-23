/* design mode: tap any element to see its size, font and colour, Figma style */
(function () {
  "use strict";
  var ar = document.documentElement.lang === "ar", on = false, cur = null;
  var st = document.createElement("style");
  st.textContent =
    ".msins-btn{position:fixed;z-index:999;right:12px;bottom:calc(12px + env(safe-area-inset-bottom,0px));height:44px;padding:0 16px;border-radius:40px;border:1px solid var(--ln2);background:var(--sf);color:var(--tx);box-shadow:var(--shadow);font:600 14px/1 inherit;cursor:pointer}" +
    '.msins-btn[aria-pressed="true"]{background:var(--acc);color:var(--bg)}' +
    ".msins-box{position:fixed;z-index:998;pointer-events:none;border:2px solid var(--acc);border-radius:3px;transition:left .2s,top .2s,width .2s,height .2s}" +
    ".msins-tip{position:fixed;z-index:999;left:12px;right:12px;bottom:calc(66px + env(safe-area-inset-bottom,0px));max-width:420px;margin:auto;padding:12px 14px;border-radius:14px;background:var(--sf);color:var(--tx);border:1px solid var(--acc);box-shadow:var(--shadow);font:13px/1.8 ui-monospace,monospace;direction:ltr;text-align:left;pointer-events:none}" +
    ".msins-tip i{display:inline-block;width:12px;height:12px;border-radius:3px;margin-right:6px;border:1px solid var(--ln2);vertical-align:-1px}" +
    ".msins-box[hidden],.msins-tip[hidden]{display:none}.intro-on .msins-btn{display:none}";
  document.head.appendChild(st);
  function make(tag, cls) { var e = document.createElement(tag); e.className = cls; document.body.appendChild(e); return e; }
  var btn = make("button", "msins-btn"), box = make("div", "msins-box"), tip = make("div", "msins-tip");
  var label = ar ? "وضع المصمم" : "Design mode", off = ar ? "إغلاق" : "Exit";
  btn.type = "button"; btn.textContent = label; btn.setAttribute("aria-pressed", "false");
  box.hidden = tip.hidden = true;

  function hex(c) {
    var m = c.match(/[\d.]+/g);
    if (!m || c.indexOf("rgb") !== 0) return c;
    return "#" + m.slice(0, 3).map(function (n) { return ("0" + Math.round(n).toString(16)).slice(-2); }).join("").toUpperCase();
  }
  function place() {
    if (!cur) return;
    var r = cur.getBoundingClientRect();
    box.style.cssText = "left:" + r.left + "px;top:" + r.top + "px;width:" + r.width + "px;height:" + r.height + "px";
  }
  function show(el) {
    cur = el;
    var r = el.getBoundingClientRect(), s = getComputedStyle(el);
    tip.textContent = "";
    function line(text, colour) {
      var d = document.createElement("div");
      if (colour) { var i = document.createElement("i"); i.style.background = colour; d.appendChild(i); }
      d.appendChild(document.createTextNode(text)); tip.appendChild(d);
    }
    line("<" + el.tagName.toLowerCase() + ">  " + Math.round(r.width) + " × " + Math.round(r.height));
    line(s.fontFamily.split(",")[0].replace(/["']/g, "") + " · " + parseFloat(s.fontSize).toFixed(0) + "px · " + s.fontWeight);
    line("Text " + hex(s.color), s.color);
    if (s.backgroundColor !== "rgba(0, 0, 0, 0)") line("Fill " + hex(s.backgroundColor), s.backgroundColor);
    box.hidden = tip.hidden = false; place();
  }
  btn.addEventListener("click", function () {
    on = !on; btn.textContent = on ? off : label; btn.setAttribute("aria-pressed", String(on));
    if (!on) { box.hidden = tip.hidden = true; cur = null; return; }
    box.hidden = true; tip.hidden = false; tip.textContent = ar ? "المس أي عنصر في الصفحة" : "Tap any element on the page";
  });
  document.addEventListener("click", function (e) {
    if (!on || e.target.closest(".msins-btn, .mspal")) return;
    e.preventDefault(); e.stopPropagation(); show(e.target.closest("svg") || e.target);
  }, true);
  addEventListener("scroll", place, { passive: true });
  addEventListener("resize", place);
})();
