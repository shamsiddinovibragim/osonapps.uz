// Fasl effekti (data-fasl: "qish" - qor, "bahor" - o'rik gullari). site.js faqat dekabr, yanvar va martda yuklaydi.
// Bosishga xalal bermaydi (pointer-events: none), menyu va videolar ostida qoladi.
(function () {
  var me = document.currentScript, spring = me && me.dataset.fasl === "bahor";
  var root = document.documentElement, cv = document.createElement("canvas"), cx = cv.getContext("2d");
  if (!cx) return;
  cv.className = "fasl"; cv.setAttribute("aria-hidden", "true");
  root.appendChild(cv); // body ichida emas: katta monitorda body zoom o'lchamni buzadi
  var W = 0, H = 0, fl = [], last = 0, T = 6.2832;
  // Ranglar: [qorong'i mavzu, yorug' mavzu] - oq fonda och ranglar ko'rinmaydi
  var SNOW = ["#fff", "#8fb0d0"], PETAL = [["#ffd3de", "#ffb9cb", "#fff1f4"], ["#f4a0b9", "#ee86a5", "#f8bccd"]], LEAF = ["#a5d66f", "#7cb342"];
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function item(y) {
    var z = Math.random(), k = Math.random(); // z: 0 - uzoq (mayda, sekin), 1 - yaqin
    var f = { x: rnd(-.1, 1) * W, y: y, p: rnd(0, T), w: rnd(.4, 1.1) };
    if (!spring) { f.r = 1 + z * 2.2; f.v = 22 + z * 40; f.a = .35 + z * .5; f.s = rnd(8, 24); return f; }
    f.t = k < .12 ? 2 : k < .24 ? 1 : 0; // 2 - butun gul, 1 - barg, 0 - gulbarg
    f.r = 4 + z * 4.5; f.v = 20 + z * 26; f.a = .5 + z * .4; f.s = rnd(14, 40); f.d = 8 + z * 16;
    f.c = Math.floor(rnd(0, 3)); f.g = rnd(0, T); f.q = rnd(-1.1, 1.1); f.u = rnd(.8, 1.8);
    return f;
  }
  function petal(r) { // uchi o'yiqli gulbarg, asosi (0, 0) da
    cx.moveTo(0, 0); cx.bezierCurveTo(r * .9, -r * .3, r * .85, -r * 1.5, r * .18, -r * 1.6);
    cx.lineTo(0, -r * 1.4); cx.lineTo(-r * .18, -r * 1.6); cx.bezierCurveTo(-r * .85, -r * 1.5, -r * .9, -r * .3, 0, 0);
  }
  function blossom(f, x, li) {
    var i, r = f.r;
    cx.save(); cx.translate(x, f.y); cx.rotate(f.g); cx.scale(1, .45 + .55 * Math.abs(Math.cos(f.p * f.u))); // havoda aylanib tushadi
    cx.beginPath();
    if (f.t === 1) { cx.fillStyle = LEAF[li]; cx.moveTo(0, -r * 1.3); cx.quadraticCurveTo(r * .9, 0, 0, r * 1.3); cx.quadraticCurveTo(-r * .9, 0, 0, -r * 1.3); cx.fill(); }
    else if (f.t === 0) { cx.fillStyle = PETAL[li][f.c]; cx.translate(0, r * .8); petal(r); cx.fill(); }
    else {
      cx.fillStyle = PETAL[li][f.c];
      for (i = 0; i < 5; i++) { petal(r * .85); cx.rotate(T / 5); }
      cx.fill(); cx.beginPath(); cx.fillStyle = "#e0527c"; cx.arc(0, 0, r * .34, 0, T); cx.fill();
      cx.beginPath(); cx.fillStyle = "#ffd23f"; cx.arc(0, 0, r * .17, 0, T); cx.fill();
    }
    cx.restore();
  }
  function size() {
    var d = Math.min(window.devicePixelRatio || 1, 1.5), w = root.clientWidth, h = window.innerHeight, n, i;
    if (w === W && h === H) return;
    var kx = W ? w / W : 1; W = w; H = h;
    cv.width = Math.round(w * d); cv.height = Math.round(h * d); cx.setTransform(d, 0, 0, d, 0, 0);
    n = spring ? Math.max(12, Math.min(60, Math.round(w * h / 27000))) : Math.max(24, Math.min(130, Math.round(w * h / 13000)));
    for (i = 0; i < fl.length; i++) fl[i].x *= kx;
    while (fl.length < n) fl.push(item(Math.random() * H));
    fl.length = n;
  }
  function frame(t) {
    var dt = Math.min(.05, (t - last) / 1000), li = root.getAttribute("data-theme") === "light" ? 1 : 0, i, f, x; last = t;
    var wind = .6 + .6 * Math.sin(t / 4300) * Math.sin(t / 2700); // bahorda yengil shabada, goh kuchayadi
    cx.clearRect(0, 0, W, H);
    if (!spring) cx.fillStyle = SNOW[li];
    for (i = 0; i < fl.length; i++) {
      f = fl[i]; f.y += f.v * dt; f.p += f.w * dt;
      if (spring) { f.x += f.d * wind * dt; f.g += f.q * dt; }
      if (f.y > H + 16 || f.x > W + 60) f = fl[i] = item(-16);
      x = f.x + Math.sin(f.p) * f.s; cx.globalAlpha = f.a;
      if (spring) blossom(f, x, li); else { cx.beginPath(); cx.arc(x, f.y, f.r, 0, T); cx.fill(); }
    }
    requestAnimationFrame(frame); // yashirin varaqda brauzer o'zi to'xtatadi
  }
  size(); window.addEventListener("resize", size); requestAnimationFrame(frame);
})();
