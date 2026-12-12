// Thumbnail options for this video. Run: node pipeline/thumbnail.mjs videos/pension-neighbours
// Rules followed: at most three elements, at most five words, text that adds to the title rather than repeating it,
// nothing important in the bottom-right corner (the video's length is printed there), readable at 168x94.
export default function thumbnails({ data, character, neighbourHer, kit }) {
  const { INK, YELLOW } = kit;
  const gbp = (n) => "£" + Math.round(n).toLocaleString("en-GB");
  const P = data.pension;
  const t = (x, y, size, str, fill = INK, extra = "") =>
    `<text x="${x}" y="${y}" font-size="${size}" text-anchor="middle" fill="${fill}" ${extra}>${str}</text>`;
  const outlined = (x, y, size, str, fill, w = 14) => t(x, y, size, str, fill, `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" paint-order="stroke"`);
  const tag = (x, y, w, h, str, size, fill = YELLOW, rot = 0) =>
    `<g transform="rotate(${rot} ${x} ${y})"><rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="22" fill="${fill}" stroke="${INK}" stroke-width="9"/>${t(x, y + size * 0.35, size, str)}</g>`;

  // A: the two neighbours, one pot each. The gap is the story.
  const a = `
    <rect width="640" height="720" fill="#5B7FE8"/><rect x="640" width="640" height="720" fill="#E8785B"/>
    <rect x="632" width="16" height="720" fill="${INK}"/>
    ${character({ id: "ta1", view: "bust", face: "happy", x: -10, y: 205, scale: 1.62 })}
    ${neighbourHer({ id: "ta2", view: "bust", face: "worried", x: 640, y: 205, scale: 1.62 })}
    ${outlined(320, 160, 122, gbp(P.medianMen), "#FFFFFF", 22)}
    ${outlined(960, 160, 122, gbp(P.medianWomen), "#FFFFFF", 22)}
    ${tag(640, 262, 470, 104, "SAME STREET", 60, YELLOW, -4)}`;

  // B: what the headline pot turns into each week.
  const b = `
    <rect width="1280" height="720" fill="#1E2A5A"/>
    ${character({ id: "tb1", view: "bust", face: "shocked", x: 690, y: 70, scale: 1.75 })}
    ${t(400, 150, 84, gbp(P.medianAll) + " POT", "#FFFFFF")}
    ${t(400, 262, 110, "=", "#FFFFFF")}
    ${tag(400, 400, 720, 200, gbp(data.derived.middleWeekly), 170, YELLOW, -3)}
    ${t(400, 610, 96, "A WEEK", "#FFFFFF")}`;

  // C: the fact most people do not expect.
  const c = `
    <rect width="1280" height="720" fill="${YELLOW}"/>
    ${character({ id: "tc1", view: "bust", face: "worried", pose: "think", x: 700, y: 80, scale: 1.72 })}
    ${t(400, 250, 158, P.noPrivatePensionPer100 + " IN 100")}
    ${tag(390, 400, 720, 130, "NO PRIVATE PENSION", 58, "#FFFFFF", -3)}
    ${t(390, 590, 64, "AGED 55 TO 64")}`;

  return { a, b, c };
}
