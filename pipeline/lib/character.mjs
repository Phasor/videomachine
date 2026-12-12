// The channel's character, "the Neighbour": one master drawing used by every scene of every video,
// so he is identical each time.
//
//   character({ id: "c1", view: "bust", face: "happy", pose: "point", x: 1200, y: 420, scale: 1.4 })
//
// views: bust  waist up, facing the viewer, in a 400 x 480 box
//        front full body facing the viewer   side  full body facing right   back  full body from behind
//        (full-body views sit in a 400 x 780 box, feet at y = 770; flip the side view with scale -1 on x)
// faces: neutral, happy, shocked, worried, thinking            (bust, front and side)
// poses: idle, mug, point, think, shrug, present                (bust and front)
// Each instance needs its own id. Parts carry data-part (head, brows, eyes, mouth, arm-l, arm-r, legs) so a
// scene can animate them. Stroke attributes are inline: class CSS does not reach copied SVG.
//
// Arms are built from shoulder, elbow and wrist points: the upper arm is drawn behind the body and the
// forearm in front, so an arm is always joined at the shoulder whatever the pose or view.

export const LOOK = {
  ink: "#151515", skin: "#F3CDA8", skinShade: "#DDAE84", blush: "#E89A8A", hair: "#5A3A22", hairLight: "#80583A", brow: "#3D2616",
  jumper: "#2F3E6B", jumperDark: "#232F54", jumperLight: "#40518A", shirt: "#FFFFFF", mug: "#FFE14A",
  trousers: "#B9A47E", trousersDark: "#9C8862", shoes: "#5A3A22", sole: "#F1E7D3",
};
const C = LOOK;
const o = (w = 7) => `stroke="${C.ink}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const ln = (w = 5, c = C.ink) => `fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const SH = `fill="#000" opacity=".13"`; // cel shadow

export const FACES = {
  neutral: { r: 15, p: [2, 2, 7], brows: "M148 168 Q168 158 188 168 M212 168 Q232 158 252 168", mouth: `<path d="M176 238 Q200 256 226 236" ${ln()}/>`, side: "M236 242 Q250 250 264 240" },
  happy: { r: 15, p: [2, 1, 7], brows: "M148 161 Q168 149 188 161 M212 161 Q232 149 252 161", mouth: `<path d="M172 232 Q200 268 230 232 Z" fill="#fff" ${o(5)}/><path d="M186 250 Q200 258 216 250" ${ln(3, "#D98A8A")}/>`, side: "M230 236 Q250 258 266 236" },
  shocked: { r: 18, p: [0, 0, 5], brows: "M146 150 Q168 136 190 148 M210 148 Q232 136 254 150", mouth: `<ellipse cx="201" cy="246" rx="13" ry="16" fill="#7A2B2B" ${o(5)}/>`, side: "M244 236 q16 10 0 20" },
  worried: { r: 15, p: [0, 3, 7], brows: "M148 172 Q168 162 188 156 M212 156 Q232 162 252 172", mouth: `<path d="M178 248 Q200 232 224 248" ${ln()}/>`, side: "M236 248 Q250 236 264 246" },
  thinking: { r: 15, p: [-5, -5, 7], brows: "M148 170 Q168 162 188 170 M212 158 Q232 144 252 156", mouth: `<path d="M184 243 Q204 247 222 236" ${ln()}/>`, side: "M238 244 Q250 246 262 240" },
};

// ---- arms -------------------------------------------------------------------------------------------
// Pose points are for the waist-up body: elbow and wrist of each arm, the hand shape, and a prop.
// In full-body views the body is narrower, so the points move in towards it by SHIFT.
export const POSES = {
  idle: {},
  mug: { r: { e: [334, 448], w: [300, 404], hand: "grip", prop: "mug" } },
  point: { l: { e: [50, 424], w: [62, 300], hand: "point" } },
  think: { r: { e: [330, 452], w: [236, 306], hand: "grip" } },
  shrug: { l: { e: [48, 430], w: [26, 340], hand: "open" }, r: { e: [352, 430], w: [374, 340], hand: "open" } },
  present: { r: { e: [346, 414], w: [384, 326], hand: "open" } },
};
const DOWN = { l: { e: [98, 440], w: [92, 512], hand: "open" }, r: { e: [302, 440], w: [308, 512], hand: "open" } };
const SHOULDER = { bust: { l: [110, 362], r: [290, 362] }, full: { l: [134, 350], r: [266, 350] } };
const SHIFT = 24;
const ARM = 38;

const limb = (pts, w, color) => {
  const d = "M" + pts.map((p) => p.map((n) => +n.toFixed(1)).join(" ")).join(" L");
  return `<path d="${d}" fill="none" stroke="${C.ink}" stroke-width="${w + 13}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
};

function hand(kind, at, deg) {
  const thumb = `<ellipse cx="9" cy="-19" rx="11" ry="8" fill="${C.skin}" ${o(6)}/>`;
  const body = {
    open: `${thumb}<rect x="-4" y="-19" width="46" height="38" rx="18" fill="${C.skin}" ${o()}/><path d="M27 -7 h11 M28 4 h10" ${ln(4)}/>`,
    point: `<rect x="16" y="-17" width="50" height="17" rx="8.5" fill="${C.skin}" ${o(6)}/><rect x="-4" y="-19" width="40" height="38" rx="17" fill="${C.skin}" ${o()}/><path d="M22 -2 q7 4 0 9 M20 7 q7 3 0 8" ${ln(4)}/><ellipse cx="12" cy="17" rx="11" ry="7" fill="${C.skin}" ${o(5)}/>`,
    grip: `<rect x="-4" y="-19" width="40" height="38" rx="17" fill="${C.skin}" ${o()}/><path d="M24 -10 q6 4 0 8 M25 -1 q6 4 0 8 M24 8 q6 3 0 7" ${ln(4)}/>`,
  }[kind];
  return `<g transform="translate(${at[0].toFixed(1)} ${at[1].toFixed(1)}) rotate(${deg.toFixed(1)})">${body}</g>`;
}

const mug = (w) => `<g transform="translate(${w[0] - 84} ${w[1] - 56})">
  <path d="M26 -14 q-10 -14 0 -26 q10 -12 0 -26 M50 -14 q-10 -14 0 -26" ${ln(5, "#9A93B8")}/>
  <path d="M4 22 q-34 0 -34 28 q0 28 34 24" ${ln(12)}/><path d="M4 22 q-34 0 -34 28 q0 28 34 24" ${ln(5, C.mug)}/>
  <rect x="0" y="0" width="78" height="84" rx="10" fill="${C.mug}" ${o()}/><rect x="56" y="4" width="18" height="76" rx="6" ${SH}/>
  <path d="M10 12 v24" ${ln(5, "#FFF3A8")}/></g>`;

// One arm: the upper arm (drawn behind the body) and the forearm, cuff, prop and hand (drawn in front).
function arm(side, spec, shoulder, shift) {
  const dx = side === "l" ? shift : -shift;
  const e = [spec.e[0] + dx, spec.e[1]], w = [spec.w[0] + dx, spec.w[1]];
  const len = Math.hypot(w[0] - e[0], w[1] - e[1]) || 1, u = [(w[0] - e[0]) / len, (w[1] - e[1]) / len];
  const deg = (Math.atan2(u[1], u[0]) * 180) / Math.PI;
  const cuff = [w[0] - u[0] * 12, w[1] - u[1] * 12];
  return {
    back: `<g data-part="arm-${side}-upper">${limb([shoulder, e], ARM, C.jumper)}</g>`,
    front: `<g data-part="arm-${side}">${limb([e, w], ARM, C.jumper)}${limb([cuff, w], ARM + 2, C.jumperDark)}${spec.prop === "mug" ? mug(w) : ""}${hand(spec.hand, [w[0] + u[0] * 8, w[1] + u[1] * 8], deg)}</g>`,
  };
}

function arms(pose, full) {
  const p = POSES[pose] || {}, sh = full ? SHOULDER.full : SHOULDER.bust, shift = full ? SHIFT : 0;
  const parts = ["l", "r"].map((s) => (p[s] ? arm(s, p[s], sh[s], shift) : full ? arm(s, DOWN[s], sh[s], shift) : null)).filter(Boolean);
  return { back: parts.map((a) => a.back).join(""), front: parts.map((a) => a.front).join("") };
}

// ---- head -------------------------------------------------------------------------------------------
const hairFront = `<path d="M120 162 Q110 80 200 78 Q290 80 280 162 Q272 126 242 120 Q186 134 152 116 Q128 128 120 162 Z" fill="${C.hair}" ${o()}/>
    <path d="M150 104 Q192 86 240 98" ${ln(7, C.hairLight)}/><path d="M168 122 Q178 104 196 98 M222 124 Q238 110 258 112" ${ln(3, C.brow)}/>`;

function headFront(f, id) {
  const eye = (cx) => `<circle cx="${cx}" cy="192" r="${f.r}" fill="#fff" ${o()}/><circle cx="${cx + f.p[0]}" cy="${192 + f.p[1]}" r="${f.p[2]}" fill="${C.ink}"/><circle cx="${cx + f.p[0] - 2.5}" cy="${192 + f.p[1] - 2.5}" r="2.4" fill="#fff"/>`;
  return `<g data-part="head">
    <circle cx="118" cy="196" r="18" fill="${C.skin}" ${o()}/><circle cx="282" cy="196" r="18" fill="${C.skin}" ${o()}/>
    <path d="M110 192 q8 -7 10 6 M290 192 q-8 -7 -10 6" ${ln(4)}/>
    <rect x="122" y="96" width="156" height="174" rx="72" fill="${C.skin}" ${o()}/>
    <g clip-path="url(#${id}-face)">
      <path d="M252 96 Q300 184 244 272 L290 272 L290 96 Z" ${SH}/>
      <path d="M122 205 Q124 272 200 272 Q276 272 278 205 Q262 236 200 232 Q138 236 122 205 Z" fill="#6B4A32" opacity=".28"/>
      <circle cx="146" cy="224" r="11" fill="${C.blush}" opacity=".45"/><circle cx="254" cy="224" r="11" fill="${C.blush}" opacity=".45"/>
    </g>
    <rect x="122" y="96" width="156" height="174" rx="72" fill="none" ${o()}/>
    ${hairFront}
    <g data-part="eyes">${eye(168)}${eye(232)}</g>
    <path d="M200 200 q-11 22 6 26" ${ln()}/>
    <path data-part="brows" d="${f.brows}" ${ln(9, C.brow)}/>
    <g data-part="mouth">${f.mouth}</g>
  </g>`;
}

function headSide(f, id) {
  return `<g data-part="head">
    <path d="M268 184 Q300 204 272 222 Z" fill="${C.skin}" ${o()}/>
    <rect x="124" y="96" width="152" height="174" rx="72" fill="${C.skin}" ${o()}/>
    <g clip-path="url(#${id}-face)">
      <path d="M150 215 Q160 272 204 272 Q270 272 276 205 Q262 236 214 232 Q176 232 150 215 Z" fill="#6B4A32" opacity=".28"/>
      <circle cx="232" cy="226" r="11" fill="${C.blush}" opacity=".45"/>
    </g>
    <path d="M124 214 Q104 78 200 78 Q284 80 276 150 Q254 122 214 124 Q200 160 186 172 L186 200 Q160 214 124 214 Z" fill="${C.hair}" ${o()}/>
    <path d="M150 106 Q196 86 246 104" ${ln(7, C.hairLight)}/><path d="M140 150 Q150 122 172 110 M150 190 Q160 160 176 148" ${ln(3, C.brow)}/>
    <circle cx="170" cy="200" r="17" fill="${C.skin}" ${o()}/><path d="M164 198 q8 -8 12 2" ${ln(4)}/>
    <g data-part="eyes"><circle cx="238" cy="190" r="${f.r}" fill="#fff" ${o()}/><circle cx="${243 + f.p[0] / 2}" cy="${190 + f.p[1]}" r="${f.p[2]}" fill="${C.ink}"/><circle cx="${240.5 + f.p[0] / 2}" cy="${187.5 + f.p[1]}" r="2.4" fill="#fff"/></g>
    <path data-part="brows" d="M218 ${f === FACES.shocked ? 152 : 166} Q238 ${f === FACES.shocked ? 140 : 155} 258 ${f === FACES.worried ? 160 : 167}" ${ln(9, C.brow)}/>
    <g data-part="mouth"><path d="${f.side}" ${ln()}/></g>
  </g>`;
}

const headBack = `<g data-part="head">
    <circle cx="118" cy="196" r="18" fill="${C.skin}" ${o()}/><circle cx="282" cy="196" r="18" fill="${C.skin}" ${o()}/>
    <rect x="122" y="96" width="156" height="174" rx="72" fill="${C.skin}" ${o()}/>
    <path d="M121 206 Q106 78 200 78 Q294 78 279 206 Q262 242 200 242 Q138 242 121 206 Z" fill="${C.hair}" ${o()}/>
    <path d="M152 108 Q200 88 246 106" ${ln(7, C.hairLight)}/>
    <path d="M150 150 Q156 200 170 228 M200 132 Q198 190 200 236 M250 150 Q244 200 230 228 M176 140 Q176 190 186 232 M224 140 Q224 190 214 232" ${ln(3, C.brow)}/>
  </g>`;

// ---- body -------------------------------------------------------------------------------------------
const neck = `<rect x="175" y="250" width="50" height="70" fill="${C.skin}" ${o()}/><path d="M178 268 h44 v14 q-22 10 -44 0 Z" fill="${C.skinShade}"/>`;
const collar = `<path d="M158 312 L200 372 L242 312 Z" fill="${C.shirt}" ${o()}/>
    <path d="M172 314 L190 336 L200 322 L210 336 L228 314" fill="${C.shirt}" ${o(5)}/>
    <path d="M150 312 L172 356 L200 372 L228 356 L250 312 L236 312 L200 362 L164 312 Z" fill="${C.jumperDark}" ${o()}/>
    <path d="M200 372 V430" ${ln()}/><rect x="194" y="426" width="12" height="18" rx="3" fill="#C9CED6" ${o(4)}/>`;
const BUST = "M62 480 Q66 335 150 312 L250 312 Q334 335 338 480 Z";
const FULL = "M112 500 Q100 344 150 312 L250 312 Q300 344 288 500 Z";
const ribs = (x0, x1, y0, y1, step = 15) => { let d = ""; for (let x = x0; x <= x1; x += step) d += `M${x} ${y0} V${y1} `; return `<path d="${d}" ${ln(3, C.ink)} opacity=".35"/>`; };

const torsoBust = (id) => `<path d="${BUST}" fill="${C.jumper}" ${o()}/>
    <g clip-path="url(#${id}-torso)"><path d="M262 300 Q300 400 286 490 L350 490 L350 300 Z" ${SH}/><path d="M92 372 Q100 350 132 334" ${ln(8, C.jumperLight)}/></g>
    <path d="M106 392 Q116 436 112 480 M294 392 Q284 436 288 480" ${ln(4)} opacity=".55"/>
    <path d="${BUST}" fill="none" ${o()}/>`;
const torsoFull = (id) => `<path d="${FULL}" fill="${C.jumper}" ${o()}/>
    <g clip-path="url(#${id}-torso)"><path d="M246 300 Q276 400 262 500 L310 500 L310 300 Z" ${SH}/><path d="M124 366 Q130 346 152 332" ${ln(8, C.jumperLight)}/></g>
    <path d="M150 440 Q160 452 172 450 M250 440 Q240 452 228 450" ${ln(4)} opacity=".45"/>
    <path d="${FULL}" fill="none" ${o()}/>
    <rect x="108" y="478" width="184" height="26" rx="9" fill="${C.jumperDark}" ${o()}/>${ribs(124, 276, 484, 498)}`;

const shoe = (x, w) => `<rect x="${x}" y="736" width="${w}" height="34" rx="15" fill="${C.shoes}" ${o()}/><path d="M${x + 6} 760 h${w - 12}" ${ln(7, C.sole)}/><rect x="${x}" y="736" width="${w}" height="34" rx="15" fill="none" ${o()}/>`;
const shadow = `<ellipse cx="200" cy="772" rx="128" ry="13" fill="#000" opacity=".12"/>`;
const legs = (id) => `<g data-part="legs">
    <path d="M116 492 L110 740 L190 740 L200 560 L210 740 L290 740 L284 492 Z" fill="${C.trousers}" ${o()}/>
    <g clip-path="url(#${id}-legs)"><path d="M250 492 L256 740 L300 740 L300 492 Z M176 560 L178 740 L196 740 L200 560 Z" ${SH}/></g>
    <path d="M150 520 L148 730 M250 520 L252 730" ${ln(3)} opacity=".4"/>
    <path d="M124 508 Q140 532 154 506 M276 508 Q260 532 246 506 M200 504 V556" ${ln(4)} opacity=".6"/>
    <path d="M116 492 L110 740 L190 740 L200 560 L210 740 L290 740 L284 492 Z" fill="none" ${o()}/>
    ${shoe(96, 98)}${shoe(206, 98)}<path d="M128 744 l20 6 M238 744 l20 6" ${ln(3, C.sole)}/>
  </g>`;

export function character({ id = "ch", view = "bust", face = "neutral", pose = "idle", x = 0, y = 0, scale = 1 } = {}) {
  const f = FACES[face] || FACES.neutral;
  const clip = (name, shape) => `<clipPath id="${id}-${name}">${shape}</clipPath>`;
  const faceClip = clip("face", '<rect x="122" y="96" width="156" height="174" rx="72"/>');
  const legsClip = clip("legs", '<path d="M116 492 L110 740 L190 740 L200 560 L210 740 L290 740 L284 492 Z"/>');
  let inner;
  if (view === "side") {
    const a = arm("r", { e: [190, 440], w: [198, 512], hand: "open" }, [196, 352], 0);
    inner = `<defs>${clip("face", '<rect x="124" y="96" width="152" height="174" rx="72"/>')}${clip("torso", '<path d="M140 500 Q128 380 158 314 L238 314 Q276 380 262 500 Z"/>')}</defs>
  ${shadow}
  <g data-part="legs">
    <path d="M150 492 L128 740 L192 740 L216 492 Z" fill="${C.trousersDark}" ${o()}/>${shoe(118, 112)}
    <path d="M178 492 L186 740 L250 740 L256 492 Z" fill="${C.trousers}" ${o()}/><path d="M220 520 L222 730" ${ln(3)} opacity=".4"/>${shoe(176, 116)}
  </g>
  <g data-part="body">
    <rect x="176" y="250" width="46" height="70" fill="${C.skin}" ${o()}/><path d="M179 268 h40 v14 q-20 8 -40 0 Z" fill="${C.skinShade}"/>
    <path d="M140 500 Q128 380 158 314 L238 314 Q276 380 262 500 Z" fill="${C.jumper}" ${o()}/>
    <g clip-path="url(#${id}-torso)"><path d="M128 300 Q140 400 132 500 L166 500 Q150 400 172 300 Z" ${SH}/></g>
    <rect x="136" y="478" width="130" height="26" rx="9" fill="${C.jumperDark}" ${o()}/>${ribs(150, 252, 484, 498)}
    <path d="M162 310 L240 310 L250 336 L166 330 Z" fill="${C.jumperDark}" ${o()}/>
  </g>
  ${headSide(f, id)}
  ${a.back}${a.front}`;
  } else if (view === "back") {
    const a = arms("idle", true);
    inner = `<defs>${clip("torso", `<path d="${FULL}"/>`)}${legsClip}</defs>
  ${shadow}${legs(id)}${a.back}
  <g data-part="body">${neck}${torsoFull(id)}
    <path d="M156 312 Q200 330 244 312 L248 328 Q200 350 152 328 Z" fill="${C.jumperDark}" ${o()}/>
    <path d="M200 350 V476" ${ln(3)} opacity=".3"/>
  </g>
  ${headBack}${a.front}`;
  } else if (view === "front") {
    const a = arms(pose, true);
    inner = `<defs>${faceClip}${clip("torso", `<path d="${FULL}"/>`)}${legsClip}</defs>
  ${shadow}${legs(id)}${a.back}
  <g data-part="body">${neck}${torsoFull(id)}${collar}</g>
  ${headFront(f, id)}
  ${a.front}`;
  } else {
    const a = arms(pose, false);
    inner = `<defs>${faceClip}${clip("torso", `<path d="${BUST}"/>`)}</defs>
  ${a.back}
  <g data-part="body">${neck}${torsoBust(id)}${collar}</g>
  ${headFront(f, id)}
  ${a.front}`;
  }
  return `<g id="${id}" data-character="neighbour" data-view="${view}" transform="translate(${x} ${y}) scale(${scale})">${inner}</g>`;
}

// ---- the second neighbour ---------------------------------------------------------------------------
// The woman next door: the same drawing with her own hair and colours, so the two always match in style.
// Works for the bust and front views.
const HER = [
  [C.jumper, "#2E8C86"], [C.jumperDark, "#226B66"], [C.jumperLight, "#48A8A1"],
  [C.hairLight, "#D07A4E"], [C.hair, "#B5532A"], [C.brow, "#7A3418"],
  [C.trousers, "#5B5F78"], [C.trousersDark, "#4A4E66"],
];
export function neighbourHer(opts = {}) {
  let s = character(opts);
  s = s.replace(/<path d="M122 205[^>]*fill="#6B4A32"[^>]*\/>/, ""); // no stubble
  for (const [from, to] of HER) s = s.split(from).join(to);
  const hair = "#B5532A";
  // a bob behind the head, and lashes
  s = s.replace('<g data-part="head">', `<path d="M100 164 a100 92 0 0 1 200 0 V234 a16 16 0 0 1 -16 16 H116 a16 16 0 0 1 -16 -16 z" fill="${hair}" ${o()}/><g data-part="head">`);
  s = s.replace('<path d="M200 200 q-11 22 6 26"', `<path d="M152 183 l-10 -5 M248 183 l10 -5" ${ln(4)}/><path d="M200 200 q-11 22 6 26"`);
  return s.replace('data-character="neighbour"', 'data-character="neighbour-her"');
}
