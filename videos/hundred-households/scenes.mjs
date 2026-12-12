// The scenes of this film. Everything here is specific to this video; the shared parts are in pipeline/lib.
// Called by: node pipeline/build.mjs videos/hundred-households
import { INK, GROUND, ROAD, YELLOW, BLUE, css, ring, sceneFile } from "../../pipeline/lib/kit.mjs";
import { r3, fr } from "../../pipeline/lib/timing.mjs";

// Seconds of silence after each narration line (default 0.4): room for a move to finish.
export const pauses = { l1: 0.7, l2: 0.45, l3: 0.4, l4: 0.5, l5: 0.75, l6: 0.5, l7: 0.95, l8: 0.5, l9: 3.2 };

// ctx: data (data.json), L(id) = a line's start, cue(id, word) = when a shown word starts, TOTAL = film length.
export default function scenes({ data, L, cue, TOTAL }) {
  // ---------- figures (one module drives every number on screen) ----------
  const gbp = (n) => "£" + Math.round(n).toLocaleString("en-GB");
  const deposit = (data.price * data.depositPct) / 100;
  const mortgage = data.price - deposit;
  const incomeNeeded = mortgage / data.lti;
  const mr = data.rate / 100 / 12;
  const mn = data.termYears * 12;
  const monthly = Math.round((mortgage * mr * Math.pow(1 + mr, mn)) / (Math.pow(1 + mr, mn) - 1));
  const F = {
    price: gbp(data.price),
    deposit: gbp(deposit),
    mortgage: gbp(mortgage),
    income: gbp(incomeNeeded),
    incomeCut: gbp(data.incomeCut),
    savingsCut: gbp(data.savingsCut),
    monthly: gbp(monthly),
  };

  const T = { s1: 0, s2: r3(fr(L("l2") - 0.1)), s3: r3(fr(L("l6") - 0.25)), s4: r3(fr(L("l8") - 0.25)), end: TOTAL };
  const D = { s1: r3(T.s2 - T.s1), s2: r3(T.s3 - T.s2), s3: r3(T.s4 - T.s3), s4: r3(T.end - T.s4) };
  const loc = (scene, t) => r3(t - T[scene]);

  // ---------- drawing specific to this film ----------
  const WALLS = ["#E08D74", "#F6E3B8", "#B9D8B0", "#F2B8C6", "#BFD9F2"];
  const ROOFS = ["#6E7FA0", "#8B6F63", "#5F6B7A"];
  const DOORS = ["#D9534F", "#3E7CB1", "#2E8B57", "#F2B134"];
  const pal = (i) => `--wall:${WALLS[(i * 7 + 3) % 5]};--roof:${ROOFS[(i * 5 + 1) % 3]};--door:${DOORS[(i * 3 + 2) % 4]};--win:#DDF1F8`;
  const GREY = "--wall:#E4E2EC;--roof:#CBC8D6;--door:#D5D2DE;--win:#EEEDF3;--ink:#A9A6B8";

  const houseSymbol = (p) => `
        <symbol id="${p}-house" viewBox="0 0 120 120" overflow="visible">
          <rect stroke="var(--ink)" stroke-linejoin="round" stroke-linecap="round" style="stroke-width:var(--sw);vector-effect:non-scaling-stroke" x="80" y="20" width="14" height="30" fill="var(--roof)" />
          <rect stroke="var(--ink)" stroke-linejoin="round" stroke-linecap="round" style="stroke-width:var(--sw);vector-effect:non-scaling-stroke" x="18" y="56" width="84" height="54" fill="var(--wall)" />
          <polygon stroke="var(--ink)" stroke-linejoin="round" stroke-linecap="round" style="stroke-width:var(--sw);vector-effect:non-scaling-stroke" points="8,58 60,14 112,58" fill="var(--roof)" />
          <rect stroke="var(--ink)" stroke-linejoin="round" stroke-linecap="round" style="stroke-width:calc(var(--sw) * 0.7);vector-effect:non-scaling-stroke" x="51" y="78" width="18" height="32" fill="var(--door)" />
          <rect stroke="var(--ink)" stroke-linejoin="round" stroke-linecap="round" style="stroke-width:calc(var(--sw) * 0.7);vector-effect:non-scaling-stroke" x="27" y="68" width="16" height="16" fill="var(--win)" />
          <rect stroke="var(--ink)" stroke-linejoin="round" stroke-linecap="round" style="stroke-width:calc(var(--sw) * 0.7);vector-effect:non-scaling-stroke" x="77" y="68" width="16" height="16" fill="var(--win)" />
        </symbol>`;

  // The 100-house grid, shared by the opening and the test scene.
  const G = { cols: 10, x0: 95, cw: 173, y0: 182, ch: 72, hs: 72 };
  const hx = (i) => G.x0 + (i % G.cols) * G.cw + (G.cw - G.hs) / 2;
  const hy = (i) => G.y0 + Math.floor(i / G.cols) * G.ch + (G.ch - G.hs) / 2 - 2;
  const TARGET = 44;
  const TC = { x: hx(TARGET) + G.hs / 2, y: hy(TARGET) + (G.hs * 62) / 120 }; // centre of the target house
  function grid(p) {
    let roads = "", houses = "";
    for (let r = 0; r < 10; r++)
      roads += `<rect x="-6000" y="${hy(r * 10) + 58}" width="14000" height="13" fill="${ROAD}" />`;
    for (let i = 0; i < 100; i++) {
      houses += `<g id="${p}-h${i}"><use href="#${p}-house" x="${hx(i)}" y="${hy(i)}" width="${G.hs}" height="${G.hs}" style="${pal(i)}" />` +
        `<use id="${p}-g${i}" class="${p}-grey" href="#${p}-house" x="${hx(i)}" y="${hy(i)}" width="${G.hs}" height="${G.hs}" style="${GREY}" opacity="0" /></g>\n        `;
    }
    return { roads, houses };
  }

  // ---------- scene 1: the hundred households ----------
  function s1() {
    const g = grid("s1");
    const K = 726 / G.hs; // the close-up house in scene 2 is 726 px
    const C = {
      D: D.s1,
      hundred: loc("s1", cue("l1", "100")),
      how: loc("s1", cue("l1", "How")),
      push: r3(D.s1 - 1.25),
      endX: r3(960 - TC.x * K), endY: r3(482 - TC.y * K), K: r3(K),
    };
    const style = css("s1") + `
      #s1-title { left: 0; width: 1920px; top: 52px; text-align: center; font-size: 92px; letter-spacing: -0.01em; }
      #s1-q { left: 0; width: 1920px; top: 60px; text-align: center; font-size: 76px; letter-spacing: -0.01em; }
      #s1-q .s1-hl { background: ${YELLOW}; padding: 4px 18px; border-radius: 16px; display: inline-block; }
      .s1-w { display: inline-block; }`;
    const body = `    <svg id="s1-svg" class="s1-svg" viewBox="0 0 1920 1080" width="1920" height="1080" style="--sw: 2.6px">
        <defs>${houseSymbol("s1")}
        </defs>
        <g id="s1-cam">
          ${g.roads}
          <circle id="s1-halo" cx="${TC.x}" cy="${TC.y}" r="58" fill="${YELLOW}" class="s1-ln" />
          <g id="s1-houses">
          ${g.houses}</g>
        </g>
      </svg>
      <div id="s1-title" class="s1-h"><span class="s1-w s1-tw">100</span> <span class="s1-w s1-tw">HOUSEHOLDS</span></div>
      <div id="s1-q" class="s1-h"><span class="s1-w s1-qw">HOW</span> <span class="s1-w s1-qw">MANY</span> <span class="s1-w s1-qw">CAN</span> <span class="s1-w s1-qw">BUY</span> <span class="s1-w s1-qw">THE</span> <span class="s1-w s1-qw s1-hl">AVERAGE HOME?</span></div>`;
    const js = `      const C = ${JSON.stringify(C)};
        gsap.set("#s1-cam", { svgOrigin: "0 0" });
        tl.fromTo("#s1-cam", cam(960, 535, 1.35, 960, 540), { ...cam(960, 540, 1, 960, 540), duration: 3.4, ease: "power2.inOut", force3D: false }, 0);
        wordsIn(".s1-tw", Math.max(0.2, C.hundred - 0.1));
        tl.to("#s1-title", { opacity: 0, filter: "blur(8px)", duration: 0.18, ease: "power2.in" }, C.how - 0.22);
        wordsIn(".s1-qw", C.how);
        tl.fromTo("#s1-halo", { scale: 0, transformOrigin: "50% 50%" }, { scale: 1, duration: 0.5, ease: "back.out(2.2)" }, C.how + 0.35);
        for (let i = 0; i < 100; i++) {
          if (i === ${TARGET}) continue;
          tl.fromTo("#s1-g" + i, { opacity: 0 }, { opacity: 0.6, duration: 0.3, ease: "power1.out" }, C.how + 0.35 + (Math.abs((i % 10) - 4) + Math.abs(Math.floor(i / 10) - 4)) * 0.03);
        }
        tl.to("#s1-q", { opacity: 0, filter: "blur(8px)", duration: 0.2, ease: "power2.in" }, C.push);
        tl.to("#s1-halo", { opacity: 0, duration: 0.3, ease: "power1.in" }, C.push);
        tl.to(".s1-grey", { opacity: 0, duration: 0.3, ease: "power1.in" }, C.push);
        tl.to("#s1-svg", { "--sw": "6px", duration: 1.25, ease: "power3.in" }, C.push);
        tl.to("#s1-cam", { x: C.endX, y: C.endY, scale: C.K, duration: 1.25, ease: "power3.in", force3D: false }, C.push);`;
    return sceneFile("s1", style, body, js);
  }

  // ---------- scene 2: one household, close up ----------
  function s2() {
    const U = 6.05, HX = 597, HY = 107;
    const u = (x) => r3(HX + U * x), v = (y) => r3(HY + U * y);
    const top = v(14), bottom = v(110), depTop = r3(bottom - (bottom - top) * (data.depositPct / 100));
    const sil = [[8, 58], [60, 14], [112, 58], [102, 58], [102, 110], [18, 110], [18, 58]].map(([x, y]) => `${u(x)},${v(y)}`).join(" ");
    const band = (depTop - top) / data.lti;
    let dividers = "";
    for (let k = 1; k <= Math.floor(data.lti); k++)
      dividers += `<line class="s2-ln s2-div" x1="${u(18)}" x2="${u(102)}" y1="${r3(depTop - band * k)}" y2="${r3(depTop - band * k)}" style="--ink:#FFFFFF" />`;
    let coins = "";
    for (let k = 0; k < 6; k++) coins += `<ellipse class="s2-ln2 s2-coin" cx="0" cy="${150 - k * 20}" rx="44" ry="11" fill="${YELLOW}" />`;
    const C = {
      D: D.s2,
      price: loc("s2", cue("l2", "£273")),
      L3: loc("s2", L("l3")), deposit: loc("s2", cue("l3", "deposit")), dep27: loc("s2", cue("l3", "£27")),
      L4: loc("s2", L("l4")), mortgage: loc("s2", cue("l4", "mortgage")), m245: loc("s2", cue("l4", "£245")), four: loc("s2", cue("l4", "4.5")),
      L5: loc("s2", L("l5")), earn: loc("s2", cue("l5", "earn")), n54: loc("s2", cue("l5", "£54")),
    };
    const style = css("s2") + `
      .s2-sm { font-size: 38px; }
      .s2-white { fill: #FFFFFF; stroke: ${INK}; stroke-width: 12px; paint-order: stroke fill; stroke-linejoin: round; }`;
    const body = `    <svg id="s2-svg" class="s2-svg" viewBox="0 0 1920 1080" width="1920" height="1080" style="--sw: 6px">
        <defs>${houseSymbol("s2")}
          <clipPath id="s2-hclip"><polygon points="${sil}" /></clipPath>
        </defs>
        <g id="s2-cam">
          <rect x="-8000" y="-8000" width="18000" height="${8000 + 700}" fill="${GROUND}" />
          <rect x="-8000" y="700" width="18000" height="140" fill="${ROAD}" />
          <rect x="-8000" y="840" width="18000" height="6000" fill="#C7C1DB" />
          <line class="s2-ln" x1="-8000" x2="10000" y1="840" y2="840" />
          <!-- clouds -->
          <g fill="#FFFFFF"><path class="s2-ln" d="M-760 120 q10 -60 80 -50 q30 -60 110 -30 q70 -20 80 40 q50 10 30 50 h-290 q-50 -10 -10 -10 z" />
          <path class="s2-ln" d="M1560 -60 q10 -50 70 -40 q30 -50 100 -25 q60 -15 70 35 q40 10 25 40 h-250 q-40 -5 -15 -10 z" /></g>
          <!-- tree and hedge -->
          <rect class="s2-ln" x="-640" y="470" width="40" height="250" fill="#9A6B4B" />
          <circle class="s2-ln" cx="-620" cy="400" r="130" fill="#8FC48A" />
          <path class="s2-ln" d="M-1500 772 v-95 q0 -45 45 -45 h1390 q45 0 45 45 v95 z" fill="#A9CFA0" />
          <path class="s2-ln2" d="M-1300 680 q20 -18 40 0 M-900 700 q20 -18 40 0 M-480 672 q20 -18 40 0 M-200 705 q20 -18 40 0" fill="none" />
          <line class="s2-ln" x1="-8000" x2="10000" y1="${bottom}" y2="${bottom}" />
          <!-- the house -->
          <use id="s2-house" href="#s2-house" x="${HX}" y="${HY}" width="726" height="726" style="${pal(TARGET)}" />
          <g clip-path="url(#s2-hclip)">
            <rect id="s2-mort" x="${HX}" y="${top}" width="726" height="${r3(depTop - top)}" fill="${BLUE}" />
            <rect id="s2-dep" x="${HX}" y="${depTop}" width="726" height="${r3(bottom - depTop)}" fill="${YELLOW}" />
            <line id="s2-depline" class="s2-ln" x1="${HX}" x2="${HX + 726}" y1="${depTop}" y2="${depTop}" />
            ${dividers}
          </g>
          <polygon id="s2-outline" class="s2-ln" points="${sil}" fill="none" />
          <text id="s2-x45" class="s2-t s2-white" x="960" y="${r3((top + depTop) / 2 + 60)}" text-anchor="middle" font-size="60">${data.lti}× INCOME</text>
          <!-- price tag -->
          <g transform="translate(1167 300)"><g id="s2-tag">
            <path class="s2-ln" d="M0 0 L46 -52 H372 V52 H46 Z" fill="${YELLOW}" />
            <circle class="s2-ln2" cx="36" cy="0" r="9" fill="#FFFFFF" />
            <text class="s2-t" x="212" y="24" text-anchor="middle" font-size="66">${F.price}</text>
          </g></g>
          <!-- labels beside the house -->
          <g id="s2-mlabel"><line class="s2-ln" x1="${u(102) + 12}" x2="1268" y1="455" y2="455" />
            <text class="s2-t s2-sm" x="1284" y="440">MORTGAGE</text>
            <text class="s2-t" x="1284" y="520" font-size="80">${F.mortgage}</text></g>
          <g id="s2-dlabel"><line class="s2-ln" x1="${u(102) + 12}" x2="1268" y1="${r3(depTop + 28)}" y2="${r3(depTop + 28)}" />
            <text class="s2-t s2-sm" x="1284" y="${r3(depTop + 42)}">DEPOSIT</text></g>
          <!-- the savings jar -->
          <g transform="translate(150 630)">
            <g id="s2-jar">
              <rect class="s2-ln" x="-66" y="0" width="132" height="172" rx="22" fill="#DDF1F8" />
              <g id="s2-coins">${coins}</g>
              <rect class="s2-ln" x="-66" y="0" width="132" height="172" rx="22" fill="none" />
              <rect class="s2-ln" x="-52" y="-20" width="104" height="24" rx="8" fill="#B9B4C9" />
            </g>
            <g id="s2-jlabel">
              <text class="s2-t" x="250" y="-150" text-anchor="middle" font-size="40">${data.depositPct}% DEPOSIT</text>
              <text class="s2-t" x="250" y="-62" text-anchor="middle" font-size="88">${F.deposit}</text>
              <path class="s2-ln" d="M150 -34 Q110 -30 78 -8" fill="none" />
            </g>
          </g>
          <!-- the person -->
          <g transform="translate(-275 230) scale(1.25)">
            <rect class="s2-ln" x="54" y="434" width="46" height="22" rx="11" fill="#2A2A2E" />
            <rect class="s2-ln" x="100" y="434" width="46" height="22" rx="11" fill="#2A2A2E" />
            <path class="s2-ln" d="M68 296 L64 440 H97 L100 320 L103 440 H136 L132 296 Z" fill="#7C8742" />
            <path class="s2-ln" d="M52 172 Q100 150 148 172 L156 304 Q100 318 44 304 Z" fill="#D4D4DA" />
            <rect class="s2-ln" x="89" y="134" width="22" height="30" fill="#F6CDAE" />
            <ellipse class="s2-ln" cx="100" cy="100" rx="44" ry="48" fill="#F6CDAE" />
            <g fill="#4A2F1D"><circle class="s2-ln" cx="58" cy="88" r="17" /><circle class="s2-ln" cx="142" cy="88" r="17" />
              <circle class="s2-ln" cx="64" cy="64" r="20" /><circle class="s2-ln" cx="136" cy="64" r="20" />
              <circle class="s2-ln" cx="82" cy="48" r="21" /><circle class="s2-ln" cx="118" cy="48" r="21" /><circle class="s2-ln" cx="100" cy="42" r="20" />
              <circle cx="100" cy="62" r="26" /><circle cx="78" cy="66" r="18" /><circle cx="122" cy="66" r="18" /></g>
            <rect class="s2-ln2" x="66" y="92" width="28" height="21" rx="6" fill="#FFFFFF" fill-opacity="0.35" />
            <rect class="s2-ln2" x="106" y="92" width="28" height="21" rx="6" fill="#FFFFFF" fill-opacity="0.35" />
            <line class="s2-ln2" x1="94" x2="106" y1="100" y2="100" />
            <circle cx="80" cy="103" r="3.2" fill="${INK}" /><circle cx="120" cy="103" r="3.2" fill="${INK}" />
            <path class="s2-ln2" d="M87 126 Q100 136 113 126" fill="none" />
            <path class="s2-ln" d="M53 176 Q28 214 36 252 L60 276 L78 262 L62 240 Q58 212 68 190 Z" fill="#D4D4DA" />
            <path class="s2-ln" d="M147 176 Q172 214 164 252 L140 276 L122 262 L138 240 Q142 212 132 190 Z" fill="#D4D4DA" />
            <g id="s2-slip">
              <rect class="s2-ln" x="42" y="204" width="116" height="74" rx="4" fill="#FFFFFF" />
              <text class="s2-t" x="100" y="238" text-anchor="middle" font-size="22">${F.income}</text>
              <text class="s2-t" x="100" y="254" text-anchor="middle" font-size="10.5" data-layout-ignore>A YEAR, BEFORE TAX</text>
              <line class="s2-ln2" x1="52" x2="148" y1="262" y2="262" style="--ink:#B9B4C9" />
              <line class="s2-ln2" x1="52" x2="120" y1="270" y2="270" style="--ink:#B9B4C9" />
            </g>
            <circle class="s2-ln" cx="52" cy="266" r="12" fill="#F6CDAE" /><circle class="s2-ln" cx="148" cy="266" r="12" fill="#F6CDAE" />
          </g>
        </g>
      </svg>`;
    const js = `      const C = ${JSON.stringify(C)};
        const pop = (sel, at, d = 0.45) => tl.fromTo(sel, { scale: 0, opacity: 0, transformOrigin: "50% 50%" }, { scale: 1, opacity: 1, duration: d, ease: "back.out(1.7)" }, at);
        const move = (c, at, d = 0.95, ease = "power2.inOut") => tl.to("#s2-cam", { ...c, duration: d, ease: ease, force3D: false }, at);
        gsap.set("#s2-cam", { svgOrigin: "0 0" });
        // arrive from the push-in, settle on the wide shot
        tl.fromTo("#s2-cam", cam(960, 500, 1), { ...cam(600, 470, 0.9), duration: 1.1, ease: "power3.out", force3D: false }, 0);
        tl.fromTo("#s2-tag", { rotation: -80, opacity: 0, transformOrigin: "0% 50%" }, { rotation: 5, opacity: 1, duration: 0.75, ease: "back.out(1.8)" }, C.price - 0.2);
        // the deposit
        move(cam(60, 590, 1.2), C.L3 - 0.25);
        pop("#s2-jar", C.deposit - 0.1);
        tl.fromTo(".s2-coin", { y: -330, opacity: 0 }, { y: 0, opacity: 1, duration: 0.42, stagger: 0.13, ease: "bounce.out" }, C.deposit + 0.3);
        tl.fromTo("#s2-jlabel", { opacity: 0, x: 40 }, { opacity: 1, x: 0, duration: 0.4, ease: "expo.out" }, C.dep27 - 0.1);
        // the mortgage fills the house
        move(cam(1010, 480, 0.9), C.L4 - 0.3);
        tl.fromTo("#s2-dep", { scaleY: 0, transformOrigin: "50% 100%" }, { scaleY: 1, duration: 0.4, ease: "power3.out" }, C.L4 + 0.15);
        tl.fromTo("#s2-depline", { opacity: 0 }, { opacity: 1, duration: 0.1 }, C.L4 + 0.5);
        tl.fromTo("#s2-dlabel", { opacity: 0, x: -30 }, { opacity: 1, x: 0, duration: 0.35, ease: "expo.out" }, C.L4 + 0.4);
        tl.fromTo("#s2-mort", { scaleY: 0, transformOrigin: "50% 100%" }, { scaleY: 1, duration: Math.max(1, C.four - 0.5 - C.mortgage), ease: "power1.inOut" }, C.mortgage - 0.1);
        tl.fromTo("#s2-mlabel", { opacity: 0, x: -30 }, { opacity: 1, x: 0, duration: 0.4, ease: "expo.out" }, C.m245 - 0.1);
        tl.fromTo(".s2-div", { scaleX: 0, transformOrigin: "0% 50%" }, { scaleX: 1, duration: 0.3, stagger: 0.09, ease: "power3.out" }, C.four - 0.15);
        tl.fromTo("#s2-x45", { opacity: 0, scale: 1.5, transformOrigin: "50% 50%" }, { opacity: 1, scale: 1, duration: 0.35, ease: "expo.out" }, C.four + 0.2);
        // the income it needs
        tl.to("#s2-jlabel", { opacity: 0, duration: 0.25, ease: "power1.in" }, C.L5 - 0.35);
        move(cam(-150, 540, 1.35), C.L5 - 0.3);
        pop("#s2-slip", C.earn - 0.05, 0.4);
        move(cam(-150, 482, 2.5), C.n54 - 0.15, 1.1);
        // pull back out to the street
        move(cam(960, 482, 0.25), C.D - 0.4, 0.4, "power3.in");`;
    return sceneFile("s2", style, body, js);
  }

  // ---------- scene 3: test all one hundred ----------
  function s3() {
    const g = grid("s3");
    const C = {
      D: D.s3, N: data.incomeShare, M: data.savingsShare,
      only6: loc("s3", cue("l6", "Only")), n44: loc("s3", cue("l6", String(data.incomeShare))),
      L7: loc("s3", L("l7")), only7: loc("s3", cue("l7", "only")), n33: loc("s3", cue("l7", String(data.savingsShare))),
      both: loc("s3", cue("l7", "both")), tx: r3(TC.x), ty: r3(TC.y),
    };
    const style = css("s3") + `
      .s3-slot { top: 34px; }
      .s3-lab { font-size: 38px; margin-bottom: 10px; }
      .s3-big { font-size: 98px; letter-spacing: -0.02em; }
      .s3-big b { background: ${YELLOW}; padding: 0 16px; border-radius: 16px; display: inline-block; min-width: 150px; text-align: center; }
      #s3-a { left: 150px; } #s3-b { left: 1010px; }
      #s3-stamp { left: 0; width: 1920px; top: 430px; text-align: center; font-size: 150px; }
      #s3-stamp span { display: inline-block; background: ${YELLOW}; border: 8px solid ${INK}; border-radius: 28px; padding: 18px 48px; box-shadow: 14px 14px 0 ${INK}; }
      #s3-iris { position: absolute; inset: 0; background: ${BLUE}; }`;
    const body = `    <svg id="s3-svg" class="s3-svg" viewBox="0 0 1920 1080" width="1920" height="1080" style="--sw: 2.6px">
        <defs>${houseSymbol("s3")}
        </defs>
        <g id="s3-cam">
          ${g.roads}
          <g id="s3-houses">
          ${g.houses}</g>
        </g>
      </svg>
      <div id="s3-a" class="s3-h s3-slot"><div class="s3-lab">EARN ${F.incomeCut} OR MORE</div><div class="s3-big"><b id="s3-na">100</b> IN 100</div></div>
      <div id="s3-b" class="s3-h s3-slot"><div class="s3-lab">HAVE ${F.savingsCut} OR MORE SAVED</div><div class="s3-big"><b id="s3-nb">100</b> IN 100</div></div>
      <div id="s3-stamp" class="s3-h" data-layout-allow-overlap data-layout-allow-occlusion><span id="s3-stamp-in">YOU NEED BOTH</span></div>
      <div id="s3-iris" data-layout-allow-occlusion></div>`;
    const js = `      const C = ${JSON.stringify(C)};
        gsap.set("#s3-cam", { svgOrigin: "0 0" });
        tl.fromTo("#s3-cam", cam(C.tx, C.ty, 3.2), { ...cam(960, 500, 1), duration: 1.1, ease: "power3.out", force3D: false }, 0);
        // switch houses off from the last one down to the count, with the counter in step
        const sweep = (numSel, keep, at, d) => {
          const el = document.querySelector(numSel);
          const o = { v: 100 };
          tl.fromTo(o, { v: 100 }, { v: keep, duration: d, ease: "none", onUpdate: () => { el.textContent = Math.round(o.v); } }, at);
          for (let i = 99; i >= keep; i--)
            tl.fromTo("#s3-g" + i, { opacity: 0 }, { opacity: 1, duration: 0.18, ease: "power1.out", immediateRender: false }, at + ((99 - i) / (100 - keep)) * d);
        };
        tl.fromTo("#s3-a", { opacity: 0, filter: "blur(8px)" }, { opacity: 1, filter: "blur(0px)", duration: 0.2, ease: "power2.out" }, C.only6 - 0.15);
        sweep("#s3-na", C.N, C.n44 - 0.35, 1.3);
        tl.to(".s3-grey", { opacity: 0, duration: 0.35, ease: "power1.inOut" }, C.L7 - 0.1);
        tl.fromTo("#s3-b", { opacity: 0, filter: "blur(8px)" }, { opacity: 1, filter: "blur(0px)", duration: 0.2, ease: "power2.out" }, C.only7 - 0.15);
        sweep("#s3-nb", C.M, C.n33 - 0.35, 1.3);
        tl.fromTo("#s3-stamp-in", { opacity: 0, scale: 1.8, rotation: -14 }, { opacity: 1, scale: 1, rotation: -4, duration: 0.32, ease: "expo.out" }, C.both - 0.05);
        tl.fromTo("#s3-iris", { clipPath: "circle(0px at " + C.tx + "px " + C.ty + "px)" }, { clipPath: "circle(1500px at " + C.tx + "px " + C.ty + "px)", duration: 0.5, ease: "power2.in" }, C.D - 0.5);`;
    return sceneFile("s3", style, body, js);
  }

  // ---------- scene 4: what it costs each month ----------
  function s4() {
    let ticks = "";
    for (let k = 0; k < data.termYears; k++) ticks += `<i class="s4-tick"></i>`;
    const C = {
      D: D.s4, monthly,
      L8: loc("s4", L("l8")), costs: loc("s4", cue("l8", "costs")), month: loc("s4", cue("l8", "month")), n25: loc("s4", cue("l8", String(data.termYears))),
      L9: loc("s4", L("l9")), most: loc("s4", cue("l9", "most")), avg: loc("s4", cue("l9", "average")), isnt: loc("s4", cue("l9", "isn")),
    };
    const style = css("s4", BLUE) + `
      .s4-h { color: #FFFFFF; }
      #s4-every { left: 760px; top: 296px; font-size: 62px; }
      #s4-num { left: 748px; top: 372px; font-size: 270px; letter-spacing: -0.03em; color: ${YELLOW}; text-shadow: ${ring(9)}, 8px 12px 0 ${INK}; }
      #s4-ticks { left: 760px; top: 692px; display: flex; gap: 10px; }
      .s4-tick { display: block; width: 30px; height: 30px; border: 5px solid ${INK}; border-radius: 7px; background: #FFFFFF; }
      #s4-sub { left: 760px; top: 752px; font-size: 32px; font-weight: 700; }
      #s4-f1 { left: 760px; top: 348px; font-size: 56px; }
      #s4-f2 { left: 760px; top: 436px; font-size: 100px; }
      #s4-f3 { left: 760px; top: 566px; font-size: 100px; }
      #s4-f3 b { display: inline-block; background: ${YELLOW}; color: ${INK}; padding: 6px 24px; border-radius: 20px; border: 7px solid ${INK}; }
      #s4-src { left: 150px; top: 44px; font-size: 28px; font-weight: 700; }
      .s4-w { display: inline-block; }`;
    const body = `    <svg id="s4-svg" class="s4-svg" viewBox="0 0 1920 1080" width="1920" height="1080" style="--sw: 7px">
        <defs>${houseSymbol("s4")}
        </defs>
        <g id="s4-houseg"><use href="#s4-house" x="150" y="310" width="520" height="520" style="--wall:#FFFFFF;--roof:${YELLOW};--door:#E08D74;--win:#DDF1F8" /></g>
      </svg>
      <div id="s4-every" class="s4-h">EVERY MONTH</div>
      <div id="s4-num" class="s4-h">£0</div>
      <div id="s4-ticks" class="s4-h">${ticks}</div>
      <div id="s4-sub" class="s4-h">${F.mortgage} REPAID OVER ${data.termYears} YEARS AT ${data.rate}% · ILLUSTRATIVE</div>
      <div id="s4-f1" class="s4-h"><span class="s4-w s4-f1w">FOR</span> <span class="s4-w s4-f1w">MOST</span> <span class="s4-w s4-f1w">HOUSEHOLDS</span></div>
      <div id="s4-f2" class="s4-h"><span class="s4-w s4-f2w">THE</span> <span class="s4-w s4-f2w">AVERAGE</span> <span class="s4-w s4-f2w">HOME</span></div>
      <div id="s4-f3" class="s4-h"><span class="s4-w s4-f3w">ISN'T</span> <b class="s4-w s4-f3w">AVERAGE</b></div>
      <div id="s4-src" class="s4-h">SOURCES: UK HOUSE PRICE INDEX SEP 2026 · DWP FAMILY RESOURCES SURVEY 2024–25 · MONEYFACTS DEC 2026</div>`;
    const js = `      const C = ${JSON.stringify(C)};
        const fmt = (n) => "£" + Math.round(n).toLocaleString("en-GB");
        tl.fromTo("#s4-houseg", { scale: 0.5, opacity: 0, transformOrigin: "50% 100%" }, { scale: 1, opacity: 1, duration: 0.6, ease: "back.out(1.6)" }, 0.05);
        tl.fromTo("#s4-every", { opacity: 0, filter: "blur(8px)" }, { opacity: 1, filter: "blur(0px)", duration: 0.2, ease: "power2.out" }, C.L8 + 0.1);
        const num = document.querySelector("#s4-num");
        const o = { v: 0 };
        tl.fromTo("#s4-num", { opacity: 0 }, { opacity: 1, duration: 0.12 }, C.costs - 0.1);
        tl.fromTo(o, { v: 0 }, { v: C.monthly, duration: 1.3, ease: "power2.out", onUpdate: () => { num.textContent = fmt(o.v); } }, C.costs - 0.1);
        tl.fromTo("#s4-sub", { opacity: 0, x: 30 }, { opacity: 1, x: 0, duration: 0.35, ease: "expo.out" }, C.month);
        tl.fromTo(".s4-tick", { opacity: 0, scale: 0.3 }, { opacity: 1, scale: 1, backgroundColor: "${YELLOW}", duration: 0.2, stagger: 0.045, ease: "back.out(2)" }, C.n25 - 0.3);
        tl.to(["#s4-every", "#s4-num", "#s4-ticks", "#s4-sub"], { opacity: 0, filter: "blur(10px)", duration: 0.22, ease: "power2.in" }, C.L9 - 0.15);
        wordsIn(".s4-f1w", C.most - 0.25);
        wordsIn(".s4-f2w", C.avg - 0.2, 0.1);
        tl.fromTo(".s4-f3w", { opacity: 0, scale: 1.5 }, { opacity: 1, scale: 1, duration: 0.3, stagger: 0.22, ease: "expo.out" }, C.isnt - 0.05);
        tl.fromTo("#s4-src", { opacity: 0 }, { opacity: 0.92, duration: 0.4, ease: "power1.out" }, C.L9 + 0.1);`;
    return sceneFile("s4", style, body, js);
  }

  return [
    { id: "s1", start: T.s1, dur: D.s1, html: s1() },
    { id: "s2", start: T.s2, dur: D.s2, html: s2() },
    { id: "s3", start: T.s3, dur: D.s3, html: s3() },
    { id: "s4", start: T.s4, dur: D.s4, html: s4() },
  ];
}
