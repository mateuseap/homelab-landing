// Draws the pictures of the link previews: node previews/draw.mjs [name ...]. Needs Chromium and ImageMagick. The result goes to img/cards/, 1200x630.
import { execFileSync } from "node:child_process"; import fs from "node:fs"; import http from "node:http"; import path from "node:path";
const here = import.meta.dirname, out = process.env.OUT ?? path.join(here, "../img/cards"), TYPES = { ".html": "text/html", ".css": "text/css", ".svg": "image/svg+xml" };
const pages = fs.readdirSync(here).filter(f => f.endsWith(".html") && f !== "service.html").map(f => f.slice(0, -5)), services = [...fs.readFileSync(path.join(here, "service.html"), "utf8").matchAll(/^ {2}"?(\w+)"?: \["/gm)].map(m => m[1]);
const names = process.argv.slice(2).length ? process.argv.slice(2) : [...pages, ...services];
const server = http.createServer((q, a) => { const f = path.join(here, path.normalize(new URL(q.url, "http://x").pathname)); fs.readFile(f, (e, b) => (e ? a.writeHead(404).end() : a.writeHead(200, { "content-type": TYPES[path.extname(f)] ?? "application/octet-stream" }).end(b))); }).listen(0, "127.0.0.1");
await new Promise(r => server.once("listening", r)); fs.mkdirSync(out, { recursive: true });
const { spawn } = await import("node:child_process");
for (const n of names) {
  const png = path.join(out, `${n}.png`), url = `http://127.0.0.1:${server.address().port}/${services.includes(n) ? `service.html#${n}` : `${n}.html`}`;
  await new Promise(r => spawn("chromium", ["--headless=new", "--disable-gpu", "--hide-scrollbars", "--force-color-profile=srgb", "--force-device-scale-factor=2", "--window-size=1200,630", "--virtual-time-budget=4000", `--screenshot=${png}`, url], { stdio: "ignore" }).on("exit", r));
  execFileSync("magick", [png, "-resize", "1200x630!", "-strip", "-interlace", "Plane", "-sampling-factor", "4:4:4", "-quality", "88", path.join(out, `${n}.jpg`)]); fs.rmSync(png); console.log(n, Math.round(fs.statSync(path.join(out, `${n}.jpg`)).size / 1024) + " KB");
}
server.close();
