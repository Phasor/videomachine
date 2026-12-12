// HeyGen voices, through the helper that ships with the HyperFrames media-use skill.
// Needs `npx hyperframes auth login` on an account with a HyperFrames plan (the Free plan refused it on 2026-12-12),
// or HEYGEN_API_KEY for API billing. List voices: node ~/.claude/skills/media-use/audio/scripts/heygen-tts.mjs --list
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

export async function synth({ text, out, voice, run }) {
  const helper = path.join(os.homedir(), ".claude", "skills", "media-use", "audio", "scripts", "heygen-tts.mjs");
  if (!fs.existsSync(helper)) throw new Error("HyperFrames media-use skill not installed: npx hyperframes skills update");
  const wordsFile = out.replace(/\.wav$/, ".words.json");
  const a = ["-o", `"${out}"`, "--words", `"${wordsFile}"`];
  if (voice) a.push("--voice", voice);
  run("node", [`"${helper}"`, ...a, "--", `"${text.replace(/"/g, "'")}"`]);
  const words = JSON.parse(fs.readFileSync(wordsFile, "utf8")).map((w) => ({ text: w.text, start: w.start, end: w.end }));
  fs.rmSync(wordsFile, { force: true });
  return { words };
}
