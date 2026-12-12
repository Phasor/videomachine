// Builds a video's HyperFrames files from its script, figures, narration and scenes.
// Usage: node pipeline/build.mjs videos/<name>
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { timeline } from "./lib/timing.mjs";
import { captions, index } from "./lib/kit.mjs";

const dir = path.resolve(process.argv[2] || ".");
const read = (f) => JSON.parse(fs.readFileSync(path.join(dir, f), "utf8"));
const script = read("script.json");
const data = fs.existsSync(path.join(dir, "data.json")) ? read("data.json") : {};
if (!fs.existsSync(path.join(dir, "narration.json"))) throw new Error("narration.json not found: run node pipeline/voice.mjs " + process.argv[2]);
const narration = read("narration.json");

const mod = await import(pathToFileURL(path.join(dir, "scenes.mjs")).href);
const tl = timeline(script, narration, mod.pauses || {});
const scenes = mod.default({ data, script, ...tl });

fs.mkdirSync(path.join(dir, "compositions"), { recursive: true });
for (const s of scenes) fs.writeFileSync(path.join(dir, "compositions", s.id + ".html"), s.html);
fs.writeFileSync(path.join(dir, "compositions", "captions.html"), captions({ script, lines: tl.lines, TOTAL: tl.TOTAL }));
fs.writeFileSync(path.join(dir, "index.html"), index({ script, lines: tl.lines, music: narration.music, TOTAL: tl.TOTAL, scenes }));
console.log(`built ${scenes.length} scenes + captions · ${tl.TOTAL}s · scenes at ${scenes.map((s) => s.start).join(", ")}`);
