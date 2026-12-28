import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const WEB_ROOT = path.join(ROOT, "apps/web");

function loadEnv() {
  const file = path.join(ROOT, ".env");
  if (!fs.existsSync(file)) return;
  for (const line of fs.readFileSync(file, "utf8").split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*?)\s*$/);
    if (!match || match[1] in process.env) continue;
    process.env[match[1]] = match[2].replace(/^(['"])(.*)\1$/, "$2");
  }
}
loadEnv();

const config = {
  provider: (process.env.AI_PROVIDER || "openai").toLowerCase(),
  openaiKey: process.env.OPENAI_API_KEY || "",
  openaiModel: process.env.OPENAI_MODEL || "gpt-4.1-mini",
  openaiBase: (process.env.OPENAI_BASE_URL || "https://api.openai.com/v1").replace(/\/$/, ""),
  ollamaModel: process.env.OLLAMA_MODEL || "llama3.2",
  ollamaBase: (process.env.OLLAMA_BASE_URL || "http://127.0.0.1:11434").replace(/\/$/, ""),
  host: process.env.HOST || "127.0.0.1",
  port: Number.parseInt(process.env.PORT || "3000", 10)
};

const mime = {
  ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8", ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml", ".png": "image/png", ".ico": "image/x-icon"
};
const requests = new Map();

function send(res, status, data) {
  const body = JSON.stringify(data);
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Content-Length": Buffer.byteLength(body),
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff"
  });
  res.end(body);
}

function readJson(req, limit = 1_000_000) {
  return new Promise((resolve, reject) => {
    let body = "";
    req.on("data", chunk => {
      body += chunk;
      if (Buffer.byteLength(body) > limit) {
        reject(Object.assign(new Error("Anfrage ist zu groß."), { status: 413 }));
        req.destroy();
      }
    });
    req.on("end", () => {
      try { resolve(JSON.parse(body || "{}")); }
      catch { reject(Object.assign(new Error("Ungültiges JSON."), { status: 400 })); }
    });
    req.on("error", reject);
  });
}

function checkRate(req) {
  const ip = req.socket.remoteAddress || "unknown";
  const now = Date.now();
  const bucket = requests.get(ip) || { count: 0, start: now };
  if (now - bucket.start > 60_000) { bucket.count = 0; bucket.start = now; }
  bucket.count += 1;
  requests.set(ip, bucket);
  return bucket.count <= 20;
}

function providerStatus() {
  if (config.provider === "ollama") {
    return { configured: true, provider: "ollama", model: config.ollamaModel, label: "Ollama (lokal)" };
  }
  if (config.provider === "openai") {
    return { configured: Boolean(config.openaiKey), provider: "openai", model: config.openaiModel, label: "OpenAI" };
  }
  return { configured: false, provider: config.provider, model: null, label: "Unbekannter Anbieter" };
}

async function askOpenAI(messages) {
  const response = await fetch(config.openaiBase + "/chat/completions", {
    method: "POST",
    headers: { "Authorization": `Bearer ${config.openaiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: config.openaiModel,
      messages: [
        { role: "system", content: "Du bist Open Assistant OS, ein hilfreicher, klarer und sicherheitsbewusster Assistent. Antworte in der Sprache des Nutzers. Führe keine externen Aktionen aus und behaupte nicht, etwas ausgeführt zu haben." },
        ...messages
      ],
      temperature: 0.7
    }),
    signal: AbortSignal.timeout(60_000)
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error?.message || `OpenAI meldet HTTP ${response.status}.`);
  return data.choices?.[0]?.message?.content || "Ich konnte leider keine Antwort erzeugen.";
}

async function askOllama(messages) {
  const response = await fetch(config.ollamaBase + "/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: config.ollamaModel,
      stream: false,
      messages: [
        { role: "system", content: "Du bist Open Assistant OS, ein hilfreicher, klarer und sicherheitsbewusster Assistent. Antworte in der Sprache des Nutzers. Führe keine externen Aktionen aus." },
        ...messages
      ]
    }),
    signal: AbortSignal.timeout(120_000)
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || `Ollama meldet HTTP ${response.status}.`);
  return data.message?.content || "Ich konnte leider keine Antwort erzeugen.";
}

async function serveStatic(req, res, pathname) {
  const route = pathname === "/" ? "/index.html" : decodeURIComponent(pathname);
  const target = path.resolve(WEB_ROOT, "." + route);
  if (!target.startsWith(WEB_ROOT + path.sep) && target !== WEB_ROOT) return send(res, 403, { error: "Zugriff verweigert." });
  try {
    const stat = await fs.promises.stat(target);
    if (!stat.isFile()) throw new Error("Not a file");
    res.writeHead(200, {
      "Content-Type": mime[path.extname(target)] || "application/octet-stream",
      "X-Content-Type-Options": "nosniff",
      "Referrer-Policy": "no-referrer",
      "X-Frame-Options": "DENY",
      "Cache-Control": path.extname(target) === ".html" ? "no-cache" : "public, max-age=3600"
    });
    fs.createReadStream(target).pipe(res);
  } catch {
    send(res, 404, { error: "Datei nicht gefunden." });
  }
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || "localhost"}`);
  try {
    if (req.method === "GET" && url.pathname === "/api/status") {
      const status = providerStatus();
      return send(res, 200, { ok: true, ...status });
    }
    if (req.method === "POST" && url.pathname === "/api/chat") {
      if (!checkRate(req)) return send(res, 429, { error: "Zu viele Anfragen. Bitte warte eine Minute." });
      const status = providerStatus();
      if (!status.configured) return send(res, 503, { error: "KI nicht konfiguriert. Prüfe deine .env-Datei und den API-Schlüssel." });
      const body = await readJson(req);
      if (!Array.isArray(body.messages) || body.messages.length < 1 || body.messages.length > 30) {
        return send(res, 400, { error: "messages muss 1 bis 30 Einträge enthalten." });
      }
      const messages = body.messages.map(item => {
        if (!item || !["user", "assistant"].includes(item.role) || typeof item.content !== "string" || !item.content.trim() || item.content.length > 12_000) {
          throw Object.assign(new Error("Ungültige Chat-Nachricht."), { status: 400 });
        }
        return { role: item.role, content: item.content.trim() };
      });
      if (messages[messages.length - 1].role !== "user") return send(res, 400, { error: "Die letzte Nachricht muss vom Nutzer stammen." });
      const answer = config.provider === "ollama" ? await askOllama(messages) : await askOpenAI(messages);
      return send(res, 200, { answer, provider: status.provider, model: status.model });
    }
    if (req.method !== "GET" && req.method !== "HEAD") return send(res, 405, { error: "Methode nicht erlaubt." });
    return serveStatic(req, res, url.pathname);
  } catch (error) {
    const status = error.status || (error.name === "TimeoutError" ? 504 : 502);
    console.error("[api]", error.message);
    return send(res, status, { error: status === 502 ? "Der KI-Anbieter ist nicht erreichbar oder hat einen Fehler gemeldet." : error.message });
  }
});

server.listen(config.port, config.host, () => {
  const status = providerStatus();
  console.log(`Open Assistant OS läuft unter http://${config.host}:${config.port}`);
  console.log(`KI-Anbieter: ${status.label} · ${status.configured ? status.model : "nicht konfiguriert"}`);
});
