// Mobil menyu, mavzu (yorug'/qorong'i), til ro'yxati, bir vaqtda bitta video, tashrif statistikasi (data-stats), til tanlovini eslab qolish, birinchi kirishda brauzer tiliga yo'naltirish.
(function () {
  var b = document.querySelector(".burger"), m = document.getElementById("menu");
  if (b && m) {
    b.addEventListener("click", function () { b.setAttribute("aria-expanded", m.classList.toggle("open")); });
    m.addEventListener("click", function (e) { if (e.target.tagName === "A") { m.classList.remove("open"); b.setAttribute("aria-expanded", "false"); } });
  }
  // Ichki menyu: ko'rinib turgan bo'lim belgilanadi
  var sn = document.querySelectorAll(".sn-links a");
  if (sn.length && "IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        sn.forEach(function (a) { a.classList.toggle("on", a.getAttribute("href") === "#" + e.target.id); });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    sn.forEach(function (a) { var s = document.querySelector(a.getAttribute("href")); if (s) io.observe(s); });
  }
  // Yorug' / qorong'i rejim: tanlov eslab qolinadi (boshlang'ich holatni <head> dagi skript qo'yadi)
  var tb = document.querySelector(".tbtn");
  if (tb) tb.addEventListener("click", function () {
    var h = document.documentElement, light = h.getAttribute("data-theme") !== "light";
    if (light) h.setAttribute("data-theme", "light"); else h.removeAttribute("data-theme");
    try { localStorage.setItem("theme", light ? "light" : "dark"); } catch (e) {}
  });
  // Til ro'yxati: tashqariga bosilganda yoki Esc bilan yopiladi
  var ld = document.querySelector(".lang");
  if (ld) {
    document.addEventListener("click", function (e) { if (ld.open && !ld.contains(e.target)) ld.open = false; });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && ld.open) { ld.open = false; ld.querySelector("summary").focus(); } });
  }
  // Videolar: biri yoqilsa, qolganlari to'xtaydi
  var vs = document.querySelectorAll("video");
  vs.forEach(function (v) { v.addEventListener("play", function () { vs.forEach(function (o) { if (o !== v) o.pause(); }); }); });
  // Aksiya: qolgan kunlar; sahifa ochiq turganda muddat tugasa, aksiya yashirinadi
  var pe = document.querySelector("[data-end]");
  if (pe) (function left() {
    var ms = pe.dataset.end - Date.now();
    if (ms <= 0) { document.documentElement.classList.remove("promo"); return; }
    var n = Math.ceil(ms / 864e5);
    pe.textContent = n === 1 ? pe.dataset.last : pe.dataset.left.replace("{n}", n);
    setTimeout(left, Math.min(ms, 36e5));
  })();
  // 3D bino (OsonCAD sahifasi): skript faqat bo'lim yaqinlashganda yuklanadi
  var b3 = document.querySelector(".b3d"), self = document.querySelector('script[src*="site.js"]');
  if (b3 && self && "IntersectionObserver" in window) {
    var bo = new IntersectionObserver(function (es) {
      if (!es.some(function (e) { return e.isIntersecting; })) return;
      bo.disconnect();
      var sc = document.createElement("script"); sc.src = new URL("bino.js", self.src).href; document.body.appendChild(sc);
    }, { rootMargin: "500px" });
    bo.observe(b3);
  }
  // Fasl effekti: har yili dekabr va yanvarda qor, martda gullar; "harakatni kamaytirish" yoqilgan qurilmada yo'q.
  // Oldindan ko'rish faqat localhost'da: ?fasl=qish yoki ?fasl=bahor
  var fasl = { 11: "qish", 0: "qish", 2: "bahor" }[new Date().getMonth()];
  if (location.hostname === "localhost") fasl = new URLSearchParams(location.search).get("fasl") || fasl;
  if (self && fasl && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    var fs = document.createElement("script"); fs.src = new URL("fasl.js", self.src).href; fs.dataset.fasl = fasl; document.body.appendChild(fs);
  }
  // Tashrif statistikasi (statistika serveri, data-stats): sahifa yo'li va qayerdan kelgani; cookie, IP saqlanmaydi.
  // Faqat haqiqiy saytda (localhost'da emas). Tilga yo'naltirilgan sahifa ikki marta sanalmaydi.
  var me = document.querySelector("script[data-stats]");
  function ping(path) {
    try {
      if (!me || !/(^|\.)osonapps\.uz$/.test(location.hostname) || !navigator.sendBeacon) return;
      if (sessionStorage.getItem("pv-skip") === location.pathname) { sessionStorage.removeItem("pv-skip"); return; }
      var rh = "";
      try { rh = document.referrer ? new URL(document.referrer).hostname : ""; } catch (e) {}
      var own = /(^|\.)osonapps\.uz$/.test(rh);
      navigator.sendBeacon(me.dataset.stats + "/v", JSON.stringify({ p: path, r: own ? "" : rh, v: own ? 0 : 1 }));
    } catch (e) {}
  }
  // Til tanlovi eslab qolinadi; birinchi kirishda brauzer tiliga yo'naltiriladi
  document.querySelectorAll(".langs a").forEach(function (a) {
    a.addEventListener("click", function () { try { localStorage.setItem("lang", a.dataset.lang); } catch (e) {} });
  });
  try {
    // Qidiruv robotlari yo'naltirilmaydi: o'zbekcha sahifalar ham indeksga tushsin
    if (!/bot|crawl|spider/i.test(navigator.userAgent) && !localStorage.getItem("lang")) {
      var on = document.querySelector(".langs a.on");
      if (on && on.dataset.lang !== "uz") localStorage.setItem("lang", on.dataset.lang);
      else {
        var n = (navigator.language || "").slice(0, 2).toLowerCase();
        var map = { ru: "ru", be: "ru", kk: "ru", ky: "ru", uk: "ru", tg: "tg" };
        var to = map[n];
        var a = to && document.querySelector(".langs a[data-lang=" + to + "]");
        if (a) {
          localStorage.setItem("lang", to);
          // Kirish yo'naltirilgan sahifa nomidan sanaladi (asl referrer bilan), o'sha sahifa qayta sanamaydi
          var target = new URL(a.href, location.href).pathname;
          ping(target);
          try { sessionStorage.setItem("pv-skip", target); } catch (e) {}
          location.replace(a.href + location.hash);
          return;
        }
        localStorage.setItem("lang", "uz");
      }
    }
  } catch (e) {}
  ping(location.pathname);
})();
