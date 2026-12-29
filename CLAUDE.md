# osonapps.uz — sayt qoidalari (Claude uchun)

"Oson" dasturlari oilasining rasmiy sayti: **OsonCAD** (AutoCAD plagini), **OsonPDF** (AutoCAD plagini),
**OsonBIM** (Windows uchun mustaqil BIM dasturi, ishlab chiqilmoqda),
**Silai Rahm** (Android ilova: oila shajarasi va qarindoshlar bilan bog'lanish eslatmasi, Google Play'da) va **AimPad**
(Android ilova: o'yinlarda klaviatura / sichqoncha / gamepad'ni ekranga teginishga aylantiradi; Google Play'da) va **BUMBU** (Windows uchun bepul poyga o'yini). Asosiy maqsad — Telegram
bloklangan mamlakatlardagi (Rossiya va b.) foydalanuvchilar ham dasturni yuklab olishi, ma'lumot olishi va sotib olish
uchun bog'lanishi. Foydalanuvchiga **o'zbekcha (lotin)**, qisqa javob ber. Kod izohlari o'zbekcha.

Bu ombor **ochiq** (public GitHub). Bu faylga va ombordagi boshqa fayllarga maxfiy narsa yozilmaydi:
parol, token, server manzillari, akkaunt ma'lumotlari, egasining shaxsiy ma'lumotlari. Ular `CLAUDE.local.md` da
(git'ga kirmaydi).

## Tuzilma
- `_build/content.js` — **hamma matn va sozlamalar**. `CFG` (domen, OsonCAD versiyasi va sanasi, yuklab olish havolasi,
  Telegram, YouTube (OsonCAD kanali: videolar ostida `.ytbox`, footer, OsonCAD aloqasi), email, telefon, `cname`) va `T` — 4 til lug'ati (`uz` asosiy, `ru`, `en`, `tg`). Yangi matn kaliti **to'rttala**
  tilga qo'shiladi. Bo'sh `email` / `phone` saytda ko'rsatilmaydi.
- `_build/build.js` — shablonlar (`head`, `header`, `subnav`, `footer`, `contacts`, `cadWin`, `ctaBand`, `homePage`,
  `cadPage`, `pdfPage`, `bimPage`, `silaiPage`, `aimpadPage`, `bumbuPage`, `notFound`). Ildizga `index.html`, `cad/`, `pdf/`, `bim/`, `silai/`, `aimpad/`, `bumbu/`, `ru|en|tg/...`, `404.html`, `sitemap.xml`,
  `robots.txt`, `CNAME` yoziladi. `write()` ichida `/...` havolalar nisbiyga aylantiriladi (404 dan tashqari).
- `_build/serve.js` — mahalliy ko'rish serveri (:8090, Range so'rovlari bilan — video surish uchun). Yangi fayl turi
  (.webp ...) qo'shilsa, `MIME` ga ham yoz. `write()` `href`, `src`, `poster` dagi `/...` ni nisbiyga aylantiradi.
- `style.css` / `site.js` havolasiga `build.js` `?v=<hash>` qo'shadi (Pages keshi 10 daqiqa: yangi sahifa eski uslub bilan ochilmasin) — ular o'zgarsa, qayta yig' va hamma HTML'ni commit qil.
- `assets/style.css` — butun uslub (tashqi shrift / CDN yo'q). Yagona tashqi skript — Cloudflare Web Analytics hisoblagichi
  (`CFG.cfBeacon`, `head()` da; cookie'siz). localhost'da konsolda CORS xatosi chiqadi — bu normal, faqat osonapps.uz sanaladi. `assets/site.js` — mobil menyu, mavzu tugmasi, til ro'yxatini yopish, ichki menyuda joriy
  bo'limni belgilash, bir vaqtda bitta video, tashrif signali (`ping`, faqat osonapps.uz da), til tanlovini eslab qolish,
  birinchi kirishda brauzer tiliga yo'naltirish (ru/be/kk/ky/uk → ru, tg → tg; qidiruv robotlari yo'naltirilmaydi; yo'naltirilgan sahifa ikki marta sanalmaydi).
- `assets/bino.js` — OsonCAD sahifasidagi interaktiv 3D bino (`bino3d()` / `.b3d`): sof WebGL, kutubxonasiz; site.js faqat bo'lim yaqinlashganda
  yuklaydi. Qismlar va buyruqlar — `CAD_PARTS` / `CAD_CMDS` (content.js), matnlar `T[l].cad.b3d`. Buyruq faqat botda **chop etilgan**
  versiyada bo'lsa yoziladi, tavsifi plaginning o'z tarjimasidan. Muqova (JS / WebGL yo'q bo'lsa) — `assets/img/bino.webp`.
- `assets/fasl.js` — fasl effekti (canvas, `.fasl`): dekabr–yanvar — qor, mart — o'rik gullari; site.js faqat shu oylarda yuklaydi,
  `prefers-reduced-motion` da yo'q. Oldindan ko'rish: `localhost:8090/?fasl=bahor` (yoki `qish`).
- Aksiya (OsonCAD): `CFG.promoEnd` va `T[l].cad.promo`. `head()` skripti shu vaqtgacha `<html class="promo">` qo'yadi — `.promo-on` ko'rinadi, `.promo-off`
  (odatdagi "30 kun") yashirinadi; muddat tugagach o'zi eski holatga qaytadi, keyin `promoEnd: ""` qilib qayta yig'. Shart litsenziya serveriga mos bo'lsin.
- `_stats/` — statistika serveri (alohida Cloudflare Worker `osonapps-stats`, D1 baza `osonapps-stats`; Pages'da chiqmaydi).
  `dl.osonapps.uz/cad|pdf` — yuklab olishni sanab, asl manzilga 302; `dl.osonapps.uz/v` — site.js tashrif signali; `/bumbu` — BUMBU ZIP (`BUMBU_REPO` bo'sh bo'lsa — sahifaga), `/o` — o'yin signali (identifikatorsiz);
  `stats.osonapps.uz` — egasi paneli (parol — Worker secret `PANEL_PASSWORD`, egasi o'zi kiritadi). Saqlanadi: kunlik
  yig'indilar (sahifa, davlat, qayerdan, til), IP / cookie emas. Joylash: `_stats` da `npx wrangler deploy`
  (`wrangler.toml` git'da yo'q). Sanash xato bersa ham yo'naltirish ishlashi shart — yuklab olish to'xtamasin.
- `assets/img/` — `osoncad.png` (128px), `osonpdf.png` (256px), `favicon.svg`, chizma rasmlari (oq fonda qora chiziq),
  `osonpdf_list_<til>.png` / `osonpdf_ribbon_<til>.png` (OsonPDF 1.0.12 oynasi va lentasi, 4 tilda; interfeys o'zgarsa yangilanadi),
  `silairahm.png` (192px belgi), `silairahm_<home|tree|remind|holiday|around|list|growth|dark>.webp` (1.2.0 dan boshlangan yangi dizayn skrinshotlari, 540×1168, holat qatori kesilgan, o'zbekcha, namuna ismlar), `silairahm_card.webp` (bosh sahifa kartasi, shu skrinshotlardan yig'ilgan), `silairahm_banner.jpg` (Play banneri, hozir ishlatilmaydi); `aimpad.png` (192px), `aimpad_banner.jpg`,
  `aimpad_types.jpg` / `aimpad_editor.jpg` / `aimpad_menu.jpg` (ilova skrinshotlari, inglizcha interfeys).
- `assets/img/osonbim_<split|cut|section|types|family|sheet|mat>.webp` — OsonBIM skrinshotlari (1440×810, dasturning "Namuna uy" loyihasidan, interfeys o'zbekcha), `osonbim.png` — belgisi.
- `assets/img/bumbu_<hero|race|start|shock|garage|track|room>.webp` — BUMBU skrinshotlari (1440×810, ism / IP / FPS yozuvisiz), `bumbu.png` — belgisi.
- `bumbu/holat.json` va `bumbu/reklama/` (`reklama.json` + PNG) — **tarqatilgan o'yin nusxalari shu manzillarni o'qiydi** (to'xtatish, yangi versiya, bannerlar): nomi va joyi
  o'zgarmaydi, o'chirilmaydi. Qo'lda qo'yiladi (asli o'yin loyihasida), build tegmaydi. JSON buzuq bo'lmasin; Pages keshi 10 daqiqa.
- `assets/img/osoncad_lenta_<arch|struct|eng|gp|elec>_<til>.webp` — OsonCAD sahifasi bosh qismidagi lentalar (`lentaWin()` / `.lenta`): plagin tugmalari AutoCAD lenta komponentida
  (to'q mavzu, 2x, 190px baland), har bo'lim alohida qator, CSS sekin suradi. Foydalanuvchi tanlovi (2026-12-25): yangi rangli 3D belgilar, hozirgisi 0.11.22 dan; belgilar o'zgarsa rasmlar qayta olinadi.
- `assets/video/` — OsonCAD videolari (vertikal 9:16, yozuvlari o'zbekcha): `cad_bosh_reja`, `cad_fundament`, `cad_yopma`
  (`.mp4` + `.jpg` muqova). Yangi video: ffmpeg bilan 720×1280, H.264 CRF 27, maxrate 1400k, AAC 96k, `+faststart`
  (har biri ~5–8 MB); `<video preload="none" poster>` bilan, OsonCAD sahifasidagi `#video` bo'limiga. OsonPDF videosi — `pdf_reklama_uz` / `pdf_reklama_ru` (`T[l].pdf.video`: uz sahifada o'zbekcha, qolganlarida ruscha; `.howvid`, "3 qadamda PDF" yonida); Silai Rahm videosi — `silai_reklama_uz` / `silai_reklama_ru` (`T[l].silai.video`, xuddi shu tartib).
- `yandex_7cfd286360dd7b20.html` — Yandex Webmaster egalik tasdig'i (qo'lda qo'yilgan, build tegmaydi): **o'chirilmaydi**.
- Generatsiya qilingan HTML fayllar ham commit qilinadi (GitHub Pages ildizdan ko'rsatadi). **HTML'ni qo'lda tahrirlama** —
  `content.js` / `build.js` ni o'zgartir va qayta yig'.

## Buyruqlar
```
node _build/build.js          # yig'ish (har o'zgarishdan keyin)
node _build/serve.js          # http://localhost:8090 - ko'rish
git add <fayllar> && git commit && git push   # push -> GitHub Pages 1-2 daqiqada osonapps.uz ga chiqaradi
```
Git: ombor ichida o'z identifikatori bor (OsonApps, noreply email) — o'zgartirma. `git add -A` emas, aniq fayllar
(yoki `git add -u` + yangi fayllar nomi bilan). Commit oxiri: `Co-Authored-By: Claude ...` qatori.

## Dizayn tizimi (2026-12, ikkinchi qayta dizayn)
Uslub g'oyasi — yirik CAD kompaniyalari saytlari: sof qora va oq, bitta sariq urg'u, yirik qalin sarlavhalar,
monoxrom tugmalar, keng bo'sh joy. **Bosh qism (hero) bundan mustasno** — foydalanuvchiga yoqqan oldingi ko'rinish
saqlangan (pastda `.hero.classic`), uni Autodesk uslubiga o'zgartirma.
Boshqa kompaniyalarning logosi, shrifti, matni, rasmlari **ko'chirilmaydi**.
- **Ikki mavzu:** qorong'i — standart (`:root`), yorug' — `html[data-theme="light"]`. Tanlov `localStorage.theme` da;
  `<head>` dagi kichik skript CSS'dan oldin qo'yadi (miltillamasin), tugma — header'dagi `.tbtn` (site.js).
  Ranglar **faqat o'zgaruvchilar** orqali (`--bg`, `--bg-alt`, `--surface`, `--line`, `--ink`, `--text`, `--muted`, `--btn`,
  `--hdr`, `--bp`, `--grid`, `--draw-f`/`--draw-b` ...); yangi rang qo'shsang, ikkala blokka ham yoz.
  Doim qorong'i qoladiganlar: `.foot`, `.dlbox`, `.code` (qora nishon, sariq matn).
- Urg'u: `--accent #ffd23f` (h1 `<span>`, `.eyebrow`, faol tab, footer sarlavhalari, menyu chizig'i). Yorug' mavzuda
  sariq matn o'qilmaydi: `--accent-t` to'q oltin, h1 `<span>` — sariq marker chiziq. `--brand #1f5f8b` faqat logo.
  OsonPDF rangi — qizil (logodan).
- Shrift: tizim shrifti (Segoe UI Variable / Segoe UI / system-ui), sarlavhalar 700, kichik manfiy harf oralig'i.
- Hero: `.hero.classic` + `.hero-grid` — ko'k-qora (#0b1117) ikki qavatli to'r, o'ng yuqorida ko'k nur, chapda matn
  (h1 800, `<span>` och ko'k #7cc4f5), ko'k tugma (#2f8fe0), o'ngda `cadWin(...)` (rangli nuqtali AutoCAD oynasi).
  Ikkala mavzuda ham qorong'i (o'zgaruvchilar blok ichida qayta belgilanadi). `.hero.classic.pdf` — OsonPDF uchun qizil
  variant, o'ngda `.shot` (dastur oynasi skrinshoti); `.hero.classic.silai` — Silai Rahm uchun yashil-oltin
  (ilova belgisi ranglari); `.hero.classic.aimpad` — to'q sariq; `.hero.classic.bim` — to'q ko'k; `.hero.classic.bumbu` — binafsha nur, qizil tugma; `.soon` — "Tez orada Google Play'da" yozuvi.
  980px dan pastda bir ustun.
- Komponentlar: `.blueprint` (chizma qog'ozi bloki: xira to'r), `.eyebrow`, `.stats`, `.cards` (`.code` АР/КЖ...), `.cadwin` (ko'rgazma ramkasi), `.tabs` (JS'siz radio, faol — sariq
  pill), `.why`, `.steps`, `.dlbox`, `.buy` + `.mods`, `.faq details`, `.contacts`, `.band` (CTA lenta), `.products`
  (rasmli kartalar, `.pname`), `.foot` (4 ustun); OsonPDF: `.ribbon` (lenta skrinshoti), `.lic` (litsenziya shartlari);
  OsonCAD: `.videos` / `.vid` (video kartalar); Silai Rahm: `.quote` (iqtibos), `.code.emo` (emoji nishon), `.pcar` (bosh qismda, yuklab olish yonida aylantiriladigan skrinshotlar - site.js; foydalanuvchi tanlovi: pastga uzun rasm qatori qo'yilmaydi); AimPad: `.shots2` (ikki skrinshot); bosh sahifada
  `.pimg.banner` (Play banneri bilan karta), `.product.wide` — OsonBIM kartasi butun qatorda (qolganlari 2 ustun). Chizmalar (oq fonda qora PNG): qorong'ida `invert` + `screen`,
  yorug'da asl holida + `multiply`.
- Rasm ochish: `main` ichidagi har bir `figure img` va `.pcar` rasmi shu sahifada kattalashadi (`.lb` oynasi, `footer()` va site.js; X, Esc, fon, telefonda "orqaga"). Rasmga `target="_blank"` havola **qo'yilmaydi** (foydalanuvchi talabi).
- Tugmalar: `.btn` — qorong'ida oq, yorug'da qora; `.btn.outline`, `.big` / `.sm`. Rangli to'liq tugma ishlatilmaydi.
- Beta lentasi: `.beta` — header ustida, har sahifada (`T[l].beta` / `betaShort` (telefonda) / `betaLink`, havola —
  Telegram support). Sayt beta'dan chiqqanda `header()` dagi lentani olib tashla.
- Logo: "oson" oq/qora, "apps" ko'k (`--brand-2`).
- Header: `--hdr` panel (OsonCAD, OsonPDF, Aloqa; o'ngda til ro'yxati `details.lang` (globus + kod, JS'siz ham ochiladi,
  tashqariga bosilsa / Esc yopiladi) va mavzu tugmasi; telefonda burger). OsonCAD sahifasida ostida yopishqoq `.subnav`.
  Til matnlari: `T[l].ui.lang`, `T[l].ui.theme`.
- Chizma rasmi qo'shish: oq fonli PNG, ~1200–1300px eni, `assets/img/` ga; `cadWin("nom", alt, sarlavha, w, h, lazy)`.
- Responsive: 980px va 760px chegaralar; header 960px da burgerga o'tadi, 400px dan torda ixchamlashadi; 1680 / 2200 / 3200px dan keng monitorlarda `.wrap` kengayadi va `body { zoom }` kattalashtiradi. Har o'zgarishdan keyin **kompyuter (1366px) va telefon (375px)** o'lchamida
  ko'rib chiq; gorizontal toshib chiqish bo'lmasin. `prefers-reduced-motion` hurmat qilinadi.

## Qat'iy qoidalar
- Raqobatchi dasturlar nomi va ularga ishoralar saytda yozilmaydi (solishtirish ham yo'q).
- Muallif / egasining ismi, familiyasi, shaxsiy ma'lumotlari saytda ko'rsatilmaydi — brend faqat "Oson" va mahsulot nomlari
  (OsonCAD, OsonPDF, OsonBIM, Silai Rahm, AimPad, BUMBU). Egasining GitHub foydalanuvchi nomi bor manzillar (`*.github.io/...`) ham saytga qo'yilmaydi.
- OsonCAD yuklab olish manzili faqat `https://api.osonapps.uz/api/download` (`CFG.download`), OsonPDF —
  `https://pdf.osonapps.uz/api/download` (`CFG.pdfDownload`; botda `/release` qilingan oxirgi zip). Saytdagi tugmalar
  ularga statistika serveri orqali boradi (`dlHref()` → `dl.osonapps.uz/cad|pdf?l=til`, `CFG.stats` bo'sh bo'lsa —
  to'g'ridan-to'g'ri). Server (`*.workers.dev`) manzilini saytga qo'yma. Sotib olish — Telegram bot (`CFG.pdfBot`). OsonPDF serveri jonli litsenziya
  serveri: kodini, o'zgaruvchilarini, `workers.dev` manzilini (plaginlar shu orqali ishlaydi) o'zgartirma. OsonPDF faktlari (imkoniyatlar, talablar, litsenziya) uning README / foydalanuvchi qo'llanmasidan;
  OsonPDF versiya raqami saytda ko'rsatilmaydi.
- Silai Rahm: faqat Google Play havolasi (`CFG.silaiPlay`). Matnlar ilovaning Play do'kon tavsifidan; oyat / hadis matnini
  o'zingdan yozma — faqat do'kon matnidagisi (tojikchasi tarjima, foydalanuvchi tekshiradi).
- OsonBIM: `CFG.bimDownload` bo'sh — "Tez orada" (yuklab olish yo'q); manzil yozilsa, tugmalar o'zi chiqadi. Faqat loyihada ishlashi tekshirilgan imkoniyatlar yoziladi,
  boshqa BIM dasturlari nomi (solishtirish ham) yozilmaydi.
- BUMBU: `CFG.bumbuDownload` bo'sh — "Tez orada"; manzil yozilsa tugmalar o'zi chiqadi. Hozir `dl.osonapps.uz/bumbu` (GitHub Releases, `osonapps/bumbu`, oxirgi reliz). Real mashina markalari yozilmaydi; sinalmagan narsa (geympad, minimal talablar) yozilmaydi.
- AimPad: matnlar Play do'kon tavsifidan. O'yin nomlari / logotiplari yozilmaydi; "cheat", "aimbot" kabi so'zlar ishlatilmaydi;
  "Muhim" bo'limidagi ogohlantirish (o'yin qoidalari, javobgarlik) olib tashlanmaydi. Faqat Google Play havolasi (`CFG.aimpadPlay`; bo'sh bo'lsa — "Tez orada").
- OsonCAD versiyasi saytda **botda chop etilgan** versiya bilan bir xil bo'lsin (yuklab olish aynan shuni beradi).
  Tekshirish: `curl -s https://api.osonapps.uz/api/latest` (2-qator — versiya). Mos kelmasa `CFG.cadVersion`/`cadDate`
  ni yangilab, qayta yig'.
- Norma / ГОСТ raqamlarini xotiradan yozma — faqat mavjud matndagi yoki foydalanuvchi bergan.
- Chizmalardagi yozuvlar ruscha (ГОСТ), sayt interfeysi 4 tilda.
- To'lov, domen / hosting / Cloudflare akkauntlariga kirish, shartnomalarni foydalanuvchi o'zi qiladi.
