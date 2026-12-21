// Episode 1 timeline — "Build the City: Bandar Lampung Chapter"
// Synced directly to Episode/1/voice/voice.wav (73.67 s = 2210 frames @ 30 fps) & words.json.
export const FPS = 30;
export const TOTAL = 2210;
export type V3 = [number, number, number];
export type Light = "day" | "golden";
export type ShotDef = {
  id: number;
  name: string;
  a: number;
  b: number;
  light: Light;
  sunAz?: number;
  sunEl?: number;
};

export const TABLE_X = 120; // Isolated studio zone for city-builder diorama (S10–S13)
export const TABLE_Y = 2.0; // Tabletop surface height

export const SHOTS: ShotDef[] = [
  { id: 1,  name: "hook",              a: 0,    b: 212,  light: "day",    sunAz: 135, sunEl: 46 },
  { id: 2,  name: "setting",           a: 212,  b: 445,  light: "day",    sunAz: 120, sunEl: 48 },
  { id: 3,  name: "esc_morning",       a: 445,  b: 576,  light: "day",    sunAz: 110, sunEl: 46 },
  { id: 4,  name: "esc_gutter",        a: 576,  b: 704,  light: "day",    sunAz: 125, sunEl: 45 },
  { id: 5,  name: "esc_rain",          a: 704,  b: 831,  light: "day",    sunAz: 85,  sunEl: 40 },
  { id: 6,  name: "esc_jam",           a: 831,  b: 984,  light: "day",    sunAz: 125, sunEl: 48 },
  { id: 7,  name: "snap_phone",        a: 984,  b: 1138, light: "day",    sunAz: 140, sunEl: 48 },
  { id: 8,  name: "snap_wait",         a: 1138, b: 1196, light: "day",    sunAz: 125, sunEl: 46 },
  { id: 9,  name: "deadpan",           a: 1196, b: 1440, light: "day",    sunAz: 135, sunEl: 48 },
  { id: 10, name: "analogy_intro",     a: 1440, b: 1601, light: "golden", sunAz: -20, sunEl: 16 },
  { id: 11, name: "analogy_board",     a: 1601, b: 1788, light: "golden", sunAz: -25, sunEl: 18 },
  { id: 12, name: "consequence_build", a: 1788, b: 1891, light: "day",    sunAz: 145, sunEl: 48 },
  { id: 13, name: "consequence_tech",  a: 1891, b: 2060, light: "day",    sunAz: 135, sunEl: 46 },
  { id: 14, name: "callback",          a: 2060, b: 2210, light: "day",    sunAz: 125, sunEl: 48 },
];

export const XFADE: Record<number, number> = { 9: 8, 10: 8, 12: 8 };
export const FLASH_AT = 210; // 4-frame white flash right at end of Hook

// Exact keyword event frames (0-3 f before spoken word from words.json)
export const EV = {
  HOOK_LEWAT: 182,     // "jalur lewat" 5.82–6.52s (175–196)
  TK_TB_START: 228,    // "Tanjungkarang" 7.66s
  TK_TB_MERGE: 266,    // "menyatu" 8.86s
  BADGE_1983: 288,     // "1983" 9.64s
  GROW_FAST: 360,      // "tumbuh cepat" 12.08s
  SPILL: 523,          // "tumpah" 17.50s
  SWERVE: 643,         // "uji nyali" 21.52s
  RAIN_HIT: 715,       // "hujan deras" 23.84s
  DUCK_IN: 776,        // "rapat mendadak" 25.96s
  BAKSO_BLINK: 902,    // "antre sembako" 30.14s
  PHONE_OFF: 1116,     // "menutup layar" 36.82-37.52s
  WAIT_Q: 1141,        // "Tunggu" 38.10s
  HEARTS_RAIN: 1266,   // "panen tombol suka" 42.26s
  HEARTS_DROP: 1354,   // "tidak bisa membangun trotoar" 45.14s
  GRID_GLOW: 1524,     // "game membangun kota" 50.88s
  WARN_BLINK: 1724,    // "tertinggal" 57.52s
  SIGN_LAND: 1826,     // "Build the City" 60.92s
  MOD_CITY: 1950,      // "tata kota" 65.06s
  MOD_SPACE: 1979,     // "tata ruang" 66.02s
  MOD_TECH: 2003,      // "teknologi" 66.84s
  MOD_INNOV: 2028,     // "inovasi" 67.68s
  POCKET_END: 2195,    // "jempol" 73.26s
};

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => {
  const u = clamp01(x);
  return u * u * (3 - 2 * u);
};
export const glide = (u: number) => {
  const x = clamp01(u);
  return x * x * x * (x * (6 * x - 15) + 10);
};
export const bounceOut = (u: number) => {
  const x = clamp01(u);
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
};

export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const layersAt = (f: number): { id: number; alpha: number }[] => {
  for (const s of SHOTS) {
    const x = XFADE[s.id];
    if (x && f >= s.a - x / 2 && f < s.a + x / 2) {
      return [
        { id: s.id - 1, alpha: 1 },
        { id: s.id, alpha: (f - (s.a - x / 2) + 1) / (x + 1) },
      ];
    }
  }
  return [{ id: shotAt(f).id, alpha: 1 }];
};

// ---------------- Cameras ----------------
export type Cam = { pos: V3; look: V3; fov: number; roll: number };
type Shot = Partial<Cam> & { pos: V3; look: V3 };
type Key = { f: number; dur?: number; cut?: boolean; s: (f: number) => Shot };

const mixCam = (a: Cam, b: Cam, k: number): Cam => ({
  pos: [a.pos[0] + (b.pos[0] - a.pos[0]) * k, a.pos[1] + (b.pos[1] - a.pos[1]) * k, a.pos[2] + (b.pos[2] - a.pos[2]) * k],
  look: [a.look[0] + (b.look[0] - a.look[0]) * k, a.look[1] + (b.look[1] - a.look[1]) * k, a.look[2] + (b.look[2] - a.look[2]) * k],
  fov: a.fov + (b.fov - a.fov) * k,
  roll: a.roll + (b.roll - a.roll) * k,
});
const full = (c: Shot): Cam => ({ fov: 40, roll: 0, ...c });
const run = (keys: Key[], f: number): Cam => {
  let cur = full(keys[0].s(f));
  for (let i = 1; i < keys.length; i++) {
    const k = keys[i];
    if (f < k.f) break;
    cur = k.cut ? full(k.s(f)) : mixCam(cur, full(k.s(f)), glide((f - k.f) / (k.dur ?? 26)));
  }
  return cur;
};
const push = (base: V3, look: V3, f: number, f0: number, rate = 0.0022): V3 => {
  const k = Math.min(0.28, Math.max(0, f - f0) * rate);
  return [
    base[0] + (look[0] - base[0]) * k,
    base[1] + (look[1] - base[1]) * k,
    base[2] + (look[2] - base[2]) * k,
  ];
};

const CAMS: Record<number, Key[]> = {
  // S01 hook: MS/CU hero pointing at JAWA <-> SUMATRA sign while traffic zooms past behind
  1: [
    { f: 0, s: (f) => ({ pos: push([-2.6, 2.35, 31.8], [-2.5, 2.15, 19.6], f, 0, 0.0016), look: [-2.5, 2.15, 19.6], fov: 44, roll: 0.015 }) },
    { f: 120, dur: 30, s: (f) => ({ pos: push([-2.1, 2.2, 29.2], [-2.4, 2.05, 19.6], f, 120, 0.0022), look: [-2.4, 2.05, 19.6], fov: 42, roll: -0.025 }) },
  ],
  // S02 setting: Aerial view from Teluk Lampung over Tugu Adipura/Siger toward green hills + blue sky
  2: [
    { f: 210, s: (f) => ({ pos: push([16, 17, 46], [0, 5.2, -16], f, 210, 0.0016), look: [0, 5.2, -16], fov: 44 }) },
    { f: 315, dur: 45, s: (f) => ({ pos: push([-9, 14, 32], [0, 5.0, -16], f, 315, 0.0018), look: [0, 5.0, -16], fov: 44 }) },
  ],
  // S03 esc_morning: Side-view main road as students & motorbikes pour out
  3: [
    { f: 445, s: (f) => ({ pos: [-14.2, 5.8, 17.5 - (f - 445) * 0.018], look: [0, 1.5, 10.5 - (f - 445) * 0.018], fov: 48 }) },
  ],
  // S04 esc_gutter: Low MS student tiptoeing along concrete edge beside drain ditch (dutch tilt 4 deg)
  4: [
    { f: 576, s: (f) => ({ pos: push([3.8, 2.0, 23.6], [5.1, 1.4, 14.5], f, 576, 0.002), look: [5.1, 1.4, 14.5], fov: 42, roll: 0.068 }) },
  ],
  // S05 esc_rain: CU student with inverted umbrella as flood rushes from hills + rubber duck
  5: [
    { f: 704, s: (f) => ({ pos: push([-1.9, 2.05, 21.4], [-2.1, 1.6, 12.6], f, 704, 0.0018), look: [-2.1, 1.6, 12.6], fov: 43, roll: -0.065 }) },
  ],
  // S06 esc_jam: High wide intersection traffic jam + bakso cart blinking hazards
  6: [
    { f: 831, s: (f) => ({ pos: [8.2 + (f - 831) * 0.012, 13.8 + (f - 831) * 0.014, 21.5 + (f - 831) * 0.018], look: [0, 1.5, -2.5], fov: 46 }) },
  ],
  // S07 snap_phone: Over-the-shoulder/front insert of giant phone comments screen -> locks black
  7: [
    { f: 984, s: (f) => ({ pos: push([-0.55, 2.05, 23.6], [-0.15, 1.85, 16.0], f, 984, 0.002), look: [-0.15, 1.85, 16.0], fov: 42 }) },
  ],
  // S08 snap_wait: Wide street frozen awkwardly — everyone pockets phone, jam still there
  8: [
    { f: 1138, s: (f) => ({ pos: push([0.5, 4.4, 23.8], [0, 1.9, 8.5], f, 1138, 0.0018), look: [0, 1.9, 8.5], fov: 46 }) },
  ],
  // S09 deadpan: CU flat deadpan student face, hearts rain & bounce uselessly into pothole
  9: [
    { f: 1192, s: (f) => ({ pos: push([-0.3, 1.85, 23.4], [0.0, 1.45, 16.2], f, 1192, 0.0018), look: [0.0, 1.45, 16.2], fov: 40 }) },
  ],
  // S10 analogy_intro (golden): Warm sunset wooden city-builder table + glowing grid + floating cursor
  10: [
    { f: 1436, s: (f) => ({ pos: push([TABLE_X + 8.6, 8.2, 15.4], [TABLE_X - 0.3, TABLE_Y + 0.9, 0], f, 1436, 0.0014), look: [TABLE_X - 0.3, TABLE_Y + 0.9, 0], fov: 46 }) },
    { f: 1518, dur: 32, s: (f) => ({ pos: push([TABLE_X - 4.0, 7.2, 14.2], [TABLE_X, TABLE_Y + 0.8, 0], f, 1518, 0.0016), look: [TABLE_X, TABLE_Y + 0.8, 0], fov: 46 }) },
  ],
  // S11 analogy_board (golden): Arc looking across board toward 4 youths sitting in backseat chairs
  11: [
    { f: 1601, s: (f) => {
      const a = -0.28 + ((f - 1601) / 187) * 0.56;
      const r = 14.5;
      return { pos: [TABLE_X + Math.sin(a) * r, 6.2, Math.cos(a) * r], look: [TABLE_X, TABLE_Y + 1.5, -4.6], fov: 50 };
    } },
  ],
  // S12 consequence_build (day): 2 youths plant crisp BUILD THE CITY — BANDAR LAMPUNG sign
  12: [
    { f: 1784, s: (f) => ({ pos: push([TABLE_X + 0.2, TABLE_Y + 2.55, 15.2], [TABLE_X, TABLE_Y + 2.1, 0.6], f, 1784, 0.0016), look: [TABLE_X, TABLE_Y + 2.1, 0.6], fov: 46 }) },
  ],
  // S13 consequence_tech (day): Dynamic glide across diorama as sidewalk/trees/halte/drain/sensor drop in
  13: [
    { f: 1891, s: (f) => ({ pos: [TABLE_X - 4.4 + (f - 1891) * 0.044, TABLE_Y + 6.4, 13.8], look: [TABLE_X + (f - 1891) * 0.01, TABLE_Y + 1.35, -0.4], fov: 48 }) },
  ],
  // S14 callback (day): Transformed Bandar Lampung aerial pull-out staying centered down boulevard
  14: [
    { f: 2060, s: (f) => ({ pos: [0.8 + (f - 2060) * 0.012, 4.4 + (f - 2060) * 0.065, 22.8 + (f - 2060) * 0.14], look: [0, 3.2, -10], fov: 46 }) },
  ],
};

// Impact kicks (flip sign every frame, decaying over 7 f — matches SKILL.md)
const KICKS: [number, number][] = [
  [EV.RAIN_HIT / FPS, 0.8],
  [EV.PHONE_OFF / FPS, 1.3],
  [EV.SIGN_LAND / FPS, 0.9],
  [EV.MOD_TECH / FPS, 0.6],
];
export const kickAt = (t: number) => {
  let a = 0;
  for (const [t0, g] of KICKS) {
    const n = Math.floor((t - t0) * FPS + 1e-6);
    if (n >= 0 && n < 7) a += g * (n % 2 ? -1 : 1) * (1 - n / 7) ** 1.5;
  }
  return a;
};

export const camAt = (id: number, f: number): Cam => {
  const c = run(CAMS[id], f);
  const a = kickAt(f / FPS);
  if (!a) return c;
  const d: V3 = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]];
  const L = Math.hypot(...d);
  const h = Math.hypot(d[0], d[2]) || 1;
  const m = (3 / 640) * Math.tan((c.fov * Math.PI) / 360) * L * a;
  return {
    ...c,
    look: [c.look[0] - (d[2] / h) * m, c.look[1] + 0.6 * m, c.look[2] + (d[0] / h) * m],
    roll: c.roll + a * 0.004,
  };
};

// ---------------- Depth of Field (~36% of shots, CU/MS only) ----------------
export type Dof = { f: number; dur?: number; cInf: number; focus?: (f: number) => V3 };
export const DOF: Dof[] = [
  { f: 0,    cInf: 14, focus: () => [-2.8, 2.2, 20.5] },            // S01 hook MS
  { f: 212,  cInf: 0 },                                              // S02 aerial sharp
  { f: 704,  cInf: 12, focus: () => [-2.5, 1.65, 12.2] },           // S05 rain CU
  { f: 831,  cInf: 0 },                                              // S06–S08 sharp
  { f: 1196, cInf: 15, focus: () => [0.2, 1.45, 16.0] },            // S09 deadpan CU
  { f: 1440, cInf: 6,  focus: () => [TABLE_X, TABLE_Y + 0.7, 0] },  // S10 golden board
  { f: 1601, cInf: 0 },                                              // S11 board wide sharp
  { f: 1788, cInf: 10, focus: () => [TABLE_X, TABLE_Y + 2.1, 0.5] },// S12 sign MS
  { f: 1891, cInf: 0 },                                              // S13–S14 sharp
];
export const dofAt = (f: number) => {
  let i = 0;
  while (i + 1 < DOF.length && f >= DOF[i + 1].f) i++;
  const d = DOF[i];
  const p = DOF[Math.max(0, i - 1)];
  const k = d.dur ? Math.min(1, (f - d.f) / d.dur) : 1;
  return { cInf: p.cInf + (d.cInf - p.cInf) * k, focus: d.focus };
};
