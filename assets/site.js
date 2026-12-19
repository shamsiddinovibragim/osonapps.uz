// Mobil menyu, mavzu (yorug'/qorong'i), til ro'yxati, bir vaqtda bitta video, til tanlovini eslab qolish, birinchi kirishda brauzer tiliga yo'naltirish.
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
  // Til tanlovi eslab qolinadi; birinchi kirishda brauzer tiliga yo'naltiriladi (oxirida - return bilan chiqadi)
  document.querySelectorAll(".langs a").forEach(function (a) {
    a.addEventListener("click", function () { try { localStorage.setItem("lang", a.dataset.lang); } catch (e) {} });
  });
  try {
    if (localStorage.getItem("lang")) return;
    var on = document.querySelector(".langs a.on");
    if (on && on.dataset.lang !== "uz") { localStorage.setItem("lang", on.dataset.lang); return; }
    var n = (navigator.language || "").slice(0, 2).toLowerCase();
    var map = { ru: "ru", be: "ru", kk: "ru", ky: "ru", uk: "ru", tg: "tg" };
    var to = map[n];
    var a = to && document.querySelector(".langs a[data-lang=" + to + "]");
    if (a) { localStorage.setItem("lang", to); location.replace(a.href + location.hash); }
    else localStorage.setItem("lang", "uz");
  } catch (e) {}
})();
