// Draws the character sheet (every view, face and pose) from the master drawing: node channel/character/make-sheet.mjs
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { character, FACES, POSES } from "../../pipeline/lib/character.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const pair = { idle: "neutral", mug: "happy", point: "happy", think: "thinking", shrug: "worried", present: "happy" };
let n = 0;
const cell = (c) => `<div class="cell"><svg viewBox="${c.view ? "-50 60 500 725" : "-30 60 460 430"}" class="${c.view ? "full" : ""}">${character({ id: "c" + n++, ...c })}</svg><b>${c.label}</b></div>`;
const row = (cells) => `<div class="row">${cells.map(cell).join("")}</div>`;
const faces = Object.keys(FACES).map((f) => ({ label: f, face: f }));
const poses = Object.keys(POSES).filter((p) => p !== "idle").map((p) => ({ label: p, face: pair[p], pose: p }));
const full = [
  { label: "front", view: "front" },
  { label: "side on", view: "side" },
  { label: "behind", view: "back" },
  { label: "front, pointing", view: "front", pose: "point", face: "happy" },
  { label: "front, mug", view: "front", pose: "mug", face: "happy" },
  { label: "front, shrug", view: "front", pose: "shrug", face: "worried" },
  { label: "front, thinking", view: "front", pose: "think", face: "thinking" },
  { label: "side, shocked", view: "side", face: "shocked" },
];
writeFileSync(join(here, "sheet.html"), `<!doctype html><html><head><meta charset="utf-8"><title>The Neighbour</title><style>
body{margin:0;width:1920px;height:1080px;background:#EDEAF7;font-family:"Segoe UI",Arial,sans-serif;box-sizing:border-box;padding:20px 40px}
h1{margin:0;font-size:36px;font-weight:900;color:#151515}h1 span{background:#FFE14A;border:5px solid #151515;border-radius:10px;padding:0 12px}
h3{margin:8px 0 4px;font-size:20px;color:#444;font-weight:700;text-transform:uppercase;letter-spacing:2px}
.row{display:flex;gap:16px}.cell{flex:1;background:#FBFAFF;border:5px solid #151515;border-radius:20px;text-align:center;padding:6px 4px 6px}
.cell svg{width:100%;height:188px}.cell svg.full{height:330px}.cell b{font-size:22px;color:#151515;text-transform:capitalize}
</style></head><body><h1><span>The Neighbour</span> character sheet</h1>
<h3>Full body</h3>${row(full)}
<h3>Expressions</h3>${row(faces)}
<h3>Poses</h3>${row(poses)}</body></html>`);
console.log("sheet.html written:", n, "cells");
