// Statik sayt yig'uvchisi: node _build/build.js -> ildizga HTML sahifalar (GitHub Pages shu papkani ko'rsatadi).
// Sahifalar: / (uz), /ru/, /en/, /tg/ + har birida cad/ va pdf/; 404.html, sitemap.xml, robots.txt, CNAME.
const fs = require("fs");
const path = require("path");
const { CFG, T } = require("./content");

const ROOT = path.join(__dirname, "..");
const LANGS = ["uz", "ru", "en", "tg"];
const pre = l => (l === "uz" ? "" : "/" + l);
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const fmtDate = (d, l) => { const [y, m, dd] = d.split("-"); return l === "en" ? `${y}-${m}-${dd}` : `${dd}.${m}.${y}`; };

const LOGO = `<svg class="logo" viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="8" fill="#1f5f8b"/><circle cx="16" cy="15" r="7.5" fill="none" stroke="#fff" stroke-width="3"/><path d="M8 25.5h16" stroke="#7cc4f5" stroke-width="2.4" stroke-linecap="round"/></svg>`;
const ICON = {
  tg: `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M21.9 4.3 18.7 19.4c-.2 1-.9 1.3-1.7.8l-4.8-3.5-2.3 2.2c-.3.3-.5.5-1 .5l.3-4.9 8.9-8c.4-.3-.1-.5-.6-.2L6.5 13.2 1.8 11.7c-1-.3-1-1 .2-1.5L20.5 3.1c.9-.3 1.6.2 1.4 1.2z"/></svg>`,
  mail: `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" d="M3 5h18v14H3zM3 6l9 7 9-7"/></svg>`,
  phone: `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" d="M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2z"/></svg>`,
  // OsonPDF uchun vaqtinchalik belgi (asl logotip kelguncha)
  doc: `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" d="M6 2.5h8l5 5v14H6zM14 2.5v5h5M9 12h7M9 15.5h7M9 19h4"/></svg>`,
  dl: `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" d="M12 4v11m-5-5 5 5 5-5M5 20h14"/></svg>`,
};

function head(l, t, desc, page) {
  const alt = LANGS.map(x => `<link rel="alternate" hreflang="${T[x].htmlLang}" href="https://${CFG.domain}${pre(x)}/${page}">`).join("\n");
  return `<!DOCTYPE html>
<html lang="${T[l].htmlLang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(t)}</title>
<meta name="description" content="${esc(desc)}">
<meta property="og:title" content="${esc(t)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:type" content="website">
<link rel="canonical" href="https://${CFG.domain}${pre(l)}/${page}">
${alt}
<link rel="icon" href="/assets/img/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="/assets/style.css">
<script defer src="/assets/site.js"></script>
</head>
<body>`;
}

// Umumiy yuqori panel (qorong'i). Mahsulot sahifasida ostida yopishqoq ichki menyu (subnav) bo'ladi.
function header(l, page, sticky = true) {
  const langs = LANGS.map(x => `<a href="${pre(x)}/${page}" data-lang="${x}"${x === l ? ' class="on" aria-current="true"' : ""}>${x.toUpperCase()}</a>`).join("");
  const on = p => (page === p ? ' class="on"' : "");
  return `<header class="top${sticky ? " sticky" : ""}"><div class="wrap">
<a class="brand" href="${pre(l)}/">${LOGO}<b>oson</b><i>apps</i></a>
<nav class="menu" id="menu"><a href="${pre(l)}/cad/"${on("cad/")}>OsonCAD</a><a href="${pre(l)}/pdf/"${on("pdf/")}>OsonPDF</a><a href="${pre(l)}/cad/#contact">${esc(T[l].nav.contact)}</a></nav>
<div class="langs">${langs}</div>
<button class="burger" aria-label="menu" aria-controls="menu"><i></i><i></i><i></i></button>
</div></header>`;
}

function subnav(l, sections) {
  const t = T[l];
  return `<nav class="subnav"><div class="wrap">
<a class="sn-brand" href="#top"><img src="/assets/img/osoncad.png" alt="" width="24" height="24">OsonCAD</a>
<div class="sn-links">${sections.map(([id, k]) => `<a href="#${id}">${esc(t.nav[k])}</a>`).join("")}</div>
<a class="btn sm" href="${CFG.download}" data-dl>${ICON.dl}${esc(t.cad.download)}</a>
</div></nav>`;
}

function footer(l) {
  const t = T[l];
  const tg = CFG.telegram ? `<a href="${CFG.telegram}" target="_blank" rel="noopener">Telegram</a>` : "";
  const mail = CFG.email ? `<a href="mailto:${CFG.email}">${esc(CFG.email)}</a>` : "";
  return `<footer class="foot"><div class="wrap">
<div class="fcol fmain"><a class="brand" href="${pre(l)}/">${LOGO}<b>oson</b><i>apps</i></a><p>${esc(t.footer)}</p></div>
<div class="fcol"><h4>${esc(t.home.products)}</h4><a href="${pre(l)}/cad/">OsonCAD</a><a href="${pre(l)}/pdf/">OsonPDF</a></div>
<div class="fcol"><h4>OsonCAD</h4><a href="${pre(l)}/cad/#features">${esc(t.nav.features)}</a><a href="${pre(l)}/cad/#install">${esc(t.nav.install)}</a><a href="${pre(l)}/cad/#buy">${esc(t.nav.buy)}</a><a href="${pre(l)}/cad/#faq">${esc(t.nav.faq)}</a></div>
<div class="fcol"><h4>${esc(t.nav.contact)}</h4>${tg}${mail}</div>
<div class="copy"><span>© ${new Date().getFullYear()} Oson</span><span class="langs flangs">${LANGS.map(x => `<a href="${pre(x)}/" data-lang="${x}"${x === l ? ' class="on"' : ""}>${esc(T[x].name)}</a>`).join("")}</span></div>
</div></footer>
</body></html>
`;
}

function contacts(l) {
  const t = T[l].cad;
  const items = [];
  if (CFG.telegram) items.push(`<a class="contact" href="${CFG.telegram}" target="_blank" rel="noopener">${ICON.tg}<span>Telegram</span><small>@${CFG.telegram.split("/").pop()}</small></a>`);
  if (CFG.email) items.push(`<a class="contact" href="mailto:${CFG.email}">${ICON.mail}<span>E-mail</span><small>${esc(CFG.email)}</small></a>`);
  if (CFG.phone) items.push(`<a class="contact" href="tel:${CFG.phone.replace(/[^+\d]/g, "")}">${ICON.phone}<span>${esc(T[l].nav.contact)}</span><small>${esc(CFG.phone)}</small></a>`);
  return `<section id="contact" class="sec"><div class="wrap narrow center">
<h2>${esc(t.contactH)}</h2><p class="lead">${esc(t.contactText)}</p>
<div class="contacts">${items.join("")}</div></div></section>`;
}

// Chizma oynasi: oq fondagi chizma qorong'i "model" fonida ko'rsatiladi (CSS invert).
const cadWin = (img, alt, title, w, h, lazy) =>
  `<figure class="cadwin"><div class="bar"><i></i><i></i><i></i><span>${esc(title)}</span></div><div class="canvas"><img src="/assets/img/${img}.png" alt="${esc(alt)}"${w ? ` width="${w}" height="${h}"` : ""}${lazy ? ' loading="lazy"' : ""}></div></figure>`;

function ctaBand(l) {
  const c = T[l].cad;
  return `<section class="band"><div class="wrap band-in">
<div><h2>${esc(c.trial)}</h2><p>AutoCAD 2019–2026 · Windows 10/11 · ${esc(c.version)} ${CFG.cadVersion}</p></div>
<div class="cta"><a class="btn big light" href="${CFG.download}" data-dl>${ICON.dl}${esc(c.download)}</a><a class="btn big outline" href="${pre(l)}/cad/#buy">${esc(c.buy)}</a></div>
</div></section>`;
}

function homePage(l) {
  const t = T[l], h = t.home, c = t.cad;
  return head(l, h.title, h.desc, "") + header(l, "") + `
<main>
<section class="hero dark"><div class="wrap hero-grid">
<div>
<p class="eyebrow">OsonCAD · OsonPDF</p>
<h1>${h.h1}</h1><p class="lead">${esc(h.lead)}</p>
<div class="cta"><a class="btn big" href="${pre(l)}/cad/">${esc(h.more)}: OsonCAD →</a><a class="btn big outline" href="${CFG.download}" data-dl>${ICON.dl}${esc(c.download)}</a></div>
</div>
${cadWin("vinoska_gost", c.featuresH, "OsonCAD — AutoCAD", 1280, 689)}
</div></section>
<section class="stats"><div class="wrap"><ul>${c.facts.map(f => `<li>${esc(f)}</li>`).join("")}</ul></div></section>
<section class="sec"><div class="wrap">
<h2 class="left">${esc(h.products)}</h2>
<div class="products">
<a class="product" href="${pre(l)}/cad/"><div class="pimg">${cadWin("kolonna_km", c.gallery[0], "OsonCAD", 0, 0, true)}</div><div class="pbody"><img class="plogo" src="/assets/img/osoncad.png" alt="" width="48" height="48"><h3>OsonCAD</h3><p>${esc(h.cadText)}</p><span class="link">${esc(h.more)} →</span></div></a>
<a class="product soon" href="${pre(l)}/pdf/"><div class="pimg pdfbg"><img src="/assets/img/osonpdf.png" alt="OsonPDF" width="150" height="150" loading="lazy"></div><div class="pbody"><img class="plogo" src="/assets/img/osonpdf.png" alt="" width="48" height="48"><h3>OsonPDF</h3><p>${esc(h.pdfText)}</p><span class="link muted">${esc(h.soon)}</span></div></a>
</div></div></section>
${ctaBand(l)}
</main>` + footer(l);
}

function cadPage(l) {
  const t = T[l], c = t.cad;
  const gal = [["kolonna_km", 1275, 804], ["lift_shaxta_reja_yoyilma", 1280, 740], ["sxema_K1_gost", 566, 1472], ["gp_balans", 1252, 690]];
  const sections = [["features", "features"], ["gallery", "features"], ["install", "install"], ["buy", "buy"], ["faq", "faq"], ["contact", "contact"]];
  const navSections = sections.filter(([id]) => id !== "gallery");
  return head(l, c.title, c.desc, "cad/") + header(l, "cad/", false) + subnav(l, navSections) + `
<main id="top">
<section class="hero dark"><div class="wrap hero-grid">
<div>
<p class="eyebrow"><img src="/assets/img/osoncad.png" alt="" width="20" height="20"> OsonCAD ${CFG.cadVersion}</p>
<h1>${c.h1}</h1>
<p class="lead">${esc(c.lead)}</p>
<div class="cta">
<a class="btn big" href="${CFG.download}" data-dl>${ICON.dl}${esc(c.download)}</a>
<a class="btn big outline" href="#buy">${esc(c.buy)}</a>
</div>
<p class="note">${esc(c.trial)} · AutoCAD 2019–2026 · Windows 10/11</p>
</div>
${cadWin("lift_shaxta_reja_yoyilma", c.gallery[1], "OsonCAD — AutoCAD", 1280, 740)}
</div></section>
<section class="stats"><div class="wrap"><ul>${c.facts.map(f => `<li>${esc(f)}</li>`).join("")}</ul></div></section>

<section id="features" class="sec"><div class="wrap">
<h2 class="left">${esc(c.featuresH)}</h2>
<div class="cards">${c.features.map(([b, h, p]) => `<article class="card"><span class="code">${esc(b)}</span><h3>${esc(h)}</h3><p>${esc(p)}</p></article>`).join("")}</div>
</div></section>

<section id="gallery" class="sec dark"><div class="wrap">
<h2 class="left">${esc(c.galleryH)}</h2>
<div class="tabs">
${gal.map((g, i) => `<input type="radio" name="g" id="g${i}"${i ? "" : " checked"}>`).join("")}
<div class="tablist">${gal.map((g, i) => `<label for="g${i}">${esc(c.gallery[i])}</label>`).join("")}</div>
<div class="panes">${gal.map(([g, w, h], i) => `<div class="pane p${i}">${cadWin(g, c.gallery[i], c.gallery[i], w, h, true)}</div>`).join("")}</div>
</div>
</div></section>

<section class="sec"><div class="wrap">
<h2 class="left">${esc(c.whyH)}</h2>
<div class="why">${c.why.map(([h, p], i) => `<div><span class="num">0${i + 1}</span><h3>${esc(h)}</h3><p>${esc(p)}</p></div>`).join("")}</div>
</div></section>

<section id="install" class="sec alt"><div class="wrap">
<h2 class="left">${esc(c.installH)}</h2>
<ol class="steps">${c.steps.map(([h, p]) => `<li><h3>${esc(h)}</h3><p>${esc(p)}</p></li>`).join("")}</ol>
<div class="install-row">
<div class="req"><h3>${esc(c.reqH)}</h3><ul>${c.req.map(r => `<li>${esc(r)}</li>`).join("")}</ul></div>
<div class="dlbox"><p class="muted">${esc(c.version)}</p><p class="ver">${CFG.cadVersion} <small>${fmtDate(CFG.cadDate, l)}</small></p>
<a class="btn big" href="${CFG.download}" data-dl>${ICON.dl}${esc(c.download)}</a><p class="muted small">${esc(c.trial)}</p></div>
</div>
</div></section>

<section id="buy" class="sec"><div class="wrap buy">
<div><h2 class="left">${esc(c.buyH)}</h2><p class="lead">${esc(c.buyText)}</p><a class="btn big" href="#contact">${esc(t.nav.contact)}</a></div>
<div class="mods">${["АР", "КЖ", "ВК · ОВ", "ЭО", "ГП"].map(m => `<span class="code">${m}</span>`).join("")}</div>
</div></section>

<section id="faq" class="sec alt"><div class="wrap narrow">
<h2 class="left">${esc(c.faqH)}</h2>
${c.faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("")}
</div></section>
${contacts(l)}
${ctaBand(l)}
</main>` + footer(l);
}

function pdfPage(l) {
  const p = T[l].pdf;
  return head(l, p.title, p.desc, "pdf/") + header(l, "pdf/") + `
<main><section class="hero dark tall"><div class="wrap narrow center">
<img class="biglogo" src="/assets/img/osonpdf.png" alt="OsonPDF" width="112" height="112"><h1>${esc(p.h1)}</h1><p class="lead">${esc(p.lead)}</p>
<div class="cta center"><a class="btn big outline" href="${pre(l)}/cad/">OsonCAD →</a></div>
</div></section></main>` + footer(l);
}

function notFound() {
  const l = "uz", n = T[l].notFound;
  return head(l, n.title, n.text, "404.html") + header(l, "") + `
<main><section class="hero dark tall"><div class="wrap narrow center"><h1 class="huge">404</h1>
${LANGS.map(x => `<p>${esc(T[x].notFound.text)} <a href="${pre(x)}/">${esc(T[x].notFound.back)}</a></p>`).join("")}
</div></section></main>` + footer(l);
}

function write(rel, html) {
  const f = path.join(ROOT, rel);
  fs.mkdirSync(path.dirname(f), { recursive: true });
  // Nisbiy havolalar: sayt domen ildizida ham, github.io/<ombor>/ ostida ham ishlasin (404 dan tashqari)
  if (rel !== '404.html') {
    const depth = rel.split(/[\\/]/).length - 1;
    const p = depth ? '../'.repeat(depth) : './';
    html = html.replace(/(href|src)="\/(?!\/)/g, '$1="' + p);
  }
  fs.writeFileSync(f, html, "utf8");
}

const urls = [];
for (const l of LANGS) {
  const p = pre(l).slice(1);
  write(path.join(p, "index.html"), homePage(l));
  write(path.join(p, "cad", "index.html"), cadPage(l));
  write(path.join(p, "pdf", "index.html"), pdfPage(l));
  for (const pg of ["", "cad/", "pdf/"]) urls.push(`https://${CFG.domain}${pre(l)}/${pg}`);
}
write("404.html", notFound());
write("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u => `<url><loc>${u}</loc></url>`).join("\n")}\n</urlset>\n`);
write("robots.txt", `User-agent: *\nAllow: /\nSitemap: https://${CFG.domain}/sitemap.xml\n`);
// Domen ulanganda CFG.cname = true qilinadi (shungacha sayt github.io manzilida ochiladi)
if (CFG.cname) write("CNAME", CFG.domain + "\n");
console.log("ok:", urls.length, "sahifa");
