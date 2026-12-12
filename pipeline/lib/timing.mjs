// Narration timing: turns script.json + narration.json into a timeline with word-level cues.
export const FPS = 30;
export const fr = (t) => Math.round(t * FPS) / FPS;
export const r3 = (t) => Math.round(t * 1000) / 1000;
export const norm = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, "");

// "{shown|spoken}" shows the first part in captions and speaks the second.
export const spoken = (text) => text.replace(/\{([^|}]*)\|([^}]*)\}/g, "$2");

export function tokens(text) {
  const out = [];
  const re = /\{([^|}]*)\|([^}]*)\}(\S*)|(\S+)/g;
  let m;
  while ((m = re.exec(text))) {
    if (m[4] !== undefined) out.push({ show: m[4], say: m[4] });
    else out.push({ show: m[1] + m[3], say: m[2] });
  }
  return out;
}

// Give every shown token a start and end from the transcript's word times:
// matching words anchor it, and tokens between anchors share the gap by spoken length.
export function align(toks, words) {
  const a = toks.map((t) => norm(t.show));
  const b = words.map((w) => norm(w.text));
  const n = a.length, m = b.length;
  const dp = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--)
    for (let j = m - 1; j >= 0; j--)
      dp[i][j] = a[i] && a[i] === b[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
  const match = new Array(n).fill(-1);
  for (let i = 0, j = 0; i < n && j < m; ) {
    if (a[i] && a[i] === b[j]) { match[i] = j; i++; j++; }
    else if (dp[i + 1][j] >= dp[i][j + 1]) i++;
    else j++;
  }
  const res = toks.map((t, i) => (match[i] >= 0 ? { ...t, start: words[match[i]].start, end: words[match[i]].end } : { ...t }));
  for (let i = 0; i < n; ) {
    if (res[i].start !== undefined) { i++; continue; }
    let j = i;
    while (j < n && res[j].start === undefined) j++;
    const t0 = i > 0 ? res[i - 1].end : words[0].start;
    const t1 = j < n ? res[j].start : words[m - 1].end;
    const w = res.slice(i, j).map((t) => Math.max(1, norm(t.say).length));
    const total = w.reduce((x, y) => x + y, 0);
    let acc = t0;
    for (let k = i; k < j; k++) {
      res[k].start = acc;
      acc += ((t1 - t0) * w[k - i]) / total;
      res[k].end = acc;
    }
    i = j;
  }
  return res;
}

// Lines play back to back, each followed by its pause (seconds; default 0.4).
export function timeline(script, narration, pauses = {}, lead = 0.6) {
  const lines = {};
  let clock = lead;
  for (const l of script.lines) {
    const v = narration.lines.find((x) => x.id === l.id);
    if (!v) throw new Error("no audio for line " + l.id + ": run pipeline/voice.mjs first");
    const toks = align(tokens(l.text), v.words).map((t) => ({ ...t, start: r3(clock + t.start), end: r3(clock + t.end) }));
    lines[l.id] = { id: l.id, start: r3(clock), dur: v.duration_s, end: r3(clock + v.duration_s), path: v.path.replace(/\\/g, "/"), toks };
    clock += v.duration_s + (pauses[l.id] ?? 0.4);
  }
  const TOTAL = r3(fr(clock));
  const Ls = (id) => lines[id].start;
  // Time a shown word starts: cue("l2", "£273") is the first token of l2 that begins that way.
  const cue = (id, prefix, nth = 0) => {
    const p = norm(prefix);
    const hits = lines[id].toks.filter((t) => norm(t.show).startsWith(p));
    if (!hits[nth]) throw new Error(`cue not found: ${id} "${prefix}"`);
    return hits[nth].start;
  };
  return { lines, TOTAL, L: Ls, cue };
}
