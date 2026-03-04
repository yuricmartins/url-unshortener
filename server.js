import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { join, extname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = fileURLToPath(new URL(".", import.meta.url));
const PORT = 8888;

const MIME_TYPES = {
  ".html": "text/html",
  ".css": "text/css",
  ".js": "application/javascript",
};

async function resolveUrls(urls) {
  return Promise.all(
    urls.map(async (original) => {
      try {
        const url = original.startsWith("http") ? original : `https://${original}`;
        const response = await fetch(url, {
          redirect: "follow",
          signal: AbortSignal.timeout(10000),
        });
        return { original, resolved: response.url };
      } catch (err) {
        return { original, resolved: original, error: err.message };
      }
    })
  );
}

const server = createServer(async (req, res) => {
  // API endpoint
  if (req.method === "POST" && req.url === "/.netlify/functions/resolve-url") {
    let body = "";
    for await (const chunk of req) body += chunk;
    const { urls } = JSON.parse(body);
    const results = await resolveUrls(urls);
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ results }));
    return;
  }

  // Static files
  let filePath = req.url === "/" ? "/index.html" : req.url;
  const ext = extname(filePath);
  const mime = MIME_TYPES[ext] || "application/octet-stream";

  try {
    const data = await readFile(join(__dirname, filePath));
    res.writeHead(200, { "Content-Type": mime });
    res.end(data);
  } catch {
    res.writeHead(404);
    res.end("Not found");
  }
});

server.listen(PORT, () => {
  console.log(`URL Unshortener running at http://localhost:${PORT}`);
});
