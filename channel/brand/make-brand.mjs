// Draws the channel's profile picture and banner from the master character.
//   node channel/brand/make-brand.mjs
// Writes channel/brand/profile.png (800x800; YouTube shows it as a circle) and banner.jpg (2560x1440;
// only the middle 1546x423 is visible on every device, so everything that matters sits inside it).
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";
import { INK, YELLOW } from "../../pipeline/lib/kit.mjs";
import { character } from "../../pipeline/lib/character.mjs";

const NAME = "MIND THE POUNDS", TAGLINE = "UK MONEY, WITH THE MATHS SHOWN";
const here = path.dirname(fileURLToPath(import.meta.url));
const font = pathToFileURL(path.join(here, "..", "..", "pipeline", "assets", "fonts", "Montserrat.ttf")).href;
const chrome = [process.env.CHROME_PATH, "C:/Program Files/Google/Chrome/Application/chrome.exe", "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/bin/google-chrome"].find((p) => p && fs.existsSync(p));
const shot = (w, h, inner, file) => {
  const html = `<!doctype html><html><head><meta charset="utf-8"><style>@font-face{font-family:"Montserrat";src:url("${font}");font-weight:100 900}
html,body{margin:0;width:${w}px;height:${h}px;overflow:hidden}text{font-family:"Montserrat",sans-serif;font-weight:900}</style></head>
<body><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" style="display:block">${inner}</svg></body></html>`;
  const tmp = file + ".html";
  fs.writeFileSync(tmp, html);
  spawnSync(chrome, ["--headless", "--disable-gpu", "--hide-scrollbars", "--force-device-scale-factor=1", "--virtual-time-budget=3000", `--window-size=${w},${h}`, `--screenshot=${file}`, pathToFileURL(tmp).href], { stdio: "ignore" });
  fs.unlinkSync(tmp);
};

// profile picture: the face, centred, on the channel's yellow
shot(800, 800, `<rect width="800" height="800" fill="${YELLOW}"/>${character({ id: "pf", view: "bust", face: "happy", x: -40, y: -30, scale: 2.2 })}`, path.join(here, "profile.png"));

// banner: safe area is x 507..2053, y 508..931
const banner = `<rect width="2560" height="1440" fill="#5B7FE8"/>
  ${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<circle cx="${160 + i * 330}" cy="${i % 2 ? 250 : 1190}" r="70" fill="${YELLOW}" stroke="${INK}" stroke-width="10"/><text x="${160 + i * 330}" y="${(i % 2 ? 250 : 1190) + 30}" font-size="84" text-anchor="middle" fill="${INK}">£</text>`).join("")}
  ${character({ id: "bn", view: "bust", face: "happy", pose: "mug", x: 520, y: 520, scale: 0.85 })}
  <rect x="900" y="560" width="1130" height="180" rx="30" fill="${YELLOW}" stroke="${INK}" stroke-width="12"/>
  <text x="1465" y="684" font-size="94" text-anchor="middle" fill="${INK}">${NAME}</text>
  <text x="1465" y="840" font-size="54" text-anchor="middle" fill="#FFFFFF">${TAGLINE}</text>`;
const bannerPng = path.join(here, "banner.png");
shot(2560, 1440, banner, bannerPng);
spawnSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", "-i", bannerPng, "-q:v", "2", path.join(here, "banner.jpg")], { stdio: "inherit" });
// a preview with the always-visible middle outlined, for checking only
spawnSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", "-i", bannerPng, "-vf", "drawbox=x=507:y=508:w=1546:h=423:color=red@0.9:t=6,scale=1280:-1", "-q:v", "3", path.join(here, "banner-safe-area-preview.jpg")], { stdio: "inherit" });
fs.unlinkSync(bannerPng);
for (const f of ["profile.png", "banner.jpg"]) console.log(f, Math.round(fs.statSync(path.join(here, f)).size / 1024) + " KB");
