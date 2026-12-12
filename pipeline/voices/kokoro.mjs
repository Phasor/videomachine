// Free local voice (Kokoro, via the HyperFrames CLI). Needs: python -m pip install kokoro-onnx soundfile
// Voices: npx hyperframes tts --list   (bm_george and bf_emma are British)
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

export async function synth({ text, out, voice, dir, run }) {
  const tmp = path.join(os.tmpdir(), `kokoro-${process.pid}-${path.basename(out)}.txt`);
  fs.writeFileSync(tmp, text);
  run("npx", ["--yes", "hyperframes", "tts", "--text-file", `"${tmp}"`, "-o", `"${out}"`, "--voice", voice || "bm_george", "--json"], { cwd: dir });
  fs.rmSync(tmp, { force: true });
  return {}; // no word timings: voice.mjs measures them from the audio
}
