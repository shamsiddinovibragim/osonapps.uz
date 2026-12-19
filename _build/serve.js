// Mahalliy ko'rish: node _build/serve.js [port] -> http://localhost:8090
const http = require("http"), fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, ".."), port = +process.argv[2] || 8090;
const MIME = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".png": "image/png", ".svg": "image/svg+xml", ".xml": "application/xml", ".txt": "text/plain" };
http.createServer((q, r) => {
  let p = decodeURIComponent(q.url.split("?")[0]);
  if (p.endsWith("/")) p += "index.html";
  let f = path.join(ROOT, p);
  if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404, { "content-type": MIME[".html"] }); return r.end(fs.readFileSync(path.join(ROOT, "404.html"))); }
  r.writeHead(200, { "content-type": MIME[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(r);
}).listen(port, () => console.log("http://localhost:" + port));
