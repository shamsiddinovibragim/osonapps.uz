// OsonCAD sahifasidagi interaktiv 3D bino (WebGL, kutubxonasiz). site.js uni faqat bo'lim yaqinlashganda yuklaydi.
// Qismlar (data-part): 1 bosh reja, 2 fundament, 3 kolonnalar, 4 yopma, 5 devorlar, 6 zina va shaxta, 7 tom.
// Har uchda "ajralish" vektori bor: holat = joy + vektor * e (e = 0 yig'ilgan, 1 ajratilgan).
(function () {
  var root = document.querySelector(".b3d"), cv = root && root.querySelector("canvas");
  if (!cv || cv.dataset.on) return;
  cv.dataset.on = "1";
  var gl = cv.getContext("webgl", { alpha: true, antialias: true, premultipliedAlpha: true });
  if (!gl) return; // WebGL yo'q: muqova rasmi va ro'yxat qoladi
  var calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Model ---------- */
  var tri = [], lin = [], part = 1, off = [0, 0, 0], col = [1, 1, 1];
  function hex(s) { return [1, 3, 5].map(function (i) { return parseInt(s.substr(i, 2), 16) / 255; }); }
  function v(a, p, n) { a.push(p[0], p[1], p[2], n[0], n[1], n[2], col[0], col[1], col[2], off[0], off[1], off[2], part); }
  function quad(a, b, c, d, n) { [a, b, c, a, c, d].forEach(function (p) { v(tri, p, n); }); }
  function line(a, b) { v(lin, a, [0, 0, 0]); v(lin, b, [0, 0, 0]); }
  // Teshikli plita: (u, v) tekisligidagi to'r, w bo'yicha qalinlik. ax: "xz" (gorizontal), "xy" (old devor), "zy" (yon devor)
  function plate(ax, u0, u1, v0, v1, w0, w1, holes) {
    function P(u, q, w) { return ax === "xz" ? [u, w, q] : ax === "xy" ? [u, q, w] : [w, q, u]; }
    function uniq(a) { return a.sort(function (x, y) { return x - y; }).filter(function (x, i) { return !i || x - a[i - 1] > 1e-6; }); }
    holes = holes || [];
    var us = [u0, u1], vs = [v0, v1];
    holes.forEach(function (h) { us.push(h[0], h[1]); vs.push(h[2], h[3]); });
    us = uniq(us); vs = uniq(vs);
    function full(i, j) {
      if (i < 0 || j < 0 || i >= us.length - 1 || j >= vs.length - 1) return false;
      var cu = (us[i] + us[i + 1]) / 2, cq = (vs[j] + vs[j + 1]) / 2;
      return !holes.some(function (h) { return cu > h[0] && cu < h[1] && cq > h[2] && cq < h[3]; });
    }
    for (var i = 0; i < us.length; i++) for (var j = 0; j < vs.length; j++) {
      var a = us[i], b = us[i + 1], c = vs[j], d = vs[j + 1], f = full(i, j);
      if (f) {
        quad(P(a, c, w1), P(b, c, w1), P(b, d, w1), P(a, d, w1), P(0, 0, 1));
        quad(P(a, c, w0), P(b, c, w0), P(b, d, w0), P(a, d, w0), P(0, 0, -1));
      }
      if (d !== undefined && f !== full(i - 1, j)) {
        quad(P(a, c, w0), P(a, d, w0), P(a, d, w1), P(a, c, w1), P(f ? -1 : 1, 0, 0));
        line(P(a, c, w0), P(a, d, w0)); line(P(a, c, w1), P(a, d, w1));
      }
      if (b !== undefined && f !== full(i, j - 1)) {
        quad(P(a, c, w0), P(b, c, w0), P(b, c, w1), P(a, c, w1), P(0, f ? -1 : 1, 0));
        line(P(a, c, w0), P(b, c, w0)); line(P(a, c, w1), P(b, c, w1));
      }
      var s = [f, full(i - 1, j), full(i, j - 1), full(i - 1, j - 1)], k = s.filter(Boolean).length;
      if (k === 1 || k === 3 || (k === 2 && s[0] === s[3])) line(P(a, c, w0), P(a, c, w1));
    }
  }
  function box(x0, x1, y0, y1, z0, z1) { plate("xz", x0, x1, z0, z1, y0, y1); }
  function face(pts, up) { // ko'pburchak yuza (tom qiyaligi)
    var a = pts[0], b = pts[1], c = pts[2], p = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], q = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
    var n = [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]], l = Math.hypot(n[0], n[1], n[2]) * (n[1] * up < 0 ? -1 : 1);
    n = n.map(function (x) { return x / l; });
    for (var i = 1; i < pts.length - 1; i++) [a, pts[i], pts[i + 1]].forEach(function (x) { v(tri, x, n); });
    pts.forEach(function (x, i) { line(x, pts[(i + 1) % pts.length]); });
  }
  function cone(x, z, y0, y1, r) {
    for (var i = 0; i < 7; i++) {
      var a = i / 7 * 6.2832, b = (i + 1) / 7 * 6.2832, m = (a + b) / 2;
      var A = [x + r * Math.cos(a), y0, z + r * Math.sin(a)], B = [x + r * Math.cos(b), y0, z + r * Math.sin(b)], n = [Math.cos(m) * .87, .5, Math.sin(m) * .87];
      v(tri, A, n); v(tri, B, n); v(tri, [x, y1, z], n);
      v(tri, A, [0, -1, 0]); v(tri, B, [0, -1, 0]); v(tri, [x, y0, z], [0, -1, 0]);
    }
  }

  var H = 3.3, GAP = 3.2, AX = [-9, -3, 3, 9], AZ = [-6, 0, 6], G = -.5; // G - yer sathi

  // 1. Bosh reja: yer (fundament chuquri bilan), yo'l, to'xtash joylari, daraxtlar
  part = 1; off = [0, -6.5, 0];
  col = hex("#5f8f55"); plate("xz", -21, 21, -13, 17, G - 1.9, G, [[-10.3, 10.3, -7.3, 7.3]]);
  col = hex("#7a6248"); box(-21, 21, G - 2.3, G - 1.9, -13, 17);
  col = hex("#565c63"); box(-21, 21, G, G + .05, 10.4, 15.4);
  col = hex("#b9bdc1"); box(-21, 21, G, G + .14, 9, 10.4); box(-1.6, 1.6, G, G + .1, 7.7, 9);
  col = hex("#f2f2f2"); for (var x = -20; x < 20; x += 4) box(x, x + 2, G + .05, G + .07, 12.8, 13);
  col = hex("#686e75"); box(11.4, 20.4, G, G + .05, 1.4, 9);
  col = hex("#f2f2f2"); for (x = 11.4; x < 20.5; x += 3) box(x - .06, x + .06, G + .05, G + .07, 1.4, 6.4);
  [[12.9, 3.9, "#c8443c"], [18.9, 3.9, "#3f7fc1"]].forEach(function (c) {
    col = hex(c[2]); box(c[0] - .95, c[0] + .95, G + .3, G + 1, c[1] - 2.1, c[1] + 2.1);
    col = hex("#26313b"); box(c[0] - .82, c[0] + .82, G + 1, G + 1.55, c[1] - 1.1, c[1] + 1.3);
    [-1, 1].forEach(function (s) { [-1.3, 1.3].forEach(function (z) { box(c[0] + s * .8 - .16, c[0] + s * .8 + .16, G + .05, G + .65, c[1] + z - .33, c[1] + z + .33); }); });
  });
  [[-13, -9, 1.1], [-17.5, -4, 1.25], [-14, 2, .95], [-18, 6.5, 1.1], [13, -9.5, 1.2], [17.5, -5, 1], [4, -10.5, .9], [-5, -10.8, 1]].forEach(function (t) {
    col = hex("#7a5a3c"); box(t[0] - .15, t[0] + .15, G, G + 1.2, t[1] - .15, t[1] + .15);
    col = hex("#3f7d46"); cone(t[0], t[1], G + 1, G + 3.6 * t[2], 1.6 * t[2]); cone(t[0], t[1], G + 2.3 * t[2], G + 5 * t[2], 1.15 * t[2]);
  });

  // 2. Fundament: har kolonna ostida pog'onali tagxona, devor ostida lenta
  part = 2; off = [0, -2.6, 0]; col = hex("#a9afb5");
  AX.forEach(function (x) { AZ.forEach(function (z) {
    var a = Math.abs(x) === 9 ? .08 * -Math.sign(x) : 0;
    box(x - 1.1 + a, x + 1.1 + a, -2.35, -2.05, z - 1.1, z + 1.1); box(x - .7, x + .7, -2.05, -1.75, z - .7, z + .7); box(x - .35, x + .35, -1.75, -.22, z - .35, z + .35);
  }); });
  col = hex("#8f969d");
  plate("xz", -9.35, 9.35, -6.35, 6.35, -1.1, -.22, [[-9.02, 9.02, -6.02, 6.02]]);
  col = hex("#b4b9be"); plate("xz", -10.6, 10.6, -7.6, 7.6, G + .02, G + .1, [[-9.35, 9.35, -6.35, 6.35]]); // yo'lak (otmostka) chuqurni yopadi

  var hole = [-2.75, 2.75, -5.75, -1];
  function slab(y, i, holes) {
    part = 4; off = [0, GAP * i, 0]; col = hex("#c9cfd4"); plate("xz", -9.02, 9.02, -6.02, 6.02, y - .22, y, holes);
    for (var x = -9; x < 9; x += 1.5) if (!holes.length || x < hole[0] || x > hole[1]) line([x, y + .006, -6.02], [x, y + .006, 6.02]); else line([x, y + .006, hole[3]], [x, y + .006, 6.02]);
  }
  slab(0, 0, []);
  for (var fl = 0; fl < 3; fl++) {
    var y = fl * H, up = GAP * fl, top = y + H - .22;
    // 3. Kolonnalar
    part = 3; off = [0, up, 0]; col = hex("#e0a34a");
    AX.forEach(function (x) { AZ.forEach(function (z) { box(x - .2, x + .2, y, top, z - .2, z + .2); }); });
    // 4. Yopma (qavat ustida, qavat bilan ko'tariladi)
    slab(y + H, fl, fl < 2 ? [hole] : []);
    // 5. Devorlar: tashqi (tashqariga suriladi) va ichki
    part = 5;
    [1, -1].forEach(function (s) {
      off = [0, up, s * 5]; var ho = [];
      [-7.5, -4.5, -1.5, 1.5, 4.5, 7.5].forEach(function (x) { if (!(fl === 0 && s > 0 && Math.abs(x) < 2)) ho.push([x - .75, x + .75, y + .9, y + 2.4]); });
      if (fl === 0 && s > 0) ho.push([-1, 1, y - .22, y + 2.3]);
      col = hex("#d98f6c"); plate("xy", -9.35, 9.35, y - .22, y + H - .22, s > 0 ? 6.02 : -6.35, s > 0 ? 6.35 : -6.02, ho);
      ho.forEach(function (h) { glass("xy", h, s * 6.2); });
      off = [s * 6, up, 0]; ho = [];
      [-4.2, -1.8, 1.8, 4.2].forEach(function (z) { ho.push([z - .6, z + .6, y + .9, y + 2.4]); });
      col = hex("#cd8462"); plate("zy", -6.02, 6.02, y - .22, y + H - .22, s > 0 ? 9.02 : -9.35, s > 0 ? 9.35 : -9.02, ho);
      ho.forEach(function (h) { glass("zy", h, s * 9.2); });
    });
    off = [0, up, 0]; col = hex("#e9d8c6");
    plate("xy", -8.95, 8.95, y, top, -.08, .08, [[-6.5, -5.5, y, y + 2.1], [5.5, 6.5, y, y + 2.1], [-1, 1, y, y + 2.3]]);
    plate("zy", -5.95, -.08, y, top, -3.08, -2.92); plate("zy", -5.95, -.08, y, top, 2.92, 3.08);
    plate("zy", .08, 5.95, y, top, -3.08, -2.92, [[2.5, 3.4, y, y + 2.1]]); plate("zy", .08, 5.95, y, top, 2.92, 3.08, [[2.5, 3.4, y, y + 2.1]]);
    // 6. Lift shaxtasi va zinapoya
    part = 6; off = [0, up, 0]; col = hex("#9aa6b8");
    plate("xz", .6, 2.7, -5.7, -3.4, y, y + H - (fl === 2 ? .22 : 0), [[.8, 2.5, -5.5, -3.6]]);
    col = hex("#6f7d93"); box(1.1, 2.2, y, y + 2.1, -3.42, -3.36);
    if (fl < 2) {
      col = hex("#b7c0cf"); var st = H / 20;
      for (var i = 0; i < 10; i++) {
        box(-2.7, -1.25, y + Math.max(0, (i - 1) * st), y + (i + 1) * st, -1.1 - (i + 1) * .3, -1.1 - i * .3);
        box(-1.1, .35, y + H / 2 + (i - 1) * st, y + H / 2 + (i + 1) * st, -4.1 + i * .3, -4.1 + (i + 1) * .3);
      }
      box(-2.7, .35, y + H / 2 - .2, y + H / 2, -5.6, -4.1);
    }
  }
  function glass(ax, h, w) {
    var c = col, d = .05, u0 = h[0], u1 = h[1], q0 = h[2], q1 = h[3], m = (u0 + u1) / 2;
    col = hex("#f4f6f8"); plate(ax, u0, u1, q0, q1, w - d, w + d, [[u0 + .08, m - .04, q0 + .08, q1 - .08], [m + .04, u1 - .08, q0 + .08, q1 - .08]]);
    col = hex("#7fb4d9"); plate(ax, u0 + .08, u1 - .08, q0 + .08, q1 - .08, w - .015, w + .015); col = c;
  }

  // 7. Tom: to'rt nishabli
  part = 7; off = [0, GAP * 3 + 1.2, 0]; col = hex("#8d3f38");
  var ty = 3 * H + .02, X = 10, Z = 7, rx = 3.6, ry = ty + 3;
  box(-X, X, ty, ty + .16, -Z, Z);
  var a = [-X, ty + .16, Z], b = [X, ty + .16, Z], c = [X, ty + .16, -Z], d = [-X, ty + .16, -Z], r1 = [-rx, ry, 0], r2 = [rx, ry, 0];
  col = hex("#b4544a"); face([a, b, r2, r1], 1); face([c, d, r1, r2], 1); col = hex("#a34a41"); face([b, c, r2], 1); face([d, a, r1], 1);

  /* ---------- WebGL ---------- */
  function sh(t, s) { var o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; }
  var pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, "attribute vec3 p,n,c,o;attribute float k;uniform mat4 M;uniform highp float mode;uniform float e,h[8];varying vec3 N,C,W;varying float K,T;" +
    "void main(){W=p+o*e;N=n;C=c;K=k;T=h[int(k+.5)];gl_Position=M*vec4(W,1.);if(mode>.5&&mode<1.5)gl_Position.z-=.0008*gl_Position.w;}"));
  gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, "precision highp float;varying vec3 N,C,W;varying float K,T;uniform vec3 eye,bg,ink,cut;uniform float clip,any,mode,top,fade;" +
    "void main(){if(W.y>clip||(clip<30.&&top<.5&&K>1.5&&K<2.5&&W.y<-1.2))discard;if(top>1.5){if(K<2.5||K>6.5||(K>3.5&&K<4.5))discard;}else if(top>.5&&T<.02)discard;if(mode>1.5){gl_FragColor=vec4(K/8.,0.,0.,1.);return;}" +
    "float dim=any*(1.-T);if(mode>.5){float a=mix(.5,.13,dim);vec3 c=mix(ink,vec3(1.,.82,.25),T*any);a=mix(a,.95,T*any);if(top>1.5)a*=fade;else if(top>.5)a*=T*any;gl_FragColor=vec4(c*a,a);return;}" +
    "vec3 q=C*(.5+.5*max(dot(N,normalize(vec3(.45,.8,.62))),0.)+.12*max(-N.x,0.)+.1*N.y);if(dot(N,W-eye)>0.)q=K<1.5||clip>30.?C*.55:cut;" +
    "float a=top>1.5?fade:top>.5?T*any:1.;gl_FragColor=vec4(mix(q,bg,dim*.8)*a,a);}"));
  gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return;
  gl.useProgram(pr);
  var nTri = tri.length / 13, nLin = lin.length / 13;
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(tri.concat(lin)), gl.STATIC_DRAW);
  [["p", 3, 0], ["n", 3, 3], ["c", 3, 6], ["o", 3, 9], ["k", 1, 12]].forEach(function (a) {
    var l = gl.getAttribLocation(pr, a[0]); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, a[1], gl.FLOAT, false, 52, a[2] * 4);
  });
  var U = {}; ["M", "e", "h", "eye", "bg", "ink", "cut", "clip", "any", "mode", "top", "fade"].forEach(function (n) { U[n] = gl.getUniformLocation(pr, n); });
  gl.enable(gl.DEPTH_TEST); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  // Bosilgan qismni aniqlash: qism raqami alohida (silliqlashsiz) buferga chiziladi
  var fb = gl.createFramebuffer(), rt = gl.createRenderbuffer(), rd = gl.createRenderbuffer();

  /* ---------- Holat ---------- */
  var VIEWS = { "3d": { p: .42, f: .5, c: 40 }, plan: { p: 1.5707, f: .12, c: 1.3 }, front: { p: 0, f: .12, c: 40 } };
  var view = "3d", sel = 0, manual = false, drag = null, idle = 0, seen = false, raf = 0, last = 0;
  var S = { yaw: -.62, p: .42, f: .5, c: 40, e: calm ? 1 : 0, any: 0, h: [0, 0, 0, 0, 0, 0, 0, 0] };
  var D = { yaw: -.62, p: .42, e: S.e };
  var range = root.querySelector("input[type=range]"), parts = [].slice.call(root.querySelectorAll("details[data-part]")), btns = [].slice.call(root.querySelectorAll("[data-view]"));

  function mul(a, b) { var o = []; for (var i = 0; i < 4; i++) for (var j = 0; j < 4; j++) { var s = 0; for (var k = 0; k < 4; k++) s += a[k * 4 + j] * b[i * 4 + k]; o[i * 4 + j] = s; } return o; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function draw(pick) {
    var w = cv.width, h = cv.height, asp = w / h, t = Math.tan(S.f / 2), tilt = Math.min(1, S.p / 1.57), flat = Math.max(0, 1 - (S.f - .12) / .38);
    // Kadr: yig'ilgan / ajratilgan / reja / fasad uchun kerakli yarim balandlik va yarim eni
    var hh = lerp(lerp(13, 23, S.e), lerp(9.5, 16.5, tilt), flat), hw = lerp(lerp(20.5, 22, S.e), 22, flat), cy = lerp(lerp(1.2, 4.9, S.e), lerp(5.2, 0, tilt), flat), cz = lerp(0, 2 * tilt, flat);
    var dist = Math.max(hh, hw / asp) / t, sy = Math.sin(S.yaw), cyw = Math.cos(S.yaw), sp = Math.sin(S.p), cp = Math.cos(S.p);
    var f = [-sy * cp, -sp, -cyw * cp], r = [cyw, 0, -sy], u = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]];
    var E = [-f[0] * dist, cy - f[1] * dist, cz - f[2] * dist], n = Math.max(2, dist - 36), fr = dist + 36;
    function dt(a) { return -(a[0] * E[0] + a[1] * E[1] + a[2] * E[2]); }
    var V = [r[0], u[0], -f[0], 0, r[1], u[1], -f[1], 0, r[2], u[2], -f[2], 0, dt(r), dt(u), -dt(f), 1];
    var Pm = [1 / (t * asp), 0, 0, 0, 0, 1 / t, 0, 0, 0, 0, -(fr + n) / (fr - n), -1, 0, 0, -2 * fr * n / (fr - n), 0];
    var light = document.documentElement.getAttribute("data-theme") === "light";
    gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniformMatrix4fv(U.M, false, new Float32Array(mul(Pm, V)));
    gl.uniform1f(U.e, S.e); gl.uniform1fv(U.h, new Float32Array(S.h)); gl.uniform1f(U.any, S.any); gl.uniform1f(U.clip, S.c); gl.uniform3fv(U.eye, E);
    gl.uniform3fv(U.bg, light ? [.93, .94, .95] : [.1, .115, .13]); gl.uniform3fv(U.ink, light ? [.1, .12, .15] : [.02, .03, .05]); gl.uniform3fv(U.cut, light ? [.12, .14, .17] : [1, .82, .25]);
    gl.uniform1f(U.top, 0); gl.uniform1f(U.mode, pick ? 2 : 0); gl.disable(gl.BLEND); gl.drawArrays(gl.TRIANGLES, 0, nTri);
    if (pick) return;
    gl.uniform1f(U.mode, 1); gl.enable(gl.BLEND); gl.drawArrays(gl.LINES, nTri, nLin);
    var cutIn = Math.max(0, Math.min(1, (3 - S.c) / 1.2)); // reja: kolonna, devor va zina kesimi pol ustidan chiziladi
    if (cutIn) {
      gl.clear(gl.DEPTH_BUFFER_BIT); gl.uniform1f(U.fade, cutIn); gl.uniform1f(U.top, 2); gl.uniform1f(U.mode, 0); gl.drawArrays(gl.TRIANGLES, 0, nTri);
      gl.uniform1f(U.mode, 1); gl.drawArrays(gl.LINES, nTri, nLin);
    }
    if (S.any > .01) { // tanlangan qism to'siqlar ortidan ham ko'rinsin
      gl.clear(gl.DEPTH_BUFFER_BIT); gl.uniform1f(U.top, 1); gl.uniform1f(U.mode, 0); gl.drawArrays(gl.TRIANGLES, 0, nTri);
      gl.uniform1f(U.mode, 1); gl.drawArrays(gl.LINES, nTri, nLin);
    }
  }
  function size() {
    var k = Math.min(window.devicePixelRatio || 1, innerWidth < 760 ? 2 : 1.75), r = cv.getBoundingClientRect(), w = Math.round(r.width * k), h = Math.round(r.height * k);
    if (w && h && (cv.width !== w || cv.height !== h)) { cv.width = w; cv.height = h; }
  }
  function tick(now) {
    raf = 0; if (!seen || document.hidden) { last = 0; return; }
    var dt = Math.min(.05, last ? (now - last) / 1000 : .016), k = calm ? 1 : 1 - Math.exp(-dt * 5.5), V = VIEWS[view], mv = 0;
    last = now;
    if (view === "3d" && !drag && !calm && now > idle) D.yaw += dt * .16;
    var goal = { yaw: view === "3d" ? D.yaw : Math.round(S.yaw / 6.28319) * 6.28319, p: view === "3d" ? D.p : V.p, f: V.f, c: V.c, e: view === "3d" ? D.e : 0, any: sel ? 1 : 0 };
    Object.keys(goal).forEach(function (n) { var q = goal[n] - S[n]; mv += Math.abs(q); S[n] += q * (n === "yaw" && view === "3d" ? Math.min(1, k * 2.5) : k); });
    for (var i = 1; i < 8; i++) { var q = (i === sel ? 1 : 0) - S.h[i]; mv += Math.abs(q); S.h[i] += q * k; }
    size(); draw(false); root.classList.add("ready");
    if (mv > .002 || (view === "3d" && !calm)) wake(); else last = 0;
  }
  function wake() { if (!raf) raf = requestAnimationFrame(tick); }

  function select(n) {
    sel = n;
    parts.forEach(function (d) { var on = +d.dataset.part === n; if (d.open !== on) d.open = on; });
    if (n && view === "3d" && n !== 7 && n !== 1 && n !== 5 && D.e < .7) { manual = true; D.e = 1; if (range) range.value = 100; } // ichki qism yig'ilgan binoda ko'rinmaydi
    wake();
  }
  parts.forEach(function (d) { d.addEventListener("toggle", function () { var n = +d.dataset.part; if (d.open && sel !== n) select(n); else if (!d.open && sel === n) select(0); }); });
  btns.forEach(function (b) { b.addEventListener("click", function () {
    view = b.dataset.view; btns.forEach(function (o) { o.setAttribute("aria-pressed", o === b); });
    if (range) range.disabled = view !== "3d";
    D.yaw = view === "3d" ? S.yaw - .62 : D.yaw; wake();
  }); });
  if (range) range.addEventListener("input", function () { manual = true; D.e = range.value / 100; wake(); });

  // Aylantirish; surilmasdan bosilsa - qism tanlanadi. Telefonda vertikal surish sahifani suradi (touch-action: pan-y)
  cv.addEventListener("pointerdown", function (e) { drag = { x: e.clientX, y: e.clientY, yaw: D.yaw, p: D.p, far: false }; try { cv.setPointerCapture(e.pointerId); } catch (x) {} });
  cv.addEventListener("pointermove", function (e) {
    if (!drag) return; var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (Math.abs(dx) + Math.abs(dy) > 6) drag.far = true;
    if (!drag.far || view !== "3d") return;
    D.yaw = drag.yaw - dx * .008; D.p = Math.max(.08, Math.min(1.3, drag.p + dy * .006)); wake();
  });
  function end(e) {
    if (!drag) return; var far = drag.far; drag = null; idle = performance.now() + 2500;
    if (!far && e.type === "pointerup") { var n = pickAt(e); select(n === sel ? 0 : n); }
    wake();
  }
  cv.addEventListener("pointerup", end); cv.addEventListener("pointercancel", end);
  function pickAt(e) {
    var r = cv.getBoundingClientRect(), x = Math.floor((e.clientX - r.left) / r.width * cv.width), y = Math.floor((1 - (e.clientY - r.top) / r.height) * cv.height), px = new Uint8Array(4);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    gl.bindRenderbuffer(gl.RENDERBUFFER, rt); gl.renderbufferStorage(gl.RENDERBUFFER, gl.RGB565, cv.width, cv.height); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, rt);
    gl.bindRenderbuffer(gl.RENDERBUFFER, rd); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, cv.width, cv.height); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, rd);
    draw(true); gl.readPixels(x, y, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    return Math.round(px[0] / 255 * 8);
  }

  // Sahifa surilganda bino asta ajraladi (foydalanuvchi o'zi boshqarguncha)
  function scroll() {
    if (manual || calm) return; var r = cv.getBoundingClientRect(), t = (innerHeight * .62 - r.top) / (innerHeight * .5);
    t = Math.max(0, Math.min(1, t)); D.e = t * t * (3 - 2 * t); if (range) range.value = Math.round(D.e * 100);
  }
  addEventListener("scroll", scroll, { passive: true }); addEventListener("resize", function () { scroll(); wake(); });
  document.addEventListener("visibilitychange", wake);
  new MutationObserver(wake).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  cv.addEventListener("webglcontextlost", function (e) { e.preventDefault(); seen = false; root.classList.remove("ready"); });
  new IntersectionObserver(function (es) { seen = es[es.length - 1].isIntersecting; if (seen) { scroll(); wake(); } }, { rootMargin: "80px" }).observe(cv);
  if (calm && range) range.value = 100;

  // Buyruq nomini nusxalash
  root.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-copy]"); if (!b || !navigator.clipboard) return;
    navigator.clipboard.writeText(b.dataset.copy).then(function () { b.classList.add("ok"); setTimeout(function () { b.classList.remove("ok"); }, 1400); }, function () {});
  });
})();
