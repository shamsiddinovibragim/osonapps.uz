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
  // Rasmni shu sahifada kattalashtirib ko'rish: X, Esc, fon yoki telefondagi "orqaga" yopadi; ‹ ›, strelkalar, surish - keyingi rasm; rasmni bosish - yaqinlashtirish
  var lb = document.querySelector(".lb"), openLb = null;
  if (lb && lb.showModal) (function () {
    var st = lb.querySelector(".lb-stage"), cap = lb.querySelector(".lb-cap"), pr = lb.querySelector(".lb-prev"), nx = lb.querySelector(".lb-next");
    var pic = document.createElement("img"), list = [], at = 0, cb = null, k = 1, moved = false, d = null, back = false, next = null, root = document.documentElement;
    pic.draggable = false; pic.alt = "";
    function size(big, fx, fy) {
      var nw = pic.naturalWidth, nh = pic.naturalHeight, cs = getComputedStyle(st);
      if (!nw) return;
      var w = st.offsetWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight), h = st.offsetHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
      k = Math.min(w / nw, h / nh, 1.6);
      var g = list[at], s0 = Math.min(g.offsetWidth / nw, g.offsetHeight / nh); // sahifadagi masshtabi
      if (big === undefined) { big = nw > nh * 5 && k < s0 * .95; fx = fy = 0; } // juda uzun rasm (lenta): kichrayib qolmasin, surib ko'riladi
      var z = big ? Math.max(Math.min(Math.max(1, k * 1.5), k * 3), Math.min(1, s0 * 2)) : k;
      st.classList.toggle("big", !!big);
      pic.style.width = nw * z + "px"; pic.style.height = nh * z + "px";
      if (big) { st.scrollLeft = (st.scrollWidth - st.clientWidth) * fx; st.scrollTop = (st.scrollHeight - st.clientHeight) * fy; }
    }
    function show(i) {
      at = (i + list.length) % list.length;
      var g = list[at];
      pic.className = g.closest(".cadwin") ? "draw-w" : "";
      pic.style.width = pic.style.height = ""; pic.style.visibility = "hidden";
      pic.onload = function () { size(); pic.style.visibility = ""; };
      pic.src = g.currentSrc || g.src; pic.alt = cap.textContent = g.alt;
      pr.hidden = nx.hidden = list.length < 2;
      if (list.length > 1) [1, -1].forEach(function (s) { new Image().src = list[(at + s + list.length) % list.length].src; });
      if (cb) cb(at);
    }
    openLb = function (imgs, i, onchange) {
      if (back) { next = [imgs, i, onchange]; return; } // oldingi oynaning history.back() i tugasin, aks holda u yangi oynani yopib qo'yadi
      if (lb.open) return;
      list = imgs; cb = onchange || null;
      root.style.paddingRight = innerWidth - root.clientWidth + "px"; root.style.overflow = "hidden";
      if (!pic.parentNode) st.appendChild(pic);
      lb.showModal(); show(i); lb.querySelector(".lb-x").focus();
      try { history.pushState({ lb: 1 }, ""); } catch (e) {}
    };
    function shut() { if (lb.open) lb.close(); }
    lb.addEventListener("close", function () {
      root.style.overflow = root.style.paddingRight = "";
      if (history.state && history.state.lb) { back = true; history.back(); setTimeout(ready, 800); }
    });
    function ready() { if (!back) return; var n = next; back = false; next = null; if (n) openLb(n[0], n[1], n[2]); }
    window.addEventListener("popstate", function () { if (back) ready(); else shut(); });
    window.addEventListener("resize", function () { if (lb.open) size(); });
    lb.querySelector(".lb-x").addEventListener("click", shut);
    pr.addEventListener("click", function () { show(at - 1); });
    nx.addEventListener("click", function () { show(at + 1); });
    lb.addEventListener("keydown", function (e) {
      if (list.length < 2) return;
      if (e.key === "ArrowLeft") show(at - 1); else if (e.key === "ArrowRight") show(at + 1);
    });
    st.addEventListener("pointerdown", function (e) { moved = false; if (!e.button) d = { x: e.clientX, y: e.clientY, l: st.scrollLeft, t: st.scrollTop, m: e.pointerType === "mouse" }; });
    st.addEventListener("pointermove", function (e) {
      if (!d) return;
      if (Math.abs(e.clientX - d.x) + Math.abs(e.clientY - d.y) > 8) moved = true;
      if (d.m && st.classList.contains("big")) { st.scrollLeft = d.l + d.x - e.clientX; st.scrollTop = d.t + d.y - e.clientY; }
    });
    st.addEventListener("pointercancel", function () { d = null; });
    st.addEventListener("pointerup", function (e) {
      if (!d) return;
      var dx = e.clientX - d.x, dy = e.clientY - d.y; d = null;
      if (list.length > 1 && !st.classList.contains("big") && !(window.visualViewport && visualViewport.scale > 1.05) && Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) show(at + (dx < 0 ? 1 : -1));
    });
    st.addEventListener("click", function (e) {
      if (moved) { moved = false; return; }
      if (e.target !== pic) return shut();
      var r = pic.getBoundingClientRect();
      size(!st.classList.contains("big"), (e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height);
    });
    lb.querySelector(".lb-cap").addEventListener("click", shut);
    // Sahifadagi rasmlar: bitta bo'limdagilar birga varaqlanadi
    document.querySelectorAll("main figure img").forEach(function (g) {
      g.classList.add("zoomable"); g.tabIndex = 0; g.setAttribute("role", "button"); g.setAttribute("aria-haspopup", "dialog");
      function go() { var l = [].slice.call(g.closest("section").querySelectorAll("figure img.zoomable")); openLb(l, l.indexOf(g)); }
      g.addEventListener("click", go);
      g.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } });
    });
  })();
  // Aylantiriladigan skrinshotlar (.pcar): tugma, yon rasmni bosish, surish (barmoq / sichqoncha), klaviatura
  document.querySelectorAll(".pcar").forEach(function (c) {
    var st = c.querySelector(".pc-stage"), im = [].slice.call(st.querySelectorAll("img")), n = im.length;
    var cap = c.querySelector(".pc-cap"), dots = c.querySelectorAll(".pc-dots i"), cur = 0, x0 = null, dx = 0, w = 1, lbTap = false;
    function off(i, pos) { return ((i - pos) % n + n * 1.5) % n - n / 2; }
    function place(pos) {
      im.forEach(function (g, i) {
        var d = off(i, pos), a = Math.abs(d);
        g.style.setProperty("--d", d); g.style.setProperty("--a", a); g.style.zIndex = Math.round(90 - a * 10);
      });
    }
    function go(k) {
      cur = (k % n + n) % n; place(cur); cap.textContent = im[cur].alt;
      im.forEach(function (g, i) {
        var on = i === cur;
        if (on) g.removeAttribute("aria-hidden"); else g.setAttribute("aria-hidden", "true");
        if (openLb) { g.classList.toggle("zoomable", on); g.tabIndex = on ? 0 : -1; if (on) g.setAttribute("role", "button"); else g.removeAttribute("role"); }
      });
      dots.forEach(function (d, i) { d.classList.toggle("on", i === cur); });
    }
    c.querySelector(".pc-bar").hidden = c.querySelector(".pc-dots").hidden = false;
    c.querySelector(".pc-prev").addEventListener("click", function () { go(cur - 1); });
    c.querySelector(".pc-next").addEventListener("click", function () { go(cur + 1); });
    function zoom() { if (openLb) openLb(im, cur, go); } // katta oynada varaqlansa, bu yerda ham o'sha rasm turadi
    if (openLb) go(0);
    c.addEventListener("keydown", function (e) { if ((e.key === "Enter" || e.key === " ") && e.target.tagName === "IMG") { e.preventDefault(); zoom(); } else if (e.key === "ArrowLeft") go(cur - 1); else if (e.key === "ArrowRight") go(cur + 1); });
    st.addEventListener("pointerdown", function (e) {
      if (e.button) return;
      x0 = e.clientX; dx = 0; w = im[cur].getBoundingClientRect().width * .76;
      try { st.setPointerCapture(e.pointerId); } catch (er) {}
    });
    st.addEventListener("pointermove", function (e) {
      if (x0 === null) return;
      dx = e.clientX - x0;
      if (Math.abs(dx) > 4) { st.classList.add("drag"); place(cur - Math.max(-1.4, Math.min(1.4, dx / w))); }
    });
    function end(e) {
      if (x0 === null) return;
      x0 = null; st.classList.remove("drag");
      if (e.type === "pointercancel") return go(cur);
      if (Math.abs(dx) > 4) return go(cur - (Math.abs(dx) > w * .2 ? (dx > 0 ? 1 : -1) : 0));
      var r = im[cur].getBoundingClientRect(); // surilmadi: yon rasm bosilgan bo'lsa, o'shanga o'tadi
      if (e.clientX > r.right) go(cur + 1); else if (e.clientX < r.left) go(cur - 1); else if (e.clientY >= r.top && e.clientY <= r.bottom) lbTap = true;
    }
    st.addEventListener("pointerup", end); st.addEventListener("pointercancel", end);
    st.addEventListener("click", function () { if (lbTap) { lbTap = false; zoom(); } }); // click'da: barmoq bosishining davomi ochilgan oynaga tushmasin
  });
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
