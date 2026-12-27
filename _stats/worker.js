// osonapps.uz statistikasi - alohida Cloudflare Worker "osonapps-stats".
// Litsenziya serverlari (OsonCAD, OsonPDF) bilan bog'liq EMAS, ularning kodiga tegmaydi.
//
//   dl.osonapps.uz/cad , /pdf   - yuklab olishni sanaydi va asl manzilga yo'naltiradi (302).
//                                 Sanash xato bersa ham yo'naltirish ishlaydi.
//   dl.osonapps.uz/v  (POST)    - saytdan tashrif signali (site.js, sendBeacon): sahifa yo'li, qayerdan kelgani.
//   dl.osonapps.uz/bumbu        - BUMBU o'yini ZIP'i (GitHub Releases, env.BUMBU_REPO = "tashkilot/ombor"): 302 oxirgi relizga;
//                                 ?v=1.2.0 - aniq versiya (o'yin ichidan yangilanish, alohida sanaladi). BUMBU_REPO bo'sh - sahifaga.
//   dl.osonapps.uz/o  (POST)    - BUMBU o'yini signali {v, t, n}: yangi | kun | ochildi | daqiqa. Identifikator yo'q.
//   stats.osonapps.uz           - egasi paneli, parol bilan. Parol - Worker secret PANEL_PASSWORD, egasining o'zi
//                                 kiritadi:  npx wrangler secret put PANEL_PASSWORD   (10 belgidan qisqa / yo'q - yopiq).
//                                 Kirgach imzolangan cookie (30 kun); parol almashtirilsa, eski kirishlar bekor bo'ladi.
//                                 Bir manzildan 15 daqiqada 5 noto'g'ri urinish - blok (IP o'zi emas, kunlik xeshi saqlanadi).
//
// Saqlanadigan narsa: kunlik yig'indilar (sahifa, davlat kodi, qayerdan kelgan domen, sayt tili;
// BUMBU: signal turi, versiya, davlat kodi, soni).
// Tashrif buyuruvchilarning IP'si, cookie'si, brauzer ma'lumoti saqlanmaydi.

const TARGETS = {
  cad: "https://api.osonapps.uz/api/download",
  pdf: "https://pdf.osonapps.uz/api/download",
};
// BUMBU: o'yin versiyasi (1.2.0) va signal turlari
const VER = /^\d{1,2}\.\d{1,2}(\.\d{1,3})?$/;
const GAME_TYPES = ["yangi", "kun", "ochildi", "daqiqa"];
const SITE_HOSTS = /^(www\.)?osonapps\.uz$/;
const BOT_UA = /bot|crawl|spider|slurp|preview|facebookexternalhit|telegram|whatsapp|vkshare|curl|wget|python|java\/|go-http|headless|lighthouse|monitor/i;
// BUMBU so'rovlari uchun: Unity'ning User-Agent'ida "libcurl" bor, u robot emas
const isBotGame = (ua) => !/^UnityPlayer\//.test(ua) && BOT_UA.test(ua);
const TZ_OFFSET = 5 * 3600 * 1000; // Toshkent

const dayOf = (ms) => new Date(ms + TZ_OFFSET).toISOString().slice(0, 10);
const today = () => dayOf(Date.now());
const daysAgo = (n) => dayOf(Date.now() - n * 86400000);

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    try {
      if (url.hostname.startsWith("stats.")) return await panel(request, env, url);
      return await publicRoutes(request, env, ctx, url);
    } catch (e) {
      console.error("stats error:", e && e.stack ? e.stack : String(e));
      // Yuklab olish hech qachon to'xtamasin
      const t = TARGETS[url.pathname.slice(1)];
      if (t) return Response.redirect(t, 302);
      if (url.pathname === "/bumbu") return bumbuRedirect(env, url);
      return new Response("error", { status: 500 });
    }
  },
};

// ===================== Ochiq qism: yuklab olish va tashrif signali =====================

async function publicRoutes(request, env, ctx, url) {
  const path = url.pathname;
  if (path === "/robots.txt") return new Response("User-agent: *\nDisallow: /\n", { headers: { "content-type": "text/plain" } });

  const product = path.slice(1);
  if (TARGETS[product]) {
    const ua = request.headers.get("user-agent") || "";
    if (request.method === "GET" && !BOT_UA.test(ua)) {
      const lang = /^(uz|ru|en|tg)$/.test(url.searchParams.get("l") || "") ? url.searchParams.get("l") : "";
      ctx.waitUntil(add(env, "dl", product, country(request), lang).catch((e) => console.error("dl count:", String(e))));
    }
    return new Response(null, { status: 302, headers: { location: TARGETS[product], "cache-control": "no-store" } });
  }

  if (path === "/bumbu") {
    const ua = request.headers.get("user-agent") || "", v = url.searchParams.get("v") || "";
    const res = bumbuRedirect(env, url);
    if (env.BUMBU_REPO && res.status === 302 && request.method === "GET" && !isBotGame(ua)) {
      const l = url.searchParams.get("l") || "";
      const job = v ? add(env, "upd", "bumbu", country(request), v) : add(env, "dl", "bumbu", country(request), /^(uz|ru|en|tg)$/.test(l) ? l : "");
      ctx.waitUntil(job.catch((e) => console.error("bumbu count:", String(e))));
    }
    return res;
  }

  // O'yin signali. Brauzerdan (Origin bor) kelgani va noto'g'risi jim tashlanadi (204).
  if (path === "/o" && request.method === "POST") {
    const no = new Response(null, { status: 204 });
    if (request.headers.get("origin") || isBotGame(request.headers.get("user-agent") || "")) return no;
    let d = null;
    try { d = JSON.parse((await request.text()).slice(0, 200)); } catch {}
    if (!d || typeof d !== "object" || typeof d.v !== "string" || !VER.test(d.v) || !GAME_TYPES.includes(d.t)) return no;
    const n = d.t === "daqiqa" ? d.n : 1;
    if (!Number.isInteger(n) || n < 1 || n > 10) return no;
    // Yozilishi kutiladi: o'yin 2xx ni "qabul qilindi" deb oladi, 503 da esa hodisani saqlab, keyin qayta yuboradi
    try { await add(env, "game", d.t, country(request), d.v, n); }
    catch (e) { console.error("game count:", String(e)); return new Response(null, { status: 503, headers: { "retry-after": "600" } }); }
    return no;
  }

  if (path === "/v" && request.method === "POST") {
    const origin = request.headers.get("origin") || "";
    let host = "";
    try { host = new URL(origin).hostname; } catch {}
    if (!SITE_HOSTS.test(host) || BOT_UA.test(request.headers.get("user-agent") || "")) return new Response(null, { status: 204 });
    let d = {};
    try { d = JSON.parse((await request.text()).slice(0, 500)); } catch {}
    const p = String(d.p || "");
    if (!/^\/[a-z0-9\/_.-]{0,80}$/i.test(p)) return new Response(null, { status: 204 });
    const pagePath = p.replace(/index\.html$/, "");
    const c = country(request);
    let ref = String(d.r || "").toLowerCase().replace(/^www\./, "");
    if (!/^[a-z0-9.-]{1,80}$/.test(ref)) ref = "";
    const jobs = [add(env, "pv", pagePath, c, "")];
    if (d.v) jobs.push(add(env, "visit", pagePath, c, ref));
    ctx.waitUntil(Promise.all(jobs).catch((e) => console.error("pv count:", String(e))));
    return new Response(null, { status: 204 });
  }

  if (path === "/") return Response.redirect("https://osonapps.uz/", 302);
  return new Response("not found", { status: 404 });
}

function bumbuRedirect(env, url) {
  const v = url.searchParams.get("v"), headers = { "cache-control": "no-store" };
  // Aniq versiya so'ralganda HTML sahifaga yubormaymiz: o'yin ZIP kutadi
  if (v !== null && (!VER.test(v) || !env.BUMBU_REPO)) return new Response("not found", { status: 404, headers });
  headers.location = !env.BUMBU_REPO ? "https://osonapps.uz/bumbu/"
    : `https://github.com/${env.BUMBU_REPO}/releases/${v ? `download/v${v}` : "latest/download"}/BUMBU.zip`;
  return new Response(null, { status: 302, headers });
}

function country(request) {
  const c = (request.cf && request.cf.country) || "";
  return /^[A-Z]{2}$/.test(c) ? c : "";
}

async function add(env, kind, k, c, ref, n = 1) {
  await env.DB.prepare(
    "INSERT INTO hits (day, kind, k, country, ref, n) VALUES (?1, ?2, ?3, ?4, ?5, ?6) " +
    "ON CONFLICT (day, kind, k, country, ref) DO UPDATE SET n = n + ?6"
  ).bind(today(), kind, k, c, ref, n).run();
}

// ===================== Kirish (parol) =====================

const SESSION_DAYS = 30, MAX_FAILS = 5, FAIL_WINDOW = 15 * 60;
const te = new TextEncoder();
const hex = (buf) => [...new Uint8Array(buf)].map((x) => x.toString(16).padStart(2, "0")).join("");

async function hmac(keyStr, msg) {
  const key = await crypto.subtle.importKey("raw", te.encode(keyStr), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return hex(await crypto.subtle.sign("HMAC", key, te.encode(msg)));
}
// Teng uzunlikdagi satrlarni vaqtga bog'liq bo'lmagan holda solishtirish
function same(a, b) {
  if (a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}
const passwordSet = (env) => typeof env.PANEL_PASSWORD === "string" && env.PANEL_PASSWORD.length >= 10;
// Sessiya kaliti paroldan olinadi: parol almashsa, barcha eski cookie'lar o'z-o'zidan bekor bo'ladi
const sessionKey = (env) => hmac(env.PANEL_PASSWORD, "osonapps-stats-session-v1");

async function sessionOk(request, env) {
  if (!passwordSet(env)) return false;
  const m = (request.headers.get("cookie") || "").match(/(?:^|;\s*)oss=(\d+)\.([0-9a-f]{64})/);
  if (!m || +m[1] < Math.floor(Date.now() / 1000)) return false;
  return same(m[2], await hmac(await sessionKey(env), m[1]));
}

async function newSessionCookie(env) {
  const exp = Math.floor(Date.now() / 1000) + SESSION_DAYS * 86400;
  const sig = await hmac(await sessionKey(env), String(exp));
  return `oss=${exp}.${sig}; Max-Age=${SESSION_DAYS * 86400}; Path=/; HttpOnly; Secure; SameSite=Strict`;
}

// Noto'g'ri urinishlar: IP'ning o'zi emas, kunlik kalitli xeshi saqlanadi
async function failKey(request, env) {
  const ip = request.headers.get("cf-connecting-ip") || "?";
  return "f:" + (await hmac(env.PANEL_PASSWORD, "ip:" + today() + ":" + ip)).slice(0, 24);
}
async function failCount(env, k) {
  const r = await env.DB.prepare("SELECT n, t FROM auth_fail WHERE k = ?1").bind(k).first();
  return r && Math.floor(Date.now() / 1000) - r.t < FAIL_WINDOW ? r.n : 0;
}
async function addFail(env, k) {
  const now = Math.floor(Date.now() / 1000);
  await env.DB.prepare(
    "INSERT INTO auth_fail (k, n, t) VALUES (?1, 1, ?2) ON CONFLICT (k) DO UPDATE SET " +
    "n = CASE WHEN ?2 - t < ?3 THEN n + 1 ELSE 1 END, t = CASE WHEN ?2 - t < ?3 THEN t ELSE ?2 END"
  ).bind(k, now, FAIL_WINDOW).run();
  await env.DB.prepare("DELETE FROM auth_fail WHERE t < ?1").bind(now - 86400).run();
}

function loginPage(msg, status) {
  return page("osonapps — kirish", `<form class="login" method="post" action="/login">
<h1>oson<span>apps</span></h1><p class="muted">Statistika paneli</p>
${msg ? `<p class="err">${esc(msg)}</p>` : ""}
<input type="password" name="p" placeholder="Parol" autocomplete="current-password" required autofocus>
<button type="submit">Kirish</button></form>`, status);
}

async function login(request, env) {
  if (!passwordSet(env)) return loginPage("Panel hali sozlanmagan (parol qo'yilmagan).", 503);
  const k = await failKey(request, env);
  if ((await failCount(env, k)) >= MAX_FAILS) return loginPage("Juda ko'p noto'g'ri urinish. 15 daqiqadan keyin qayta urinib ko'ring.", 429);
  let p = "";
  try { p = String((await request.formData()).get("p") || ""); } catch {}
  // Xeshlar solishtiriladi: parol uzunligi va solishtirish vaqti sizib chiqmaydi
  const ok = same(await hmac("cmp", p), await hmac("cmp", env.PANEL_PASSWORD));
  if (!ok) {
    await addFail(env, k);
    return loginPage("Parol noto'g'ri.", 401);
  }
  return new Response(null, { status: 303, headers: { location: "/", "set-cookie": await newSessionCookie(env), "cache-control": "no-store" } });
}

// ===================== Panel =====================

async function panel(request, env, url) {
  if (url.pathname === "/robots.txt") return new Response("User-agent: *\nDisallow: /\n", { headers: { "content-type": "text/plain" } });
  if (url.pathname === "/login" && request.method === "POST") {
    // Faqat shu panelning o'z formasi (boshqa saytdan yuborilgan so'rov qabul qilinmaydi)
    if ((request.headers.get("origin") || url.origin) !== url.origin) return new Response("forbidden", { status: 403 });
    return await login(request, env);
  }
  if (url.pathname === "/logout") {
    return new Response(null, { status: 303, headers: { location: "/", "set-cookie": "oss=; Max-Age=0; Path=/; HttpOnly; Secure; SameSite=Strict" } });
  }
  if (!(await sessionOk(request, env))) {
    return passwordSet(env) ? loginPage("", 401) : loginPage("Panel hali sozlanmagan (parol qo'yilmagan).", 503);
  }
  if (url.pathname !== "/") return Response.redirect(url.origin + "/", 302);

  const d = [7, 30, 90, 365].includes(+url.searchParams.get("d")) ? +url.searchParams.get("d") : 30;
  const from = daysAgo(d - 1), t = today();
  const q = (sql, ...a) => env.DB.prepare(sql).bind(...a).all().then((r) => r.results || []);

  const [tot, totToday, totAll, daily, pages, vCountries, refs, dlCountries, dlLangs, gVers, gCountries] = await Promise.all([
    q("SELECT kind, k, SUM(n) s FROM hits WHERE day >= ?1 GROUP BY kind, k", from),
    q("SELECT kind, k, SUM(n) s FROM hits WHERE day = ?1 GROUP BY kind, k", t),
    q("SELECT kind, k, SUM(n) s FROM hits GROUP BY kind, k"),
    q("SELECT day, kind, k, SUM(n) s FROM hits WHERE day >= ?1 GROUP BY day, kind, k", from),
    q("SELECT k, SUM(n) s FROM hits WHERE kind = 'pv' AND day >= ?1 GROUP BY k ORDER BY s DESC LIMIT 20", from),
    q("SELECT country, SUM(n) s FROM hits WHERE kind = 'visit' AND day >= ?1 GROUP BY country ORDER BY s DESC LIMIT 20", from),
    q("SELECT ref, SUM(n) s FROM hits WHERE kind = 'visit' AND day >= ?1 GROUP BY ref ORDER BY s DESC LIMIT 20", from),
    q("SELECT country, k, SUM(n) s FROM hits WHERE kind = 'dl' AND day >= ?1 GROUP BY country, k ORDER BY s DESC LIMIT 40", from),
    q("SELECT ref, k, SUM(n) s FROM hits WHERE kind = 'dl' AND day >= ?1 GROUP BY ref, k ORDER BY s DESC", from),
    q("SELECT ref, k, SUM(n) s FROM hits WHERE kind = 'game' AND day >= ?1 GROUP BY ref, k", from),
    q("SELECT country, SUM(n) s FROM hits WHERE kind = 'game' AND k = 'yangi' AND day >= ?1 GROUP BY country ORDER BY s DESC LIMIT 20", from),
  ]);

  const sum = (rows, kind, k) => rows.filter((r) => r.kind === kind && (!k || r.k === k)).reduce((a, r) => a + r.s, 0);
  const cards = [
    ["Tashriflar", "visit", null], ["Sahifa ko'rishlar", "pv", null],
    ["OsonCAD yuklab olish", "dl", "cad"], ["OsonPDF yuklab olish", "dl", "pdf"],
  ].map(([label, kind, k]) => `<div class="card"><div class="lbl">${label}</div><div class="big">${fmt(sum(tot, kind, k))}</div>
<div class="sub">bugun ${fmt(sum(totToday, kind, k))} · jami ${fmt(sum(totAll, kind, k))}</div></div>`).join("");

  // Kunlik jadval (eng yangisi tepada)
  const days = [];
  for (let i = 0; i < d; i++) days.push(daysAgo(i));
  const byDay = {};
  for (const r of daily) {
    const o = (byDay[r.day] ||= { visit: 0, pv: 0, cad: 0, pdf: 0, g: {} });
    if (r.kind === "dl") o[r.k] = (o[r.k] || 0) + r.s;
    else if (r.kind === "game") o.g[r.k] = r.s;
    else if (r.kind in o) o[r.kind] += r.s;
  }
  const maxV = Math.max(1, ...Object.values(byDay).map((o) => o.visit));
  const rows = days.map((day) => {
    const o = byDay[day] || { visit: 0, pv: 0, cad: 0, pdf: 0 };
    return `<tr><td>${dayLabel(day)}</td><td class="bar"><span style="width:${(o.visit / maxV) * 100}%"></span><b>${o.visit}</b></td><td>${o.pv}</td><td>${o.cad || ""}</td><td>${o.pdf || ""}</td></tr>`;
  }).join("");

  const list = (title, items) => `<section><h2>${title}</h2>${items.length
    ? `<table>${items.map(([a, b]) => `<tr><td>${a}</td><td class="num">${typeof b === "number" ? fmt(b) : b}</td></tr>`).join("")}</table>`
    : `<p class="muted">Hali ma'lumot yo'q</p>`}</section>`;

  const dlBy = (rowsIn, key, name) => {
    const m = {};
    for (const r of rowsIn) (m[r[key]] ||= { cad: 0, pdf: 0, bumbu: 0 })[r.k] += r.s;
    return Object.entries(m).sort((a, b) => b[1].cad + b[1].pdf + b[1].bumbu - a[1].cad - a[1].pdf - a[1].bumbu)
      .map(([v, o]) => [name(v), `CAD ${o.cad} · PDF ${o.pdf}${o.bumbu ? ` · BUMBU ${o.bumbu}` : ""}`]);
  };
  const langName = (v) => ({ uz: "O'zbekcha", ru: "Русский", en: "English", tg: "Тоҷикӣ" })[v] || "noma'lum";

  // BUMBU o'yini: "yangi" - shu kompyuterda birinchi ochilish, "kun" - shu kuni birinchi ochilish (kunlik faol)
  const dur = (m = 0) => m < 60 ? `${m} daq` : `${fmt(Math.floor(m / 60))} soat${m % 60 ? ` ${m % 60} daq` : ""}`;
  const gCard = (label, kind, k, f = fmt) => `<div class="card"><div class="lbl">${label}</div><div class="big">${f(sum(tot, kind, k))}</div>
<div class="sub">bugun ${f(sum(totToday, kind, k))} · jami ${f(sum(totAll, kind, k))}</div></div>`;
  const gDays = days.filter((x) => byDay[x] && Object.keys(byDay[x].g).length).map((x) => {
    const g = byDay[x].g;
    return `<tr><td>${dayLabel(x)}</td><td>${fmt(g.kun)}</td><td>${fmt(g.yangi)}</td><td>${fmt(g.ochildi)}</td><td>${dur(g.daqiqa)}</td></tr>`;
  }).join("");
  const vers = {};
  for (const r of gVers) (vers[r.ref] ||= {})[r.k] = r.s;
  const verNum = (v) => v.split(".").reduce((a, x) => a * 1000 + +x, 0) * (v.split(".").length === 2 ? 1000 : 1);
  const game = `<h2 class="gh">BUMBU o'yini</h2>
<div class="cards">${gCard("Yangi kompyuterlar", "game", "yangi")}${gCard("O'yin ochilishi", "game", "ochildi")}${gCard("O'ynalgan vaqt", "game", "daqiqa", dur)}${gCard("Saytdan yuklab olish", "dl", "bumbu")}</div>
<div class="grid">
<section style="grid-row:span 2"><h2>Kunlar bo'yicha</h2>${gDays ? `<table><tr><th>Sana</th><th>Faol kompyuter</th><th>Yangi</th><th>Ochilgan</th><th>Vaqt</th></tr>${gDays}</table>` : `<p class="muted">Hali ma'lumot yo'q</p>`}</section>
${list("Versiyalar", Object.entries(vers).sort((a, b) => verNum(b[0]) - verNum(a[0])).map(([v, o]) => [esc(v), `${fmt(o.ochildi)} ochilish · ${dur(o.daqiqa)}`]))}
${list("Davlatlar (yangi kompyuterlar)", gCountries.map((r) => [countryName(r.country), r.s]))}
</div>
<p class="foot">O'yin raqamlari taxminiy: internetsiz o'yin va statistikani o'chirganlar sanalmaydi, qayta o'rnatilgan o'yin yana «yangi» bo'lib sanalishi mumkin.
O'yin ichidan yangilanishlar: ${fmt(sum(tot, "upd", "bumbu"))}.</p>`;

  return page("osonapps — statistika", `<div class="wrap">
<header><h1>oson<span>apps</span> — statistika</h1><div class="hr"><nav class="tabs">${[7, 30, 90, 365].map((n) => `<a href="?d=${n}"${n === d ? ' class="on"' : ""}>${n} kun</a>`).join("")}</nav><a class="out" href="/logout">Chiqish</a></div></header>
<div class="cards">${cards}</div>
<div class="grid">
<section style="grid-row:span 3"><h2>Kunlar bo'yicha</h2><table><tr><th>Sana</th><th>Tashriflar</th><th>Ko'rishlar</th><th>CAD</th><th>PDF</th></tr>${rows}</table></section>
${list("Qayerdan kelishgan", refs.map((r) => [esc(r.ref || "To'g'ridan-to'g'ri / noma'lum"), r.s]))}
${list("Davlatlar (tashriflar)", vCountries.map((r) => [countryName(r.country), r.s]))}
${list("Sahifalar (ko'rishlar)", pages.map((r) => [esc(r.k), r.s]))}
${list("Yuklab olish — davlatlar", dlBy(dlCountries, "country", countryName))}
${list("Yuklab olish — sayt tili", dlBy(dlLangs, "ref", langName))}
</div>
<p class="foot">Vaqt — Toshkent (UTC+5). Tashrif — saytga tashqaridan kirish (bir kishi bir kunda bir necha marta kirsa, har biri sanaladi).
Yuklab olish — saytdagi tugma bosilishi; plagin ichidan yangilash bu yerga kirmaydi. Botlar sanalmaydi.</p>
${game}
</div>`, 200);
}

// ===================== Yordamchilar =====================

const PANEL_CSS = `:root{color-scheme:dark}*{box-sizing:border-box}
body{margin:0;background:#0b0d10;color:#e8e8e8;font:15px/1.45 "Segoe UI",system-ui,sans-serif}
.wrap{max-width:1100px;margin:0 auto;padding:24px 18px 60px}
header{display:flex;flex-wrap:wrap;gap:12px;align-items:center;justify-content:space-between;margin-bottom:20px}
h1{margin:0;font-size:22px}h1 span{color:#4aa6f2}h2{font-size:15px;margin:0 0 10px;color:#ffd23f;font-weight:600}
.tabs a{color:#bbb;text-decoration:none;padding:6px 12px;border:1px solid #2a2f36;border-radius:20px;margin-left:6px;font-size:14px}
.tabs a.on{background:#ffd23f;color:#000;border-color:#ffd23f}
.hr{display:flex;flex-wrap:wrap;gap:14px;align-items:center}
.out{padding:9px 22px;border:1px solid #ff8a80;border-radius:8px;color:#ff8a80;text-decoration:none;font-weight:600;font-size:15px}.out:hover{background:#ff8a80;color:#000}
.cards{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin-bottom:22px}
.card{background:#14181d;border:1px solid #23282f;border-radius:10px;padding:16px}
.lbl{color:#9aa3ad;font-size:13px}.big{font-size:32px;font-weight:700;margin:4px 0}.sub{color:#9aa3ad;font-size:12px}
.grid{display:grid;grid-template-columns:1fr 1fr;gap:18px}
section{background:#14181d;border:1px solid #23282f;border-radius:10px;padding:16px;overflow:auto}
table{width:100%;border-collapse:collapse;font-size:14px}
td,th{padding:5px 6px;border-bottom:1px solid #1f242a;text-align:left;white-space:nowrap}th{color:#9aa3ad;font-weight:500;font-size:12px}
td.num{text-align:right}.bar{position:relative;width:45%}
.bar span{position:absolute;left:0;top:5px;bottom:5px;background:#1f5f8b;border-radius:3px}.bar b{position:relative;padding-left:6px;font-weight:600}
.gh{font-size:20px;margin:34px 0 14px;padding-top:24px;border-top:1px solid #23282f}
.muted{color:#7d8690}.foot{color:#7d8690;font-size:12px;margin-top:20px}.foot a{color:#9aa3ad}
.login{max-width:340px;margin:12vh auto;padding:28px;background:#14181d;border:1px solid #23282f;border-radius:12px;display:grid;gap:12px}
.login h1{font-size:26px}.login p{margin:0}
.login input{padding:12px;border-radius:8px;border:1px solid #2a2f36;background:#0b0d10;color:#fff;font:inherit}
.login button{padding:12px;border:0;border-radius:8px;background:#fff;color:#000;font:inherit;font-weight:600;cursor:pointer}
.err{color:#ff8a80}
@media(max-width:760px){.cards{grid-template-columns:1fr 1fr}.grid{grid-template-columns:1fr}.big{font-size:26px}}`;

function page(title, body, status) {
  return new Response(`<!DOCTYPE html><html lang="uz"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex">
<title>${title}</title><style>${PANEL_CSS}</style></head><body>${body}</body></html>`, {
    status,
    headers: {
      "content-type": "text/html; charset=utf-8", "cache-control": "no-store", "x-robots-tag": "noindex",
      "x-frame-options": "DENY", "referrer-policy": "same-origin",
      "content-security-policy": "default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'",
    },
  });
}

// Sana: "Bugun", "Kecha", qolganlari "17-dekabr, payshanba"
const OY = ["yanvar", "fevral", "mart", "aprel", "may", "iyun", "iyul", "avgust", "sentabr", "oktabr", "noyabr", "dekabr"];
const HAFTA = ["yakshanba", "dushanba", "seshanba", "chorshanba", "payshanba", "juma", "shanba"];
function dayLabel(day) {
  if (day === today()) return "Bugun";
  if (day === daysAgo(1)) return "Kecha";
  const dt = new Date(day + "T00:00:00Z");
  return `${dt.getUTCDate()}-${OY[dt.getUTCMonth()]}, ${HAFTA[dt.getUTCDay()]}`;
}

const fmt = (n) => String(n || 0).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
let _dn = null;
function countryName(c) {
  if (!c) return "noma'lum";
  const flag = String.fromCodePoint(...[...c].map((ch) => 127397 + ch.charCodeAt(0)));
  let name = c;
  try { _dn ||= new Intl.DisplayNames(["uz", "ru", "en"], { type: "region" }); name = _dn.of(c) || c; } catch {}
  return `${flag} ${esc(name)}`;
}
