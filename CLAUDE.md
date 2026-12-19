# osonapps.uz — sayt qoidalari (Claude uchun)

"Oson" dasturlari oilasining rasmiy sayti: **OsonCAD** (AutoCAD plagini) va **OsonPDF**. Asosiy maqsad — Telegram
bloklangan mamlakatlardagi (Rossiya va b.) foydalanuvchilar ham dasturni yuklab olishi, ma'lumot olishi va sotib olish
uchun bog'lanishi. Foydalanuvchiga **o'zbekcha (lotin)**, qisqa javob ber. Kod izohlari o'zbekcha.

Bu ombor **ochiq** (public GitHub). Bu faylga va ombordagi boshqa fayllarga maxfiy narsa yozilmaydi:
parol, token, server manzillari, akkaunt ma'lumotlari, egasining shaxsiy ma'lumotlari. Ular `CLAUDE.local.md` da
(git'ga kirmaydi).

## Tuzilma
- `_build/content.js` — **hamma matn va sozlamalar**. `CFG` (domen, OsonCAD versiyasi va sanasi, yuklab olish havolasi,
  Telegram, email, telefon, `cname`) va `T` — 4 til lug'ati (`uz` asosiy, `ru`, `en`, `tg`). Yangi matn kaliti **to'rttala**
  tilga qo'shiladi. Bo'sh `email` / `phone` saytda ko'rsatilmaydi.
- `_build/build.js` — shablonlar (`head`, `header`, `subnav`, `footer`, `contacts`, `cadWin`, `ctaBand`, `homePage`,
  `cadPage`, `pdfPage`, `notFound`). Ildizga `index.html`, `cad/`, `pdf/`, `ru|en|tg/...`, `404.html`, `sitemap.xml`,
  `robots.txt`, `CNAME` yoziladi. `write()` ichida `/...` havolalar nisbiyga aylantiriladi (404 dan tashqari).
- `_build/serve.js` — mahalliy ko'rish serveri (:8090).
- `assets/style.css` — butun uslub (tashqi shrift / CDN yo'q). `assets/site.js` — mobil menyu, ichki menyuda joriy
  bo'limni belgilash, til tanlovini eslab qolish, birinchi kirishda brauzer tiliga yo'naltirish (ru/be/kk/ky/uk → ru, tg → tg).
- `assets/img/` — `osoncad.png` (128px), `osonpdf.png` (256px), `favicon.svg`, chizma rasmlari (oq fonda qora chiziq).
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

## Dizayn tizimi (2026-12 qayta dizayn)
Uslub g'oyasi — yirik CAD kompaniyalari saytlari: qorong'i katta bloklar, yirik qalin sarlavhalar, keng bo'sh joy.
Boshqa kompaniyalarning logosi, shrifti, matni, rasmlari **ko'chirilmaydi**.
- Ranglar (`:root`): `--dark #0b1117`, `--dark-2 #111b23`, `--blue #2f8fe0` (asosiy tugma), `--accent #7cc4f5`
  (qorong'ida urg'u, h1 ichidagi `<span>`), `--brand #1f5f8b` (logo), `--bg-alt #f3f6f8`. OsonPDF rangi — qizil (logodan).
- Shrift: tizim shrifti (Segoe UI Variable / Segoe UI / system-ui), sarlavhalar 800, manfiy harf oralig'i.
- Komponentlar: `.dark` (chizma qog'ozi to'ri foni), `.hero`, `.eyebrow`, `.stats` (4 ta fakt qatori), `.cards`
  (imkoniyatlar to'ri, `.code` nishon АР/КЖ...), `.cadwin` (AutoCAD oynasi kabi ramka; ichidagi oq chizma CSS `invert`
  bilan qorong'i fonda oq chiziq bo'lib ko'rinadi), `.tabs` (JS'siz radio-tablar, ko'rgazma), `.why` (raqamlangan),
  `.steps`, `.dlbox`, `.buy` + `.mods`, `details` (FAQ), `.contacts`, `.band` (ko'k CTA lenta), `.foot` (4 ustun).
- Tugmalar: `.btn` (ko'k), `.btn.outline`, `.btn.light`, `.big` / `.sm`.
- Header: qorong'i umumiy panel (OsonCAD, OsonPDF, Aloqa, tillar, burger). OsonCAD sahifasida ostida yopishqoq
  `.subnav` (bo'limlar + "Yuklab olish").
- Chizma rasmi qo'shish: oq fonli PNG, ~1200–1300px eni, `assets/img/` ga; `cadWin("nom", alt, sarlavha, w, h, lazy)`.
- Responsive: 980px va 760px chegaralar. Har o'zgarishdan keyin **kompyuter (1366px) va telefon (375px)** o'lchamida
  ko'rib chiq; gorizontal toshib chiqish bo'lmasin. `prefers-reduced-motion` hurmat qilinadi.

## Qat'iy qoidalar
- Raqobatchi dasturlar nomi va ularga ishoralar saytda yozilmaydi (solishtirish ham yo'q).
- Muallif / egasining ismi, familiyasi, shaxsiy ma'lumotlari saytda ko'rsatilmaydi — brend faqat "Oson" / "OsonCAD".
- Yuklab olish havolasi faqat `https://api.osonapps.uz/api/download`. Server (`*.workers.dev`) manzilini saytga
  qo'yma.
- OsonCAD versiyasi saytda **botda chop etilgan** versiya bilan bir xil bo'lsin (yuklab olish aynan shuni beradi).
  Tekshirish: `curl -s https://api.osonapps.uz/api/latest` (2-qator — versiya). Mos kelmasa `CFG.cadVersion`/`cadDate`
  ni yangilab, qayta yig'.
- Norma / ГОСТ raqamlarini xotiradan yozma — faqat mavjud matndagi yoki foydalanuvchi bergan.
- Chizmalardagi yozuvlar ruscha (ГОСТ), sayt interfeysi 4 tilda.
- To'lov, domen / hosting / Cloudflare akkauntlariga kirish, shartnomalarni foydalanuvchi o'zi qiladi.
