/**
 * Servidor de desarrollo local con soporte idéntico a los rewrites de Vercel:
 * - /             -> index.html
 * - /portafolio   -> portafolio.html
 * - /login        -> login.html
 * - /admin        -> admin.html
 * - /admin/*      -> admin.html
 */

const http = require("http");
const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const PORT = Number(process.env.PORT) || 3000;
const HOST = process.env.HOST || "127.0.0.1";

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".ico": "image/x-icon",
  ".pdf": "application/pdf",
  ".ttf": "font/ttf",
  ".woff2": "font/woff2",
  ".mp4": "video/mp4",
  ".webm": "video/webm"
};

const server = http.createServer((req, res) => {
  try {
    let urlPath = decodeURIComponent((req.url || "/").split("?")[0]);

    if (urlPath === "/") {
      urlPath = "/index.html";
    } else if (urlPath === "/portafolio" || urlPath === "/portafolio/") {
      urlPath = "/portafolio.html";
    } else if (urlPath === "/login" || urlPath === "/login/") {
      urlPath = "/login.html";
    } else if (urlPath === "/admin" || urlPath === "/admin/" || urlPath.startsWith("/admin/")) {
      urlPath = "/admin.html";
    }

    const safeRel = path.normalize(urlPath).replace(/^(\.\.[/\\])+/, "");
    let filePath = path.join(ROOT, safeRel);

    if (!fs.existsSync(filePath) && !path.extname(filePath) && fs.existsSync(filePath + ".html")) {
      filePath = filePath + ".html";
    }

    if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("404 Not Found: " + urlPath);
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || "application/octet-stream";

    // Soporte de HTTP Range para videos MP4 en carruseles
    const stat = fs.statSync(filePath);
    const range = req.headers.range;
    if (range && (ext === ".mp4" || ext === ".webm")) {
      const parts = range.replace(/bytes=/, "").split("-");
      const start = parseInt(parts[0], 10);
      const end = parts[1] ? parseInt(parts[1], 10) : stat.size - 1;
      const chunkSize = end - start + 1;
      res.writeHead(206, {
        "Content-Range": `bytes ${start}-${end}/${stat.size}`,
        "Accept-Ranges": "bytes",
        "Content-Length": chunkSize,
        "Content-Type": contentType
      });
      fs.createReadStream(filePath, { start, end }).pipe(res);
      return;
    }

    const headers = { "Content-Type": contentType };
    if (urlPath === "/admin.html" || urlPath === "/login.html") {
      headers["Cache-Control"] = "no-store, no-cache, must-revalidate";
    }

    res.writeHead(200, headers);
    fs.createReadStream(filePath).pipe(res);
  } catch (err) {
    res.writeHead(500, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Internal Server Error");
  }
});

server.listen(PORT, HOST, () => {
  console.log(`Servidor activo en http://${HOST}:${PORT}`);
});
