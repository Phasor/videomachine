// One command for a video's mechanical steps: voice (when needed) -> build -> check -> render -> measure sound.
//   node pipeline/make.mjs videos/<name>              stops before any step that fails
//   node pipeline/make.mjs videos/<name> --paid-voice allow a paid voice provider to run (it spends the account's allowance)
//   node pipeline/make.mjs videos/<name> --no-render  stop after the check
// It does not look at frames: a passing check does not show how the video looks. Snapshot and look before trusting the render.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const dir = path.resolve(args.find((a) => !a.startsWith("--")) || "");
const flag = (f) => args.includes(f);
if (!fs.existsSync(path.join(dir, "script.json"))) { console.error("usage: node pipeline/make.mjs videos/<name> [--paid-voice] [--no-render]"); process.exit(2); }

const name = path.basename(dir);
const cli = path.join(os.homedir(), ".claude", "skills", "hyperframes", "scripts", "plugin-cli.mjs");
const FREE = new Set(["kokoro", "files"]);
const run = (label, cmd, a, cwd = root) => {
  console.log(`\n== ${label}`);
  const r = spawnSync(cmd, a, { cwd, encoding: "utf8", maxBuffer: 1 << 28 });
  if (r.status !== 0) { console.error((r.stdout || "").slice(-3000), (r.stderr || "").slice(-3000)); console.error(`\n${label} failed: stopped.`); process.exit(1); }
  return (r.stdout || "") + (r.stderr || "");
};
const mtime = (f) => (fs.existsSync(f) ? fs.statSync(f).mtimeMs : 0);

// 1. voice, only when the script is newer than the narration
const script = JSON.parse(fs.readFileSync(path.join(dir, "script.json"), "utf8"));
const provider = script.voice?.provider || "kokoro";
if (mtime(path.join(dir, "script.json")) > mtime(path.join(dir, "narration.json"))) {
  if (!FREE.has(provider) && !flag("--paid-voice")) {
    console.error(`The script changed and its voice provider "${provider}" is paid. Ask the owner, then re-run with --paid-voice (or redo single lines with pipeline/voice.mjs --only).`);
    process.exit(3);
  }
  console.log(run(`voice (${provider})`, "node", ["pipeline/voice.mjs", dir]).split("\n").slice(-4).join("\n"));
} else console.log("== voice: narration is up to date, skipped");

// 2. build
console.log(run("build", "node", ["pipeline/build.mjs", dir]).trim().split("\n").pop());

// 3. check: errors stop the run, warnings are listed
const out = run("check", "node", [cli, "check", "--json"], dir);
const report = JSON.parse(out.slice(out.indexOf("{"), out.lastIndexOf("}") + 1));
for (const [part, v] of Object.entries(report)) {
  if (!v || !Array.isArray(v.findings)) continue;
  const by = {};
  for (const f of v.findings) (by[`${f.severity} ${f.rule || f.code}`] ||= []).push(`${f.selector || ""}@${f.time ?? ""}`);
  for (const k in by) console.log(`  ${part}: ${k} x${by[k].length}  ${by[k].slice(0, 4).join(" ")}`);
}
if (!report.ok) { console.error("\nThe check found errors: fix them in scenes.mjs and run again."); process.exit(1); }
if (flag("--no-render")) { console.log("\nCheck passed. Not rendering (--no-render)."); process.exit(0); }

// 4. render and measure
fs.mkdirSync(path.join(dir, "renders"), { recursive: true });
const mp4 = path.join("renders", `${name}.mp4`);
run("render (about twice the video's length)", "node", [cli, "render", "--output", mp4.replace(/\\/g, "/"), "--quality", "standard"], dir);
const loud = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", mp4, "-vn", "-af", "loudnorm=print_format=summary", "-f", "null", "-"], { cwd: dir, encoding: "utf8" });
const lufs = /Input Integrated:\s+(-?[\d.]+)/.exec(loud.stderr || "")?.[1];
console.log(run("upload sheet", "node", ["pipeline/upload-sheet.mjs", dir]).trim());
console.log(`\nRendered ${path.join(dir, mp4)}\nMeasured loudness: ${lufs ?? "unknown"} LUFS (aim for about -16 to -14). Measured, not heard.`);
