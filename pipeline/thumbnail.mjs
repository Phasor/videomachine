// Draw a video's YouTube thumbnails from code and save them at YouTube's size.
//   node pipeline/thumbnail.mjs videos/<name>
// Reads videos/<name>/thumbnail.mjs, whose default export is
//   ({ data, character, neighbourHer, kit }) => ({ a: "<svg content for a 1280x720 canvas>", b: "...", ... })
// Writes videos/<name>/thumbnails/<key>.jpg (1280x720, under 2 MB) and sheet.jpg: every option at full size
// and at the size it appears in a phone's feed (168x94) on light and dark, which is where it has to work.
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";
import * as kit from "./lib/kit.mjs";
import { character, neighbourHer } from "./lib/character.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const dir = path.resolve(process.argv[2] || "");
const src = path.join(dir, "thumbnail.mjs");
if (!fs.existsSync(src)) { console.error("usage: node pipeline/thumbnail.mjs videos/<name>   (needs videos/<name>/thumbnail.mjs)"); process.exit(2); }

const chrome = [process.env.CHROME_PATH, "C:/Program Files/Google/Chrome/Application/chrome.exe", "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/bin/google-chrome", "/usr/bin/chromium"].find((p) => p && fs.existsSync(p));
if (!chrome) { console.error("Chrome was not found: set CHROME_PATH."); process.exit(2); }

const data = JSON.parse(fs.readFileSync(path.join(dir, "data.json"), "utf8"));
const make = (await import(pathToFileURL(src).href)).default;
const options = make({ data, character, neighbourHer, kit });
const out = path.join(dir, "thumbnails");
fs.mkdirSync(out, { recursive: true });

const font = pathToFileURL(path.join(here, "assets", "fonts", "Montserrat.ttf")).href;
const page = (w, h, body) => `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face { font-family: "Montserrat"; src: url("${font}"); font-weight: 100 900; }
html, body { margin: 0; width: ${w}px; height: ${h}px; overflow: hidden; background: #fff; }
text { font-family: "Montserrat", sans-serif; font-weight: 900; }</style></head><body>${body}</body></html>`;
const shot = (html, w, h, file) => {
  const tmp = file.replace(/\.\w+$/, ".html");
  fs.writeFileSync(tmp, html);
  spawnSync(chrome, ["--headless", "--disable-gpu", "--hide-scrollbars", "--force-device-scale-factor=1", "--virtual-time-budget=3000", `--window-size=${w},${h}`, `--screenshot=${file}`, pathToFileURL(tmp).href], { stdio: "ignore" });
  fs.unlinkSync(tmp);
  if (!fs.existsSync(file)) { console.error("Chrome did not write " + file); process.exit(1); }
};
const svg = (inner, w = 1280, h = 720) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720" width="${w}" height="${h}" style="display:block">${inner}</svg>`;

const keys = Object.keys(options);
for (const k of keys) {
  const png = path.join(out, `${k}.png`), jpg = path.join(out, `${k}.jpg`);
  shot(page(1280, 720, svg(options[k])), 1280, 720, png);
  spawnSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", "-i", png, "-q:v", "2", jpg], { stdio: "inherit" });
  fs.unlinkSync(png);
  const kb = Math.round(fs.statSync(jpg).size / 1024);
  console.log(`${k}.jpg  1280x720  ${kb} KB${kb > 2000 ? "  OVER YouTube's 2 MB limit" : ""}`);
}

// the sheet: full size on the left, feed size on light and dark on the right
const rowH = 400, W = 1280;
const rows = keys.map((k, i) => `<div style="position:absolute;left:0;top:${i * rowH}px;width:${W}px;height:${rowH}px;font:700 22px Arial">
  <div style="position:absolute;left:20px;top:8px">Option ${k.toUpperCase()}</div>
  <div style="position:absolute;left:20px;top:40px">${svg(options[k], 612, 344)}</div>
  <div style="position:absolute;left:670px;top:40px;width:270px;height:344px;background:#fff;border:1px solid #ccc"><div style="margin:20px">${svg(options[k], 168, 94)}</div><div style="margin:0 20px;font:400 13px Arial;color:#333">phone feed size, light</div></div>
  <div style="position:absolute;left:970px;top:40px;width:270px;height:344px;background:#0f0f0f"><div style="margin:20px">${svg(options[k], 168, 94)}</div><div style="margin:0 20px;font:400 13px Arial;color:#ccc">phone feed size, dark</div></div></div>`).join("");
const sheetPng = path.join(out, "sheet.png");
shot(page(W, rowH * keys.length, rows), W, rowH * keys.length, sheetPng);
spawnSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", "-i", sheetPng, "-q:v", "3", path.join(out, "sheet.jpg")], { stdio: "inherit" });
fs.unlinkSync(sheetPng);
console.log(`sheet.jpg  (${keys.length} options, each at full and phone-feed size)`);
