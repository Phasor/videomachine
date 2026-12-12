// The scenes of this film: "The middle pension in Britain is £86,800".
// Called by: node pipeline/build.mjs videos/pension-neighbours
import { INK, GROUND, ROAD, YELLOW, css, sceneFile } from "../../pipeline/lib/kit.mjs";
import { r3, fr } from "../../pipeline/lib/timing.mjs";
import { character, neighbourHer } from "../../pipeline/lib/character.mjs";

// Seconds of silence after a line (default 0.4): room for a move to finish before the next idea.
export const pauses = { l1: 0.5, l5: 0.8, l11: 0.7, l14: 0.6, l18: 0.8, l23: 0.7, l26: 0.6, l29: 0.8, l35: 0.8, l37: 0.6, l38: 3.2 };

const SP = "#9DB7F5";      // State Pension blocks
const HIM = "#5B7FE8", HER = "#E8785B";
const PALE = "#C9D6F7", GREY = "#DCD9E6";

export default function scenes({ data, L, cue, TOTAL }) {
  const gbp = (n) => "£" + Math.round(n).toLocaleString("en-GB");
  const P = data.pension, S1 = data.standards.one, S2 = data.standards.two, DV = data.derived;
  const spYear = data.statePension.annualDerived;

  // when a shown word is spoken; falls back to a little after the line starts if the word is not found
  const q = (id, word, fb = 0.4) => { try { return cue(id, word); } catch { return L(id) + fb; } };

  const starts = { s1: 0, s2: L("l6"), s3: L("l12"), s4: L("l19"), s5: L("l24"), s6: L("l30"), s7: L("l36") };
  const ids = Object.keys(starts);
  const T = {}; ids.forEach((id, i) => (T[id] = i === 0 ? 0 : r3(fr(starts[id] - 0.2))));
  const D = {}; ids.forEach((id, i) => (D[id] = r3((i + 1 < ids.length ? T[ids[i + 1]] : TOTAL) - T[id])));
  const loc = (s, t) => r3(Math.max(0, t - T[s]));

  // ---------- shared drawing ----------
  const PRE = `
        const show = (s, t, d = 0.3) => tl.to(s, { opacity: 1, duration: d, ease: "power2.out" }, t);
        const hide = (s, t, d = 0.25) => tl.to(s, { opacity: 0, duration: d, ease: "power2.in" }, t);
        const pop = (s, t) => { tl.to(s, { opacity: 1, duration: 0.2, ease: "power2.out" }, t); tl.fromTo(s, { scale: 0.7 }, { scale: 1, duration: 0.42, ease: "back.out(2)" }, t); };
        const grow = (s, t, d = 0.7) => { tl.set(s, { opacity: 1 }, t); tl.fromTo(s, { scaleY: 0, transformOrigin: "50% 100%" }, { scaleY: 1, duration: d, ease: "power3.out" }, t); };`;

  const person = (id, x, y, k, fill, cls = "") =>
    `<g id="${id}" class="${cls}"><circle cx="${r3(x)}" cy="${r3(y - 21 * k)}" r="${r3(5.5 * k)}" fill="${fill}" stroke="${INK}" stroke-width="2"/><rect x="${r3(x - 6.5 * k)}" y="${r3(y - 15 * k)}" width="${r3(13 * k)}" height="${r3(15 * k)}" rx="${r3(6 * k)}" fill="${fill}" stroke="${INK}" stroke-width="2"/></g>`;
  const ROWX = (i) => r3(111 + i * 17.15);
  const row = (p, y, k = 1.15) => Array.from({ length: 100 }, (_, i) => person(`${p}-p${i}`, ROWX(i), y, k, i === 50 ? YELLOW : PALE, i < 21 ? `${p}-none ${p}-fig` : `${p}-fig`)).join("");

  const text = (p, id, x, y, size, str, anchor = "middle", extra = "") =>
    `<text id="${id}" class="${p}-t" x="${x}" y="${y}" font-size="${size}" text-anchor="${anchor}" ${extra}>${str}</text>`;

  const houseSymbol = (p) => `
        <symbol id="${p}-house" viewBox="0 0 120 120" overflow="visible">
          <rect stroke="${INK}" stroke-width="1.6" stroke-linejoin="round" x="80" y="20" width="14" height="30" fill="var(--roof)" />
          <rect stroke="${INK}" stroke-width="1.6" stroke-linejoin="round" x="18" y="56" width="84" height="54" fill="var(--wall)" />
          <polygon stroke="${INK}" stroke-width="1.6" stroke-linejoin="round" points="8,58 60,14 112,58" fill="var(--roof)" />
          <rect stroke="${INK}" stroke-width="1.2" stroke-linejoin="round" x="51" y="78" width="18" height="32" fill="var(--door)" />
          <rect stroke="${INK}" stroke-width="1.2" stroke-linejoin="round" x="27" y="68" width="16" height="16" fill="#DDF1F8" />
          <rect stroke="${INK}" stroke-width="1.2" stroke-linejoin="round" x="77" y="68" width="16" height="16" fill="#DDF1F8" />
        </symbol>`;
  const house = (p, x, y, size, wall, roof, door) => `<use href="#${p}-house" x="${x}" y="${y}" width="${size}" height="${size}" style="--wall:${wall};--roof:${roof};--door:${door}" />`;
  const ground = (y = 860) => `<rect x="0" y="${y}" width="1920" height="${1080 - y}" fill="${ROAD}" /><line x1="0" x2="1920" y1="${y}" y2="${y}" stroke="${INK}" stroke-width="5" />`;

  // A money ladder: pounds a year up the page.
  const ladder = (p, { x0, x1, base = 860, k, rungs }) => {
    const yv = (v) => r3(base - v * k);
    const lines = rungs.map((r, i) => `<g id="${p}-rung${i}" opacity="0"><line x1="${x0 + 20}" x2="${x1}" y1="${yv(r.v)}" y2="${yv(r.v)}" stroke="${INK}" stroke-width="5" stroke-dasharray="4 16" stroke-linecap="round" />` +
      text(p, `${p}-rl${i}`, x1, yv(r.v) - 16, 38, `${r.name} ${gbp(r.v)}`, "end") + `</g>`).join("");
    const axis = `<g id="${p}-axis" opacity="0"><line x1="${x0}" x2="${x0}" y1="${base}" y2="150" stroke="${INK}" stroke-width="5" stroke-linecap="round" /><line x1="${x0}" x2="${x1}" y1="${base}" y2="${base}" stroke="${INK}" stroke-width="5" stroke-linecap="round" /></g>`;
    return { yv, svg: axis + lines };
  };
  const block = (id, x, w, yTop, yBottom, fill) => `<rect id="${id}" x="${x}" y="${r3(yTop)}" width="${w}" height="${r3(yBottom - yTop)}" fill="${fill}" stroke="${INK}" stroke-width="5" stroke-linejoin="round" opacity="0" />`;

  const base = (p) => css(p) + `
      .${p}-h { opacity: 0; }
      .${p}-box { background: ${YELLOW}; border: 6px solid ${INK}; border-radius: 22px; padding: 10px 30px; display: inline-block; }
      .${p}-card { background: #FFFFFF; border: 6px solid ${INK}; border-radius: 26px; }
      .${p}-sm { font-weight: 700; color: #4A4860; }`;
  const svgOpen = (p) => `    <svg id="${p}-svg" class="${p}-svg" viewBox="0 0 1920 1080" width="1920" height="1080">`;

  // ---------- scene 1: the hook ----------
  function s1() {
    const p = "s1";
    const C = {
      num: loc(p, q("l1", "£86", 0.05)), l2: loc(p, L("l2")), middle: loc(p, q("l2", "middle")), age: loc(p, q("l2", "55")),
      l3: loc(p, L("l3")), week: loc(p, q("l3", "£125")), l4: loc(p, L("l4")), two: loc(p, q("l4", "two")),
      l5: loc(p, L("l5")), afford: loc(p, q("l5", "afford")), maths: loc(p, q("l5", "maths")),
    };
    const card = (id, x, fill) => `<g id="${id}" opacity="0"><rect x="${x}" y="300" width="360" height="430" rx="30" fill="#FFFFFF" stroke="${INK}" stroke-width="6" />${person(id + "-f", x + 180, 640, 9.5, fill)}${text(p, id + "-q", x + 180, 600, 150, "?", "middle", 'fill="#FFFFFF" stroke="' + INK + '" stroke-width="5" paint-order="stroke"')}</g>`;
    const style = base(p) + `
      #s1-num { left: 0; width: 1920px; top: 330px; text-align: center; font-size: 250px; letter-spacing: -0.02em; }
      #s1-age { left: 0; width: 1920px; top: 330px; text-align: center; font-size: 56px; }
      #s1-week { left: 0; width: 1920px; top: 345px; text-align: center; font-size: 150px; }
      #s1-weeksub { left: 0; width: 1920px; top: 560px; text-align: center; font-size: 40px; }
      #s1-two { left: 0; width: 1920px; top: 150px; text-align: center; font-size: 84px; }
      #s1-ask { left: 0; width: 1920px; top: 150px; text-align: center; font-size: 84px; }
      #s1-maths { left: 760px; top: 600px; font-size: 92px; }`;
    const body = `${svgOpen(p)}
        <g id="s1-rowg" opacity="0">
          <circle cx="${ROWX(50)}" cy="762" r="34" fill="${YELLOW}" stroke="${INK}" stroke-width="4" />
          ${row(p, 780, 1.15)}
          <path d="M${ROWX(50)} 690 v24 m-10 -12 l10 14 l10 -14" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" />
          ${text(p, "s1-mid", ROWX(50), 676, 40, "THE MIDDLE")}
        </g>
        ${card("s1-cm", 420, HIM)}${card("s1-cw", 1140, HER)}
        <g id="s1-guy" opacity="0">${character({ id: "s1n", view: "bust", pose: "think", face: "thinking", x: 320, y: 420, scale: 1.0 })}</g>
      </svg>
      <div id="s1-num" class="s1-h">${gbp(P.medianAll)}</div>
      <div id="s1-age" class="s1-h">THE PERSON IN THE MIDDLE, AGED 55 TO 64</div>
      <div id="s1-week" class="s1-h"><span class="s1-box">≈ ${gbp(DV.middleWeekly)} A WEEK</span></div>
      <div id="s1-weeksub" class="s1-h s1-sm">as a guaranteed income for life (illustration)</div>
      <div id="s1-two" class="s1-h">TWO VERY DIFFERENT PEOPLE</div>
      <div id="s1-ask" class="s1-h">WHAT CAN EACH <span class="s1-box">AFFORD?</span></div>
      <div id="s1-maths" class="s1-h">LET'S DO<br/>THE MATHS</div>`;
    const js = `${PRE}
        const C = ${JSON.stringify(C)};
        pop("#s1-num", C.num);
        tl.to("#s1-num", { y: -250, scale: 0.5, duration: 0.6, ease: "power3.inOut" }, C.l2 - 0.1);
        show("#s1-age", C.l2 + 0.35);
        show("#s1-rowg", C.middle - 0.5, 0.5);
        tl.fromTo(".s1-fig", { y: 14 }, { y: 0, duration: 0.3, stagger: 0.006, ease: "power2.out" }, C.middle - 0.5);
        hide("#s1-age", C.l3 - 0.15);
        pop("#s1-week", C.week - 0.25);
        show("#s1-weeksub", C.week + 0.3);
        hide("#s1-week, #s1-weeksub, #s1-rowg, #s1-num", C.l4 - 0.1);
        show("#s1-two", C.l4 + 0.15);
        pop("#s1-cm", C.two - 0.1); pop("#s1-cw", C.two + 0.12);
        hide("#s1-two", C.l5 - 0.1);
        show("#s1-ask", C.l5 + 0.1);
        tl.to("#s1-cm", { x: -330, duration: 0.6, ease: "power3.inOut" }, C.maths - 0.9);
        tl.to("#s1-cw", { x: 330, duration: 0.6, ease: "power3.inOut" }, C.maths - 0.9);
        hide("#s1-cm, #s1-cw", C.maths - 0.5, 0.35);
        show("#s1-guy", C.maths - 0.45, 0.35);
        tl.fromTo("#s1-guy", { y: 40 }, { y: 0, duration: 0.45, ease: "power3.out" }, C.maths - 0.45);
        pop("#s1-maths", C.maths - 0.15);`;
    return sceneFile(p, style, body, js);
  }

  // ---------- scene 2: the line-up ----------
  function s2() {
    const p = "s2", Y = 600, MX = ROWX(50);
    const C = {
      hundred: loc(p, q("l6", "100")), l7: loc(p, L("l7")), small: loc(p, q("l7", "smallest")), l8: loc(p, L("l8")), n21: loc(p, q("l8", "21")),
      l9: loc(p, L("l9")), mid: loc(p, q("l9", "middle")), n86: loc(p, q("l9", "£86")), l10: loc(p, L("l10")), big: loc(p, q("l10", "few")), drag: loc(p, q("l10", "drag")),
      l11: loc(p, L("l11")), every: loc(p, q("l11", "every")), D: D.s2,
    };
    const stacks = [96, 97, 98, 99].map((i, k) => `<rect id="s2-st${k}" x="${ROWX(i) - 6}" y="${Y - 40 - [110, 170, 250, 350][k]}" width="12" height="${[110, 170, 250, 350][k]}" fill="${YELLOW}" stroke="${INK}" stroke-width="2" opacity="0" />`).join("");
    const marker = (id, x, label, fill, extra = "") => `<g id="${id}" opacity="0"><path d="M${x} ${Y + 22} l-16 30 h32 z" fill="${fill}" stroke="${INK}" stroke-width="4" stroke-linejoin="round" />${text(p, id + "-t", x, Y + 96, 34, label, "middle", extra)}</g>`;
    const style = base(p) + `
      #s2-title { left: 0; width: 1920px; top: 70px; text-align: center; font-size: 68px; }
      #s2-note { left: 260px; width: 1400px; top: 150px; text-align: center; font-size: 46px; line-height: 1.25; padding: 26px 30px; white-space: normal; }`;
    const body = `${svgOpen(p)}
        <g id="s2-cam">
          <circle id="s2-halo" cx="${MX}" cy="${Y - 16}" r="30" fill="${YELLOW}" stroke="${INK}" stroke-width="3" opacity="0" />
          ${row(p, Y)}
          ${stacks}
          <g id="s2-arrow" opacity="0"><path d="M111 ${Y + 46} H1800 m-22 -14 l24 14 l-24 14" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" />
            ${text(p, "s2-sm", 111, Y + 100, 34, "SMALLEST PENSION", "start")}${text(p, "s2-bg", 1809, Y + 100, 34, "BIGGEST", "end")}</g>
          <g id="s2-none" opacity="0"><path d="M${ROWX(0) - 8} ${Y - 62} v-16 H${ROWX(20) + 8} v16" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" />
            ${text(p, "s2-nl", ROWX(0) - 8, Y - 100, 50, P.noPrivatePensionPer100 + " HAVE NO PRIVATE PENSION", "start")}</g>
          <g id="s2-tag" opacity="0">${text(p, "s2-tagt", MX, Y - 70, 34, gbp(P.medianAll))}${text(p, "s2-tags", MX, Y - 104, 15, "THE PERSON IN THE MIDDLE")}</g>
          ${marker("s2-mm", MX, "MIDDLE", YELLOW)}${marker("s2-av", MX, "AVERAGE", "#FFFFFF", 'opacity="0"')}
        </g>
      </svg>
      <div id="s2-title" class="s2-h">100 PEOPLE, NEARLY AT RETIREMENT</div>
      <div id="s2-note" class="s2-h s2-card">COUNTS <span class="s2-box" style="padding:2px 16px">EVERY KIND</span> OF PENSION, INCLUDING FINAL SALARY SCHEMES VALUED AS A POT</div>`;
    const js = `${PRE}
        const C = ${JSON.stringify(C)};
        gsap.set("#s2-cam", { svgOrigin: "0 0" });
        tl.fromTo(".s2-fig", { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.3, stagger: 0.012, ease: "power2.out" }, Math.max(0.05, C.hundred - 0.5));
        show("#s2-title", Math.max(0.1, C.hundred - 0.3));
        show("#s2-arrow", C.small - 0.3, 0.5);
        tl.to(".s2-none > *", { fill: "${GREY}", duration: 0.3, stagger: 0.01, ease: "power1.out" }, C.n21 - 0.2);
        show("#s2-none", C.n21 - 0.1);
        hide("#s2-title, #s2-none", C.l9 - 0.1);
        tl.to("#s2-cam", { ...cam(${MX}, ${Y - 40}, 2.5, 960, 470), duration: 1.3, ease: "power3.inOut", force3D: false }, C.l9);
        show("#s2-halo", C.mid - 0.2);
        show("#s2-tag", C.n86 - 0.2);
        tl.to("#s2-cam", { ...cam(960, 540, 1, 960, 540), duration: 1.1, ease: "power3.inOut", force3D: false }, C.l10 - 0.2);
        hide("#s2-tag, #s2-arrow", C.l10 - 0.2);
        show("#s2-mm", C.l10 + 0.5); show("#s2-av", C.drag - 0.4, 0.2); show("#s2-av-t", C.drag + 0.45);
        [0, 1, 2, 3].forEach((k) => grow("#s2-st" + k, C.big - 0.1 + k * 0.12, 0.6));
        tl.to("#s2-av", { x: 360, duration: 1.0, ease: "power2.inOut" }, C.drag - 0.3);
        show("#s2-note", C.every - 0.6, 0.35);
        tl.fromTo("#s2-note", { y: -20 }, { y: 0, duration: 0.4, ease: "power3.out" }, C.every - 0.6);`;
    return sceneFile(p, style, body, js);
  }

  // ---------- scene 3: what a pot buys, and the ladder ----------
  function s3() {
    const p = "s3";
    const lad = ladder(p, { x0: 560, x1: 1790, k: 0.0145, rungs: [{ name: "MINIMUM", v: S1.minimum }, { name: "MODERATE", v: S1.moderate }, { name: "COMFORTABLE", v: S1.comfortable }] });
    const C = {
      guess: loc(p, q("l12", "guess")), comments: loc(p, q("l12", "comments")), l13: loc(p, L("l13")), n100: loc(p, q("l13", "£100")), n7: loc(p, q("l13", "£7")),
      l14: loc(p, L("l14")), n6: loc(p, q("l14", "£6")), n125: loc(p, q("l14", "£125")),
      l15: loc(p, L("l15")), floor: loc(p, q("l15", "floor")), n241: loc(p, q("l15b", "£241", 0.1)), n12: loc(p, q("l15b", "£12")),
      l16: loc(p, L("l16")), ladder: loc(p, q("l16", "ladder")), min: loc(p, q("l17", "Minimum", 0.1)), mod: loc(p, q("l17", "Moderate")), com: loc(p, q("l17", "Comfortable")),
      l18: loc(p, L("l18")), short: loc(p, q("l18", "short")),
    };
    const coins = Array.from({ length: 5 }, (_, k) => `<ellipse cx="880" cy="${672 - k * 26}" rx="74" ry="15" fill="${YELLOW}" stroke="${INK}" stroke-width="4" />`).join("");
    const style = base(p) + `
      #s3-guess { left: 560px; top: 110px; font-size: 104px; }
      #s3-pot, #s3-pot2 { left: 640px; width: 480px; top: 742px; text-align: center; font-size: 70px; }
      #s3-pot2s { left: 640px; width: 480px; top: 822px; text-align: center; font-size: 30px; }
      #s3-inc, #s3-inc2 { left: 1250px; top: 430px; font-size: 124px; }
      #s3-incs { left: 1256px; top: 566px; font-size: 46px; }
      #s3-src { left: 1256px; top: 632px; width: 610px; font-size: 28px; white-space: normal; line-height: 1.25; }
      #s3-week { left: 1250px; top: 728px; font-size: 60px; }
      #s3-ttl { left: 560px; top: 46px; font-size: 54px; }
      #s3-ttls { left: 562px; top: 108px; font-size: 28px; }
      #s3-spw { left: 1000px; top: 704px; font-size: 62px; }
      #s3-spy { left: 1000px; top: 778px; font-size: 44px; }`;
    const body = `${svgOpen(p)}
        <g id="s3-a">
          <g id="s3-jar" opacity="0"><rect x="770" y="420" width="220" height="290" rx="34" fill="#DDF1F8" stroke="${INK}" stroke-width="6" />${coins}
            <rect x="790" y="384" width="180" height="44" rx="12" fill="#B98A62" stroke="${INK}" stroke-width="6" /><path d="M800 470 v150" stroke="#FFFFFF" stroke-width="10" stroke-linecap="round" opacity=".8" /></g>
          <g id="s3-bubble" opacity="0"><path d="M1240 150 h250 a30 30 0 0 1 30 30 v110 a30 30 0 0 1 -30 30 h-150 l-50 46 v-46 h-50 a30 30 0 0 1 -30 -30 v-110 a30 30 0 0 1 30 -30 z" fill="#FFFFFF" stroke="${INK}" stroke-width="6" stroke-linejoin="round" />
            <circle cx="1310" cy="236" r="13" fill="${INK}" /><circle cx="1366" cy="236" r="13" fill="${INK}" /><circle cx="1422" cy="236" r="13" fill="${INK}" /></g>
          <path id="s3-arr" d="M1040 560 H1190 m-26 -18 l30 18 l-30 18" fill="none" stroke="${INK}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" opacity="0" />
        </g>
        <g id="s3-b">${lad.svg}
          ${block("s3-sp", 700, 260, lad.yv(spYear), 860, SP)}
          <g id="s3-spl" opacity="0">${text(p, "s3-spt1", 830, 760, 30, "FULL STATE")}${text(p, "s3-spt2", 830, 796, 30, "PENSION")}</g>
          <g id="s3-gap" opacity="0"><path d="M980 ${lad.yv(S1.minimum) + 2} v${r3(lad.yv(spYear) - lad.yv(S1.minimum) - 4)}" stroke="#D9433B" stroke-width="10" stroke-linecap="round" />
            <rect x="1004" y="${r3(lad.yv(S1.minimum) - 34)}" width="330" height="60" rx="14" fill="#FFFFFF" stroke="${INK}" stroke-width="5" />${text(p, "s3-gapt", 1169, r3(lad.yv(S1.minimum) + 8), 36, "JUST SHORT", "middle", 'fill="#D9433B"')}</g>
        </g>
        <g id="s3-n1">${character({ id: "s3n1", view: "bust", pose: "think", face: "thinking", x: 110, y: 400, scale: 1.0 })}</g>
        <g id="s3-n2" opacity="0">${character({ id: "s3n2", view: "bust", pose: "point", face: "happy", x: 70, y: 430, scale: 0.92 })}</g>
      </svg>
      <div id="s3-guess" class="s3-h">HAVE A <span class="s3-box">GUESS</span></div>
      <div id="s3-pot" class="s3-h">${gbp(data.annuity.pot)}</div>
      <div id="s3-pot2" class="s3-h">${gbp(P.medianAll)}</div>
      <div id="s3-pot2s" class="s3-h s3-sm">THE MIDDLE PENSION</div>
      <div id="s3-inc" class="s3-h">≈ £7,500</div>
      <div id="s3-inc2" class="s3-h">≈ £6,500</div>
      <div id="s3-incs" class="s3-h">A YEAR, FOR LIFE</div>
      <div id="s3-src" class="s3-h s3-sm">${data.annuity.provider} quote, age ${data.annuity.age}, ${data.annuity.asAt}: ${gbp(data.annuity.annual)} a year per ${gbp(data.annuity.pot)}</div>
      <div id="s3-week" class="s3-h"><span class="s3-box">= ${gbp(DV.middleWeekly)} A WEEK</span></div>
      <div id="s3-ttl" class="s3-h">WHAT THREE RETIREMENTS COST A YEAR</div>
      <div id="s3-ttls" class="s3-h s3-sm">one person, not counting rent or a mortgage · Retirement Living Standards, June 2026</div>
      <div id="s3-spw" class="s3-h">£${data.statePension.weekly.toFixed(2)} A WEEK</div>
      <div id="s3-spy" class="s3-h s3-sm">≈ £12,550 a year</div>`;
    const js = `${PRE}
        const C = ${JSON.stringify(C)};
        pop("#s3-guess", C.guess - 0.3);
        show("#s3-jar", 0.2, 0.4);
        pop("#s3-bubble", C.comments - 0.3);
        hide("#s3-guess, #s3-bubble", C.l13 - 0.1);
        pop("#s3-pot", C.n100 - 0.15);
        show("#s3-arr", C.n7 - 0.6);
        pop("#s3-inc", C.n7 - 0.2); show("#s3-incs", C.n7 + 0.3); show("#s3-src", C.n7 + 0.5);
        hide("#s3-pot, #s3-inc", C.l14 - 0.05, 0.2);
        pop("#s3-pot2", C.l14 + 0.2); show("#s3-pot2s", C.l14 + 0.4);
        pop("#s3-inc2", C.n6 - 0.2);
        pop("#s3-week", C.n125 - 0.3);
        hide("#s3-a, #s3-pot2, #s3-pot2s, #s3-inc2, #s3-incs, #s3-src, #s3-week, #s3-n1", C.l15 - 0.15);
        show("#s3-n2", C.l15 + 0.1); show("#s3-axis", C.l15 + 0.1);
        grow("#s3-sp", C.floor - 0.4, 0.8); show("#s3-spl", C.floor + 0.3);
        pop("#s3-spw", C.n241 - 0.1); show("#s3-spy", C.n12 - 0.2);
        show("#s3-ttl", C.ladder - 0.4); show("#s3-ttls", C.ladder + 0.2);
        show("#s3-rung0", C.min - 0.15); show("#s3-rung1", C.mod - 0.15); show("#s3-rung2", C.com - 0.15);
        tl.fromTo("#s3-rung0, #s3-rung1, #s3-rung2", { x: 60 }, { x: 0, duration: 0.4, ease: "power3.out", stagger: 0 }, C.min - 0.15);
        hide("#s3-spw, #s3-spy", C.l18 - 0.1);
        pop("#s3-gap", C.short - 0.5);`;
    return sceneFile(p, style, body, js);
  }

  // ---------- scene 4: the split ----------
  function s4() {
    const p = "s4";
    const X = (i) => 300 + i * 30, YM = 400, YW = 660, MID = 25;
    const rowOf = (pre, y, fill) => Array.from({ length: 50 }, (_, i) => person(`${pre}${i}`, X(i), y, 1.6, i === MID ? YELLOW : fill, `${pre}fig`)).join("");
    const C = {
      split: loc(p, q("l19", "Split")), men: loc(p, q("l19", "men")), l20: loc(p, L("l20")), n125: loc(p, q("l20", "£125")),
      l21: loc(p, L("l21")), n57: loc(p, q("l21", "£57")), less: loc(p, q("l21", "Less")),
      l22: loc(p, L("l22")), w1: loc(p, q("l22", "Same")), w2: loc(p, q("l22", "Same", 1.0)), w3: loc(p, q("l22", "Less", 1.8)),
      l23: loc(p, L("l23")), neigh: loc(p, q("l23", "neighbours")),
    };
    try { C.w2 = loc(p, cue("l22", "Same", 1)); } catch {}
    const style = base(p) + `
      #s4-title { left: 0; width: 1920px; top: 60px; text-align: center; font-size: 62px; }
      #s4-less { left: 1340px; top: 470px; font-size: 48px; }
      .s4-big { left: 0; width: 1920px; text-align: center; font-size: 104px; }
      #s4-b1 { top: 230px; } #s4-b2 { top: 390px; } #s4-b3 { top: 550px; }
      #s4-st { left: 0; width: 1920px; top: 70px; text-align: center; font-size: 64px; }`;
    const body = `${svgOpen(p)}
        <defs>${houseSymbol(p)}</defs>
        <g id="s4-rows">
          <g id="s4-single">${Array.from({ length: 50 }, (_, i) => person(`s4-x${i}`, X(i), 530, 1.6, PALE, "s4-xfig")).join("")}</g>
          <g id="s4-m" opacity="0">${text(p, "s4-ml", 60, YM - 6, 44, "MEN", "start")}<circle cx="${X(MID)}" cy="${YM - 22}" r="40" fill="${YELLOW}" stroke="${INK}" stroke-width="4" opacity=".0" id="s4-mh" />${rowOf("s4-m", YM, "#B9CBF7")}</g>
          <g id="s4-w" opacity="0">${text(p, "s4-wl", 60, YW - 6, 44, "WOMEN", "start")}${rowOf("s4-w", YW, "#F5B7A5")}</g>
          <g id="s4-mt" opacity="0"><path d="M${X(MID)} ${YM - 62} v-22" stroke="${INK}" stroke-width="5" stroke-linecap="round" />${text(p, "s4-mtt", X(MID), YM - 100, 84, gbp(P.medianMen))}</g>
          <g id="s4-wt" opacity="0"><path d="M${X(MID)} ${YW - 62} v-22" stroke="${INK}" stroke-width="5" stroke-linecap="round" />${text(p, "s4-wtt", X(MID), YW - 100, 84, gbp(P.medianWomen))}</g>
        </g>
        <g id="s4-street" opacity="0">${ground()}
          ${house(p, 250, 428, 432, "#F6E3B8", "#6E7FA0", "#3E7CB1")}${house(p, 1000, 428, 432, "#F2B8C6", "#8B6F63", "#2E8B57")}
          ${character({ id: "s4him", view: "front", face: "happy", x: 640, y: 372, scale: 0.63 })}
          ${neighbourHer({ id: "s4her", view: "front", face: "happy", x: 1390, y: 372, scale: 0.63 })}
          <g id="s4-tags">${text(p, "s4-t1", 766, 350, 50, gbp(P.medianMen))}${text(p, "s4-t2", 1516, 350, 50, gbp(P.medianWomen))}</g>
        </g>
      </svg>
      <div id="s4-title" class="s4-h">SPLIT THE ROW. FIND THE MIDDLE OF EACH.</div>
      <div id="s4-less" class="s4-h"><span class="s4-box">LESS THAN HALF</span></div>
      <div id="s4-b1" class="s4-h s4-big">SAME COUNTRY.</div>
      <div id="s4-b2" class="s4-h s4-big">SAME AGE.</div>
      <div id="s4-b3" class="s4-h s4-big"><span class="s4-box">LESS THAN HALF</span> THE PENSION.</div>
      <div id="s4-st" class="s4-h">TWO NEIGHBOURS, SAME STREET</div>`;
    const js = `${PRE}
        const C = ${JSON.stringify(C)};
        show("#s4-title", Math.max(0.2, C.split - 0.2));
        hide("#s4-single", C.men - 0.3, 0.3);
        show("#s4-m", C.men - 0.3, 0.4); show("#s4-w", C.men - 0.1, 0.4);
        tl.fromTo("#s4-m", { y: 130 }, { y: 0, duration: 0.6, ease: "power3.out" }, C.men - 0.3);
        tl.fromTo("#s4-w", { y: -130 }, { y: 0, duration: 0.6, ease: "power3.out" }, C.men - 0.3);
        pop("#s4-mt", C.n125 - 0.2);
        pop("#s4-wt", C.n57 - 0.2);
        pop("#s4-less", C.less - 0.1);
        hide("#s4-rows, #s4-title, #s4-less", C.l22 - 0.12);
        show("#s4-b1", C.w1); show("#s4-b2", C.w2); show("#s4-b3", C.w3 - 0.05);
        hide("#s4-b1, #s4-b2, #s4-b3", C.l23 - 0.12);
        show("#s4-street", C.l23 + 0.1, 0.45);
        show("#s4-st", C.neigh - 0.3);
        tl.fromTo("#s4him", { y: 392 }, { y: 372, duration: 0.5, ease: "back.out(2)" }, C.l23 + 0.2);
        tl.fromTo("#s4her", { y: 392 }, { y: 372, duration: 0.5, ease: "back.out(2)" }, C.l23 + 0.4);`;
    return sceneFile(p, style, body, js);
  }

  // ---------- scene 5: each of them up the ladder ----------
  function s5() {
    const p = "s5";
    const lad = ladder(p, { x0: 520, x1: 1810, k: 0.0145, rungs: [{ name: "MINIMUM", v: S1.minimum }, { name: "MODERATE", v: S1.moderate }, { name: "COMFORTABLE", v: S1.comfortable }] });
    const yv = lad.yv, spH = r3(860 - yv(spYear));
    const X1 = 760, X2 = 1220, W = 220;
    const C = {
      him: loc(p, q("l24", "him")), n9: loc(p, q("l24", "£9")), l25: loc(p, L("l25")), add: loc(p, q("l25", "Add", 0.05)), n21: loc(p, q("l25", "£21")), tax: loc(p, q("l25", "before")),
      l26: loc(p, L("l26")), mod: loc(p, q("l26", "moderate")), n11: loc(p, q("l26", "£11")),
      l27: loc(p, L("l27")), n4: loc(p, q("l27", "£4")), l28: loc(p, L("l28")), n16: loc(p, q("l28", "£16")),
      l29: loc(p, L("l29")), three: loc(p, q("l29", "three")), spH,
    };
    const col = (k, x, potIncome, total) => `
          ${block(`s5-sp${k}`, x, W, yv(spYear), 860, SP)}
          <g id="s5-pot${k}" opacity="0"><rect x="${x}" y="${yv(potIncome)}" width="${W}" height="${r3(860 - yv(potIncome))}" fill="${YELLOW}" stroke="${INK}" stroke-width="5" stroke-linejoin="round" />${text(p, `s5-pl${k}`, x + W / 2, r3(yv(potIncome) + (860 - yv(potIncome)) / 2 + 12), 34, "≈ " + gbp(Math.round(potIncome / 50) * 50))}</g>
          <g id="s5-spl${k}" opacity="0">${text(p, `s5-spa${k}`, x + W / 2, 760, 28, "STATE")}${text(p, `s5-spb${k}`, x + W / 2, 794, 28, "PENSION")}</g>
          <g id="s5-tot${k}" opacity="0">${text(p, `s5-tt${k}`, x + W / 2 + (k === 2 ? 70 : 0), r3(yv(total) - 20), 62, "≈ " + gbp(total))}</g>`;
    const style = base(p) + `
      #s5-ttl { left: 520px; top: 46px; font-size: 54px; }
      #s5-ttls { left: 522px; top: 108px; font-size: 28px; }`;
    const body = `${svgOpen(p)}
        ${lad.svg}
        ${col(1, X1, DV.hisPotIncome, DV.hisTotal)}${col(2, X2, DV.herPotIncome, DV.herTotal)}
        <g id="s5-gap" opacity="0"><path d="M${X1 + W + 100} ${yv(DV.hisTotal)} V${yv(S1.moderate) + 8} m-12 16 l12 -18 l12 18" fill="none" stroke="#D9433B" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" />
          <rect x="${X1 + W + 124}" y="${r3((yv(DV.hisTotal) + yv(S1.moderate)) / 2 - 20)}" width="150" height="56" rx="14" fill="#FFFFFF" stroke="${INK}" stroke-width="5" />${text(p, "s5-gapt", X1 + W + 199, r3((yv(DV.hisTotal) + yv(S1.moderate)) / 2 + 20), 32, gbp(DV.hisGapToModerate), "middle", 'fill="#D9433B"')}</g>
        <g id="s5-q" opacity="0"><path d="M${X2 + W + 24} ${yv(spYear) + 6} h18 V854 h-18" fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" />
          ${text(p, "s5-q1", X2 + W + 60, 756, 46, "¾ OF HER", "start")}${text(p, "s5-q2", X2 + W + 60, 806, 46, "INCOME", "start")}</g>
        <g id="s5-him" opacity="0">${character({ id: "s5him", view: "front", face: "neutral", x: 574, y: 524, scale: 0.435 })}</g>
        <g id="s5-her" opacity="0">${neighbourHer({ id: "s5her", view: "front", face: "neutral", x: 1034, y: 524, scale: 0.435 })}</g>
      </svg>
      <div id="s5-ttl" class="s5-h">WHAT EACH OF THEM HAS TO LIVE ON</div>
      <div id="s5-ttls" class="s5-h s5-sm">a year, before tax · pot income plus a full State Pension · illustration</div>`;
    const js = `${PRE}
        const C = ${JSON.stringify(C)};
        show("#s5-axis", 0.1); show("#s5-rung0, #s5-rung1, #s5-rung2", 0.15); show("#s5-ttl", 0.2); show("#s5-ttls", 0.5);
        show("#s5-him", Math.max(0.2, C.him - 0.3));
        grow("#s5-pot1", C.n9 - 0.4, 0.7);
        grow("#s5-sp1", C.add - 0.1, 0.8); tl.to("#s5-pot1", { y: -C.spH, duration: 0.8, ease: "power3.out" }, C.add - 0.1);
        show("#s5-spl1", C.add + 0.5); pop("#s5-tot1", C.n21 - 0.2);
        pop("#s5-gap", C.mod - 0.2);
        show("#s5-her", C.l27 - 0.05);
        grow("#s5-pot2", C.n4 - 0.4, 0.7);
        grow("#s5-sp2", C.l28 + 0.1, 0.8); tl.to("#s5-pot2", { y: -C.spH, duration: 0.8, ease: "power3.out" }, C.l28 + 0.1);
        show("#s5-spl2", C.l28 + 0.7); pop("#s5-tot2", C.n16 - 0.2);
        show("#s5-q", C.three - 0.3);`;
    return sceneFile(p, style, body, js);
  }

  // ---------- scene 6: together ----------
  function s6() {
    const p = "s6";
    const lad = ladder(p, { x0: 1010, x1: 1830, k: 0.0095, rungs: [{ name: "MINIMUM", v: S2.minimum }, { name: "MODERATE", v: S2.moderate }, { name: "COMFORTABLE", v: S2.comfortable }] });
    const yv = lad.yv, X = 1110, W = 240;
    const a = spYear * 2, b = a + DV.hisPotIncome, c = DV.togetherTotal;
    const C = {
      bare: loc(p, q("l30", "bare")), not: loc(p, q("l30", "Not")), l31: loc(p, L("l31")), house: loc(p, q("l31", "house")),
      l32: loc(p, L("l32")), n38: loc(p, q("l32", "£38")), l33: loc(p, L("l33")), n22: loc(p, q("l33", "£22")), n45: loc(p, q("l33", "£45")),
      l34: loc(p, L("l34")), above: loc(p, q("l34", "above")), most: loc(p, q("l34", "most")), l35: loc(p, L("l35")), failing: loc(p, q("l35", "failing")),
    };
    const style = base(p) + `
      #s6-q { left: 0; width: 1920px; top: 280px; text-align: center; font-size: 100px; }
      #s6-not { left: 0; width: 1920px; top: 470px; text-align: center; font-size: 130px; }
      #s6-ttl { left: 110px; top: 70px; font-size: 62px; }
      #s6-ok { left: 110px; top: 60px; font-size: 58px; line-height: 1.2; }
      #s6-ttls { left: 1012px; top: 84px; width: 840px; font-size: 28px; white-space: normal; line-height: 1.2; }`;
    const body = `${svgOpen(p)}
        <defs>${houseSymbol(p)}</defs>
        <g id="s6-home" opacity="0">${ground()}
          ${house(p, 80, 338, 522, "#F6E3B8", "#6E7FA0", "#D9534F")}
          ${character({ id: "s6him", view: "front", face: "happy", x: 500, y: 444, scale: 0.54 })}
          ${neighbourHer({ id: "s6her", view: "front", face: "happy", x: 690, y: 444, scale: 0.54 })}
        </g>
        <g id="s6-chart" opacity="0">${lad.svg.replace(/opacity="0"/g, "")}</g>
        ${block("s6-b1", X, W, yv(a), 860, SP)}${block("s6-b2", X, W, yv(b), yv(a), YELLOW)}${block("s6-b3", X, W, yv(c), yv(b), "#FFF0A3")}
        <g id="s6-lab" opacity="0">${text(p, "s6-l1", X + W / 2, r3((yv(a) + 860) / 2 - 6), 30, "TWO STATE")}${text(p, "s6-l1b", X + W / 2, r3((yv(a) + 860) / 2 + 30), 30, "PENSIONS")}${text(p, "s6-l2", X + W / 2, r3((yv(b) + yv(a)) / 2 + 11), 28, "HIS PENSION")}${text(p, "s6-l3", X + W / 2, r3((yv(c) + yv(b)) / 2 + 9), 24, "HERS")}</g>
        <g id="s6-tot" opacity="0">${text(p, "s6-tt", X + W + 24, r3(yv(c) + 56), 60, "≈ " + gbp(c), "start")}</g>
        <g id="s6-tick" opacity="0"><circle cx="${X + W + 50}" cy="${r3(yv(S2.minimum) - 30)}" r="28" fill="#63C48A" stroke="${INK}" stroke-width="5" /><path d="M${X + W + 36} ${r3(yv(S2.minimum) - 30)} l10 11 l18 -22" fill="none" stroke="#FFFFFF" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" /></g>
        <g id="s6-way" opacity="0"><path d="M${X + W + 40} ${r3(yv(c) - 6)} V${r3(yv(S2.moderate) + 8)} m-12 16 l12 -18 l12 18" fill="none" stroke="${INK}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" />
          ${text(p, "s6-w1", X + W + 66, r3((yv(c) + yv(S2.moderate)) / 2 + 16), 30, "MOST OF THE WAY", "start")}</g>
      </svg>
      <div id="s6-q" class="s6-h">A BARE-MINIMUM RETIREMENT?</div>
      <div id="s6-not" class="s6-h"><span class="s6-box">NOT QUITE.</span></div>
      <div id="s6-ttl" class="s6-h">PUT THEM IN ONE HOUSE</div>
      <div id="s6-ok" class="s6-h">BELOW THE RUNGS?<br/><span class="s6-box">THAT ISN'T A FAILING.</span></div>
      <div id="s6-ttls" class="s6-h s6-sm">what a couple's retirement costs a year · Retirement Living Standards, June 2026</div>`;
    const js = `${PRE}
        const C = ${JSON.stringify(C)};
        show("#s6-q", 0.15);
        pop("#s6-not", C.not - 0.1);
        hide("#s6-q, #s6-not", C.l31 - 0.12);
        show("#s6-home", C.l31 + 0.05, 0.45); show("#s6-ttl", C.house - 0.5);
        tl.fromTo("#s6him", { x: 380 }, { x: 500, duration: 0.7, ease: "power3.out" }, C.l31 + 0.1);
        tl.fromTo("#s6her", { x: 830 }, { x: 690, duration: 0.7, ease: "power3.out" }, C.l31 + 0.1);
        show("#s6-chart", C.l32 - 0.1); show("#s6-ttls", C.l33);
        grow("#s6-b1", C.l32 + 0.1, 0.6); grow("#s6-b2", C.l32 + 0.5, 0.5); grow("#s6-b3", C.l32 + 0.85, 0.4);
        show("#s6-lab", C.l32 + 1.0); pop("#s6-tot", C.n38 - 0.15);
        tl.fromTo("#s6-rung0", { opacity: 0.25 }, { opacity: 1, duration: 0.3 }, C.n22 - 0.2);
        tl.fromTo("#s6-rung1", { opacity: 0.25 }, { opacity: 1, duration: 0.3 }, C.n45 - 0.2);
        pop("#s6-tick", C.above - 0.2);
        show("#s6-way", C.most - 0.2);
        hide("#s6-ttl", C.l35 - 0.1);
        show("#s6-ok", C.failing - 0.9);`;
    return sceneFile(p, style, body, js);
  }

  // ---------- scene 7: the close ----------
  function s7() {
    const p = "s7";
    const C = {
      info: loc(p, q("l36", "general")), simple: loc(p, q("l36", "simple")), l37: loc(p, L("l37")), a: loc(p, q("l37", "£86")), b: loc(p, q("l37", "£125")), c: loc(p, q("l37", "£57")),
      like: loc(p, q("l37b", "like")), l38: loc(p, L("l38")), gap: loc(p, q("l38", "gap")), next: loc(p, q("l38", "Next")),
    };
    const cardX = [150, 710, 1270];
    const src = data.sources.map((s) => `${s.who}${s.published ? ", " + s.published : ""}`).join(" · ");
    const style = base(p) + `
      #s7-info { left: 260px; width: 1400px; top: 250px; text-align: center; font-size: 76px; padding: 40px 30px 34px; white-space: normal; line-height: 1.15; }
      #s7-info small { display: block; font-size: 36px; font-weight: 700; color: #4A4860; margin-top: 22px; }
      .s7-c { top: 400px; width: 500px; height: 250px; text-align: center; }
      .s7-c b { display: block; font-size: 40px; margin-top: 44px; color: #4A4860; }
      .s7-c span { display: block; font-size: 96px; margin-top: 14px; }
      #s7-like { left: 0; width: 1920px; top: 716px; text-align: center; font-size: 54px; }
      #s7-next { left: 0; width: 1920px; top: 66px; text-align: center; font-size: 46px; }
      #s7-src { left: 60px; width: 1800px; top: 806px; text-align: center; font-size: 28px; white-space: normal; line-height: 1.25; }`;
    const body = `${svgOpen(p)}
        <g id="s7-b1" opacity="0">${person("s7-mid", cardX[0] + 250, 372, 5.2, YELLOW)}</g>
        <g id="s7-b2" opacity="0">${character({ id: "s7him", view: "bust", face: "happy", x: cardX[1] + 150, y: 176, scale: 0.5 })}</g>
        <g id="s7-b3" opacity="0">${neighbourHer({ id: "s7her", view: "bust", face: "happy", x: cardX[2] + 150, y: 176, scale: 0.5 })}</g>
        <g id="s7-thumb" opacity="0" transform="translate(262 700)"><path d="M0 36 h22 v52 h-22 z" fill="${SP}" stroke="${INK}" stroke-width="5" stroke-linejoin="round" /><path d="M22 40 q14 -6 20 -34 q16 -2 16 16 l-3 18 h26 q12 2 10 14 l-8 28 q-4 8 -14 8 h-47 z" fill="${YELLOW}" stroke="${INK}" stroke-width="5" stroke-linejoin="round" /></g>
      </svg>
      <div id="s7-info" class="s7-h s7-card">GENERAL INFORMATION, <span class="s7-box" style="padding:2px 18px">NOT ADVICE</span><small>Simple sums on purpose: no tax, no growth, and a full State Pension.</small></div>
      <div id="s7-c1" class="s7-h s7-card s7-c" style="left:${cardX[0]}px"><b>THE MIDDLE</b><span>${gbp(P.medianAll)}</span></div>
      <div id="s7-c2" class="s7-h s7-card s7-c" style="left:${cardX[1]}px"><b>HIM</b><span>${gbp(P.medianMen)}</span></div>
      <div id="s7-c3" class="s7-h s7-card s7-c" style="left:${cardX[2]}px"><b>HER</b><span>${gbp(P.medianWomen)}</span></div>
      <div id="s7-like" class="s7-h">A LIKE HELPS OTHER PEOPLE FIND THIS</div>
      <div id="s7-next" class="s7-h">NEXT: WHAT RETIRED PEOPLE IN BRITAIN <span class="s7-box" style="padding:2px 18px">ACTUALLY SPEND</span></div>
      <div id="s7-src" class="s7-h s7-sm">Sources: Office for National Statistics, Wealth and Assets Survey Round 8 · GOV.UK · Pensions UK and Loughborough University · Legal &amp; General. Pension figures: ages ${P.ageBand}, ${P.area}, ${P.period}; may be revised. Incomes are illustrations.</div>`;
    const js = `${PRE}
        const C = ${JSON.stringify(C)};
        show("#s7-info", 0.15, 0.4); show("#s7-src", 0.6, 0.5);
        hide("#s7-info", C.l37 - 0.12);
        pop("#s7-c1", C.a - 0.25); show("#s7-b1", C.a - 0.1);
        pop("#s7-c2", C.b - 0.25); show("#s7-b2", C.b - 0.1);
        pop("#s7-c3", C.c - 0.25); show("#s7-b3", C.c - 0.1);
        pop("#s7-thumb", C.like - 0.5); show("#s7-like", C.like - 0.3);
        tl.to("#s7-c1, #s7-b1", { opacity: 0.35, duration: 0.4 }, C.gap - 0.2);
        show("#s7-next", C.next - 0.2);`;
    return sceneFile(p, style, body, js);
  }

  const make = { s1, s2, s3, s4, s5, s6, s7 };
  return ids.map((id) => ({ id, start: T[id], dur: D[id], html: make[id]() }));
}
