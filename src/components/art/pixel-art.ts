const C = {
  cream: "#FFF6E8",
  paper: "#FFFDF6",
  sand: "#FFEED4",
  sandDeep: "#F2D9B4",
  clay: "#9C4A1F",
  clayDark: "#7F3A16",
  sage: "#6E8F5E",
  sageDark: "#4F6B44",
  gold: "#E0A93B",
  goldSoft: "#F0C86A",
  ink: "#3B2A1E",
  inkSoft: "#6B5744",
  border: "#E3CDA9",
  rose: "#C96D62",
  roseSoft: "#E8A0A0",
  indigo: "#3E4C6D",
  indigoSoft: "#A8B8D4",
  white: "#FFFFFF",
};

const px = (x: number, y: number, w: number, h: number, fill: string) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"/>`;

const svg = (inner: string, viewBox: string, extra = "") =>
  `<svg class="pixel-art" viewBox="${viewBox}" shape-rendering="crispEdges" ${extra}>${inner}</svg>`;

function dither(w: number, h: number, color: string, step: number, offset: number) {
  let out = "";
  for (let y = offset; y < h; y += step) {
    for (let x = offset; x < w; x += step) {
      if ((x + y) % (step * 2) === 0) out += px(x, y, 1, 1, color);
    }
  }
  return out;
}

function stitchLine(x1: number, y: number, x2: number, color: string, dash = 1, gap = 1) {
  let out = "";
  for (let x = x1; x < x2; x += dash + gap) {
    out += px(x, y, Math.min(dash, x2 - x), 1, color);
  }
  return out;
}

function pixelDisc(cx: number, cy: number, r: number, fill: string) {
  let out = "";
  for (let y = -r; y <= r; y += 1) {
    const span = Math.floor(Math.sqrt(r * r - y * y));
    out += px(cx - span, cy + y, span * 2 + 1, 1, fill);
  }
  return out;
}

function coverShell(inner: string, bg?: string) {
  return svg(
    px(0, 0, 32, 24, bg || C.sand) +
      dither(32, 24, C.sandDeep, 5, 2) +
      inner +
      px(0, 22, 32, 2, C.sandDeep) +
      stitchLine(2, 1, 30, C.border, 1, 1),
    "0 0 32 24",
    'aria-hidden="true"'
  );
}

function flower(cx: number, cy: number, petal: string, center: string, scale = 1) {
  const s = scale;
  return (
    px(cx - 2 * s, cy - 4 * s, 4 * s, 3 * s, petal) +
    px(cx - 4 * s, cy - 2 * s, 3 * s, 4 * s, petal) +
    px(cx + 2 * s, cy - 2 * s, 3 * s, 4 * s, petal) +
    px(cx - 2 * s, cy + 2 * s, 4 * s, 3 * s, petal) +
    px(cx - 1 * s, cy - 1 * s, 3 * s, 3 * s, center)
  );
}

function spool(x: number, y: number, w: number, h: number, thread: string) {
  const body = Math.max(1, h - 4);
  let out = px(x, y, w, 2, C.ink) + px(x, y + 2, w, body, thread) + px(x, y + h - 2, w, 2, C.ink);
  if (h > 6) out += px(x + 1, y + 3, 1, h - 6, C.white);
  return out;
}

function coverHoop() {
  const inner =
    px(5, 3, 22, 18, C.paper) +
    pixelDisc(16, 11, 9, C.clay) +
    pixelDisc(16, 11, 7, C.clayDark) +
    pixelDisc(16, 11, 6, C.paper) +
    flower(16, 10, C.rose, C.gold, 1) +
    px(15, 15, 2, 4, C.sageDark) +
    px(12, 16, 3, 2, C.sage) +
    px(18, 17, 3, 2, C.sage) +
    px(15, 2, 2, 2, C.gold) +
    spool(3, 15, 3, 6, C.sage) +
    spool(27, 14, 3, 7, C.gold) +
    px(24, 19, 4, 1, C.ink) +
    px(27, 17, 1, 2, C.ink);
  return coverShell(inner);
}

function coverMachine() {
  const inner =
    px(3, 5, 26, 13, C.paper) +
    px(5, 16, 22, 2, C.sandDeep) +
    px(8, 14, 12, 2, C.ink) +
    px(10, 8, 3, 7, C.clay) +
    px(10, 7, 11, 3, C.clay) +
    px(19, 9, 3, 5, C.clayDark) +
    px(20, 14, 1, 2, C.ink) +
    px(21, 16, 1, 1, C.gold) +
    pixelDisc(9, 11, 2, C.ink) +
    px(8, 10, 1, 1, C.goldSoft) +
    px(13, 16, 9, 2, C.sage) +
    stitchLine(14, 17, 21, C.paper, 1, 1) +
    spool(15, 4, 2, 3, C.rose) +
    px(23, 4, 4, 1, C.ink) +
    px(25, 3, 1, 2, C.ink) +
    px(4, 19, 6, 1, C.inkSoft);
  return coverShell(inner);
}

function foldedCloth(
  x: number,
  y: number,
  w: number,
  h: number,
  body: string,
  trim: string,
  collar: string
) {
  return (
    px(x, y, w, h, body) +
    px(x, y, w, 1, trim) +
    px(x + Math.floor(w / 2) - 2, y + 1, 4, 1, collar) +
    px(x + Math.floor(w / 2) - 1, y + 2, 2, 2, collar) +
    px(x + 1, y + h - 1, w - 2, 1, trim) +
    px(x + 2, y + 3, 1, h - 5, C.white)
  );
}

function coverUniform() {
  const inner =
    px(4, 3, 24, 18, C.paper) +
    foldedCloth(7, 5, 18, 5, C.white, C.sandDeep, C.indigoSoft) +
    foldedCloth(7, 10, 18, 5, C.indigoSoft, C.indigo, C.white) +
    foldedCloth(7, 15, 18, 5, C.sage, C.sageDark, C.goldSoft) +
    px(9, 3, 14, 1, C.ink) +
    px(24, 6, 1, 1, C.gold) +
    px(24, 11, 1, 1, C.gold) +
    px(24, 16, 1, 1, C.gold) +
    px(4, 21, 24, 1, C.inkSoft);
  return coverShell(inner);
}

function coverMukena() {
  const inner =
    px(4, 3, 24, 18, C.sageDark) +
    dither(28, 18, C.sage, 4, 5) +
    px(8, 4, 16, 1, C.ink) +
    px(10, 5, 1, 3, C.ink) +
    px(21, 5, 1, 3, C.ink) +
    px(11, 6, 10, 6, C.paper) +
    px(12, 5, 8, 1, C.paper) +
    px(13, 7, 6, 1, C.sandDeep) +
    px(10, 12, 12, 7, C.paper) +
    px(9, 18, 14, 2, C.paper) +
    px(9, 20, 2, 1, C.sandDeep) +
    px(12, 20, 2, 1, C.sandDeep) +
    px(15, 20, 2, 1, C.sandDeep) +
    px(18, 20, 2, 1, C.sandDeep) +
    px(21, 20, 1, 1, C.sandDeep) +
    stitchLine(11, 14, 21, C.goldSoft, 1, 1) +
    stitchLine(10, 17, 22, C.goldSoft, 1, 1) +
    flower(16, 14, C.goldSoft, C.gold, 0.5) +
    px(5, 5, 2, 2, C.gold);
  return coverShell(inner);
}

function coverKebaya() {
  const inner =
    px(3, 3, 26, 18, C.sand) +
    dither(29, 19, C.sandDeep, 5, 4) +
    px(6, 5, 20, 1, C.ink) +
    px(9, 6, 1, 2, C.ink) +
    px(22, 6, 1, 2, C.ink) +
    px(10, 7, 12, 3, C.rose) +
    px(8, 8, 2, 8, C.rose) +
    px(22, 8, 2, 8, C.rose) +
    px(11, 10, 10, 8, C.rose) +
    px(9, 14, 3, 2, C.roseSoft) +
    px(20, 14, 3, 2, C.roseSoft) +
    px(10, 18, 12, 2, C.roseSoft) +
    px(13, 8, 1, 2, C.roseSoft) +
    px(18, 8, 1, 2, C.roseSoft) +
    px(14, 10, 1, 1, C.goldSoft) +
    px(17, 11, 1, 1, C.goldSoft) +
    px(15, 13, 1, 1, C.goldSoft) +
    px(13, 15, 1, 1, C.goldSoft) +
    px(18, 16, 1, 1, C.goldSoft) +
    flower(16, 13, C.roseSoft, C.goldSoft, 0.45) +
    px(6, 20, 20, 1, C.inkSoft);
  return coverShell(inner);
}

function coverBatik() {
  let pattern = "";
  for (let y = 7; y < 18; y += 3) {
    for (let x = 8; x < 25; x += 4) {
      pattern += px(x, y, 2, 1, C.indigo);
      pattern += px(x + 2, y + 1, 1, 1, C.goldSoft);
    }
  }
  const inner =
    px(4, 3, 24, 18, C.sand) +
    dither(29, 21, C.sandDeep, 5, 3) +
    px(6, 5, 20, 14, C.indigo) +
    px(7, 6, 18, 12, C.indigoSoft) +
    pattern +
    px(5, 4, 22, 1, C.ink) +
    px(5, 19, 22, 1, C.ink) +
    px(6, 5, 1, 14, C.gold) +
    px(25, 5, 1, 14, C.gold) +
    px(11, 18, 10, 3, C.ink) +
    px(12, 19, 8, 1, C.paper) +
    px(13, 20, 6, 1, C.goldSoft);
  return coverShell(inner);
}

function hijabShape(x: number, y: number, w: number, h: number, body: string, shade: string) {
  return (
    px(x, y, w, 1, shade) +
    px(x - 1, y + 1, w + 2, h - 5, body) +
    px(x, y + h - 4, w, 2, body) +
    px(x + 2, y + h - 2, w - 4, 1, shade) +
    px(x + Math.floor(w / 2), y + h - 1, 1, 1, shade) +
    px(x - 2, y + 3, 1, h - 8, shade) +
    px(x + w + 1, y + 3, 1, h - 8, shade)
  );
}

function coverHijab() {
  const inner =
    px(4, 3, 24, 18, C.paper) +
    px(6, 4, 20, 1, C.ink) +
    px(8, 5, 1, 3, C.ink) +
    px(23, 5, 1, 3, C.ink) +
    hijabShape(7, 7, 5, 11, C.sage, C.sageDark) +
    hijabShape(13, 6, 6, 13, C.rose, C.roseSoft) +
    hijabShape(20, 7, 5, 11, C.indigoSoft, C.indigo) +
    px(8, 9, 3, 1, C.goldSoft) +
    px(14, 9, 4, 1, C.goldSoft) +
    px(21, 10, 3, 1, C.goldSoft) +
    px(6, 19, 20, 1, C.inkSoft);
  return coverShell(inner);
}

function coverBag() {
  const inner =
    px(4, 3, 24, 18, C.sand) +
    dither(30, 20, C.sandDeep, 5, 4) +
    px(10, 6, 1, 4, C.ink) +
    px(11, 5, 3, 1, C.ink) +
    px(14, 6, 4, 1, C.ink) +
    px(18, 7, 1, 3, C.ink) +
    px(9, 10, 14, 10, C.goldSoft) +
    px(8, 11, 16, 8, C.goldSoft) +
    px(8, 19, 16, 1, C.clay) +
    stitchLine(10, 12, 22, C.paper, 1, 1) +
    stitchLine(10, 18, 22, C.paper, 1, 1) +
    flower(16, 15, C.rose, C.paper, 0.55) +
    px(15, 17, 2, 2, C.sageDark) +
    px(20, 11, 1, 1, C.clay);
  return coverShell(inner);
}

function coverSeragam() {
  const inner =
    px(4, 3, 24, 18, C.sage) +
    dither(30, 20, C.sageDark, 6, 4) +
    px(7, 5, 18, 1, C.ink) +
    px(9, 6, 1, 3, C.ink) +
    px(22, 6, 1, 3, C.ink) +
    px(10, 6, 12, 4, C.paper) +
    px(9, 9, 2, 7, C.paper) +
    px(21, 9, 2, 7, C.paper) +
    px(11, 10, 10, 7, C.paper) +
    px(14, 6, 1, 3, C.indigoSoft) +
    px(17, 6, 1, 3, C.indigoSoft) +
    px(11, 10, 2, 2, C.indigoSoft) +
    px(15, 11, 1, 1, C.indigo) +
    px(16, 13, 1, 1, C.indigo) +
    px(15, 15, 1, 1, C.indigo) +
    px(10, 16, 12, 2, C.indigo) +
    px(11, 18, 10, 2, C.indigoSoft) +
    stitchLine(11, 17, 21, C.goldSoft, 1, 1) +
    px(6, 20, 20, 1, C.inkSoft);
  return coverShell(inner);
}

function coverSulam() {
  const inner =
    px(4, 3, 24, 18, C.paper) +
    px(5, 4, 22, 16, C.sand) +
    stitchLine(7, 6, 25, C.rose, 1, 1) +
    stitchLine(7, 9, 25, C.gold, 1, 1) +
    stitchLine(7, 12, 25, C.sage, 1, 1) +
    stitchLine(7, 15, 25, C.rose, 1, 1) +
    stitchLine(7, 18, 25, C.gold, 1, 1) +
    flower(16, 12, C.rose, C.gold, 0.8) +
    px(15, 15, 2, 3, C.sageDark) +
    px(12, 16, 4, 2, C.sage) +
    px(17, 17, 4, 2, C.sage) +
    px(8, 7, 1, 1, C.ink) +
    px(24, 18, 1, 1, C.ink) +
    px(24, 5, 3, 1, C.ink) +
    px(26, 4, 1, 2, C.ink);
  return coverShell(inner);
}

export function placeholder() {
  const inner =
    px(4, 3, 24, 18, C.paper) +
    stitchLine(6, 5, 26, C.border, 1, 1) +
    stitchLine(6, 18, 26, C.border, 1, 1) +
    px(7, 6, 1, 12, C.border) +
    px(24, 6, 1, 12, C.border) +
    px(13, 7, 6, 1, C.inkSoft) +
    px(19, 8, 1, 3, C.inkSoft) +
    px(14, 10, 6, 1, C.inkSoft) +
    px(16, 11, 2, 2, C.inkSoft) +
    px(16, 14, 2, 1, C.inkSoft) +
    px(16, 16, 2, 2, C.clay) +
    spool(8, 16, 3, 4, C.border) +
    px(22, 14, 4, 1, C.border) +
    px(25, 12, 1, 2, C.border) +
    px(24, 10, 3, 1, C.inkSoft);
  return coverShell(inner);
}

export function emptyBasket() {
  const inner =
    px(8, 13, 16, 8, C.gold) +
    px(7, 14, 18, 5, C.gold) +
    px(9, 12, 14, 1, C.ink) +
    px(11, 9, 1, 4, C.ink) +
    px(10, 8, 3, 1, C.ink) +
    px(20, 9, 1, 4, C.ink) +
    px(19, 8, 3, 1, C.ink) +
    stitchLine(10, 16, 22, C.clay, 1, 1) +
    stitchLine(10, 18, 22, C.clay, 1, 1) +
    px(16, 19, 1, 2, C.clay) +
    px(19, 5, 1, 4, C.inkSoft) +
    px(20, 4, 1, 1, C.inkSoft) +
    px(5, 20, 22, 1, C.sandDeep);
  return svg(px(0, 0, 32, 24, C.paper) + dither(32, 24, C.sandDeep, 5, 3) + inner, "0 0 32 24");
}

export function lostThread() {
  const inner =
    px(6, 6, 20, 12, C.paper) +
    stitchLine(8, 8, 24, C.border, 1, 1) +
    px(10, 10, 4, 2, C.clay) +
    px(18, 10, 4, 2, C.clay) +
    px(15, 9, 2, 4, C.clayDark) +
    px(9, 15, 14, 1, C.inkSoft) +
    px(12, 13, 8, 1, C.inkSoft) +
    px(22, 3, 1, 7, C.ink) +
    px(21, 2, 1, 1, C.ink) +
    px(23, 10, 3, 1, C.rose) +
    px(25, 11, 1, 3, C.rose) +
    px(23, 14, 2, 1, C.rose) +
    px(21, 15, 2, 1, C.rose) +
    px(19, 16, 2, 1, C.rose);
  return svg(px(0, 0, 32, 24, C.sand) + dither(32, 24, C.sandDeep, 5, 2) + inner, "0 0 32 24");
}

export function ledger() {
  const inner =
    px(6, 3, 20, 18, C.clayDark) +
    px(7, 4, 18, 16, C.paper) +
    px(8, 5, 16, 1, C.border) +
    px(14, 4, 1, 16, C.sandDeep) +
    stitchLine(9, 7, 13, C.inkSoft, 1, 1) +
    stitchLine(9, 10, 13, C.inkSoft, 1, 1) +
    stitchLine(9, 13, 13, C.inkSoft, 1, 1) +
    stitchLine(9, 16, 13, C.inkSoft, 1, 1) +
    px(15, 7, 3, 3, C.rose) +
    px(19, 8, 4, 1, C.sage) +
    px(16, 11, 7, 1, C.sage) +
    px(16, 14, 5, 1, C.gold) +
    px(16, 17, 6, 1, C.inkSoft) +
    px(3, 6, 2, 13, C.gold) +
    px(4, 5, 1, 15, C.goldSoft) +
    px(22, 2, 7, 1, C.ink) +
    px(27, 3, 1, 6, C.ink) +
    px(26, 9, 1, 1, C.ink) +
    px(25, 10, 1, 1, C.ink) +
    px(24, 11, 2, 1, C.rose);
  return svg(px(0, 0, 32, 24, C.sand) + dither(32, 24, C.sandDeep, 5, 3) + inner, "0 0 32 24");
}

export function hero() {
  let h = "";
  h += px(0, 0, 80, 64, C.sand);
  h += dither(80, 64, C.sandDeep, 7, 3);
  h += px(0, 46, 80, 18, C.sandDeep);
  h += stitchLine(2, 62, 77, C.border, 2, 2);

  h += px(6, 7, 68, 3, C.ink);
  for (let i = 0; i < 9; i++) {
    const x = 7 + i * 7.4;
    h += px(x, 10, 7, 7, i % 2 === 0 ? C.clay : C.cream);
  }
  for (let i = 0; i < 18; i++) {
    const x = 7 + i * 3.7;
    h += px(x, 17, 4, 2, i % 2 === 0 ? C.clay : C.cream);
  }
  h += px(6, 7, 68, 1, C.clayDark);

  h += px(32, 19, 1, 3, C.ink);
  h += px(47, 19, 1, 3, C.ink);
  h += px(30, 22, 20, 10, C.clayDark);
  h += px(31, 23, 18, 8, C.gold);
  h += stitchLine(33, 24, 47, C.clayDark, 1, 1);
  h += `<text x="40" y="28.7" text-anchor="middle" font-family="'Press Start 2P', monospace" font-size="3" fill="${C.ink}">BORDIR</text>`;
  h += px(34, 30, 12, 1, C.clay);

  h += px(6, 37, 6, 9, C.sage);
  h += px(5, 38, 8, 7, C.sageDark);
  h += px(6, 39, 6, 5, C.sage);
  h += stitchLine(7, 41, 11, C.goldSoft, 1, 1);
  h += px(12, 39, 4, 7, C.rose);
  h += px(11, 40, 6, 5, C.roseSoft);
  h += px(12, 41, 4, 1, C.clay);
  h += px(12, 44, 4, 1, C.clay);
  h += px(16, 41, 4, 5, C.gold);
  h += px(15, 42, 6, 3, C.goldSoft);

  h += px(10, 46, 64, 2, C.ink);
  h += px(12, 48, 60, 6, C.clay);
  h += px(13, 49, 58, 4, C.clayDark);
  h += stitchLine(15, 51, 68, C.goldSoft, 2, 2);

  h += px(24, 38, 2, 8, C.ink);
  h += px(24, 36, 7, 3, C.ink);
  h += px(30, 39, 4, 5, C.ink);
  h += px(33, 44, 1, 4, C.ink);
  h += px(34, 47, 1, 1, C.goldSoft);
  h += pixelDisc(21, 42, 3, C.ink);
  h += pixelDisc(21, 42, 1, C.goldSoft);
  h += px(26, 45, 11, 3, C.sage);
  h += stitchLine(27, 46, 36, C.cream, 1, 1);
  h += px(26, 34, 5, 2, C.ink);
  h += spool(28, 31, 2, 4, C.rose);
  h += spool(31, 32, 2, 3, C.gold);

  h += pixelDisc(61, 39, 9, C.clay);
  h += pixelDisc(61, 39, 7, C.clayDark);
  h += pixelDisc(61, 39, 6, C.paper);
  h += flower(61, 37, C.rose, C.gold, 1.2);
  h += px(60, 43, 2, 3, C.sageDark);
  h += px(56, 44, 5, 2, C.sage);
  h += px(63, 45, 5, 2, C.sage);
  h += px(60, 29, 2, 2, C.gold);
  h += px(58, 30, 1, 1, C.ink);
  h += px(64, 30, 1, 1, C.ink);

  h += spool(15, 41, 3, 5, C.gold);
  h += spool(46, 41, 3, 5, C.sage);
  h += px(49, 43, 3, 1, C.inkSoft);
  h += px(51, 41, 1, 2, C.inkSoft);

  h += px(70, 38, 2, 8, C.inkSoft);
  h += px(68, 40, 1, 1, C.sage);
  h += px(67, 41, 2, 1, C.sage);
  h += px(65, 42, 3, 1, C.sage);
  h += px(71, 41, 2, 1, C.sage);
  h += px(72, 42, 2, 1, C.sage);
  h += px(68, 46, 6, 3, C.clay);
  h += px(69, 45, 4, 1, C.clayDark);

  h += px(37, 50, 2, 2, C.paper);
  h += px(38, 51, 1, 1, C.clay);
  h += px(41, 44, 1, 2, C.border);
  h += px(42, 43, 2, 1, C.border);
  h += px(43, 44, 1, 1, C.paper);

  h += px(59, 47, 6, 3, C.ink);
  h += px(60, 46, 4, 1, C.ink);
  h += px(61, 46, 1, 1, C.gold);
  h += px(63, 48, 1, 1, C.gold);
  h += px(57, 50, 1, 2, C.inkSoft);
  h += px(66, 50, 1, 2, C.inkSoft);

  return svg(h, "0 0 80 64", 'aria-hidden="true"');
}

export function monogram() {
  const inner =
    px(0, 0, 24, 24, C.clay) +
    px(2, 2, 20, 20, C.clayDark) +
    px(3, 3, 18, 18, C.clay) +
    px(6, 5, 12, 2, C.ink) +
    px(7, 7, 10, 8, C.gold) +
    px(9, 8, 1, 6, C.paper) +
    px(14, 8, 1, 6, C.paper) +
    px(10, 9, 1, 1, C.paper) +
    px(13, 9, 1, 1, C.paper) +
    px(10, 12, 1, 1, C.paper) +
    px(13, 12, 1, 1, C.paper) +
    px(6, 15, 12, 2, C.ink) +
    px(18, 3, 1, 8, C.paper) +
    px(19, 10, 2, 1, C.rose) +
    px(20, 11, 1, 3, C.rose) +
    px(18, 14, 2, 1, C.rose);
  return svg(inner, "0 0 24 24", 'aria-hidden="true"');
}

export function spoolMark() {
  return svg(
    px(4, 3, 8, 2, C.ink) +
      px(4, 5, 8, 8, C.gold) +
      px(6, 6, 1, 6, C.paper) +
      px(9, 6, 1, 6, C.clay) +
      px(4, 13, 8, 2, C.ink),
    "0 0 16 18",
    'aria-hidden="true"'
  );
}

const coverMap: Record<string, () => string> = {
  hoop: coverHoop,
  machine: coverMachine,
  uniform: coverUniform,
  mukena: coverMukena,
  kebaya: coverKebaya,
  batik: coverBatik,
  hijab: coverHijab,
  bag: coverBag,
  seragam: coverSeragam,
  sulam: coverSulam,
};

export function cover(kind: string): string {
  return (coverMap[kind] || placeholder)();
}
