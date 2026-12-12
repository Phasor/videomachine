// Your own recordings, or audio from any other tool: put one file per line at
// <video>/recordings/<line id>.(wav|mp3|m4a) and run with --provider files.
import fs from "node:fs";
import path from "node:path";

export async function synth({ id, out, dir, run }) {
  const src = ["wav", "mp3", "m4a"].map((e) => path.join(dir, "recordings", `${id}.${e}`)).find((p) => fs.existsSync(p));
  if (!src) throw new Error(`no recording for ${id} in ${path.join(dir, "recordings")}`);
  run("ffmpeg", ["-y", "-loglevel", "error", "-i", `"${src}"`, "-ar", "44100", "-ac", "1", `"${out}"`]);
  return {};
}
