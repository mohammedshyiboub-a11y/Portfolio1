/* visitor colour picker: swaps the accent in both themes and remembers the choice */
(function () {
  "use strict";
  /* id, dark-theme colour, light-theme text accent */
  var list = [["lime", "#c8ff3d", "#5a3fd1"], ["cyan", "#4de8ff", "#006c85"], ["coral", "#ff8a6b", "#b23a1a"], ["pink", "#ff7ac8", "#a81d68"], ["gold", "#ffd23d", "#855700"]];
  var ar = document.documentElement.lang === "ar", css = "";
  list.slice(1).forEach(function (c) {
    var d = ':root[data-accent="' + c[0] + '"]';
    css += d + "{--acc:" + c[1] + ";--hl:" + c[1] + ";--btn:" + c[1] + ";--lime:" + c[1] + "}";
    css += d + '[data-theme="light"]{--acc:' + c[2] + ";--btn:#1a1428}";
  });
  css += ".mspal{position:fixed;z-index:999;left:12px;bottom:calc(12px + env(safe-area-inset-bottom,0px));display:flex;gap:8px;align-items:center;padding:6px;border-radius:40px;background:var(--sf);border:1px solid var(--ln2);box-shadow:var(--shadow);direction:ltr}" +
    ".mspal button{width:30px;height:30px;padding:0;border-radius:50%;border:2px solid var(--ln2);cursor:pointer;transition:scale .15s}.mspal button:active{scale:.85}" +
    '.mspal button[aria-pressed="true"]{border-color:var(--tx)}.mspal .mspal-t{background:conic-gradient(#c8ff3d,#4de8ff,#ff7ac8,#ffd23d,#c8ff3d)}' +
    ".mspal:not(.msopen) .mspal-c{display:none}.intro-on .mspal{display:none}";
  var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

  var box = document.createElement("div"); box.className = "mspal";
  function btn(cls, label) {
    var b = document.createElement("button");
    b.type = "button"; b.className = cls; b.setAttribute("aria-label", label); box.appendChild(b); return b;
  }
  var toggle = btn("mspal-t", ar ? "غيّر لون الموقع" : "Change the site colour");
  toggle.setAttribute("aria-expanded", "false");
  var chips = list.map(function (c) {
    var b = btn("mspal-c", c[0]); b.style.background = c[1];
    b.addEventListener("click", function () { set(c[0]); });
    return b;
  });
  function set(id) {
    document.documentElement.setAttribute("data-accent", id);
    chips.forEach(function (b, i) { b.setAttribute("aria-pressed", String(list[i][0] === id)); });
    try { localStorage.setItem("accent", id); } catch (e) {}
  }
  toggle.addEventListener("click", function () { toggle.setAttribute("aria-expanded", String(box.classList.toggle("msopen"))); });
  document.body.appendChild(box);
  var saved; try { saved = localStorage.getItem("accent"); } catch (e) {}
  set(list.some(function (c) { return c[0] === saved; }) ? saved : "lime");
})();
