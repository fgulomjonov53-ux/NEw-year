const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = process.env.PORT || 3000;
const INDEX_PATH = path.join(__dirname, "public", "index.html");
const INDEX_HTML = fs.readFileSync(INDEX_PATH, "utf8");

function decodeBase64Url(token) {
  try {
    const b64 = token.replace(/-/g, "+").replace(/_/g, "/");
    const pad = b64.length % 4 ? "=".repeat(4 - (b64.length % 4)) : "";
    const text = Buffer.from(b64 + pad, "base64").toString("utf8").trim();
    if (!text || text.length > 16) return "";
    if (!/^[\p{L}\s'\-ʻʼ’]+$/u.test(text)) return "";
    return text;
  } catch {
    return "";
  }
}

function escapeHtml(s) {
  return s.replace(/[&<>"']/g, (ch) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[ch]));
}

const server = http.createServer((req, res) => {
  const urlPath = (req.url || "/").split("?")[0];

  if (urlPath === "/health") {
    res.writeHead(200, { "Content-Type": "text/plain; charset=utf-8" });
    return res.end("OK");
  }

  let html = INDEX_HTML;
  const slug = urlPath.replace(/^\/+|\/+$/g, "");
  if (slug) {
    const name = decodeBase64Url(slug);
    if (name) {
      const safe = escapeHtml(name);
      html = html.replace(
        "<title>40 tilda Yangi yil tabrigi</title>",
        `<title>${safe} — Yangi yil tabrigi</title>
  <meta property="og:title" content="${safe}, Yangi yilingiz muborak!" />
  <meta property="og:description" content="Kelayotgan yangi yilingiz bilan tabriklayman! Doimo sog‘-salomat bo‘ling! Qalbingizdan nur, yuzingizdan quvonch arimasin!" />`
      );
    }
  }

  res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
  res.end(html);
});

server.listen(PORT, "0.0.0.0", () => {
  console.log(`Server running on port ${PORT}`);
});
