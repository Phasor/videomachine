// Shared look and scaffolding for every video: palette, scene wrapper, captions and the root file.
import { r3 } from "./timing.mjs";

export const INK = "#151515", GROUND = "#EDEAF7", ROAD = "#D6D1E6", YELLOW = "#FFE14A", BLUE = "#5B7FE8";

// Base styles for a scene; p is the scene's id, used as a prefix so class names stay unique.
export const css = (p, bg = GROUND) => `
    #root { position: absolute; inset: 0; overflow: hidden; background: ${bg}; font-family: "Montserrat", sans-serif; }
    .${p}-svg { position: absolute; left: 0; top: 0; width: 1920px; height: 1080px; overflow: visible; --sw: 5px; --ink: ${INK}; }
    .${p}-ln { stroke: var(--ink); stroke-width: var(--sw); vector-effect: non-scaling-stroke; stroke-linejoin: round; stroke-linecap: round; }
    .${p}-ln2 { stroke: var(--ink); stroke-width: calc(var(--sw) * 0.7); vector-effect: non-scaling-stroke; stroke-linejoin: round; stroke-linecap: round; }
    .${p}-t { font-family: "Montserrat", sans-serif; font-weight: 900; fill: ${INK}; }
    .${p}-h { position: absolute; font-weight: 900; color: ${INK}; line-height: 1; white-space: nowrap; }`;

// A hard outline for HTML text (paint-order is not honoured there).
export const ring = (px, c = INK) => Array.from({ length: 24 }, (_, k) => `${r3(Math.cos((k / 24) * 2 * Math.PI) * px)}px ${r3(Math.sin((k / 24) * 2 * Math.PI) * px)}px 0 ${c}`).join(", ");

// Wraps a scene's style, markup and timeline code as a HyperFrames sub-composition.
// Inside js: tl (the paused timeline), cam(cx, cy, scale) and wordsIn(selector, at) are available.
export const sceneFile = (id, style, body, js) => `<template>
  <style>${style}
  </style>
  <div id="root" data-composition-id="${id}" data-width="1920" data-height="1080">
${body}
  </div>
  <script>
    (function () {
      const tl = gsap.timeline({ paused: true });
      const cam = (cx, cy, s, sx = 960, sy = 500) => ({ x: sx - cx * s, y: sy - cy * s, scale: s });
      const wordsIn = (sel, at, gap = 0.08) =>
        tl.fromTo(sel, { opacity: 0, filter: "blur(8px)" }, { opacity: 1, filter: "blur(0px)", duration: 0.16, stagger: gap, ease: "power2.out" }, at);
${js}
      window.__timelines["${id}"] = tl;
    })();
  </script>
</template>
`;

// ---------- captions: 2-4 words at a time, the spoken word highlighted ----------
export function captions({ script, lines, TOTAL }) {
  const groups = [];
  for (const l of script.lines) {
    let cur = [];
    const flush = () => { if (cur.length) groups.push(cur); cur = []; };
    for (const t of lines[l.id].toks) {
      cur.push(t);
      if (/[.?!:,]$/.test(t.show) || cur.length === 4) flush();
    }
    flush();
  }
  // no one-word orphans: join a lone word to the group before it when they are close
  for (let i = groups.length - 1; i > 0; i--)
    if (groups[i].length === 1 && groups[i - 1].length < 4 && groups[i][0].start - groups[i - 1].at(-1).end < 0.3 && !/[.?!]$/.test(groups[i - 1].at(-1).show))
      groups.splice(i - 1, 2, [...groups[i - 1], ...groups[i]]);
  let html = "", js = "";
  groups.forEach((g, gi) => {
    const start = Math.max(0.1, g[0].start - 0.06);
    const next = groups[gi + 1] ? groups[gi + 1][0].start - 0.06 : TOTAL;
    const end = Math.min(next, g.at(-1).end + 0.35);
    const words = g.map((t, wi) => `<span id="cap-${gi}-${wi}" class="cap-w">${t.show.toUpperCase().replace(/&/g, "&amp;").replace(/</g, "&lt;")}</span>`).join(" ");
    html += `    <div id="cap-${gi}" class="clip cap-g" data-start="${r3(start)}" data-duration="${r3(end - start)}" data-track-index="0">${words}</div>\n`;
    g.forEach((t, wi) => {
      const off = wi + 1 < g.length ? g[wi + 1].start : end;
      js += `      hl("#cap-${gi}-${wi}", ${r3(t.start)}, ${r3(off)});\n`;
    });
  });
  return `<template>
  <style>
    #root { position: absolute; inset: 0; font-family: "Montserrat", sans-serif; }
    .cap-g { position: absolute; left: 0; width: 1920px; bottom: 84px; text-align: center; font-size: 66px; font-weight: 900; line-height: 1.25; color: #FFFFFF; overflow: visible; white-space: nowrap; }
    .cap-w { display: inline-block; padding: 0 14px; border-radius: 16px; text-shadow: ${ring(5)}, 0 6px 0 ${INK}; background-color: rgba(255, 225, 74, 0); }
  </style>
  <div id="root" data-composition-id="captions" data-width="1920" data-height="1080">
${html}  </div>
  <script>
    (function () {
      const tl = gsap.timeline({ paused: true });
      const hl = (sel, on, off) => {
        tl.set(sel, { backgroundColor: "rgba(255, 225, 74, 1)" }, on);
        tl.set(sel, { backgroundColor: "rgba(255, 225, 74, 0)" }, off);
      };
${js}      window.__timelines["captions"] = tl;
    })();
  </script>
</template>
`;
}

// ---------- root ----------
export function index({ script, lines, music, TOTAL, scenes }) {
  const host = (id, start, dur, kind, track, z) =>
    `      <div id="${id}" data-composition-id="${id}" data-composition-src="compositions/${id}.html" data-start="${start}" data-duration="${dur}" data-track-index="${track}" data-track-kind="${kind}" data-width="1920" data-height="1080" style="z-index: ${z}"></div>`;
  const voices = script.lines
    .map((l) => `      <audio id="vo-${l.id}" src="${lines[l.id].path}" data-start="${lines[l.id].start}" data-duration="${lines[l.id].dur}" data-track-index="3" data-volume="1"></audio>`)
    .join("\n");
  let bed = "";
  if (music && music.path) {
    const len = music.duration_s || TOTAL, src = music.path.replace(/\\/g, "/");
    const vol = music.volume ?? 0.14;
    const over = 1.5;
    for (let s = 0, k = 0; s < TOTAL - 0.5; s += len - over, k++) {
      const d = r3(Math.min(len, TOTAL - s));
      const last = s + len >= TOTAL;
      bed += `      <audio id="bgm-${k}" src="${src}" data-start="${r3(s)}" data-duration="${d}" data-track-index="${4 + (k % 2)}" data-volume="${vol}" data-fade-in="${k === 0 ? 0.4 : over}" data-fade-out="${last ? 2 : over}"></audio>\n`;
    }
  }
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=1920, height=1080" />
    <script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
    <style>
      * { margin: 0; padding: 0; box-sizing: border-box; }
      html, body { margin: 0; width: 1920px; height: 1080px; overflow: hidden; background: ${GROUND}; }
      #root { position: relative; width: 1920px; height: 1080px; overflow: hidden; font-family: "Montserrat", sans-serif; }
    </style>
  </head>
  <body>
    <!-- Generated by pipeline/build.mjs from script.json, data.json, narration.json and scenes.mjs. -->
    <div id="root" data-composition-id="main" data-start="0" data-duration="${TOTAL}" data-width="1920" data-height="1080">
${scenes.map((s, i) => host(s.id, s.start, s.dur, "graphics", 1, i + 1)).join("\n")}
${host("captions", 0, TOTAL, "captions", 2, 10)}
${voices}
${bed}    </div>
    <script>
      window.__timelines = window.__timelines || {};
      window.__timelines["main"] = gsap.timeline({ paused: true });
    </script>
  </body>
</html>
`;
}
