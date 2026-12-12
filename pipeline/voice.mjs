// Narration step. Reads <video>/script.json, asks a voice provider for one audio file per line,
// and writes <video>/narration.json. The build reads only narration.json, so any provider works.
//
// Usage: node pipeline/voice.mjs videos/<name> [--provider kokoro|elevenlabs|heygen|files] [--voice <id>] [--only l3,l4]
//
// narration.json:
//   { provider, voice, lines: [{ id, path, duration_s, words: [{ text, start, end }] }], music: { path, duration_s, volume } | null }
//
// A provider is a file in pipeline/voices/ exporting:
//   async function synth({ id, text, out, voice, dir }) -> { words? }
// It writes the audio to `out` (a .wav path). If it returns no word timings, they are
// measured from the audio with the local transcriber (npx hyperframes transcribe).
import fs from "node:fs";
import os from "node:os";
// Keys live in the repo's .env (never committed). Load them unless already set in the environment.
{
  const f = new URL("../.env", import.meta.url);
  if (fs.existsSync(f)) for (const l of fs.readFileSync(f, "utf8").split(/\r?\n/)) {
    const m = l.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)$/);
    if (m && m[2] && !process.env[m[1]]) process.env[m[1]] = m[2].trim().replace(/^["']|["']$/g, "");
  }
}
import path from "node:path";
import { spawnSync } from "node:child_process";
import { pathToFileURL, fileURLToPath } from "node:url";
import { spoken } from "./lib/timing.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const flag = (n) => { const i = args.indexOf("--" + n); return i >= 0 ? args[i + 1] : undefined; };
const dir = path.resolve(args.find((a, i) => !a.startsWith("--") && !(i > 0 && args[i - 1].startsWith("--"))) || ".");
const script = JSON.parse(fs.readFileSync(path.join(dir, "script.json"), "utf8"));
const provider = flag("provider") || script.voice?.provider || "kokoro";
const voice = flag("voice") || script.voice?.id;
const only = flag("only")?.split(",");

export function run(cmd, cmdArgs, opts = {}) {
  const r = spawnSync(cmd, cmdArgs, { encoding: "utf8", shell: process.platform === "win32", ...opts });
  if (r.status !== 0) throw new Error(`${cmd} failed: ${(r.stderr || r.stdout || "").trim().slice(-600)}`);
  return r.stdout;
}
const duration = (file) => Number(run("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", `"${file}"`]).trim());

function transcribe(file) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "narr-"));
  const copy = path.join(tmp, "a.wav");
  fs.copyFileSync(file, copy);
  run("npx", ["--yes", "hyperframes", "transcribe", `"${copy}"`, "--dir", `"${tmp}"`, "--json"], { cwd: dir });
  const t = JSON.parse(fs.readFileSync(path.join(tmp, "transcript.json"), "utf8"));
  fs.rmSync(tmp, { recursive: true, force: true });
  return (Array.isArray(t) ? t : t.words || []).map((w) => ({ text: w.text, start: w.start, end: w.end }));
}

const outFile = path.join(dir, "narration.json");
const prev = fs.existsSync(outFile) ? JSON.parse(fs.readFileSync(outFile, "utf8")) : { lines: [], music: null };
const adapter = await import(pathToFileURL(path.join(here, "voices", provider + ".mjs")).href);
fs.mkdirSync(path.join(dir, "assets", "voice"), { recursive: true });

const lines = [];
for (const l of script.lines) {
  const old = prev.lines.find((x) => x.id === l.id);
  if (only && !only.includes(l.id) && old) { lines.push(old); continue; }
  const rel = `assets/voice/${l.id}.wav`;
  const out = path.join(dir, rel);
  const res = (await adapter.synth({ id: l.id, text: spoken(l.text), out, voice, dir, run })) || {};
  const words = res.words?.length ? res.words : transcribe(out);
  const d = duration(out);
  lines.push({ id: l.id, path: rel, duration_s: Math.round(d * 1000) / 1000, words });
  console.log(`  ${l.id}: ${d.toFixed(2)}s, ${words.length} words`);
}

// Music is just a file: set "music": { "file": "assets/bgm/track.mp3", "volume": 0.14 } in script.json.
let music = null;
const m = script.music;
if (m && typeof m === "object" && m.file && fs.existsSync(path.join(dir, m.file)))
  music = { path: m.file, duration_s: Math.round(duration(path.join(dir, m.file)) * 1000) / 1000, volume: m.volume ?? 0.14 };

fs.writeFileSync(outFile, JSON.stringify({ provider, voice: voice ?? null, lines, music }, null, 2));
console.log(`narration.json written · ${provider} · ${lines.reduce((a, b) => a + b.duration_s, 0).toFixed(1)}s of speech${music ? " · music " + music.path : ""}`);
