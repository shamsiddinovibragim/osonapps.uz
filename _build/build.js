// Statik sayt yig'uvchisi: node _build/build.js -> ildizga HTML sahifalar (GitHub Pages shu papkani ko'rsatadi).
// Sahifalar: / (uz), /ru/, /en/, /tg/ + har birida cad/, pdf/, bim/, silai/, aimpad/, bumbu/; 404.html, sitemap.xml, robots.txt, CNAME.
const fs = require("fs");
const path = require("path");
const { CFG, T, CAD_PARTS, CAD_CMDS } = require("./content");
// style.css / site.js o'zgarsa manzili ham o'zgaradi: yangi sahifa brauzer keshidagi eski uslub bilan ochilib qolmasin
const ver = f => "?v=" + require("crypto").createHash("sha1").update(fs.readFileSync(path.join(__dirname, "..", "assets", f), "utf8").replace(/\r/g, "")).digest("hex").slice(0, 8);

const ROOT = path.join(__dirname, "..");
const LANGS = ["uz", "ru", "en", "tg"];
const pre = l => (l === "uz" ? "" : "/" + l);
// Yuklab olish havolasi: statistika serveri orqali (sanaladi, sayt tili bilan) yoki to'g'ridan-to'g'ri
const dlHref = (prod, l) => (CFG.stats ? `${CFG.stats}/${prod}?l=${l}` : prod === "cad" ? CFG.download : CFG.pdfDownload);
// Aksiya: <html class="promo"> bo'lganda (head() dagi skript, CFG.promoEnd gacha) .promo-on ko'rinadi, .promo-off yashirinadi
const PROMO = CFG.promoEnd && Date.now() < Date.parse(CFG.promoEnd) ? Date.parse(CFG.promoEnd) : 0;
const swap = (off, on) => (PROMO ? `<span class="promo-off">${esc(off)}</span><span class="promo-on">${esc(on)}</span>` : esc(off));
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const fmtDate = (d, l) => { const [y, m, dd] = d.split("-"); return l === "en" ? `${y}-${m}-${dd}` : `${dd}.${m}.${y}`; };

const LOGO = `<svg class="logo" viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="8" fill="#1f5f8b"/><circle cx="16" cy="15" r="7.5" fill="none" stroke="#fff" stroke-width="3"/><path d="M8 25.5h16" stroke="#7cc4f5" stroke-width="2.4" stroke-linecap="round"/></svg>`;
const ICON = {
  tg: `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M21.9 4.3 18.7 19.4c-.2 1-.9 1.3-1.7.8l-4.8-3.5-2.3 2.2c-.3.3-.5.5-1 .5l.3-4.9 8.9-8c.4-.3-.1-.5-.6-.2L6.5 13.2 1.8 11.7c-1-.3-1-1 .2-1.5L20.5 3.1c.9-.3 1.6.2 1.4 1.2z"/></svg>`,
  mail: `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" d="M3 5h18v14H3zM3 6l9 7 9-7"/></svg>`,
  phone: `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" d="M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2z"/></svg>`,
  // video kanal (umumiy belgi, YouTube logosi emas)
  yt: `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" d="M5 5h14a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3H5a3 3 0 0 1-3-3V8a3 3 0 0 1 3-3z"/><path fill="currentColor" d="M10 8.8v6.4l5.4-3.2z"/></svg>`,
  // OsonPDF uchun vaqtinchalik belgi (asl logotip kelguncha)
  doc: `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" d="M6 2.5h8l5 5v14H6zM14 2.5v5h5M9 12h7M9 15.5h7M9 19h4"/></svg>`,
  globe: `<svg viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.7 3.6 5.7 3.6 9s-1.1 6.3-3.6 9c-2.5-2.7-3.6-5.7-3.6-9S9.5 5.7 12 3z"/></g></svg>`,
  chev: `<svg class="chev" viewBox="0 0 12 12" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.8" d="m2.5 4.5 3.5 3.5 3.5-3.5"/></svg>`,
  sun: `<svg class="i-sun" viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6"/></g></svg>`,
  moon: `<svg class="i-moon" viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"/></svg>`,
  play: `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M5 3.2v17.6c0 .7.8 1.2 1.4.8l14.3-8.8c.6-.4.6-1.2 0-1.6L6.4 2.4C5.8 2 5 2.5 5 3.2z"/></svg>`,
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
${page === "404.html" ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="https://${CFG.domain}${pre(l)}/${page}">
${alt}`}
<link rel="icon" href="/assets/img/favicon.svg" type="image/svg+xml">
<script>try{if(localStorage.getItem("theme")==="light")document.documentElement.setAttribute("data-theme","light")}catch(e){}${PROMO ? `if(Date.now()<${PROMO})document.documentElement.classList.add("promo")` : ""}</script>
<link rel="stylesheet" href="/assets/style.css${ver("style.css")}">
<script defer src="/assets/site.js${ver("site.js")}"${CFG.stats ? ` data-stats="${CFG.stats}"` : ""}></script>
${CFG.cfBeacon ? `<script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='{"token": "${CFG.cfBeacon}"}'></script>
` : ""}</head>
<body>`;
}

// Umumiy yuqori panel (qorong'i). Mahsulot sahifasida ostida yopishqoq ichki menyu (subnav) bo'ladi.
function header(l, page, sticky = true) {
  const langs = LANGS.map(x => `<a href="${pre(x)}/${page}" hreflang="${T[x].htmlLang}" data-lang="${x}"${x === l ? ' class="on" aria-current="true"' : ""}>${esc(T[x].name)}<small>${x.toUpperCase()}</small></a>`).join("");
  const on = p => (page === p ? ' class="on"' : "");
  const contactHref = ["cad/", "pdf/", "bim/", "silai/", "aimpad/", "bumbu/"].includes(page) ? "#contact" : `${pre(l)}/cad/#contact`;
  // Beta lentasi: sayt sinov holatida - xato topilsa yozish uchun havola
  const fb = CFG.telegram ? `href="${CFG.telegram}" target="_blank" rel="noopener"` : CFG.email ? `href="mailto:${CFG.email}"` : "";
  const beta = `<div class="beta" role="note"><div class="wrap"><span class="beta-tag">BETA</span><span class="beta-l">${esc(T[l].beta)}</span><span class="beta-s">${esc(T[l].betaShort)}</span>${fb ? ` <a ${fb}>${esc(T[l].betaLink)} →</a>` : ""}</div></div>`;
  const pm = T[l].cad.promo;
  const promo = PROMO && (page === "" || page === "cad/") ? `<div class="promo-strip promo-on" role="note"><div class="wrap"><span class="promo-tag">${esc(pm.tag)}</span><span class="beta-l">${esc(pm.strip)}</span><span class="beta-s">${esc(pm.short)}</span> <a href="${page === "cad/" ? "" : pre(l) + "/cad/"}#aksiya">${esc(pm.link)} →</a></div></div>` : "";
  return promo + beta + `<header class="top${sticky ? " sticky" : ""}"><div class="wrap">
<a class="brand" href="${pre(l)}/">${LOGO}<b>oson</b><i>apps</i></a>
<nav class="menu" id="menu"><a href="${pre(l)}/cad/"${on("cad/")}>OsonCAD</a><a href="${pre(l)}/pdf/"${on("pdf/")}>OsonPDF</a><a href="${pre(l)}/bim/"${on("bim/")}>OsonBIM</a><a href="${pre(l)}/silai/"${on("silai/")}>Silai Rahm</a><a href="${pre(l)}/aimpad/"${on("aimpad/")}>AimPad</a><a href="${pre(l)}/bumbu/"${on("bumbu/")}>BUMBU</a><a href="${contactHref}">${esc(T[l].nav.contact)}</a></nav>
<div class="hdr-r">
<details class="lang"><summary aria-label="${esc(T[l].ui.lang)}">${ICON.globe}${l.toUpperCase()}${ICON.chev}</summary><div class="lmenu langs">${langs}</div></details>
<button class="tbtn" type="button" aria-label="${esc(T[l].ui.theme)}" title="${esc(T[l].ui.theme)}">${ICON.sun}${ICON.moon}</button>
</div>
<button class="burger" type="button" aria-label="${esc(T[l].ui.menu)}" aria-controls="menu" aria-expanded="false"><i></i><i></i><i></i></button>
</div></header>`;
}

// Mahsulot sahifasining ichki menyusi. p = { name, logo, href, label, attrs } (o'ngdagi "Yuklab olish" tugmasi)
function subnav(l, sections, p) {
  const t = T[l];
  return `<nav class="subnav"><div class="wrap">
<a class="sn-brand" href="#top"><img src="/assets/img/${p.logo}" alt="" width="24" height="24">${p.name}</a>
<div class="sn-links">${sections.map(([id, k]) => `<a href="#${id}">${esc(t.nav[k])}</a>`).join("")}</div>
<a class="btn sm" href="${p.href}" ${p.attrs}>${p.icon ?? ICON.dl}${esc(p.label)}</a>
</div></nav>`;
}

function footer(l) {
  const t = T[l];
  const tg = CFG.telegram ? `<a href="${CFG.telegram}" target="_blank" rel="noopener">Telegram</a>` : "";
  const yt = CFG.youtube ? `<a href="${CFG.youtube}" target="_blank" rel="noopener">YouTube</a>` : "";
  const mail = CFG.email ? `<a href="mailto:${CFG.email}">${esc(CFG.email)}</a>` : "";
  return `<footer class="foot"><div class="wrap">
<div class="fcol fmain"><a class="brand" href="${pre(l)}/">${LOGO}<b>oson</b><i>apps</i></a><p>${esc(t.footer)}</p></div>
<div class="fcol"><h4>${esc(t.home.products)}</h4><a href="${pre(l)}/cad/">OsonCAD</a><a href="${pre(l)}/pdf/">OsonPDF</a><a href="${pre(l)}/bim/">OsonBIM</a><a href="${pre(l)}/silai/">Silai Rahm</a><a href="${pre(l)}/aimpad/">AimPad</a><a href="${pre(l)}/bumbu/">BUMBU</a></div>
<div class="fcol"><h4>OsonCAD</h4><a href="${pre(l)}/cad/#features">${esc(t.nav.features)}</a><a href="${pre(l)}/cad/#install">${esc(t.nav.install)}</a><a href="${pre(l)}/cad/#buy">${esc(t.nav.buy)}</a><a href="${pre(l)}/cad/#faq">${esc(t.nav.faq)}</a></div>
<div class="fcol"><h4>${esc(t.nav.contact)}</h4>${tg}${yt}${mail}</div>
<div class="copy"><span>© ${new Date().getFullYear()} Oson</span><span class="langs flangs">${LANGS.map(x => `<a href="${pre(x)}/" data-lang="${x}"${x === l ? ' class="on"' : ""}>${esc(T[x].name)}</a>`).join("")}</span></div>
</div></footer>
<dialog class="lb"><div class="lb-stage"></div><p class="lb-cap" aria-live="polite"></p><button type="button" class="lb-prev" aria-label="${esc(T[l].ui.prev)}"><svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></button><button type="button" class="lb-next" aria-label="${esc(T[l].ui.next)}"><svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></button><button type="button" class="lb-x" aria-label="${esc(T[l].ui.close)}" title="${esc(T[l].ui.close)}"><svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></button></dialog>
</body></html>
`;
}

function contacts(l, cad) {
  const t = T[l].cad;
  const items = [];
  if (CFG.telegram) items.push(`<a class="contact" href="${CFG.telegram}" target="_blank" rel="noopener">${ICON.tg}<span>Telegram</span><small>@${CFG.telegram.split("/").pop()}</small></a>`);
  if (CFG.youtube && cad) items.push(`<a class="contact" href="${CFG.youtube}" target="_blank" rel="noopener">${ICON.yt}<span>YouTube</span><small>@${CFG.youtube.split("@").pop()}</small></a>`);
  if (CFG.email) items.push(`<a class="contact" href="mailto:${CFG.email}">${ICON.mail}<span>E-mail</span><small>${esc(CFG.email)}</small></a>`);
  if (CFG.phone) items.push(`<a class="contact" href="tel:${CFG.phone.replace(/[^+\d]/g, "")}">${ICON.phone}<span>${esc(T[l].nav.contact)}</span><small>${esc(CFG.phone)}</small></a>`);
  return `<section id="contact" class="sec"><div class="wrap narrow center">
<h2>${esc(t.contactH)}</h2><p class="lead">${esc(t.contactText)}</p>
<div class="contacts">${items.join("")}</div></div></section>`;
}

// Chizma oynasi: oq fondagi chizma qorong'i "model" fonida ko'rsatiladi (CSS invert).
const cadWin = (img, alt, title, w, h, lazy) =>
  `<figure class="cadwin"><div class="bar"><i></i><i></i><i></i><span>${esc(title)}</span></div><div class="canvas"><img src="/assets/img/${img}.png" alt="${esc(alt)}"${w ? ` width="${w}" height="${h}"` : ""}${lazy ? ' loading="lazy"' : ""}></div></figure>`;

// OsonCAD lentasi (bosh qism): har bo'lim yorlig'i AutoCAD dagidek - yorliqlar qatori HTML da, tugmalar rasm (osoncad_lenta_<bo'lim>_<til>.webp, 2x).
// Lenta oynadan keng - CSS uni sekin u yoq-bu yoqqa suradi (.lenta).
const webpSize = (f) => {
  const b = fs.readFileSync(path.join(ROOT, "assets/img", f)), t = b.toString("latin1", 12, 16);
  if (t === "VP8X") return [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)];
  if (t === "VP8 ") return [b.readUInt16LE(26) & 16383, b.readUInt16LE(28) & 16383];
  const n = b.readUInt32LE(21);
  return [1 + (n & 16383), 1 + ((n >> 14) & 16383)];
};
const lentaWin = (l) => {
  const tabs = [["arch", l === "uz" || l === "en" ? "AR" : "АР"], ["struct", "КЖ"], ["eng", "ВК, ОВ"], ["gp", "ГП"], ["elec", "ЭО"]];
  const rows = tabs.map(([k, name], i) => {
    const f = `osoncad_lenta_${k}_${l}.webp`, [w, h] = webpSize(f);
    const bar = tabs.map(([, n], j) => `<span${j === i ? ' class="on"' : ""}><b>OsonCAD · </b>${n}</span>`).join("");
    return `<div class="lenta"><div class="ltabs" aria-hidden="true">${bar}</div><div class="lrow"><img src="/assets/img/${f}" alt="OsonCAD · ${name}" width="${w / 2}" height="${h / 2}"></div></div>`;
  });
  return `<figure class="cadwin lentawin"><div class="bar"><i></i><i></i><i></i><span>OsonCAD — AutoCAD</span></div><div class="canvas">${rows.join("")}</div></figure>`;
};


function ctaBand(l) {
  const c = T[l].cad;
  return `<section class="band"><div class="wrap band-in">
<div><h2>${swap(c.trial, c.promo.h)}</h2><p>AutoCAD 2019–2026 · Windows 10/11 · ${esc(c.version)} ${CFG.cadVersion}</p></div>
<div class="cta"><a class="btn big light" href="${dlHref("cad", l)}" data-dl>${ICON.dl}${esc(c.download)}</a><a class="btn big outline" href="${pre(l)}/cad/#buy">${esc(c.buy)}</a></div>
</div></section>`;
}

function homePage(l) {
  const t = T[l], h = t.home, c = t.cad;
  return head(l, h.title, h.desc, "") + header(l, "") + `
<main>
<section class="hero classic"><div class="wrap hero-grid">
<div>
<p class="eyebrow">OsonCAD · OsonPDF</p>
<h1>${h.h1}</h1><p class="lead">${esc(h.lead)}</p>
<div class="cta"><a class="btn big" href="${pre(l)}/cad/">${esc(h.more)}: OsonCAD →</a><a class="btn big outline" href="${dlHref("cad", l)}" data-dl>${ICON.dl}${esc(c.download)}</a></div>
</div>
${cadWin("vinoska_gost", c.featuresH, "OsonCAD — AutoCAD", 1280, 689)}
</div></section>
<section class="stats"><div class="wrap"><ul>${c.facts.map((f, i) => `<li>${i === 2 ? swap(f, c.promo.fact) : esc(f)}</li>`).join("")}</ul></div></section>
<section class="sec blueprint"><div class="wrap">
<h2 class="left">${esc(h.products)}</h2>
<div class="products">
<a class="product" href="${pre(l)}/cad/"><div class="pimg"><img class="draw" src="/assets/img/kolonna_km.png" alt="${esc(c.gallery[0])}" width="1275" height="804" loading="lazy"><span class="pname"><img src="/assets/img/osoncad.png" alt="" width="40" height="40">OsonCAD</span></div><div class="pbody"><p>${esc(h.cadText)}</p><span class="link">${esc(h.more)} →</span></div></a>
<a class="product" href="${pre(l)}/pdf/"><div class="pimg pdfbg"><img src="/assets/img/osonpdf.png" alt="" width="150" height="150" loading="lazy"><span class="pname"><img src="/assets/img/osonpdf.png" alt="" width="40" height="40">OsonPDF</span></div><div class="pbody"><p>${esc(h.pdfText)}</p><span class="link">${esc(h.more)} →</span></div></a>
<a class="product wide" href="${pre(l)}/bim/"><div class="pimg shotbg"><img src="/assets/img/osonbim_split.webp" alt="${esc(t.bim.heroAlt)}" width="1440" height="810" loading="lazy"></div><div class="pbody"><span class="pname2"><img src="/assets/img/osonbim.png" alt="" width="40" height="40">OsonBIM</span><p>${esc(t.bim.cardText)}</p>${CFG.bimDownload ? "" : `<p class="wip">${esc(t.bim.soon)}</p>`}<span class="link">${esc(h.more)} →</span></div></a>
<a class="product" href="${pre(l)}/silai/"><div class="pimg banner"><img src="/assets/img/silairahm_card.webp" alt="${esc(t.silai.bannerAlt)}" width="1536" height="750" loading="lazy"></div><div class="pbody"><p>${esc(t.silai.cardText)}</p><span class="link">${esc(h.more)} →</span></div></a>
<a class="product" href="${pre(l)}/aimpad/"><div class="pimg banner"><img src="/assets/img/aimpad_banner.jpg" alt="${esc(t.aimpad.bannerAlt)}" width="1024" height="500" loading="lazy"></div><div class="pbody"><p>${esc(t.aimpad.cardText)}</p><span class="link">${esc(h.more)} →</span></div></a>
<a class="product wide" href="${pre(l)}/bumbu/"><div class="pimg shotbg"><img src="/assets/img/bumbu_hero.webp" alt="${esc(t.bumbu.heroAlt)}" width="1440" height="810" loading="lazy"></div><div class="pbody"><span class="pname2"><img src="/assets/img/bumbu.png" alt="" width="40" height="40">BUMBU</span><p>${esc(t.bumbu.cardText)}</p>${CFG.bumbuDownload ? "" : `<p class="wip">${esc(t.bumbu.soon)}</p>`}<span class="link">${esc(h.more)} →</span></div></a>
</div></div></section>
${ctaBand(l)}
</main>` + footer(l);
}

// Aksiya bloki (OsonCAD sahifasi, #aksiya); qolgan kunlarni site.js yozadi
function promoBlock(l) {
  if (!PROMO) return "";
  const c = T[l].cad, p = c.promo;
  return `<section id="aksiya" class="promo-sec promo-on"><div class="wrap"><div class="promo-box">
<div><p class="promo-top"><span class="promo-tag">${esc(p.tag)}</span><b data-end="${PROMO}" data-left="${esc(p.left)}" data-last="${esc(p.last)}"></b></p>
<h2 class="left">${esc(p.h)}</h2><p>${esc(p.text)}</p><p class="small">${esc(p.note)}</p></div>
<a class="btn big" href="${dlHref("cad", l)}" data-dl>${ICON.dl}${esc(c.download)}</a>
</div></div></section>`;
}

// Interaktiv 3D bino: chapda model (assets/bino.js, site.js kerak bo'lganda yuklaydi), o'ngda qismlar va buyruqlar.
// JS / WebGL bo'lmasa muqova rasmi va oddiy ochiladigan ro'yxat qoladi.
function bino3d(l) {
  const b = T[l].cad.b3d, views = ["3d", "plan", "front"];
  return `<section id="bino" class="sec b3d-sec"><div class="wrap">
<h2 class="left">${esc(b.h)}</h2><p class="lead">${esc(b.lead)}</p>
<div class="b3d">
<div class="b3d-stage"><img src="/assets/img/bino.webp" alt="${esc(b.alt)}" width="1200" height="900" loading="lazy"><canvas aria-hidden="true"></canvas>
<div class="b3d-bar"><div class="b3d-views">${views.map((v, i) => `<button type="button" data-view="${v}" aria-pressed="${!i}">${esc(b.views[i])}</button>`).join("")}</div>
<label class="b3d-range"><span>${esc(b.explode)}</span><input type="range" min="0" max="100" value="0"></label></div></div>
<div class="b3d-parts">${CAD_PARTS.map(([code, cmds], i) => `<details name="b3d" data-part="${i + 1}"><summary><span class="code">${code}</span>${esc(b.parts[i])}</summary>
<ul>${cmds.map(c => `<li><button type="button" data-copy="${c}" title="${esc(b.copy)}" aria-label="${esc(b.copy)}: ${c}">${c}</button><span>${esc(CAD_CMDS[c][l])}</span></li>`).join("")}</ul></details>`).join("")}</div>
</div>
<p class="note">${esc(b.note)}</p>
</div></section>`;
}

function cadPage(l) {
  const t = T[l], c = t.cad;
  const gal = [["kolonna_km", 1275, 804], ["lift_shaxta_reja_yoyilma", 1280, 740], ["sxema_K1_gost", 566, 1472], ["gp_balans", 1252, 690]];
  const vids = ["cad_bosh_reja", "cad_fundament", "cad_yopma"];
  const sections = [["features", "features"], ["video", "video"], ["gallery", "features"], ["install", "install"], ["buy", "buy"], ["faq", "faq"], ["contact", "contact"]];
  const navSections = sections.filter(([id]) => id !== "gallery");
  return head(l, c.title, c.desc, "cad/") + header(l, "cad/", false) + subnav(l, navSections, { name: "OsonCAD", logo: "osoncad.png", href: dlHref("cad", l), label: c.download, attrs: "data-dl" }) + `
<main id="top">
<section class="hero classic"><div class="wrap hero-grid">
<div>
<p class="eyebrow"><img src="/assets/img/osoncad.png" alt="" width="20" height="20"> OsonCAD ${CFG.cadVersion}</p>
<h1>${c.h1}</h1>
<p class="lead">${esc(c.lead)}</p>
<div class="cta">
<a class="btn big" href="${dlHref("cad", l)}" data-dl>${ICON.dl}${esc(c.download)}</a>
<a class="btn big outline" href="#buy">${esc(c.buy)}</a>
</div>
<p class="note">${swap(c.trial, c.promo.trial)} · AutoCAD 2019–2026 · Windows 10/11</p>
</div>
${lentaWin(l)}
</div></section>
<section class="stats"><div class="wrap"><ul>${c.facts.map((f, i) => `<li>${i === 2 ? swap(f, c.promo.fact) : esc(f)}</li>`).join("")}</ul></div></section>

${promoBlock(l)}
${bino3d(l)}

<section id="features" class="sec alt"><div class="wrap">
<h2 class="left">${esc(c.featuresH)}</h2>
<div class="cards feat">${c.features.map(([b, h, p]) => `<article class="card"><span class="code">${esc(b)}</span><h3>${esc(h)}</h3><p>${esc(p)}</p></article>`).join("")}</div>
</div></section>

<section id="video" class="sec"><div class="wrap">
<h2 class="left">${esc(c.videosH)}</h2>
${c.videosNote ? `<p class="muted">${esc(c.videosNote)}</p>` : ""}
<div class="videos">${vids.map((v, i) => `<figure class="vid"><video controls playsinline preload="none" poster="/assets/video/${v}.jpg" width="720" height="1280"><source src="/assets/video/${v}.mp4" type="video/mp4"></video><figcaption><h3>${esc(c.videos[i][0])}</h3><p>${esc(c.videos[i][1])}</p></figcaption></figure>`).join("")}</div>
${CFG.youtube ? `<div class="ytbox">${ICON.yt}<div><h3>${esc(c.yt.h)}</h3><p>${esc(c.yt.text)}</p></div><a class="btn" href="${CFG.youtube}" target="_blank" rel="noopener">${esc(c.yt.btn)}</a></div>` : ""}
</div></section>

<section id="gallery" class="sec blueprint"><div class="wrap">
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
<a class="btn big" href="${dlHref("cad", l)}" data-dl>${ICON.dl}${esc(c.download)}</a><p class="muted small">${swap(c.trial, c.promo.trial)}</p></div>
</div>
</div></section>

<section id="buy" class="sec"><div class="wrap buy">
<div><h2 class="left">${esc(c.buyH)}</h2><p class="lead">${esc(c.buyText)}</p><a class="btn big" href="#contact">${esc(t.nav.contact)}</a></div>
<div class="mods">${["АР", "КЖ", "ВК · ОВ", "ЭО", "ГП"].map(m => `<span class="code">${m}</span>`).join("")}</div>
</div></section>

<section id="faq" class="sec alt faq"><div class="wrap narrow">
<h2 class="left">${esc(c.faqH)}</h2>
${PROMO ? `<details class="promo-on"><summary>${esc(c.promo.faq[0])}</summary><p>${esc(c.promo.faq[1])}</p></details>` : ""}${c.faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("")}
</div></section>
${contacts(l, true)}
${ctaBand(l)}
</main>` + footer(l);
}

function pdfPage(l) {
  const t = T[l], p = t.pdf;
  const bot = `href="${CFG.pdfBot}" target="_blank" rel="noopener"`;
  // Yuklab olish: to'g'ridan-to'g'ri (CFG.pdfDownload) yoki bot orqali
  const dl = CFG.pdfDownload ? `href="${dlHref("pdf", l)}"` : bot, dlIcon = CFG.pdfDownload ? ICON.dl : ICON.tg;
  const faq = CFG.pdfDownload ? p.faq.map((f, i) => (i === p.faq.length - 1 ? [f[0], p.faqTgDirect] : f)) : p.faq;
  const navSections = [["features", "features"], ["video", "video"], ["install", "install"], ["buy", "buy"], ["faq", "faq"], ["contact", "contact"]];
  return head(l, p.title, p.desc, "pdf/") + header(l, "pdf/", false) + subnav(l, navSections, { name: "OsonPDF", logo: "osonpdf.png", href: CFG.pdfDownload ? dlHref("pdf", l) : CFG.pdfBot, label: p.download, attrs: CFG.pdfDownload ? "" : 'target="_blank" rel="noopener"' }) + `
<main id="top">
<section class="hero classic pdf"><div class="wrap hero-grid">
<div>
<p class="eyebrow"><img src="/assets/img/osonpdf.png" alt="" width="20" height="20"> OsonPDF</p>
<h1>${p.h1}</h1>
<p class="lead">${esc(p.lead)}</p>
<div class="cta">
<a class="btn big" ${dl}>${dlIcon}${esc(p.download)}</a>
<a class="btn big outline" href="#buy">${esc(p.buy)}</a>
</div>
<p class="note">${esc(p.trial)} · AutoCAD 2015–2026 · Windows 10/11</p>
</div>
<figure class="shot"><img src="/assets/img/osonpdf_list_${l}.png" alt="${esc(p.listAlt)}" width="580" height="430"></figure>
</div></section>
<section class="stats"><div class="wrap"><ul>${p.facts.map(f => `<li>${esc(f)}</li>`).join("")}</ul></div></section>

<section id="features" class="sec"><div class="wrap">
<h2 class="left">${esc(p.featuresH)}</h2>
<div class="cards">${p.features.map(([b, h, x]) => `<article class="card"><span class="code">${esc(b)}</span><h3>${esc(h)}</h3><p>${esc(x)}</p></article>`).join("")}</div>
</div></section>

<section id="video" class="sec blueprint"><div class="wrap">
<h2 class="left">${esc(p.howH)}</h2>
<div class="howvid">
<figure class="vid"><video controls playsinline preload="none" poster="/assets/video/pdf_reklama_${p.video}.jpg" width="720" height="1280" aria-label="OsonPDF — ${esc(p.howH)}"><source src="/assets/video/pdf_reklama_${p.video}.mp4" type="video/mp4"></video></figure>
<div><ol class="steps">${p.how.map(([h, x]) => `<li><h3>${esc(h)}</h3><p>${esc(x)}</p></li>`).join("")}</ol>${p.videoNote ? `<p class="note">${esc(p.videoNote)}</p>` : ""}</div>
</div>
<figure class="ribbon"><img src="/assets/img/osonpdf_ribbon_${l}.png" alt="${esc(p.ribbonAlt)}" width="900" height="170" loading="lazy"></figure>
</div></section>

<section id="install" class="sec alt"><div class="wrap">
<h2 class="left">${esc(t.nav.install)}</h2>
<div class="install-row">
<div class="req"><h3>${esc(p.reqH)}</h3><ul>${p.req.map(r => `<li>${esc(r)}</li>`).join("")}</ul></div>
<div class="dlbox">${CFG.pdfDownload
  ? `<p class="muted">${esc(p.dlLabelDirect)}</p><p class="ver sm">OsonPDF</p>
<a class="btn big" ${dl}>${ICON.dl}${esc(p.download)}</a><p class="muted small">${esc(p.trial)} · ${esc(p.botAlt)} <a ${bot}>@${CFG.pdfBot.split("/").pop()}</a></p>`
  : `<p class="muted">${esc(p.dlLabel)}</p><p class="ver sm">@${CFG.pdfBot.split("/").pop()}</p>
<a class="btn big" ${bot}>${ICON.tg}${esc(p.download)}</a><p class="muted small">${esc(p.trial)}</p>`}</div>
</div>
</div></section>

<section id="buy" class="sec"><div class="wrap buy">
<div><h2 class="left">${esc(p.buyH)}</h2><p class="lead">${esc(p.buyText)}</p>
<div class="cta"><a class="btn big" ${bot}>${ICON.tg}Telegram</a><a class="btn big outline" href="#contact">${esc(t.nav.contact)}</a></div></div>
<ul class="lic">${p.lic.map(x => `<li>${esc(x)}</li>`).join("")}</ul>
</div></section>

<section id="faq" class="sec alt faq"><div class="wrap narrow">
<h2 class="left">${esc(p.faqH)}</h2>
${faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("")}
</div></section>
${contacts(l)}
</main>` + footer(l);
}

// OsonBIM - Windows uchun mustaqil BIM dasturi. Hero - klassik, to'q ko'k variant (belgi rangi).
// CFG.bimDownload bo'sh bo'lsa, yuklab olish o'rniga "Tez orada" yozuvi chiqadi. Skrinshotlar: osonbim_<nom>.webp (1440x810).
function bimPage(l) {
  const t = T[l], p = t.bim;
  const first = CFG.bimDownload
    ? `<a class="btn big" href="${CFG.bimDownload}">${ICON.dl}${esc(p.download)}</a><a class="btn big outline" href="#features">${esc(p.more)}</a>`
    : `<a class="btn big" href="#features">${esc(p.more)}</a><span class="soon">${esc(p.soon)}</span>`;
  const sn = CFG.bimDownload
    ? { name: "OsonBIM", logo: "osonbim.png", href: CFG.bimDownload, label: p.download, attrs: "" }
    : { name: "OsonBIM", logo: "osonbim.png", href: "#contact", label: t.nav.contact, attrs: "", icon: ICON.tg };
  const imgs = ["cut", "section", "types", "family", "sheet", "mat"];
  return head(l, p.title, p.desc, "bim/") + header(l, "bim/", false) + subnav(l, [["features", "features"]], sn) + `
<main id="top">
<section class="hero classic bim"><div class="wrap hero-grid">
<div>
<p class="eyebrow"><img src="/assets/img/osonbim.png" alt="" width="20" height="20"> OsonBIM · Windows</p>
<h1>${p.h1}</h1>
<p class="lead">${esc(p.lead)}</p>
<div class="cta">
${first}
</div>
<p class="note">${esc(p.note)}</p>
</div>
<figure class="shot"><img src="/assets/img/osonbim_split.webp" alt="${esc(p.heroAlt)}" width="1440" height="810"></figure>
</div></section>
<section class="stats"><div class="wrap"><ul>${p.facts.map(f => `<li>${esc(f)}</li>`).join("")}</ul></div></section>

<section id="features" class="sec"><div class="wrap">
<h2 class="left">${esc(p.featuresH)}</h2>
<div class="cards">${p.features.map(([b, h, x]) => `<article class="card"><span class="code">${esc(b)}</span><h3>${esc(h)}</h3><p>${esc(x)}</p></article>`).join("")}</div>
</div></section>

<section class="sec blueprint"><div class="wrap">
<h2 class="left">${esc(p.shotsH)}</h2>
<div class="shots2">
${imgs.map((n, i) => `<figure><img src="/assets/img/osonbim_${n}.webp" alt="${esc(p.shots[i])}" width="1440" height="810" loading="lazy"><figcaption>${esc(p.shots[i])}</figcaption></figure>`).join("\n")}
</div>
</div></section>

<section class="sec alt"><div class="wrap buy">
<div><h2 class="left">${esc(p.statusH)}</h2><p class="lead">${esc(p.statusText)}</p>
<div class="cta"><a class="btn big" href="${CFG.telegram}" target="_blank" rel="noopener">${ICON.tg}${esc(p.ask)}</a></div></div>
<ul class="lic">${p.status.map(x => `<li>${esc(x)}</li>`).join("")}</ul>
</div></section>
${contacts(l)}
</main>` + footer(l);
}

// Silai Rahm - Android ilova (Google Play). Hero - klassik, yashil-oltin variant.
function silaiPage(l) {
  const t = T[l], p = t.silai;
  const play = `href="${CFG.silaiPlay}" target="_blank" rel="noopener"`;
  const navSections = [["features", "features"], ["video", "video"], ["contact", "contact"]];
  return head(l, p.title, p.desc, "silai/") + header(l, "silai/", false) + subnav(l, navSections, { name: "Silai Rahm", logo: "silairahm.png", href: CFG.silaiPlay, label: "Google Play", attrs: 'target="_blank" rel="noopener"' }) + `
<main id="top">
<section class="hero classic silai"><div class="wrap hero-grid">
<div>
<p class="eyebrow"><img src="/assets/img/silairahm.png" alt="" width="20" height="20"> Silai Rahm · Android</p>
<h1>${p.h1}</h1>
<p class="lead">${esc(p.lead)}</p>
<div class="cta">
<a class="btn big" ${play}>${ICON.play}${esc(p.play)}</a>
<a class="btn big outline" href="#features">${esc(p.more)}</a>
</div>
<p class="note">${esc(p.note)}</p>
</div>
<div class="pcar" role="group" aria-label="${esc(p.bannerAlt)}">
<div class="pc-stage">${["home", "tree", "remind", "holiday", "around", "list", "growth", "dark"].map((n, i, a) => {
  const d = i > a.length / 2 ? i - a.length : i; // markazdan necha qadam (halqa bo'ylab)
  return `<img src="/assets/img/silairahm_${n}.webp" alt="${esc(p.shots[i])}" width="540" height="1168" draggable="false" style="--d:${d};--a:${Math.abs(d)};z-index:${9 - Math.abs(d)}"${i ? ' aria-hidden="true"' : ""}>`;
}).join("")}</div>
<div class="pc-bar" hidden><button type="button" class="pc-prev" aria-label="${esc(t.ui.prev)}"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></button><p class="pc-cap" aria-live="polite">${esc(p.shots[0])}</p><button type="button" class="pc-next" aria-label="${esc(t.ui.next)}"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></button></div>
<div class="pc-dots" hidden aria-hidden="true">${p.shots.map((_, i) => `<i${i ? "" : ' class="on"'}></i>`).join("")}</div>
${p.shotsNote ? `<p class="pc-note">${esc(p.shotsNote)}</p>` : ""}
</div>
</div></section>
<section class="stats"><div class="wrap"><ul>${p.facts.map(f => `<li>${esc(f)}</li>`).join("")}</ul></div></section>

<section class="sec blueprint quote"><div class="wrap narrow center">
<blockquote><p>${esc(p.quote)}</p><cite>${esc(p.quoteSrc)}</cite></blockquote>
</div></section>

<section id="features" class="sec"><div class="wrap">
<h2 class="left">${esc(p.featuresH)}</h2>
<div class="cards">${p.features.map(([b, h, x]) => `<article class="card"><span class="code emo">${b}</span><h3>${esc(h)}</h3><p>${esc(x)}</p></article>`).join("")}</div>
</div></section>

<section id="video" class="sec blueprint"><div class="wrap">
<h2 class="left">${esc(p.videoH)}</h2>
<div class="howvid last">
<figure class="vid"><video controls playsinline preload="none" poster="/assets/video/silai_reklama_${p.video}.jpg" width="720" height="1280" aria-label="Silai Rahm — ${esc(p.videoH)}"><source src="/assets/video/silai_reklama_${p.video}.mp4" type="video/mp4"></video></figure>
<div><ol class="steps">${p.how.map(([h, x]) => `<li><h3>${esc(h)}</h3><p>${esc(x)}</p></li>`).join("")}</ol>${p.videoNote ? `<p class="note">${esc(p.videoNote)}</p>` : ""}</div>
</div>
</div></section>

<section class="sec alt"><div class="wrap buy">
<div><h2 class="left">${esc(p.privacyH)}</h2><p class="lead">${esc(p.privacyText)}</p>
<div class="cta"><a class="btn big" ${play}>${ICON.play}${esc(p.play)}</a></div></div>
<ul class="lic">${p.privacy.map(x => `<li>${esc(x)}</li>`).join("")}</ul>
</div></section>
${contacts(l)}
</main>` + footer(l);
}

// AimPad - Android ilova (keymapper). Hero - klassik, to'q sariq variant (ilova belgisi rangi).
// CFG.aimpadPlay bo'sh bo'lsa, yuklab olish o'rniga "Tez orada Google Play'da" yozuvi chiqadi.
function aimpadPage(l) {
  const t = T[l], p = t.aimpad;
  const playA = CFG.aimpadPlay ? `href="${CFG.aimpadPlay}" target="_blank" rel="noopener"` : "";
  const playBtn = CFG.aimpadPlay ? `<a class="btn big" ${playA}>${ICON.play}${esc(p.play)}</a>` : `<span class="soon">${ICON.play}${esc(p.soon)}</span>`;
  const navSections = [["features", "features"], ["install", "install"]].concat(CFG.aimpadPlay ? [["contact", "contact"]] : []);
  const sn = CFG.aimpadPlay
    ? { name: "AimPad", logo: "aimpad.png", href: CFG.aimpadPlay, label: "Google Play", attrs: 'target="_blank" rel="noopener"' }
    : { name: "AimPad", logo: "aimpad.png", href: "#contact", label: t.nav.contact, attrs: "", icon: ICON.tg };
  return head(l, p.title, p.desc, "aimpad/") + header(l, "aimpad/", false) + subnav(l, navSections, sn) + `
<main id="top">
<section class="hero classic aimpad"><div class="wrap hero-grid">
<div>
<p class="eyebrow"><img src="/assets/img/aimpad.png" alt="" width="20" height="20"> AimPad · Android</p>
<h1>${p.h1}</h1>
<p class="lead">${esc(p.lead)}</p>
<div class="cta">
${CFG.aimpadPlay ? playBtn + `<a class="btn big outline" href="#features">${esc(p.more)}</a>` : `<a class="btn big" href="#features">${esc(p.more)}</a>` + playBtn}
</div>
<p class="note">${esc(p.note)}</p>
</div>
<figure class="shot"><img src="/assets/img/aimpad_types.jpg" alt="${esc(p.typesAlt)}" width="1080" height="540"></figure>
</div></section>
<section class="stats"><div class="wrap"><ul>${p.facts.map(f => `<li>${esc(f)}</li>`).join("")}</ul></div></section>

<section id="features" class="sec"><div class="wrap">
<h2 class="left">${esc(p.featuresH)}</h2>
<div class="cards">${p.features.map(([b, h, x]) => `<article class="card"><span class="code">${esc(b)}</span><h3>${esc(h)}</h3><p>${esc(x)}</p></article>`).join("")}</div>
</div></section>

<section class="sec blueprint"><div class="wrap">
<h2 class="left">${esc(p.shotsH)}</h2>
<div class="shots2">
<figure><img src="/assets/img/aimpad_editor.jpg" alt="${esc(p.shots[0])}" width="960" height="480" loading="lazy"><figcaption>${esc(p.shots[0])}</figcaption></figure>
<figure><img src="/assets/img/aimpad_menu.jpg" alt="${esc(p.shots[1])}" width="960" height="480" loading="lazy"><figcaption>${esc(p.shots[1])}</figcaption></figure>
</div>
</div></section>

<section id="install" class="sec alt"><div class="wrap">
<h2 class="left">${esc(p.howH)}</h2>
<ol class="steps">${p.how.map(([h, x]) => `<li><h3>${esc(h)}</h3><p>${esc(x)}</p></li>`).join("")}</ol>
</div></section>

<section class="sec"><div class="wrap buy">
<div><h2 class="left">${esc(p.importantH)}</h2><p class="lead">${esc(p.importantText)}</p>
<div class="cta">${CFG.aimpadPlay ? playBtn : `<a class="btn big" href="#contact">${esc(t.nav.contact)}</a>`}</div></div>
<ul class="lic">${p.important.map(x => `<li>${esc(x)}</li>`).join("")}</ul>
</div></section>
${contacts(l)}
</main>` + footer(l);
}

// BUMBU - Windows uchun poyga o'yini. Hero - klassik, binafsha-qizil variant (tungi shahar).
// CFG.bumbuDownload bo'sh bo'lsa, yuklab olish o'rniga "Tez orada" yozuvi chiqadi. Skrinshotlar: bumbu_<nom>.webp (1440x810).
function bumbuPage(l) {
  const t = T[l], p = t.bumbu, dl = CFG.bumbuDownload;
  const dlBtn = dl ? `<a class="btn big" href="${dl}?l=${l}">${ICON.dl}${esc(p.download)}</a>` : "";
  const sn = dl
    ? { name: "BUMBU", logo: "bumbu.png", href: `${dl}?l=${l}`, label: p.download, attrs: "" }
    : { name: "BUMBU", logo: "bumbu.png", href: "#contact", label: t.nav.contact, attrs: "", icon: ICON.tg };
  const imgs = ["race", "start", "shock", "garage", "track", "room"];
  return head(l, p.title, p.desc, "bumbu/") + header(l, "bumbu/", false) + subnav(l, [["features", "features"]], sn) + `
<main id="top">
<section class="hero classic bumbu"><div class="wrap hero-grid">
<div>
<p class="eyebrow"><img src="/assets/img/bumbu.png" alt="" width="20" height="20"> BUMBU · Windows</p>
<h1>${p.h1}</h1>
<p class="lead">${esc(p.lead)}</p>
<div class="cta">
${dl ? `${dlBtn}<a class="btn big outline" href="#features">${esc(p.more)}</a>` : `<a class="btn big" href="#features">${esc(p.more)}</a><span class="soon">${esc(p.soon)}</span>`}
</div>
<p class="note">${esc(p.note)}</p>
</div>
<figure class="shot"><img src="/assets/img/bumbu_hero.webp" alt="${esc(p.heroAlt)}" width="1440" height="810"></figure>
</div></section>
<section class="stats"><div class="wrap"><ul>${p.facts.map(f => `<li>${esc(f)}</li>`).join("")}</ul></div></section>

<section id="features" class="sec"><div class="wrap">
<h2 class="left">${esc(p.featuresH)}</h2>
<div class="cards">${p.features.map(([b, h, x]) => `<article class="card"><span class="code">${esc(b)}</span><h3>${esc(h)}</h3><p>${esc(x)}</p></article>`).join("")}</div>
</div></section>

<section class="sec blueprint"><div class="wrap">
<h2 class="left">${esc(p.shotsH)}</h2>
<div class="shots2">
${imgs.map((n, i) => `<figure><img src="/assets/img/bumbu_${n}.webp" alt="${esc(p.shots[i])}" width="1440" height="810" loading="lazy"><figcaption>${esc(p.shots[i])}</figcaption></figure>`).join("\n")}
</div>
</div></section>

<section class="sec alt"><div class="wrap buy">
<div><h2 class="left">${esc(dl ? p.readyH : p.statusH)}</h2><p class="lead">${esc(dl ? p.readyText : p.statusText)}</p>
<div class="cta">${dlBtn || `<a class="btn big" href="${CFG.telegram}" target="_blank" rel="noopener">${ICON.tg}${esc(p.ask)}</a>`}</div></div>
<ul class="lic">${p.status.map(x => `<li>${esc(x)}</li>`).join("")}</ul>
</div></section>
${contacts(l)}
</main>` + footer(l);
}

function notFound() {
  const l = "uz", n = T[l].notFound;
  return head(l, n.title, n.text, "404.html") + header(l, "") + `
<main><section class="hero blueprint tall"><div class="wrap narrow center"><h1 class="huge">404</h1>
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
    html = html.replace(/(href|src|poster)="\/(?!\/)/g, '$1="' + p);
  }
  fs.writeFileSync(f, html, "utf8");
}

const urls = [];
for (const l of LANGS) {
  const p = pre(l).slice(1);
  write(path.join(p, "index.html"), homePage(l));
  write(path.join(p, "cad", "index.html"), cadPage(l));
  write(path.join(p, "pdf", "index.html"), pdfPage(l));
  write(path.join(p, "bim", "index.html"), bimPage(l));
  write(path.join(p, "silai", "index.html"), silaiPage(l));
  write(path.join(p, "aimpad", "index.html"), aimpadPage(l));
  write(path.join(p, "bumbu", "index.html"), bumbuPage(l)); // bumbu/ dagi holat.json va reklama/ - o'yin o'qiydigan qo'lda qo'yiladigan fayllar, build tegmaydi
  for (const pg of ["", "cad/", "pdf/", "bim/", "silai/", "aimpad/", "bumbu/"]) urls.push(`https://${CFG.domain}${pre(l)}/${pg}`);
}
write("404.html", notFound());
write("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u => `<url><loc>${u}</loc></url>`).join("\n")}\n</urlset>\n`);
write("robots.txt", `User-agent: *\nAllow: /\nSitemap: https://${CFG.domain}/sitemap.xml\n`);
// Domen ulanganda CFG.cname = true qilinadi (shungacha sayt github.io manzilida ochiladi)
if (CFG.cname) write("CNAME", CFG.domain + "\n");
console.log("ok:", urls.length, "sahifa");
