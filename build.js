/* =====================================================================
   build.js - Generates the two static pages (English + Arabic) with SEO.

   Run:   node build.js
   Needs: Node 14+ (no npm packages).

   Input : template.html, js/lang/en.js, js/lang/ar.js, seo.config.json
   Output: index.html        (English, served at /)
           ar/index.html     (Arabic,  served at /ar/)
           sitemap.xml, robots.txt

   Why: search engines index the HTML they receive. Before, every text was filled in by
   JavaScript, so Arabic and English could not be indexed as separate pages. Now each
   language is a real page with its own title, description, hreflang and structured data,
   and the text is already inside the HTML.
   ===================================================================== */
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const ROOT = __dirname;
const cfg = JSON.parse(fs.readFileSync(path.join(ROOT, "seo.config.json"), "utf8"));
const template = fs.readFileSync(path.join(ROOT, "template.html"), "utf8");

/* ----- load the language files (they assign window.LANG.xx) ----- */
const sandbox = { window: {} };
vm.createContext(sandbox);
["en", "ar"].forEach((l) =>
  vm.runInContext(fs.readFileSync(path.join(ROOT, "js/lang", l + ".js"), "utf8"), sandbox),
);
const LANG = sandbox.window.LANG;

const site = cfg.siteUrl.replace(/\/+$/, "");
if (/YOUR-DOMAIN/.test(site)) {
  console.warn(
    "\n  WARNING: siteUrl in seo.config.json is still the placeholder.\n" +
      "  Put your real address there and run `node build.js` again before deploying,\n" +
      "  otherwise canonical/hreflang/sitemap will point to a site that does not exist.\n",
  );
}

const esc = (t) =>
  String(t)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
const url = { en: site + "/", ar: site + "/ar/" };

/* ----- same markup as main.js (item / marquee / skills / tags) ----- */
function item(x, L, base, d, i) {
  const hoursLabel = L === "ar" ? " ساعة" : " h";
  const last = String(x.date).split("–").pop().trim();
  const big = x.current ? (L === "ar" ? "الآن" : "Now") : last.replace(/\d{4}/, "").trim() || last;
  const logo = x.logo
    ? `<span class="xp-logo"><img src="${base}assets/logos/${x.logo}.png" alt="" width="72" height="72" loading="lazy" decoding="async"></span>`
    : "";
  const check = `<svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true"><path d="M3 8.5l3.2 3L13 4.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const status = x.current
    ? `<span class="xp-st on"><i aria-hidden="true"></i>${esc(d.eNow)}</span>`
    : x.done
      ? `<span class="xp-st fin">${check}${esc(d.eDone)}</span>`
      : "";
  const hrs = x.hours ? `<span class="xp-hrs">${x.hours}${hoursLabel}</span>` : "";
  const tags = (x.tags || []).map((t) => `<li>${esc(t)}</li>`).join("");
  return `<article class="tl-i rv${x.current ? " now" : ""}${x.done ? " fin" : ""}"><i class="dot" aria-hidden="true"></i><div class="xp"><div class="xp-when"><b aria-hidden="true">${esc(big)}</b><span>${esc(x.date)}</span>${hrs}</div><div class="xp-main"><div class="xp-top">${logo}<div class="tt"><h3>${esc(x.title)}</h3><p class="org">${esc(x.org)}</p></div>${status}</div><p class="xp-body">${esc(x.body)}</p>${tags ? `<ul class="xp-tags" aria-label="${esc(d.eTg)}">${tags}</ul>` : ""}</div></div></article>`;
}
function seoHead(L) {
  const D = LANG[L],
    d = D.ui,
    c = cfg[L],
    other = L === "en" ? "ar" : "en";
  const img = site + "/assets/images/profile.jpg";
  const knows = [].concat(...D.skills.map((g) => g.items));
  const personId = url.en + "#person";
  const graph = [
    {
      "@type": "Person",
      "@id": personId,
      name: d.name,
      alternateName: cfg.alternateNames,
      jobTitle: L === "ar" ? "مصمم UI/UX" : "UI/UX Designer",
      description: c.description,
      url: url[L],
      image: img,
      sameAs: cfg.sameAs,
      address: {
        "@type": "PostalAddress",
        addressLocality: "Cairo",
        addressRegion: "Cairo Governorate",
        addressCountry: "EG",
      },
      knowsAbout: knows,
      knowsLanguage: ["ar", "en"],
    },
    {
      "@type": "WebSite",
      "@id": url[L] + "#website",
      url: url[L],
      name: c.siteName,
      inLanguage: L,
      publisher: { "@id": personId },
    },
    {
      "@type": "ProfilePage",
      "@id": url[L] + "#profile",
      url: url[L],
      name: c.title,
      description: c.description,
      inLanguage: L,
      isPartOf: { "@id": url[L] + "#website" },
      mainEntity: { "@id": personId },
      primaryImageOfPage: img,
    },
    {
      "@type": "CreativeWork",
      name: d.p3T,
      datePublished: "2026-11",
      description: d.p3D,
      inLanguage: L,
      author: { "@id": personId },
      url: "https://www.behance.net/gallery/259194901/Uns-Redefining-the-Quran-Learning-Experience",
    },
    {
      "@type": "CreativeWork",
      name: d.p2T,
      datePublished: "2026-11",
      description: d.p2D,
      inLanguage: L,
      author: { "@id": personId },
      url: "https://www.behance.net/gallery/258550841/LearnVerse-A-Smarter-Way-to-Learn-and-Grow",
    },
    {
      "@type": "CreativeWork",
      name: d.p1T,
      description: d.p1D,
      inLanguage: L,
      author: { "@id": personId },
      url: "https://www.behance.net/gallery/251943223/Mazaq-Food-Delivery-App-UXUI-Case-Study",
    },
  ];
  const ld = JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replace(
    /</g,
    "\\u003c",
  );
  return [
    `<title>${esc(c.title)}</title>`,
    `<meta name="description" content="${esc(c.description)}">`,
    `<meta name="keywords" content="${esc(cfg.keywords[L])}">`,
    `<meta name="author" content="${esc(d.name)}">`,
    `<meta name="robots" content="index,follow,max-image-preview:large,max-snippet:-1">`,
    `<link rel="canonical" href="${url[L]}">`,
    `<link rel="alternate" hreflang="en" href="${url.en}">`,
    `<link rel="alternate" hreflang="ar" href="${url.ar}">`,
    `<link rel="alternate" hreflang="x-default" href="${url.en}">`,
    `<meta property="og:type" content="website">`,
    `<meta property="og:site_name" content="${esc(c.siteName)}">`,
    `<meta property="og:title" content="${esc(c.title)}">`,
    `<meta property="og:description" content="${esc(c.description)}">`,
    `<meta property="og:url" content="${url[L]}">`,
    `<meta property="og:locale" content="${c.ogLocale}">`,
    `<meta property="og:locale:alternate" content="${cfg[other].ogLocale}">`,
    `<meta property="og:image" content="${img}">`,
    `<meta property="og:image:width" content="520">`,
    `<meta property="og:image:height" content="520">`,
    `<meta property="og:image:alt" content="${esc(d.altPhoto)}">`,
    `<meta name="twitter:card" content="summary">`,
    `<meta name="twitter:title" content="${esc(c.title)}">`,
    `<meta name="twitter:description" content="${esc(c.description)}">`,
    `<meta name="twitter:image" content="${img}">`,
    `<link rel="icon" href="{{BASE}}assets/favicon.svg" type="image/svg+xml">`,
    `<link rel="icon" href="{{BASE}}assets/favicon-48.png" type="image/png" sizes="48x48">`,
    `<link rel="apple-touch-icon" href="{{BASE}}assets/apple-touch-icon.png">`,
    `<script type="application/ld+json">${ld}</script>`,
  ].join("\n");
}

function page(L) {
  const D = LANG[L],
    d = D.ui,
    rtl = L === "ar",
    other = rtl ? "en" : "ar";
  const base = rtl ? "../" : "";
  let h = template.replace("{{SEO}}", seoHead(L));

  /* texts: <tag data-i="key"></tag>  ->  <tag data-i="key">text</tag> */
  h = h.replace(/<(\w+)((?:[^>]*?)\sdata-i="([^"]+)"[^>]*)>\s*<\/\1\s*>/g, (m, tag, attrs, key) => {
    if (d[key] === undefined) throw new Error("Missing ui key: " + key + " (" + L + ")");
    return `<${tag}${attrs}>${esc(d[key])}</${tag}>`;
  });
  /* placeholders */
  h = h.replace(/\sdata-p="([^"]+)"/g, (m, key) => `${m} placeholder="${esc(d[key])}"`);
  /* counters show their final number even without JavaScript */
  h = h.replace(/data-n="(\d+)"([^>]*)>0</g, 'data-n="$1"$2>$1<');

  const fill = (id, html) => {
    const needle = `id="${id}"></div>`;
    if (!h.includes(needle)) throw new Error("Missing container #" + id);
    h = h.replace(needle, `id="${id}">${html}</div>`);
  };
  fill(
    "sk",
    D.skills
      .map((g, gi) => {
        const ic = [
          '<path d="M3 3h10v10H3zM3 6.5h10M6.5 3v10"/>',
          '<path d="M6 4L2 8l4 4M10 4l4 4-4 4"/>',
          '<rect x="4.5" y="1.5" width="7" height="13" rx="1.8"/><path d="M7 12.5h2"/>',
        ][gi % 3];
        return `<div class="skg sf${gi === 0 ? " main" : ""} rv"><h3 class="sf-n"><svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ic}</svg><span>${esc(g.title)}</span><em aria-hidden="true">${g.items.length}</em></h3><i class="hd a" aria-hidden="true"></i><i class="hd b" aria-hidden="true"></i><i class="hd c" aria-hidden="true"></i><i class="hd d" aria-hidden="true"></i><ul class="chips">${g.items.map((s, i) => `<li${i < (g.core || 0) ? ' class="pr"' : ""}>${esc(s)}</li>`).join("")}</ul><p class="sf-f" aria-hidden="true">Auto layout · gap 10</p></div>`;
      })
      .join(""),
  );
  /* skills marquee (decorative, duplicated so the loop has no gap) */
  const mqItems = [].concat(...D.skills.map((g) => g.items));
  const mqSet = mqItems.map((x) => `<span>${esc(x)}</span><b class="dt"></b>`).join("");
  fill("mq", mqSet + mqSet);
  const mqSet2 = mqItems.slice().reverse().map((x) => `<span>${esc(x)}</span><b>●</b>`).join("");
  fill("mq2", mqSet2 + mqSet2);
  h = h.replace(
    /<div class="pt" data-t="(\d)"><\/div>/g,
    (m, i) =>
      `<div class="pt" data-t="${i}">${D.projectTags[+i].map((x) => `<span>${esc(x)}</span>`).join("")}</div>`,
  );
  h = h.replace(
    '<span id="rot"></span>',
    `<span id="rot" data-lines="${esc(JSON.stringify(D.rotating))}">${esc(D.rotating[0])}</span>`,
  );
  /* hero name: one masked span per word (words, never letters, so Arabic keeps joining) */
  const words = d.name.split(/\s+/);
  h = h.replace(
    "{{NAME}}",
    words
      .map(
        (w, i) =>
          `<span class="w${i === words.length - 1 ? " last" : ""}"><i style="--d:${i + 1}">${esc(w)}</i></span>`,
      )
      .join(" "),
  );
  h = h.replace("{{NAME_PLAIN}}", words.map((w) => `<span>${esc(w)}</span>`).join(" "));
  /* intro: the six UX phases (same words as the process list) */
  h = h.replace("{{PHASES}}", JSON.stringify([d.vp1, d.vp2, d.vp3, d.vp4, d.vp5, d.vp6]).replace(/</g, "\\u003c"));
  /* font preloads */
  const pre = (f) =>
    `<link rel="preload" href="${base}assets/fonts/${f}" as="font" type="font/woff2" crossorigin>`;
  h = h.replace(
    "{{PRELOAD}}",
    (rtl ? ["readex-ar.woff2", "plex-ar-400.woff2", "inter.woff2"] : ["bricolage.woff2", "inter.woff2"])
      .map(pre)
      .join("\n    "),
  );

  /* page-level placeholders */
  h = h
    .replace(/\{\{ui:(\w+)\}\}/g, (m, k) => esc(d[k]))
    .replace(/\{\{LANG\}\}/g, L)
    .replace(/\{\{DIR\}\}/g, rtl ? "rtl" : "ltr")
    .replace(/\{\{BASE\}\}/g, base)
    .replace(
      /\{\{SEG\}\}/g,
      rtl
        ? '<div class="seg" dir="ltr"><a id="lang" href="../index.html" hreflang="en" lang="en">EN</a><span class="on" lang="ar" aria-current="true">عربي</span></div>'
        : '<div class="seg" dir="ltr"><span class="on" lang="en" aria-current="true">EN</span><a id="lang" href="ar/index.html" hreflang="ar" lang="ar">عربي</a></div>',
    )
    .replace(/\{\{ALT_HREF\}\}/g, rtl ? "../index.html" : "ar/index.html")
    .replace(/\{\{ALT_LANG\}\}/g, other)
    .replace(/\{\{ALT_LABEL\}\}/g, rtl ? "English" : "عربي");

  const left = h.match(/\{\{[^}]+\}\}/g);
  if (left) throw new Error("Unreplaced placeholders: " + left.join(", "));
  return h;
}

fs.mkdirSync(path.join(ROOT, "ar"), { recursive: true });
fs.writeFileSync(path.join(ROOT, "index.html"), page("en"));
fs.writeFileSync(path.join(ROOT, "ar/index.html"), page("ar"));

const today = new Date().toISOString().slice(0, 10);
const alt = (l) => `    <xhtml:link rel="alternate" hreflang="${l}" href="${url[l]}"/>`;
const sm = ["en", "ar"]
  .map(
    (l) =>
      `  <url>\n    <loc>${url[l]}</loc>\n    <lastmod>${today}</lastmod>\n${alt("en")}\n${alt("ar")}\n    <xhtml:link rel="alternate" hreflang="x-default" href="${url.en}"/>\n  </url>`,
  )
  .join("\n");
fs.writeFileSync(
  path.join(ROOT, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${sm}\n</urlset>\n`,
);
fs.writeFileSync(
  path.join(ROOT, "robots.txt"),
  `User-agent: *\nAllow: /\n\nSitemap: ${site}/sitemap.xml\n`,
);

console.log("Built: index.html, ar/index.html, sitemap.xml, robots.txt  (" + site + ")");
