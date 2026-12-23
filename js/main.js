/* =====================================================================
   main.js - behaviour of the portfolio page (no libraries, no dependencies).
   All text is already inside the HTML (build.js writes it), so this file only adds behaviour:
     1. Theme toggle          5. Reveal on scroll + counters
     2. Mobile menu           6. Rotating line, copy email, contact form
     3. Header state/active   7. Pointer effects (desktop mouse only)
     4. Scroll progress       8. Start the page animations
   Every feature checks that its element exists, so removing markup never breaks the rest.
   ===================================================================== */
(function () {
  "use strict";
  var d = document,
    root = d.documentElement;
  var calm = false;
  var fine =
    window.matchMedia && matchMedia("(hover: hover) and (pointer: fine)").matches;
  var $ = function (s, c) {
    return (c || d).querySelector(s);
  };
  var $$ = function (s, c) {
    return [].slice.call((c || d).querySelectorAll(s));
  };
  var raf = window.requestAnimationFrame || function (f) { return setTimeout(f, 16); };

  /* ---------- 1. Theme (dark by default; the choice is remembered) ---------- */
  var tb = $("#theme");
  function themeUI() {
    var light = root.getAttribute("data-theme") === "light";
    if (tb) {
      var l = light ? tb.getAttribute("data-d") : tb.getAttribute("data-l");
      tb.setAttribute("aria-label", l);
      tb.title = l;
    }
    var m = $('meta[name="theme-color"]');
    if (m) m.setAttribute("content", light ? "#F8F0EA" : "#140f1f");
  }
  if (tb)
    tb.addEventListener("click", function () {
      var t = root.getAttribute("data-theme") === "light" ? "dark" : "light";
      if (!calm) {
        root.classList.add("theme-anim");
        setTimeout(function () {
          root.classList.remove("theme-anim");
        }, 500);
      }
      root.setAttribute("data-theme", t);
      try {
        localStorage.setItem("theme4", t);
      } catch (e) {}
      themeUI();
    });
  themeUI();

  /* ---------- 2. Mobile / tablet menu ---------- */
  var mb = $("#menuBtn"),
    menu = $("#menu");
  function setMenu(open) {
    root.classList.toggle("menu-open", open);
    if (!mb) return;
    mb.setAttribute("aria-expanded", open ? "true" : "false");
    mb.setAttribute("aria-label", open ? mb.getAttribute("data-c") : mb.getAttribute("data-o"));
  }
  if (mb && menu) {
    mb.addEventListener("click", function () {
      setMenu(!root.classList.contains("menu-open"));
    });
    menu.addEventListener("click", function (e) {
      if (e.target.closest && e.target.closest("a")) setMenu(false);
    });
    addEventListener("keydown", function (e) {
      if (e.key === "Escape" && root.classList.contains("menu-open")) {
        setMenu(false);
        mb.focus();
      }
    });
    addEventListener("resize", function () {
      if (innerWidth > 1080 && root.classList.contains("menu-open")) setMenu(false);
    });
  }

  /* ---------- 2b. Headings: every word slides up from a mask when its section appears ---------- */
  $$(".sh h2,.h3big,.proc-t").forEach(function (h) {
    var txt = h.textContent.trim();
    h.setAttribute("aria-label", txt);
    h.innerHTML = txt
      .split(/\s+/)
      .map(function (w, i) {
        return '<span class="sw" aria-hidden="true"><i style="--w:' + i + '">' + w + "</i></span>";
      })
      .join(" ");
  });
  $$(".chips").forEach(function (u) {
    $$("li", u).forEach(function (li, i) {
      li.style.setProperty("--i", i);
    });
  });

  /* ---------- 3 + 4. Header state, active link, scroll progress ---------- */
  var nav = $("#nav"),
    bar = $("#bar"),
    links = $$(".links a"),
    heroEl = $(".hero"),
    tlEl = $("#tl"),
    tlItems = $$(".tl-i"),
    medias = $$(".media"),
    secs = $$("main section[id]"),
    ticking = false;
  function onScroll() {
    ticking = false;
    var y = window.pageYOffset || root.scrollTop,
      h = root.scrollHeight - innerHeight;
    if (bar) bar.style.transform = "scaleX(" + (h > 0 ? Math.min(y / h, 1) : 0) + ")";
    if (heroEl && y < innerHeight * 1.5 && !calm) heroEl.style.setProperty("--sy", y);
    if (tlEl) {
      var tr = tlEl.getBoundingClientRect(),
        line = innerHeight * 0.6,
        pr = Math.max(0, Math.min(1, (line - tr.top) / tr.height));
      tlEl.style.setProperty("--tp", pr.toFixed(3));
      tlItems.forEach(function (it) {
        it.classList.toggle("lit", it.getBoundingClientRect().top < line);
      });
    }
    if (!calm)
      medias.forEach(function (m) {
        var r = m.getBoundingClientRect();
        if (r.bottom < -100 || r.top > innerHeight + 100) return;
        var p = (r.top + r.height / 2 - innerHeight / 2) / innerHeight;
        m.style.setProperty("--ip", Math.max(-1, Math.min(1, p)).toFixed(3));
      });
    var cur = "";
    for (var i = 0; i < secs.length; i++) if (secs[i].offsetTop <= y + innerHeight * 0.35) cur = secs[i].id;
    if (cur === "technical") cur = "skills";
    links.forEach(function (a) {
      a.classList.toggle("on", a.getAttribute("href") === "#" + cur);
    });
  }
  addEventListener(
    "scroll",
    function () {
      if (!ticking) {
        ticking = true;
        raf(onScroll);
      }
    },
    { passive: true },
  );
  addEventListener("resize", onScroll);
  onScroll();

  /* language link: keep the visitor on the same section when switching language */
  var lang = $("#lang");
  if (lang)
    lang.addEventListener("click", function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
      e.preventDefault();
      try {
        sessionStorage.setItem("introSkipOnce", "1");
      } catch (err) {}
      location.href = this.getAttribute("href") + location.hash;
    });

  /* ---------- 5. Reveal on scroll + counting numbers ---------- */
  var rv = $$(".rv");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(
      function (es) {
        es.forEach(function (e) {
          if (!e.isIntersecting) return;
          e.target.classList.add("in");
          io.unobserve(e.target);
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -6% 0px" },
    );
    rv.forEach(function (n, i) {
      n.style.transitionDelay = (i % 3) * 90 + "ms";
      io.observe(n);
    });
  } else rv.forEach(function (n) { n.classList.add("in"); });
  setTimeout(function () {
    /* safety net: anything still hidden after 6 s is shown */
    rv.forEach(function (n) {
      n.style.transitionDelay = "";
    });
  }, 2500);

  function waitGo(fn) {
    if (root.classList.contains("go")) fn();
    else setTimeout(function () { waitGo(fn); }, 120);
  }
  function count(n) {
    var t = +n.getAttribute("data-n"),
      s = null,
      D = 1700;
    function f(now) {
      if (s === null) s = now;
      var p = Math.min((now - s) / D, 1);
      n.textContent = Math.round(t * (1 - Math.pow(1 - p, 3)));
      if (p < 1) raf(f);
    }
    raf(f);
  }
  var nums = $$("[data-n]");
  if (!calm && "IntersectionObserver" in window) {
    var no = new IntersectionObserver(
      function (es) {
        es.forEach(function (e) {
          if (!e.isIntersecting) return;
          no.unobserve(e.target);
          waitGo(function () {
            count(e.target);
          });
        });
      },
      { threshold: 0.4 },
    );
    nums.forEach(function (n) {
      n.textContent = "0";
      no.observe(n);
    });
  }

  /* ---------- 6. Rotating line, copy email, contact form ---------- */
  var rot = $("#rot");
  if (rot) {
    var lines = [];
    try {
      lines = JSON.parse(rot.getAttribute("data-lines") || "[]");
    } catch (e) {}
    if (lines.length > 1) {
      var ri = 0;
      setInterval(function () {
        ri = (ri + 1) % lines.length;
        rot.style.animation = "none";
        void rot.offsetWidth; /* restart the CSS animation */
        rot.style.animation = "";
        rot.textContent = lines[ri];
      }, 2800);
    }
  }

  var cp = $("#copy");
  if (cp) {
    var cpl = $("span", cp),
      cpt = cpl ? cpl.textContent : "",
      cto;
    cp.addEventListener("click", function () {
      var mail = cp.getAttribute("data-mail");
      function done() {
        cp.classList.add("ok");
        if (cpl) cpl.textContent = cp.getAttribute("data-ok");
        clearTimeout(cto);
        cto = setTimeout(function () {
          cp.classList.remove("ok");
          if (cpl) cpl.textContent = cpt;
        }, 1900);
      }
      function fallback() {
        var t = d.createElement("textarea");
        t.value = mail;
        t.setAttribute("readonly", "");
        t.style.cssText = "position:fixed;opacity:0;top:0";
        d.body.appendChild(t);
        t.select();
        try {
          d.execCommand("copy");
        } catch (e) {}
        d.body.removeChild(t);
        done();
      }
      if (navigator.clipboard && navigator.clipboard.writeText)
        navigator.clipboard.writeText(mail).then(done, fallback);
      else fallback();
    });
  }

  var fm = $("#fm");
  if (fm)
    fm.addEventListener("submit", function (e) {
      e.preventDefault();
      var n = fm.fn.value.trim(),
        em = fm.fe.value.trim(),
        m = fm.fm.value.trim();
      var gm =
        "https://mail.google.com/mail/?view=cm&fs=1&to=mohammedshyiboub@gmail.com&su=" +
        encodeURIComponent(fm.getAttribute("data-subj") + n) +
        "&body=" +
        encodeURIComponent(m + "\n\n— " + n + "\n" + em);
      if (!window.open(gm, "_blank", "noopener")) location.href = gm;
      $("#fst").textContent = fm.getAttribute("data-ok");
    });

  /* ---------- 7. Pointer effects (mouse only: none of this runs on touch screens) ---------- */
  if (fine) {
    var hero = $(".hero");
    /* hero spotlight + card spotlight share one pointermove listener */
    addEventListener(
      "pointermove",
      function (e) {
        if (e.pointerType !== "mouse") return;
        if (hero && e.target.closest && e.target.closest(".hero")) {
          var r = hero.getBoundingClientRect();
          hero.style.setProperty("--mx", e.clientX - r.left + "px");
          hero.style.setProperty("--my", e.clientY - r.top + "px");
        }
        var c = e.target.closest && e.target.closest(".card,.skg,.fm");
        if (c) {
          var q = c.getBoundingClientRect();
          c.style.setProperty("--mx", e.clientX - q.left + "px");
          c.style.setProperty("--my", e.clientY - q.top + "px");
        }
      },
      { passive: true },
    );

    if (!calm) {
      /* portrait 3D tilt */
      var art = $(".hero-art"),
        pt = $("#portrait");
      if (art && pt) {
        art.addEventListener("pointermove", function (e) {
          if (e.pointerType !== "mouse") return;
          var q = art.getBoundingClientRect(),
            a = (e.clientX - q.left) / q.width - 0.5,
            b = (e.clientY - q.top) / q.height - 0.5;
          pt.style.transform =
            "perspective(900px) rotateY(" + a * 10 + "deg) rotateX(" + -b * 10 + "deg)";
        });
        art.addEventListener("pointerleave", function () {
          pt.style.transform = "";
        });
      }

      /* magnetic buttons */
      $$(".btn.pri,.mail,.nav-cta,.badge").forEach(function (b) {
        b.addEventListener("pointermove", function (e) {
          if (e.pointerType !== "mouse") return;
          var q = b.getBoundingClientRect();
          b.style.translate =
            (e.clientX - q.left - q.width / 2) * 0.12 +
            "px " +
            (e.clientY - q.top - q.height / 2) * 0.2 +
            "px";
        });
        b.addEventListener("pointerleave", function () {
          b.style.translate = "";
        });
      });

      /* cursor ring that grows over links, buttons and project images */
      var ring = d.createElement("div"),
        rx = 0,
        ry = 0,
        tx = 0,
        ty = 0;
      ring.id = "ring";
      ring.setAttribute("aria-hidden", "true");
      d.body.appendChild(ring);
      addEventListener(
        "pointermove",
        function (e) {
          if (e.pointerType !== "mouse") return;
          tx = e.clientX;
          ty = e.clientY;
          ring.classList.add("on");
          ring.classList.toggle(
            "big",
            !!(e.target.closest && e.target.closest("a,button,input,textarea,.stk")),
          );
        },
        { passive: true },
      );
      d.addEventListener("mouseleave", function () {
        ring.classList.remove("on");
      });
      (function loop() {
        rx += (tx - rx) * 0.2;
        ry += (ty - ry) * 0.2;
        ring.style.transform = "translate(" + rx + "px," + ry + "px)";
        raf(loop);
      })();
    }
  }

  /* ---------- 8. Start the page animations ----------
     With an intro, intro.js adds the "go" class when the intro ends.
     Without it, start right away (after the first paint). */
  if (!root.classList.contains("intro-on"))
    raf(function () {
      raf(function () {
        root.classList.add("go");
      });
    });
})();

/* playful entrance: cards hop into place once and headings get a drawn line (no fading) */
(function () {
  "use strict";
  if (!("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var io = new IntersectionObserver(function (es) {
    var i = 0;
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.style.setProperty("--d", i++ * 90 + "ms");
      e.target.classList.add("pop");
      io.unobserve(e.target);
    });
  }, { threshold: 0.1 });
  [].forEach.call(document.querySelectorAll(".sh h2, .case, .card, .skg, .ach, .tl-i, .fm"), function (el) { io.observe(el); });
})();
