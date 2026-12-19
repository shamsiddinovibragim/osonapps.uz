// Mobil menyu, til tanlovini eslab qolish, birinchi kirishda brauzer tiliga yo'naltirish.
(function () {
  var b = document.querySelector(".burger"), m = document.getElementById("menu");
  if (b && m) {
    b.addEventListener("click", function () { m.classList.toggle("open"); });
    m.addEventListener("click", function (e) { if (e.target.tagName === "A") m.classList.remove("open"); });
  }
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
