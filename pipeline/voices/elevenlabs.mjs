// ElevenLabs. Needs ELEVENLABS_API_KEY in the environment and a voice id in script.json ("voice": { "provider": "elevenlabs", "id": "<voice id>" }).
// Run 2026-12-12 with the premade voices George and Daniel: audio and word timings both work. Library ("professional") voices need a paid ElevenLabs plan.
import fs from "node:fs";

export async function synth({ text, out, voice, run }) {
  const key = process.env.ELEVENLABS_API_KEY;
  if (!key) throw new Error("ELEVENLABS_API_KEY is not set");
  if (!voice) throw new Error("elevenlabs needs a voice id");
  const r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voice}/with-timestamps`, {
    method: "POST",
    headers: { "xi-api-key": key, "Content-Type": "application/json" },
    body: JSON.stringify({ text, model_id: process.env.ELEVENLABS_MODEL || "eleven_turbo_v2_5" }),
  });
  if (!r.ok) throw new Error(`elevenlabs ${r.status}: ${(await r.text()).slice(0, 300)}`);
  const j = await r.json();
  const mp3 = out.replace(/\.wav$/, ".mp3");
  fs.writeFileSync(mp3, Buffer.from(j.audio_base64, "base64"));
  run("ffmpeg", ["-y", "-loglevel", "error", "-i", `"${mp3}"`, "-ar", "44100", "-ac", "1", `"${out}"`]);
  fs.rmSync(mp3, { force: true });

  // Character timings -> word timings.
  const a = j.alignment;
  const words = [];
  if (a?.characters) {
    let cur = null;
    a.characters.forEach((ch, i) => {
      if (/\s/.test(ch)) { if (cur) words.push(cur); cur = null; return; }
      if (!cur) cur = { text: "", start: a.character_start_times_seconds[i], end: 0 };
      cur.text += ch;
      cur.end = a.character_end_times_seconds[i];
    });
    if (cur) words.push(cur);
  }
  return { words };
}
