// Custom Bandar Lampung 2D bean-head cast, outfits, poses, painted signs, and 2D FX cards.
// Reuses the exact plum-ink, thick-thin outline, superellipse bean-head, and soft crescent shading style from toon.ts.
import { Pen, INK, SKIN, mul, mix, shade, headBlob, blobPts, thickAngle } from "./toon";

type P2 = [number, number];
type C3 = [number, number, number];
const SH_SKIN: C3 = [0.96, 0.86, 0.84];
const SH_CLOTH: C3 = [0.64, 0.66, 0.74];
const SH_HAIR: C3 = [0.62, 0.62, 0.7];
const WHITE = "#ffffff";
const MOUTH = "#5a1e28";
const TONGUE = "#e86e78";
const DEF_LIGHT = (-135 * Math.PI) / 180;
const rad = (d: number) => (d * Math.PI) / 180;

const ellPts = (cx: number, cy: number, rx: number, ry: number, a0 = 0, a1 = 360, rot = 0, n = 28): P2[] => {
  const c = Math.cos(rad(rot)), s = Math.sin(rad(rot)), pts: P2[] = [];
  for (let i = 0; i <= n; i++) {
    const a = rad(a0 + ((a1 - a0) * i) / n), x = rx * Math.cos(a), y = ry * Math.sin(a);
    pts.push([cx + x * c - y * s, cy + x * s + y * c]);
  }
  return pts;
};
const rrect = (x0: number, y0: number, x1: number, y1: number, r: number): P2[] => [
  ...ellPts(x1 - r, y0 + r, r, r, -90, 0, 0, 6),
  ...ellPts(x1 - r, y1 - r, r, r, 0, 90, 0, 6),
  ...ellPts(x0 + r, y1 - r, r, r, 90, 180, 0, 6),
  ...ellPts(x0 + r, y0 + r, r, r, 180, 270, 0, 6),
];
const curve = (a: P2, k: P2, b: P2, n = 10): P2[] => {
  const c: P2 = [2 * k[0] - (a[0] + b[0]) / 2, 2 * k[1] - (a[1] + b[1]) / 2], out: P2[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, s = 1 - t;
    out.push([s * s * a[0] + 2 * s * t * c[0] + t * t * b[0], s * s * a[1] + 2 * s * t * c[1] + t * t * b[1]]);
  }
  return out;
};
const taper = (p: Pen, a: P2, b: P2, w0: number, w1: number, col = INK) => {
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
  p.poly([
    [a[0] + nx * w0 / 2, a[1] + ny * w0 / 2],
    [b[0] + nx * w1 / 2, b[1] + ny * w1 / 2],
    [b[0] - nx * w1 / 2, b[1] - ny * w1 / 2],
    [a[0] - nx * w0 / 2, a[1] - ny * w0 / 2],
  ], col, 0);
};
const rnd = (seed: number, k: number) => {
  const x = Math.sin(seed * 127.1 + k * 311.7) * 43758.5453;
  return x - Math.floor(x);
};

export type Ep1Outfit = {
  id: string;
  jacket: string;
  pants: string;
  shoes: string;
  skin: string;
  hair: string;
  hijab?: string;
  helmet?: string;
  backpack?: string;
  collar?: string;
  tie?: string;
  glasses?: boolean;
  skirt?: string;
  stout?: boolean;
};

export const EP1_SKINS = ["#f5c9a0", "#e6b38a", "#d29970", "#f0cca8"];

export const HERO_UNI: Ep1Outfit = {
  id: "hero_uni",
  jacket: "#1f7a8c", // teal almamater/jaket kampus modern
  pants: "#2d3a4b",
  shoes: "#f2efe9",
  skin: "#f2c69c",
  hair: "#241c24",
  backpack: "#e8a838",
  collar: "#f6f7f9",
};

export const HERO_HIJAB: Ep1Outfit = {
  id: "hero_hijab",
  jacket: "#d95d43", // terakota hangat
  pants: "#2d3a4b",
  shoes: "#f4f1ea",
  skin: "#f5cfa8",
  hair: "#241c24",
  hijab: "#f2c14e", // kuning kunyit lembut
  skirt: "#33475e",
};

export const SMA_BOY: Ep1Outfit = {
  id: "sma_boy",
  jacket: "#f2f4f7",
  pants: "#566a82",
  shoes: "#23232a",
  skin: "#e9b990",
  hair: "#1f1b20",
  tie: "#4e627a",
  backpack: "#2d5a47",
};

export const SMA_GIRL: Ep1Outfit = {
  id: "sma_girl",
  jacket: "#f2f4f7",
  pants: "#566a82",
  skirt: "#566a82",
  shoes: "#23232a",
  skin: "#f5cca6",
  hair: "#221a22",
  hijab: "#f7f7f7",
  backpack: "#c74b50",
};

export const uniVariant = (v: number): Ep1Outfit => {
  const jackets = ["#2e8b76", "#c95b45", "#4c6cb8", "#d49a2a", "#7857a8", "#2d7d96"];
  const hijabs = ["#e8b84a", "#f0e2c8", "#5f8c7a", "#d97a82"];
  const skin = EP1_SKINS[v % EP1_SKINS.length];
  if (v % 3 === 0) {
    return {
      id: `uni_${v}`,
      jacket: jackets[v % jackets.length],
      pants: "#333f52",
      shoes: "#f0ece4",
      skin,
      hair: "#231a24",
      hijab: hijabs[v % hijabs.length],
      glasses: v % 2 === 0,
    };
  }
  return {
    id: `uni_${v}`,
    jacket: jackets[v % jackets.length],
    pants: "#2c3648",
    shoes: "#f0ece4",
    skin,
    hair: v % 2 === 0 ? "#231a24" : "#3a2820",
    backpack: ["#d9534f", "#3d5a80", "#e6a23c"][v % 3],
    glasses: v % 4 === 1,
  };
};

export const commuterOutfit = (v: number): Ep1Outfit => {
  const helmets = ["#e04b3e", "#2d82b7", "#f2c14e", "#f4f4f6", "#4f9a65"];
  const jackets = ["#3d4a5e", "#5b4840", "#2f5f68", "#6d4c68", "#8f6239"];
  return {
    id: `com_${v}`,
    jacket: jackets[v % jackets.length],
    pants: "#2d323e",
    shoes: "#1e1e26",
    skin: EP1_SKINS[v % EP1_SKINS.length],
    hair: "#201a20",
    helmet: helmets[v % helmets.length],
  };
};

export type Ep1Expr =
  | "proud"
  | "wide_rushed"
  | "sweat_balance"
  | "resigned"
  | "deadpan"
  | "spark"
  | "annoyed"
  | "happy"
  | "shock"
  | "bored"
  | "smile";

export type Ep1Pose =
  | "stand"
  | "walk"
  | "point_right"
  | "point_left"
  | "balance"
  | "umbrella_flip"
  | "phone"
  | "phone_pocket"
  | "crossed"
  | "hold_sign"
  | "hold_block"
  | "wave"
  | "sit_backseat"
  | "ride";

export type DrawCharOpts = {
  expr: Ep1Expr;
  pose: Ep1Pose;
  phase?: number;
  blink?: number;
  look?: number;
  facing?: -1 | 0 | 1;
  tilt?: number;
  headTilt?: number;
  seed?: number;
  light?: number;
  blockColor?: string;
  umbrellaColor?: string;
  waveT?: number;
};

const drawEyesAndMouth = (
  p: Pen,
  cx: number,
  cy: number,
  W: number,
  expr: Ep1Expr,
  facing: number,
  look: number,
  lid: number,
  skin: string,
  glasses?: boolean,
) => {
  const u = W / 100;
  const fx = cx + 6 * u * facing;
  const ex = 13 * u;
  const lw = 3.8 * u;
  const drawEye = (kind: string, x: number, side: number) => {
    const lx = x + look * 3 * u;
    if (lid >= 1 && kind !== "happy" && kind !== "squeeze") {
      p.stroke([[x - 8.5 * u, cy], [x + 8.5 * u, cy]], lw);
      return;
    }
    switch (kind) {
      case "dot":
        p.ell(lx, cy, 4 * u, 5.6 * u, INK, 0);
        break;
      case "lid":
        p.ell(lx, cy - u, 7.5 * u, 6.2 * u, INK, 0, 0, 180);
        p.stroke([[x - 9.5 * u, cy - u], [x + 9.5 * u, cy - u]], lw);
        break;
      case "slit":
        p.ell(lx, cy + 1 * u, 8 * u, 3.2 * u, INK, 0, 0, 180);
        p.stroke([[x - 10 * u, cy + 1 * u], [x + 10 * u, cy + 1 * u]], lw);
        break;
      case "happy":
        p.arc(x, cy + 3 * u, 8 * u, 6 * u, 200, 340, lw);
        break;
      case "shock":
        p.ell(x, cy, 10.5 * u, 10.5 * u, WHITE, 2.5 * u);
        p.dot(lx - side * 1.2 * u, cy + 1 * u, 3.2 * u);
        break;
      case "spark":
        p.ell(x, cy, 9.5 * u, 10.2 * u, WHITE, 2.4 * u);
        p.ell(lx, cy, 4.8 * u, 5.4 * u, INK, 0);
        p.dot(lx - 2.2 * u, cy - 2.6 * u, 2.4 * u, WHITE);
        break;
      case "squeeze":
        p.stroke([[x + 6 * u * side, cy - 5 * u], [x - 6 * u * side, cy], [x + 6 * u * side, cy + 5 * u]], lw);
        break;
      case "small":
        p.ell(lx, cy, 3.2 * u, 4.5 * u, INK, 0);
        break;
      default:
        p.ell(lx, cy, 3.8 * u, 5.2 * u, INK, 0);
    }
  };

  let eyeK = "dot";
  let brow: [number, number] = [0, -1];
  let mouthK = "smile";
  switch (expr) {
    case "proud": eyeK = "dot"; brow = [-2, -3]; mouthK = "smirk"; break;
    case "wide_rushed": eyeK = "shock"; brow = [-6, -4]; mouthK = "o"; break;
    case "sweat_balance": eyeK = "small"; brow = [-4, 3]; mouthK = "wave"; break;
    case "resigned": eyeK = "slit"; brow = [-2, 3]; mouthK = "frown"; break;
    case "deadpan": eyeK = "slit"; brow = [0, 0]; mouthK = "dash"; break;
    case "spark": eyeK = "spark"; brow = [-5, -4]; mouthK = "grin"; break;
    case "annoyed": eyeK = "lid"; brow = [4, -2]; mouthK = "frown"; break;
    case "happy": eyeK = "happy"; brow = [-3, -3]; mouthK = "grin"; break;
    case "shock": eyeK = "shock"; brow = [-7, -6]; mouthK = "O"; break;
    case "bored": eyeK = "lid"; brow = [1, 1]; mouthK = "dash"; break;
    case "smile": eyeK = "dot"; brow = [-1, -2]; mouthK = "smile"; break;
  }

  for (const side of [-1, 1]) {
    const x = fx + side * ex;
    drawEye(eyeK, x, side);
    const by = cy - 19 * u;
    if (eyeK === "shock" || eyeK === "spark") {
      p.arc(x, by - 5 * u, 8.5 * u, 3 * u, 200, 340, 3.8 * u);
    } else {
      taper(p, [x - side * 8.5 * u, by + brow[0] * u], [x + side * 8.5 * u, by + brow[1] * u], 4.8 * u, 2.4 * u);
    }
    if (glasses) {
      p.poly(rrect(x - 11.5 * u, cy - 8.5 * u, x + 11.5 * u, cy + 9 * u, 4 * u), null, 2.6 * u);
    }
  }
  if (glasses) {
    p.stroke([[fx - ex + 11.5 * u, cy - 1 * u], [fx + ex - 11.5 * u, cy - 1 * u]], 2.6 * u);
  }

  const mx = cx + 6 * u * facing;
  const my = cy + 20 * u;
  const mw = 3.8 * u;
  switch (mouthK) {
    case "dash": p.stroke([[mx - 7 * u, my], [mx + 7 * u, my - 0.6 * u]], mw); break;
    case "frown": p.arc(mx, my + 4 * u, 7.5 * u, 4 * u, 200, 340, mw); break;
    case "smirk": p.arc(mx + u, my - 2.5 * u, 8.5 * u, 4.5 * u, 10, 150, mw); break;
    case "smile": p.arc(mx, my - 3 * u, 9.5 * u, 5.2 * u, 15, 165, mw); break;
    case "grin":
      p.ell(mx, my - 1 * u, 12.5 * u, 8.5 * u, MOUTH, 0, 0, 180);
      p.clip([[mx - 13 * u, my - 1 * u], [mx + 13 * u, my - 1 * u], [mx + 13 * u, my + 2.5 * u], [mx - 13 * u, my + 2.5 * u]], () =>
        p.ell(mx, my - 1 * u, 12.5 * u, 8.5 * u, WHITE, 0, 0, 180));
      p.ell(mx + 1 * u, my + 4.5 * u, 4.5 * u, 2.4 * u, TONGUE, 0);
      p.ell(mx, my - 1 * u, 12.5 * u, 8.5 * u, null, 2.8 * u, 0, 180);
      break;
    case "o": p.ell(mx, my + 1 * u, 4.5 * u, 5.5 * u, MOUTH, 2.8 * u); break;
    case "O": p.ell(mx, my + 2 * u, 8.5 * u, 10.5 * u, MOUTH, 3.0 * u); break;
    case "wave": {
      const s: P2[] = [];
      for (let i = 0; i <= 12; i++) s.push([mx - 9 * u + i * 1.5 * u, my + 1.8 * u * Math.sin(i * 1.25)]);
      p.stroke(s, 3 * u);
      break;
    }
  }
  if (expr === "sweat_balance") {
    p.ell(cx + 39 * u * (facing || 1), cy - 20 * u, 4.2 * u, 7 * u, "#8bd6ff", 2.1 * u);
  }
  void skin;
};

/** Draw a bean-head cartoon character on a 600 x 1000 canvas (soles at y = 975). */
export const drawEp1Char = (p: Pen, o: Ep1Outfit, opts: DrawCharOpts) => {
  const {
    expr, pose, phase = 0, blink = 0, look = 0, facing = 0, tilt = 0, headTilt = 0,
    seed = 1, light = DEF_LIGHT, blockColor = "#42a87e", umbrellaColor = "#3d82d6", waveT = 0,
  } = opts;
  const two = Math.PI * 2;
  const H = headBlob(seed, o.stout ? 122 : 116, facing);
  const W = 2 * H.a, HH = 2 * H.b, u = W / 100;
  const torsoH = 1.1 * HH, legsH = 1.38 * HH;
  const tall = HH + torsoH + legsH, sole = 975;
  const bob = pose === "walk" ? 0.025 * tall * Math.cos(2 * two * phase) : pose === "balance" ? 4 * Math.sin(two * phase) : 0;
  const sit = pose === "sit_backseat" || pose === "ride";
  const torsoBot = sit ? sole - 0.36 * HH : sole - legsH + bob;
  const chin = torsoBot - torsoH, hc = chin - H.b, hipY = torsoBot - 0.1 * HH;
  const thick = thickAngle(light), ow = 5 * u;
  const legCol = mix(o.pants, INK, 0.52);
  const armCol = mix(o.jacket, INK, 0.45);
  const legW = 5.8 * u, footW = 7.4 * u;

  // ---- Backpack behind body ----
  p.rot = tilt ? [rad(tilt), 300, hipY] : null;
  if (o.backpack && !o.hijab) {
    p.poly(rrect(300 - 44 * u, chin + 0.08 * HH, 300 + 44 * u, torsoBot - 0.1 * HH, 12 * u), mul(o.backpack, SH_CLOTH), ow * 0.85);
  }
  p.rot = null;

  // ---- Legs ----
  if (sit) {
    for (const side of [-1, 1]) {
      const hx = 300 + side * 14 * u, kx = 300 + side * 34 * u, fx = 300 + side * 32 * u;
      p.stroke(curve([hx, hipY], [kx, hipY + 0.14 * HH], [fx, sole - 0.06 * HH]), legW, legCol);
      p.stroke([[fx - 4 * u, sole - 0.06 * HH], [fx + side * 13 * u, sole - 0.04 * HH]], footW, o.shoes);
    }
  } else if (pose === "balance") {
    for (const [side, ph] of [[-1, 0], [1, 0.5]] as const) {
      const up = Math.max(0, Math.sin(two * (phase + ph))) * 46;
      const hx = 300 + side * 12 * u, fx = 300 + side * 11 * u, fy = sole - 6 * u - up;
      p.stroke(curve([hx, hipY], [hx + side * 6 * u, (hipY + fy) / 2], [fx, fy]), legW, legCol);
      p.stroke([[fx - side * 2 * u, fy], [fx + side * 14 * u, fy + 2 * u]], footW, o.shoes);
    }
  } else if (o.skirt) {
    for (const side of [-1, 1]) {
      const up = pose === "walk" ? Math.max(0, Math.sin(two * (phase + (side > 0 ? 0.5 : 0)))) * 38 : 0;
      const fx = 300 + side * 13 * u, fy = sole - 6 * u - up;
      p.stroke([[fx, sole - 0.55 * HH], [fx + side * 2 * u, fy]], legW, mix(o.skin, INK, 0.25));
      p.stroke([[fx - side * 3 * u, fy], [fx + side * 12 * u, fy]], footW, o.shoes);
    }
  } else {
    const L = pose === "walk" ? 55 : 0;
    for (const [side, ph] of [[-1, 0], [1, 0.5]] as const) {
      const up = Math.max(0, Math.sin(two * (phase + ph))) * L;
      const hx = 300 + side * 15 * u, fx = 300 + side * 20 * u, fy = sole - 6 * u - up;
      const kx = (hx + fx) / 2 + side * (2 * u + up * 0.12);
      p.stroke(curve([hx, hipY], [kx, (hipY + fy) / 2 - up * 0.06], [fx, fy]), legW, legCol);
      p.stroke([[fx - side * 3 * u, fy], [fx + side * 13 * u, fy + 0.5 * u]], footW, o.shoes);
    }
  }

  // ---- Upper body ----
  const sway = pose === "walk" ? 1.8 * Math.sin(two * phase) : pose === "balance" ? 4.5 * Math.sin(two * phase) : 0;
  const A = tilt + sway;
  p.rot = A ? [rad(A), 300, hipY] : null;
  const tw = o.stout ? 0.9 : 0.78;
  const T = { a: ((tw / 2) * W) / 1.04, b: 0.5 * (torsoBot - (chin - 0.22 * HH)), nTop: 2.2, nBot: 2.6, egg: 0.13, asym: 0.03 * facing, rot: 0, noise: 0.006, seed: seed + 7 };
  const tcx = 300 + 3 * u * facing, tcy = torsoBot - T.b;
  const tp = blobPts(tcx, tcy, T);

  const sh = (side: number): P2 => [tcx + side * 0.85 * T.a, chin + 0.14 * HH];
  const drawArm = (a: P2[], front = false) => {
    void front;
    p.stroke(curve(a[0], a[1], a[2]), 5.2 * u, armCol);
    p.dot(a[2][0], a[2][1], 5.6 * u);
  };

  // Back arms
  const backArms: P2[][] = [];
  const frontArms: P2[][] = [];
  const sw = pose === "walk" ? Math.sin(two * phase) : 0;

  if (pose === "point_right") {
    backArms.push([sh(-1), [tcx - 1.15 * T.a, sh(-1)[1] + 0.45 * HH], [tcx - 1.05 * T.a, torsoBot + 0.04 * HH]]);
    backArms.push([sh(1), [tcx + 1.38 * T.a + 12 * u, sh(1)[1] + 0.08 * HH], [tcx + 1.75 * T.a + 28 * u, sh(1)[1] - 0.08 * HH]]);
  } else if (pose === "point_left") {
    backArms.push([sh(1), [tcx + 1.15 * T.a, sh(1)[1] + 0.45 * HH], [tcx + 1.05 * T.a, torsoBot + 0.04 * HH]]);
    backArms.push([sh(-1), [tcx - 1.38 * T.a - 12 * u, sh(-1)[1] + 0.08 * HH], [tcx - 1.75 * T.a - 28 * u, sh(-1)[1] - 0.08 * HH]]);
  } else if (pose === "balance") {
    const wob = Math.sin(two * phase) * 14 * u;
    backArms.push([sh(-1), [tcx - 1.45 * T.a, sh(-1)[1] - 0.02 * HH + wob], [tcx - 2.0 * T.a, sh(-1)[1] - 0.14 * HH + wob * 1.2]]);
    backArms.push([sh(1), [tcx + 1.45 * T.a, sh(1)[1] - 0.02 * HH - wob], [tcx + 2.0 * T.a, sh(1)[1] - 0.14 * HH - wob * 1.2]]);
  } else if (pose === "umbrella_flip") {
    backArms.push([sh(-1), [tcx - 1.1 * T.a, sh(-1)[1] + 0.46 * HH], [tcx - 1.12 * T.a, torsoBot + 0.05 * HH]]);
    frontArms.push([sh(1), [tcx + 1.18 * T.a + 8 * u, sh(1)[1] + 0.1 * HH], [tcx + 0.72 * T.a + 14 * u, sh(1)[1] - 0.22 * HH]]);
  } else if (pose === "phone") {
    frontArms.push([sh(-1), [tcx - 1.0 * T.a, sh(-1)[1] + 0.45 * HH], [tcx - 0.1 * T.a, sh(-1)[1] + 0.42 * HH]]);
    frontArms.push([sh(1), [tcx + 1.0 * T.a, sh(1)[1] + 0.42 * HH], [tcx + 0.24 * T.a, sh(1)[1] + 0.36 * HH]]);
  } else if (pose === "phone_pocket") {
    backArms.push([sh(-1), [tcx - 1.12 * T.a, sh(-1)[1] + 0.46 * HH], [tcx - 1.14 * T.a, torsoBot + 0.02 * HH]]);
    frontArms.push([sh(1), [tcx + 1.1 * T.a, sh(1)[1] + 0.42 * HH], [tcx + 0.55 * T.a, torsoBot - 0.06 * HH]]);
  } else if (pose === "crossed" || pose === "sit_backseat") {
    frontArms.push([sh(-1), [tcx - 1.05 * T.a, sh(-1)[1] + 0.44 * HH], [tcx + 0.42 * T.a, sh(-1)[1] + 0.46 * HH]]);
    frontArms.push([sh(1), [tcx + 1.05 * T.a, sh(1)[1] + 0.4 * HH], [tcx - 0.42 * T.a, sh(1)[1] + 0.4 * HH]]);
  } else if (pose === "hold_sign") {
    frontArms.push([sh(-1), [tcx - 1.1 * T.a, sh(-1)[1] + 0.35 * HH], [tcx - 0.65 * T.a, sh(-1)[1] + 0.28 * HH]]);
    frontArms.push([sh(1), [tcx + 1.1 * T.a, sh(1)[1] + 0.35 * HH], [tcx + 0.65 * T.a, sh(1)[1] + 0.28 * HH]]);
  } else if (pose === "hold_block") {
    frontArms.push([sh(-1), [tcx - 1.15 * T.a, sh(-1)[1] + 0.42 * HH], [tcx - 0.48 * T.a, sh(-1)[1] + 0.48 * HH]]);
    frontArms.push([sh(1), [tcx + 1.15 * T.a, sh(1)[1] + 0.42 * HH], [tcx + 0.48 * T.a, sh(-1)[1] + 0.48 * HH]]);
  } else if (pose === "wave") {
    backArms.push([sh(-1), [tcx - 1.12 * T.a, sh(-1)[1] + 0.46 * HH], [tcx - 1.08 * T.a, torsoBot + 0.05 * HH]]);
    backArms.push([sh(1), [tcx + 1.18 * T.a + 8 * u, sh(1)[1] - 0.14 * HH], [tcx + 1.3 * T.a + 18 * u + 12 * u * waveT, sh(1)[1] - 0.62 * HH]]);
  } else if (pose === "ride") {
    frontArms.push([sh(-1), [tcx - 1.05 * T.a, sh(-1)[1] + 0.42 * HH], [tcx - 0.42 * T.a, sh(-1)[1] + 0.56 * HH]]);
    frontArms.push([sh(1), [tcx + 1.05 * T.a, sh(1)[1] + 0.42 * HH], [tcx + 0.42 * T.a, sh(-1)[1] + 0.56 * HH]]);
  } else {
    backArms.push([sh(-1), [tcx - 1.12 * T.a - 3 * u, sh(-1)[1] + 0.48 * HH], [tcx - 1.12 * T.a - 2 * u * sw, torsoBot + 0.04 * HH - Math.abs(sw) * 8 * u]]);
    backArms.push([sh(1), [tcx + 1.12 * T.a + 3 * u, sh(1)[1] + 0.48 * HH], [tcx + 1.12 * T.a + 2 * u * sw, torsoBot + 0.04 * HH - Math.abs(sw) * 8 * u]]);
  }

  for (const a of backArms) drawArm(a);

  // Skirt if any
  if (o.skirt && !sit) {
    const skPts: P2[] = [
      [tcx - 0.8 * T.a, torsoBot - 0.18 * HH],
      [tcx + 0.8 * T.a, torsoBot - 0.18 * HH],
      [tcx + 1.08 * T.a, sole - 0.55 * HH],
      [tcx - 1.08 * T.a, sole - 0.55 * HH],
    ];
    p.gradFill(skPts, o.skirt, mul(o.skirt, SH_CLOTH), light);
    p.inkRing(skPts, ow * 0.9, thick);
  }

  // Torso
  p.gradFill(tp, o.jacket, mul(o.jacket, SH_CLOTH), light);
  p.clip(tp, () => {
    if (o.tie) {
      p.poly([[tcx - 4 * u, chin + 0.06 * HH], [tcx + 4 * u, chin + 0.06 * HH], [tcx + 6 * u, torsoBot - 0.25 * HH], [tcx, torsoBot - 0.12 * HH], [tcx - 6 * u, torsoBot - 0.25 * HH]], o.tie, 1.5 * u);
    }
    if (o.collar) {
      p.poly([[tcx - 14 * u, chin - 0.02 * HH], [tcx, chin + 0.22 * HH], [tcx + 14 * u, chin - 0.02 * HH]], o.collar, 1.8 * u);
    }
    if (o.backpack) {
      p.stroke([[tcx - 16 * u, chin + 0.02 * HH], [tcx - 22 * u, torsoBot - 0.15 * HH]], 4.2 * u, o.backpack);
      p.stroke([[tcx + 16 * u, chin + 0.02 * HH], [tcx + 22 * u, torsoBot - 0.15 * HH]], 4.2 * u, o.backpack);
    }
  });
  p.inkRing(tp, ow, thick);

  // Front arms + held props
  for (const a of frontArms) drawArm(a, true);
  if (pose === "phone") {
    const px = tcx + 6 * u, py = chin + 0.54 * HH;
    p.poly(rrect(px - 10 * u, py - 18 * u, px + 10 * u, py + 14 * u, 3.5 * u), "#252936", 2.6 * u);
    p.poly(rrect(px - 8 * u, py - 15 * u, px + 8 * u, py + 10 * u, 2 * u), "#b8e3ff", 0);
  } else if (pose === "phone_pocket") {
    const px = tcx + 0.52 * T.a, py = torsoBot - 0.04 * HH;
    p.poly(rrect(px - 6 * u, py - 12 * u, px + 6 * u, py + 4 * u, 2 * u), "#252936", 2 * u);
  } else if (pose === "hold_block") {
    const bx = tcx, by = chin + 0.55 * HH;
    p.poly(rrect(bx - 22 * u, by - 16 * u, bx + 22 * u, by + 16 * u, 4 * u), blockColor, 3 * u);
    p.stroke([[bx - 16 * u, by - 8 * u], [bx + 16 * u, by - 8 * u]], 2 * u, shade(blockColor, 1.25));
  } else if (pose === "umbrella_flip") {
    const hx = tcx + 0.72 * T.a + 14 * u, hy = sh(1)[1] - 0.22 * HH;
    const tx = hx + 16 * u, ty = chin - 1.55 * HH;
    p.stroke([[hx, hy + 18 * u], [tx, ty]], 4.2 * u, "#333642");
    // Inverted wind-blown umbrella cone (cupping upward!)
    const cup: P2[] = [
      [tx - 92 * u, ty - 28 * u],
      [tx - 48 * u, ty + 20 * u],
      [tx, ty + 26 * u],
      [tx + 52 * u, ty + 16 * u],
      [tx + 92 * u, ty - 34 * u],
      [tx + 38 * u, ty - 2 * u],
      [tx - 38 * u, ty - 2 * u],
    ];
    p.gradFill(cup, umbrellaColor, mul(umbrellaColor, SH_CLOTH), light);
    p.inkRing(cup, ow * 0.85, thick);
  }

  // ---- Head ----
  const Ah = A + headTilt;
  p.rot = Ah ? [rad(Ah), 300, chin] : null;
  if (o.hijab) {
    const hb = blobPts(300, hc - 0.04 * HH, { ...H, a: H.a * 1.18, b: H.b * 1.24, egg: 0.14, seed: H.seed + 5 });
    p.gradFill(hb, o.hijab, mul(o.hijab, SH_CLOTH), light);
    p.inkRing(hb, ow, thick);
    // Hijab drape across chest
    const drape: P2[] = [
      [300 - H.a * 0.96, chin - 0.18 * HH],
      [300 + H.a * 0.96, chin - 0.18 * HH],
      [300 + H.a * 0.62, chin + 0.38 * HH],
      [300, chin + 0.48 * HH],
      [300 - H.a * 0.62, chin + 0.38 * HH],
    ];
    p.gradFill(drape, o.hijab, mul(o.hijab, SH_CLOTH), light);
    p.inkRing(drape, ow * 0.88, thick);
  }
  const hp = blobPts(300, hc, H);
  p.shadedFill(hp, o.skin, mul(o.skin, SH_SKIN), light, H.a);
  p.inkRing(hp, ow, thick);
  if (o.hijab) {
    // Cute hijab arch covering forehead & sides of face!
    const arch: P2[] = [
      [300 - H.a * 1.04, hc + 0.04 * HH],
      [300 - H.a * 0.96, hc - 0.28 * HH],
      [300 - H.a * 0.62, hc - 0.56 * HH],
      [300, hc - 0.62 * HH],
      [300 + H.a * 0.62, hc - 0.56 * HH],
      [300 + H.a * 0.96, hc - 0.28 * HH],
      [300 + H.a * 1.04, hc + 0.04 * HH],
      [300 + H.a * 0.78, hc - 0.18 * HH],
      [300, hc - 0.28 * HH],
      [300 - H.a * 0.78, hc - 0.18 * HH],
    ];
    p.gradFill(arch, o.hijab, mul(o.hijab, SH_CLOTH), light);
    p.inkRing(arch, ow * 0.85, thick);
  }

  if (o.helmet) {
    const hm = blobPts(300, hc - 0.1 * HH, { ...H, a: H.a * 1.1, b: H.b * 0.98, seed: H.seed + 2 });
    const cutY = hc - 0.1 * HH;
    const shell = hm.filter(([, y]) => y < cutY + 14 * u);
    if (shell.length > 3) {
      p.shadedFill(shell, o.helmet, mul(o.helmet, SH_CLOTH), light, H.a * 1.1);
      p.poly(shell, null, ow);
      p.ell(300, hc - 0.38 * HH, 18 * u, 7 * u, WHITE, 0, 0, 360, -18);
      // Dark tinted visor band across eyes
      p.poly(rrect(300 - 44 * u, hc - 14 * u, 300 + 44 * u, hc + 2 * u, 4 * u), "rgba(25,32,45,0.45)", 2.2 * u);
    }
  } else if (!o.hijab) {
    const crown = hc - H.b, cut = crown + 0.44 * HH;
    const keep = (x: number, y: number) => y < cut || Math.abs(x - 300) > H.a * 0.9;
    const n = hp.length;
    const startIdx = Math.max(0, hp.findIndex(([x, y], i) => keep(x, y) && !keep(hp[(i + n - 1) % n][0], hp[(i + n - 1) % n][1])));
    const arc = [...hp.slice(startIdx), ...hp.slice(0, startIdx)]
      .filter(([x, y]) => y < cut)
      .map(([x, y]) => [300 + (x - 300) * 1.05, hc + (y - hc) * 1.05] as P2);
    if (arc.length >= 3) {
      const [x0, y0] = arc[arc.length - 1], [x1, y1] = arc[0];
      for (let i = 1; i < 6; i++) {
        arc.push([x0 + ((x1 - x0) * i) / 6, y0 + ((y1 - y0) * i) / 6 + (i % 2 ? 5 * u : -2 * u)]);
      }
      p.shadedFill(arc, o.hair, mul(o.hair, SH_HAIR), light, H.a, 0.35);
      p.poly(arc, null, ow * 0.9);
      const s = facing || (rnd(seed, 3) < 0.5 ? -1 : 1);
      p.stroke([[300 + s * 10 * u, cut - 24 * u], [300 + s * 2 * u, cut - 8 * u]], 1.8 * u, shade(o.hair, 1.4));
    }
  }

  drawEyesAndMouth(p, 300, hc + 2 * u, W, expr, facing, look, blink, o.skin, o.glasses);
  p.rot = null;
};

// ---------------- Painted Signs (Unlit in 3D!) ----------------

export const drawHighwaySign = (g: CanvasRenderingContext2D, w: number, h: number) => {
  g.fillStyle = "#17704a"; // classic Indonesian green road sign
  g.fillRect(0, 0, w, h);
  g.strokeStyle = "#f4f6f7";
  g.lineWidth = 14;
  g.strokeRect(18, 18, w - 36, h - 36);
  g.fillStyle = "#ffffff";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.font = "bold 76px 'Segoe UI', Arial, sans-serif";
  g.fillText("JAWA  <->  SUMATRA", w / 2, h * 0.38);
  g.font = "bold 44px 'Segoe UI', Arial, sans-serif";
  g.fillStyle = "#ffe07d";
  g.fillText("JALUR LINTAS • 0 KM", w / 2, h * 0.72);
};

export const drawPlateSign = (g: CanvasRenderingContext2D, w: number, h: number, label: string, bg: string, fg: string) => {
  g.fillStyle = bg;
  g.fillRect(0, 0, w, h);
  g.strokeStyle = INK;
  g.lineWidth = 12;
  g.strokeRect(8, 8, w - 16, h - 16);
  g.fillStyle = fg;
  g.font = "bold 62px 'Segoe UI', Arial, sans-serif";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText(label, w / 2, h / 2 + 2);
};

export const drawBtcSign = (g: CanvasRenderingContext2D, w: number, h: number) => {
  // Bright cream-yellow wooden board with bold ink border — unlit so always crisp & readable!
  g.fillStyle = "#fff6dc";
  g.fillRect(0, 0, w, h);
  g.fillStyle = "#1f7a8c";
  g.fillRect(24, 24, w - 48, h * 0.48);
  g.strokeStyle = INK;
  g.lineWidth = 18;
  g.strokeRect(14, 14, w - 28, h - 28);
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillStyle = "#ffe066";
  g.font = "900 84px 'Segoe UI', Arial, sans-serif";
  g.fillText("BUILD THE CITY", w / 2, h * 0.28);
  g.fillStyle = "#1f2937";
  g.font = "900 58px 'Segoe UI', Arial, sans-serif";
  g.fillText("BANDAR LAMPUNG", w / 2, h * 0.68);
  g.fillStyle = "#d95d43";
  g.font = "bold 36px 'Segoe UI', Arial, sans-serif";
  g.fillText("CHAPTER", w / 2, h * 0.85);
};

export const drawPhoneScreen = (g: CanvasRenderingContext2D, w: number, h: number, off: boolean, typingT: number) => {
  if (off) {
    g.fillStyle = "#131722";
    g.fillRect(0, 0, w, h);
    g.strokeStyle = "rgba(255,255,255,0.08)";
    g.lineWidth = 12;
    g.beginPath();
    g.moveTo(w * 0.15, h * 0.1);
    g.lineTo(w * 0.85, h * 0.9);
    g.stroke();
    return;
  }
  g.fillStyle = "#f4f6fb";
  g.fillRect(0, 0, w, h);
  // Header bar
  g.fillStyle = "#d95d43";
  g.fillRect(0, 0, w, h * 0.12);
  g.fillStyle = "#ffffff";
  g.font = "bold 34px 'Segoe UI', Arial, sans-serif";
  g.textAlign = "left";
  g.fillText("KOMENTAR (1.2rb)", 30, h * 0.075);
  // Comment rows
  const items = [
    ["@warga_bdl", "Macet banget pagi ini!!", "#e53e3e"],
    ["@anak_kampus", "Trotoarnya di mana??", "#dd6b20"],
    ["@pengendara", "Banjir lagi tiap hujan..", "#3182ce"],
    ["@netizen_99", "#@$%! Kapan beres?", "#c53030"],
  ];
  items.forEach(([user, txt, dot], i) => {
    const y = h * 0.16 + i * h * 0.15;
    g.fillStyle = "#ffffff";
    g.fillRect(22, y, w - 44, h * 0.125);
    g.strokeStyle = "#cbd5e1";
    g.lineWidth = 3;
    g.strokeRect(22, y, w - 44, h * 0.125);
    g.fillStyle = dot;
    g.beginPath(); g.arc(64, y + h * 0.06, 22, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#1e293b";
    g.font = "bold 24px 'Segoe UI', Arial, sans-serif";
    g.fillText(user, 102, y + 36);
    g.fillStyle = "#475569";
    g.font = "28px 'Segoe UI', Arial, sans-serif";
    g.fillText(txt, 102, y + 76);
  });
  // Active typing bar at bottom
  g.fillStyle = "#e2e8f0";
  g.fillRect(0, h * 0.78, w, h * 0.22);
  g.fillStyle = "#ffffff";
  g.fillRect(20, h * 0.81, w - 120, h * 0.085);
  g.fillStyle = "#ef4444";
  g.fillRect(w - 88, h * 0.81, 68, h * 0.085);
  g.fillStyle = "#1e293b";
  g.font = "bold 26px 'Segoe UI', Arial, sans-serif";
  const msg = "Macet par...".slice(0, Math.max(1, Math.floor((typingT * 18) % 12)));
  g.fillText(msg + "|", 34, h * 0.865);
};

// ---------------- 2D FX cards (canvas-drawn, plum/black ink, no world ink) ----------------

export const fxSpeedLines = (p: Pen, t: number) => {
  const g = p.g;
  g.strokeStyle = "rgba(255,255,255,0.85)";
  g.lineCap = "round";
  for (let i = 0; i < 8; i++) {
    const y = 40 + i * 32;
    const x0 = ((t * 420 + i * 97) % 300) - 80;
    const len = 100 + (i % 3) * 55;
    g.lineWidth = i % 2 ? 7 : 4.5;
    g.beginPath(); g.moveTo(x0, y); g.lineTo(x0 + len, y); g.stroke();
  }
};

export const fxHeart = (p: Pen) => {
  const pts: P2[] = [];
  for (let i = 0; i < 40; i++) {
    const t = (i / 40) * Math.PI * 2;
    const x = 16 * Math.sin(t) ** 3;
    const y = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
    pts.push([128 + x * 6.0, 128 + y * 5.8]);
  }
  p.poly(pts, "#f2385a", 12);
  p.ell(96, 94, 14, 9, "#ff99aa", 0, 0, 360, -35);
};

export const fxCommentBubble = (p: Pen, kind: number) => {
  p.poly(rrect(18, 34, 238, 166, 32), kind % 2 ? "#ffe8e6" : "#fff4d9", 10);
  p.poly([[86, 164], [64, 218], [132, 164]], kind % 2 ? "#ffe8e6" : "#fff4d9", 10);
  p.poly([[92, 152], [126, 152], [126, 170], [92, 170]], kind % 2 ? "#ffe8e6" : "#fff4d9", 0);
  const g = p.g;
  g.fillStyle = "#d92b2b";
  g.font = "900 40px 'Segoe UI', Arial, sans-serif";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText(kind % 3 === 0 ? "#@!%" : kind % 3 === 1 ? "MACET!" : "BANJIR!", 128, 101);
};

export const fxQuestion = (p: Pen) => {
  // Crisp white speech badge + red bold '?' so it pops against yellow trucks & green hills!
  p.poly(rrect(28, 18, 228, 238, 52), "#ffffff", 14);
  const g = p.g;
  g.fillStyle = "#e03131";
  g.font = "900 176px 'Segoe UI', Arial, sans-serif";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText("?", 128, 134);
};

export const fxWarning = (p: Pen) => {
  p.poly([[128, 22], [234, 218], [22, 218]], "#ffd43b", 14);
  const g = p.g;
  g.fillStyle = INK;
  g.font = "900 132px 'Segoe UI', Arial, sans-serif";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText("!", 128, 156);
};

export const fxWifi = (p: Pen, t: number) => {
  const g = p.g;
  g.lineCap = "round";
  for (let i = 0; i < 3; i++) {
    const a = ((t * 2 + i * 0.33) % 1);
    const r = 36 + i * 38;
    g.strokeStyle = `rgba(38, 214, 255, ${(1 - a * 0.5).toFixed(2)})`;
    g.lineWidth = 14;
    g.beginPath(); g.arc(128, 198, r, rad(215), rad(325)); g.stroke();
  }
  p.dot(128, 198, 18, "#26d6ff");
};

export const fxRainSheet = (p: Pen, t: number) => {
  const g = p.g;
  g.strokeStyle = "rgba(185,220,255,0.72)";
  g.lineCap = "round";
  g.lineWidth = 6;
  for (let i = 0; i < 24; i++) {
    const x = ((i * 37 + 19) % 512);
    const y = ((t * 1100 + i * 131) % 620) - 80;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x - 22, y + 64); g.stroke();
  }
};

export const fxYearBadge = (p: Pen, text: string) => {
  p.poly(rrect(16, 20, 496, 176, 32), "#ffe066", 14);
  const g = p.g;
  g.fillStyle = INK;
  g.font = "900 112px 'Segoe UI', Arial, sans-serif";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText(text, 256, 102);
};
