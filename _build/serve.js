// Mahalliy ko'rish: node _build/serve.js [port] -> http://localhost:8090
const http = require("http"), fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, ".."), port = +process.argv[2] || 8090;
const MIME = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp", ".mp4": "video/mp4", ".svg": "image/svg+xml", ".xml": "application/xml", ".txt": "text/plain", ".json": "application/json" };
http.createServer((q, r) => {
  let p = decodeURIComponent(q.url.split("?")[0]);
  if (p.endsWith("/")) p += "index.html";
  let f = path.join(ROOT, p);
  if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404, { "content-type": MIME[".html"] }); return r.end(fs.readFileSync(path.join(ROOT, "404.html"))); }
  const type = MIME[path.extname(f)] || "application/octet-stream", size = fs.statSync(f).size;
  // Video uchun Range (oldinga / orqaga surish) - GitHub Pages ham shunday javob beradi
  const m = /bytes=(\d*)-(\d*)/.exec(q.headers.range || "");
  if (m) {
    const a = m[1] ? +m[1] : size - +m[2], b = m[1] && m[2] ? Math.min(+m[2], size - 1) : size - 1;
    if (a > b || a >= size) { r.writeHead(416, { "content-range": `bytes */${size}` }); return r.end(); }
    r.writeHead(206, { "content-type": type, "accept-ranges": "bytes", "content-range": `bytes ${a}-${b}/${size}`, "content-length": b - a + 1 });
    return fs.createReadStream(f, { start: a, end: b }).pipe(r);
  }
  r.writeHead(200, { "content-type": type, "accept-ranges": "bytes", "content-length": size }); fs.createReadStream(f).pipe(r);
}).listen(port, () => console.log("http://localhost:" + port));
