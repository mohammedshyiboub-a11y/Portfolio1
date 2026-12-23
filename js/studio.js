/* studio.js - the sections after the intro: portrait assembly, numbers, six stages, notebook */
(function () {
  "use strict";
  var root = document.documentElement;
  var calm = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var io = "IntersectionObserver" in window;
  function seen(el, fn, once) {
    if (!el) return;
    if (!io) return fn(true);
    new IntersectionObserver(function (es, o) {
      fn(es[0].isIntersecting);
      if (once && es[0].isIntersecting) o.disconnect();
    }, { threshold: 0.35 }).observe(el);
  }

  /* 1. the portrait is assembled from pixels as soon as the intro is gone */
  (function () {
    var box = document.querySelector(".hx-photo"), img = box && box.querySelector("img.col");
    if (!img || calm || matchMedia("(hover: none), (max-width: 820px)").matches) return;
    function run() {
      var w = box.clientWidth, h = box.clientHeight;
      if (!w || !img.naturalWidth) return;
      var pad = 90, dpr = Math.min(2, window.devicePixelRatio || 1);
      var c = document.createElement("canvas"), x = c.getContext("2d");
      c.className = "asm"; c.setAttribute("aria-hidden", "true");
      c.width = (w + pad * 2) * dpr; c.height = (h + pad * 2) * dpr;
      c.style.width = w + pad * 2 + "px"; c.style.height = h + pad * 2 + "px";
      box.parentNode.appendChild(c); box.classList.add("hide");
      var s = Math.max(w / img.naturalWidth, h / img.naturalHeight);
      var ox = (img.naturalWidth - w / s) / 2, oy = (img.naturalHeight - h / s) / 2;
      var n = 34, tw = w / n, rows = Math.ceil(h / tw), bits = [];
      for (var j = 0; j < rows; j++) for (var i = 0; i < n; i++) {
        var a = Math.random() * 6.283, r = 60 + Math.random() * 160;
        bits.push([i * tw, j * tw, i * tw + Math.cos(a) * r, j * tw + Math.sin(a) * r, (j / rows) * 0.45 + Math.random() * 0.2]);
      }
      var t0 = null;
      function frame(now) {
        if (t0 === null) t0 = now;
        var t = (now - t0) / 2000;
        x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, w + pad * 2, h + pad * 2);
        bits.forEach(function (b) {
          var k = Math.max(0, Math.min(1, (t - b[4]) / 0.35)), e = 1 - Math.pow(1 - k, 3);
          var px = b[2] + (b[0] - b[2]) * e, py = b[3] + (b[1] - b[3]) * e, sz = tw * (0.3 + 0.7 * e) + 0.6;
          x.globalAlpha = 0.15 + 0.85 * e;
          if (e < 0.55) { x.fillStyle = "#c8ff3d"; x.fillRect(pad + px, pad + py, sz * 0.5, sz * 0.5); }
          else x.drawImage(img, ox + b[0] / s, oy + b[1] / s, tw / s, tw / s, pad + px, pad + py, sz, sz);
        });
        if (t < 1.05) requestAnimationFrame(frame);
        else { box.classList.remove("hide"); c.remove(); }
      }
      requestAnimationFrame(frame);
      setTimeout(function () { box.classList.remove("hide"); c.remove(); }, 4000);
    }
    function start() { if (img.complete) run(); else img.addEventListener("load", run, { once: true }); }
    if (!root.classList.contains("intro-on")) setTimeout(start, 200);
    else new MutationObserver(function (m, o) {
      if (root.classList.contains("go") || !root.classList.contains("intro-on")) { o.disconnect(); start(); }
    }).observe(root, { attributes: true, attributeFilter: ["class"] });
  })();

  /* 3. six stages: plays while visible, stops when the visitor picks one */
  (function () {
    var six = document.getElementById("six");
    if (!six) return;
    var tabs = six.querySelectorAll("[data-s][role=tab]"), cur = 1, timer = null, manual = false;
    function set(n) {
      cur = n; six.setAttribute("data-s", n);
      [].forEach.call(tabs, function (b, i) { b.setAttribute("aria-selected", i === n - 1 ? "true" : "false"); });
    }
    [].forEach.call(tabs, function (b) {
      b.addEventListener("click", function () {
        manual = true; clearInterval(timer); six.classList.remove("auto"); set(+b.getAttribute("data-s"));
      });
    });
    seen(six, function (v) {
      clearInterval(timer); six.classList.remove("auto");
      if (v && !manual && !calm) { six.classList.add("auto"); timer = setInterval(function () { set((cur % 6) + 1); }, 3200); }
    });
  })();

})();
