// Genera el sitio en docs/ (la carpeta que publica GitHub Pages).
// src/index.html es la única plantilla: [[español|inglés]] elige el texto de cada idioma.
const crypto = require("crypto");
const fs = require("fs");
const http = require("http");
const path = require("path");

const src = path.join(__dirname, "src");
const out = path.join(__dirname, "docs");
const pages = [
  { file: "index.html", index: 0, root: "" },
  { file: "en/index.html", index: 1, root: "../" },
];

function build() {
  const template = fs.readFileSync(path.join(src, "index.html"), "utf8");
  // La versión cambia con el CSS o el JS, para que el navegador no use archivos viejos
  const hash = crypto.createHash("sha256");
  for (const file of ["style.css", "main.js"]) hash.update(fs.readFileSync(path.join(src, "assets", file)));
  const version = hash.digest("hex").slice(0, 8);
  fs.rmSync(out, { recursive: true, force: true });
  fs.cpSync(path.join(src, "assets"), path.join(out, "assets"), { recursive: true });
  fs.writeFileSync(path.join(out, ".nojekyll"), "");
  for (const { file, index, root } of pages) {
    const html = template
      .replace(/\[\[([\s\S]*?)\|([\s\S]*?)\]\]/g, (_, ...texts) => texts[index])
      .replaceAll("{{root}}", root)
      .replaceAll("{{version}}", version);
    const target = path.join(out, file);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, html);
  }
  console.log("Sitio generado en docs/");
}

const types = {
  ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript",
  ".svg": "image/svg+xml", ".webp": "image/webp", ".png": "image/png", ".woff2": "font/woff2",
};

function serve(port = 3000) {
  http.createServer((req, res) => {
    let file = path.join(out, path.normalize(decodeURIComponent(req.url.split("?")[0])));
    if (file.startsWith(out) && fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, "index.html");
    if (!file.startsWith(out) || !fs.existsSync(file)) return res.writeHead(404).end("No encontrado");
    res.writeHead(200, { "Content-Type": types[path.extname(file)] || "application/octet-stream" });
    fs.createReadStream(file).pipe(res);
  }).listen(port, () => console.log(`http://localhost:${port}`));
}

build();
if (process.argv.includes("--serve")) {
  fs.watch(src, { recursive: true }, () => { try { build(); } catch (e) { console.error(e.message); } });
  serve();
}
