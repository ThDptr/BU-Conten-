// Procedural 3D assets and Bandar Lampung environment builder (zero external GLBs needed!).
// Every world mesh uses twoTone() shading and sits on layer 0 so InkPass gives crisp black outlines.
// Painted sign faces use MeshBasicMaterial so text stays vivid and readable under any sun angle.
import * as THREE from "three";
import { twoTone } from "./shade";
import { ctex, rep, roofHD, grassHD, facadeHD, rng } from "./paint";
import { drawHighwaySign, drawPlateSign, drawBtcSign, drawPhoneScreen } from "./ep1_cast_draw";

export const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

// ---- Shared material cache ----
const matCache = new Map<string, THREE.Material>();
export const lam = (key: string, make: () => THREE.MeshLambertMaterialParameters): THREE.MeshLambertMaterial => {
  let m = matCache.get(key) as THREE.MeshLambertMaterial | undefined;
  if (!m) {
    m = twoTone(new THREE.MeshLambertMaterial(make()));
    matCache.set(key, m);
  }
  return m;
};
export const solid = (hex: string) => lam("s_" + hex, () => ({ color: hex }));

// ---- Procedural road / sidewalk / grid / asphalt textures ----
export const asphaltTex = () =>
  ctex("asphalt_ep1", 512, 512, (g, r) => {
    g.fillStyle = "#484d59";
    g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 4200; i++) {
      const v = 58 + Math.floor(r() * 34);
      g.fillStyle = `rgb(${v},${v + 2},${v + 8})`;
      g.fillRect(r() * 512, r() * 512, 2 + r() * 2, 2 + r() * 2);
    }
    // Soft tire track bands
    g.fillStyle = "rgba(30,32,40,0.22)";
    g.fillRect(92, 0, 62, 512);
    g.fillRect(358, 0, 62, 512);
    // Dashed center yellow line
    g.fillStyle = "#f2c94c";
    for (let y = 16; y < 512; y += 128) g.fillRect(246, y, 20, 74);
    // White edge lines
    g.fillStyle = "#e6ebf2";
    g.fillRect(18, 0, 12, 512);
    g.fillRect(482, 0, 12, 512);
  });

export const sidewalkTex = (cracked = false) =>
  ctex(cracked ? "sidewalk_crack" : "sidewalk_clean", 512, 512, (g, r) => {
    g.fillStyle = cracked ? "#b7b2a6" : "#d8d4c9";
    g.fillRect(0, 0, 512, 512);
    g.strokeStyle = cracked ? "#5e5a52" : "#9c978c";
    g.lineWidth = 4;
    for (let y = 0; y < 512; y += 64) {
      g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke();
    }
    for (let x = 0; x < 512; x += 64) {
      g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 512); g.stroke();
    }
    if (!cracked) {
      // Guiding tactile yellow strip for accessible modern Bandar Lampung sidewalk
      g.fillStyle = "#f0be3c";
      g.fillRect(216, 0, 80, 512);
      g.fillStyle = "#c9971c";
      for (let y = 8; y < 512; y += 24) {
        g.fillRect(228, y, 14, 10);
        g.fillRect(270, y, 14, 10);
      }
    } else {
      g.strokeStyle = "#3a3733";
      g.lineWidth = 5;
      for (let i = 0; i < 6; i++) {
        let x = r() * 440 + 30, y = r() * 440 + 30;
        g.beginPath(); g.moveTo(x, y);
        for (let k = 0; k < 4; k++) { x += (r() - 0.5) * 70; y += (r() - 0.5) * 70; g.lineTo(x, y); }
        g.stroke();
      }
    }
  });

export const boardGridTex = () =>
  ctex("board_grid", 1024, 1024, (g) => {
    g.fillStyle = "#79b86b";
    g.fillRect(0, 0, 1024, 1024);
    g.strokeStyle = "rgba(255, 224, 102, 0.58)";
    g.lineWidth = 4;
    for (let i = 0; i <= 16; i++) {
      const p = i * 64;
      g.beginPath(); g.moveTo(p, 0); g.lineTo(p, 1024); g.stroke();
      g.beginPath(); g.moveTo(0, p); g.lineTo(1024, p); g.stroke();
    }
    // Stylized main crossroad inside diorama
    g.fillStyle = "#525866";
    g.fillRect(448, 0, 128, 1024);
    g.fillRect(0, 448, 1024, 128);
    g.fillStyle = "#f2c94c";
    for (let i = 20; i < 1024; i += 64) {
      g.fillRect(508, i, 8, 32);
      g.fillRect(i, 508, 32, 8);
    }
    // Roundabout island
    g.fillStyle = "#8bc978";
    g.beginPath(); g.arc(512, 512, 92, 0, Math.PI * 2); g.fill();
    g.strokeStyle = "#e6ebf2";
    g.lineWidth = 8;
    g.stroke();
  });

export const woodTableTex = () =>
  ctex("wood_table", 512, 512, (g, r) => {
    g.fillStyle = "#9c6639";
    g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 80; i++) {
      const y = r() * 512;
      g.fillStyle = r() < 0.5 ? "rgba(68,40,18,0.2)" : "rgba(214,162,102,0.18)";
      g.fillRect(0, y, 512, 3 + r() * 10);
    }
  });

// ---- Stylised tropical trees & hills ----
export const makeTree = (seed: number, h = 6.5): THREE.Group => {
  const g = new THREE.Group();
  const r = rng(seed);
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18 + r() * 0.08, 0.3 + r() * 0.1, h * 0.52, 7),
    solid("#7a5033"),
  );
  trunk.position.y = h * 0.26;
  trunk.castShadow = true;
  trunk.receiveShadow = true;
  g.add(trunk);

  const greens = ["#4e9c46", "#5fb04c", "#428b3e", "#6bb854"];
  const nBlobs = 3;
  for (let i = 0; i < nBlobs; i++) {
    const rad = h * (0.28 + r() * 0.08);
    const puff = new THREE.Mesh(new THREE.IcosahedronGeometry(rad, 1), solid(greens[(seed + i) % greens.length]));
    puff.position.set((r() - 0.5) * h * 0.24, h * (0.58 + i * 0.14), (r() - 0.5) * h * 0.24);
    puff.scale.set(1.1, 0.85 + r() * 0.2, 1.05);
    puff.castShadow = true;
    puff.receiveShadow = true;
    g.add(puff);
  }
  return g;
};

export const makePalm = (seed: number, h = 9.0): THREE.Group => {
  const g = new THREE.Group();
  const r = rng(seed);
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.34, h, 7), solid("#8c623d"));
  trunk.position.y = h / 2;
  trunk.rotation.z = (r() - 0.5) * 0.18;
  trunk.castShadow = true;
  g.add(trunk);
  const top = new THREE.Vector3(Math.sin(-trunk.rotation.z) * h * 0.5, h * 0.96, 0);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + r() * 0.4;
    const frond = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.12, 3.2), solid(i % 2 ? "#4ea145" : "#62b34f"));
    frond.position.set(top.x + Math.sin(a) * 1.45, top.y - 0.2, top.z + Math.cos(a) * 1.45);
    frond.rotation.set(0.32, a, 0);
    frond.castShadow = true;
    g.add(frond);
  }
  return g;
};

// ---- Iconic Tugu Adipura + golden Lampung Siger crown ----
export const makeTuguAdipura = (scale = 1): THREE.Group => {
  const g = new THREE.Group();
  const marble = solid("#ece8de");
  const gold = solid("#e6b93c");
  const baseGreen = solid("#4a9b47");

  // Grass roundabout ring
  const curb = new THREE.Mesh(new THREE.CylinderGeometry(6.8, 7.1, 0.42, 24), solid("#d6d2c7"));
  curb.position.y = 0.21;
  curb.receiveShadow = true;
  g.add(curb);
  const lawn = new THREE.Mesh(new THREE.CylinderGeometry(6.2, 6.2, 0.46, 24), baseGreen);
  lawn.position.y = 0.23;
  lawn.receiveShadow = true;
  g.add(lawn);

  // Stepped pedestal
  const p1 = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.7, 4.4), marble);
  p1.position.y = 0.8; p1.castShadow = true; p1.receiveShadow = true; g.add(p1);
  const p2 = new THREE.Mesh(new THREE.BoxGeometry(2.8, 1.3, 2.8), marble);
  p2.position.y = 1.8; p2.castShadow = true; p2.receiveShadow = true; g.add(p2);

  // Slender curved-style column
  const col = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 1.0, 5.2, 8), marble);
  col.position.y = 5.0; col.castShadow = true; g.add(col);
  // Gold band
  const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.84, 0.84, 0.35, 12), gold);
  ring.position.y = 6.9; g.add(ring);
  // Golden Lampung Siger crown (iconic stepped crest!)
  const sigerGroup = new THREE.Group();
  sigerGroup.position.y = 7.7;
  const bar = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.45, 0.6), gold);
  sigerGroup.add(bar);
  const peaks = [
    [-1.65, 0.65, 0.45], [-1.15, 1.0, 0.5], [-0.6, 1.35, 0.5], [0, 1.85, 0.68],
    [0.6, 1.35, 0.5], [1.15, 1.0, 0.5], [1.65, 0.65, 0.45],
  ];
  for (const [px, ph, pw] of peaks) {
    const spike = new THREE.Mesh(new THREE.ConeGeometry(pw * 0.62, ph, 4), gold);
    spike.position.set(px, 0.22 + ph * 0.5, 0);
    spike.rotation.y = Math.PI / 4;
    spike.castShadow = true;
    sigerGroup.add(spike);
  }
  const s2 = sigerGroup.clone();
  s2.rotation.y = Math.PI / 2;
  g.add(sigerGroup, s2);
  g.scale.setScalar(scale);
  return g;
};

// ---- Vehicles ----
export const makeCar = (color: string): THREE.Group => {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.72, 4.1), solid(color));
  body.position.y = 0.66; body.castShadow = true; body.receiveShadow = true; g.add(body);
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.62, 2.25), solid(color));
  cabin.position.set(0, 1.28, -0.18); cabin.castShadow = true; g.add(cabin);
  const glass = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.42, 1.98), solid("#435a78"));
  glass.position.set(0, 1.29, -0.18); g.add(glass);
  const tireMat = solid("#23262d");
  for (const [wx, wz] of [[-0.92, 1.25], [0.92, 1.25], [-0.92, -1.25], [0.92, -1.25]]) {
    const w = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.28, 12), tireMat);
    w.rotation.z = Math.PI / 2; w.position.set(wx, 0.36, wz); w.castShadow = true; g.add(w);
  }
  const hl = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.18, 0.1), new THREE.MeshBasicMaterial({ color: "#fff3b8" }));
  for (const s of [-0.62, 0.62]) { const m = hl.clone(); m.position.set(s, 0.74, 2.06); g.add(m); }
  const tl = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.16, 0.1), new THREE.MeshBasicMaterial({ color: "#ff4d4d" }));
  for (const s of [-0.62, 0.62]) { const m = tl.clone(); m.position.set(s, 0.76, -2.06); g.add(m); }
  return g;
};

export const makeAngkot = (color = "#3b9ad9"): THREE.Group => {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(1.85, 1.72, 3.85), solid(color));
  body.position.y = 1.2; body.castShadow = true; body.receiveShadow = true; g.add(body);
  const stripe = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.24, 3.87), solid("#f5d142"));
  stripe.position.y = 0.78; g.add(stripe);
  const win = new THREE.Mesh(new THREE.BoxGeometry(1.89, 0.56, 3.1), solid("#415870"));
  win.position.y = 1.5; g.add(win);
  const tireMat = solid("#23262d");
  for (const [wx, wz] of [[-0.9, 1.2], [0.9, 1.2], [-0.9, -1.2], [0.9, -1.2]]) {
    const w = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.26, 12), tireMat);
    w.rotation.z = Math.PI / 2; w.position.set(wx, 0.36, wz); g.add(w);
  }
  return g;
};

export const makeScooter = (color: string): THREE.Group => {
  const g = new THREE.Group();
  const deck = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.34, 1.45), solid(color));
  deck.position.y = 0.52; deck.castShadow = true; g.add(deck);
  const front = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.65, 0.34), solid(color));
  front.position.set(0, 0.85, 0.54); front.castShadow = true; g.add(front);
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.18, 0.78), solid("#2b2e36"));
  seat.position.set(0, 0.76, -0.2); g.add(seat);
  const bar = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.08, 0.08), solid("#333840"));
  bar.position.set(0, 1.18, 0.52); g.add(bar);
  const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.16, 0.12), new THREE.MeshBasicMaterial({ color: "#fff2a8" }));
  lamp.position.set(0, 1.02, 0.72); g.add(lamp);
  for (const wz of [-0.56, 0.58]) {
    const w = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.14, 10), solid("#202228"));
    w.rotation.z = Math.PI / 2; w.position.set(0, 0.26, wz); g.add(w);
  }
  return g;
};

export const makeBaksoCart = (): { group: THREE.Group; blinkers: THREE.MeshBasicMaterial[] } => {
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.9, 1.85), solid("#2f80c4"));
  base.position.y = 0.92; base.castShadow = true; g.add(base);
  const glass = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.65, 1.72), solid("#d8edf7"));
  glass.position.y = 1.66; g.add(glass);
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.34, 12), solid("#c8ced6"));
  pot.position.set(0, 1.54, 0.42); g.add(pot);
  const roof = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.14, 2.2), solid("#d94c3a"));
  roof.position.y = 2.42; roof.castShadow = true; g.add(roof);
  for (const sx of [-0.54, 0.54]) for (const sz of [-0.82, 0.82]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.85, 0.08), solid("#8a5a34"));
    post.position.set(sx, 2.0, sz); g.add(post);
  }
  for (const sx of [-0.62, 0.62]) {
    const w = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.1, 12), solid("#2a2628"));
    w.rotation.z = Math.PI / 2; w.position.set(sx, 0.42, 0); g.add(w);
  }
  // Flashing hazard / turn signals!
  const blinkers: THREE.MeshBasicMaterial[] = [];
  for (const sx of [-0.48, 0.48]) {
    const bm = new THREE.MeshBasicMaterial({ color: "#ff9f1c" });
    blinkers.push(bm);
    const bulb = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.16, 0.14), bm);
    bulb.position.set(sx, 0.95, 0.95);
    g.add(bulb);
  }
  return { group: g, blinkers };
};

export const makeDuck = (): THREE.Group => {
  const g = new THREE.Group();
  const y = solid("#ffd43b");
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.42, 12, 10), y);
  body.scale.set(0.95, 0.72, 1.25); body.position.y = 0.25; g.add(body);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.26, 12, 10), y);
  head.position.set(0, 0.62, 0.28); g.add(head);
  const beak = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.24, 6), solid("#f27c24"));
  beak.rotation.x = Math.PI / 2; beak.position.set(0, 0.58, 0.56); g.add(beak);
  const eyeM = new THREE.MeshBasicMaterial({ color: "#1c1c24" });
  for (const s of [-0.11, 0.11]) {
    const e = new THREE.Mesh(new THREE.SphereGeometry(0.04, 6, 6), eyeM);
    e.position.set(s, 0.68, 0.48); g.add(e);
  }
  return g;
};

// ---- Indonesian stylized shophouse / building ----
export const makeBuilding = (id: number, w: number, h: number, d: number, wallHex: string, roofHex: string): THREE.Group => {
  const g = new THREE.Group();
  const tex = facadeHD(`ep1_fac_${id}_${wallHex}`, w, h, {
    wall: wallHex,
    shutter: id % 2 ? "#3b6c8c" : "#8c4a3b",
    door: true,
    timber: id % 3 === 0,
  });
  const bodyMat = lam(`bfac_${id}`, () => ({ map: tex }));
  const wallMat = solid(wallHex);
  const box = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [wallMat, wallMat, wallMat, wallMat, bodyMat, bodyMat]);
  box.position.y = h / 2; box.castShadow = true; box.receiveShadow = true; g.add(box);
  // Roof
  const rTex = rep(roofHD(roofHex), 1.5, 1.5);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(Math.max(w, d) * 0.78, 2.2, 4), lam("rf_" + roofHex, () => ({ map: rTex })));
  roof.position.y = h + 1.1; roof.rotation.y = Math.PI / 4; roof.scale.set(w / Math.max(w, d), 1, d / Math.max(w, d));
  roof.castShadow = true; g.add(roof);
  // Awning above ground shop
  if (id % 2 === 0) {
    const awn = new THREE.Mesh(new THREE.BoxGeometry(w * 0.88, 0.16, 1.2), solid(id % 4 === 0 ? "#d95d43" : "#2a7d8c"));
    awn.position.set(0, 2.9, d / 2 + 0.52); awn.rotation.x = 0.25; g.add(awn);
  }
  return g;
};

// ---- Signs (Unlit crisp painted canvas face!) ----
export const makeSignBoard = (
  w: number,
  h: number,
  key: string,
  cw: number,
  ch: number,
  draw: (g: CanvasRenderingContext2D, cw: number, ch: number) => void,
  withPosts = true,
  postH = 2.6,
): THREE.Group => {
  const g = new THREE.Group();
  const tex = ctex(key, cw, ch, (ctx) => draw(ctx, cw, ch));
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;

  const back = new THREE.Mesh(new THREE.BoxGeometry(w + 0.18, h + 0.18, 0.16), solid("#3a3e47"));
  back.position.y = postH + h / 2;
  back.castShadow = true;
  g.add(back);

  const face = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, side: THREE.FrontSide }));
  face.position.set(0, postH + h / 2, 0.09);
  g.add(face);

  if (withPosts) {
    for (const sx of [-w * 0.36, w * 0.36]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, postH + h * 0.45, 8), solid("#6c727d"));
      post.position.set(sx, (postH + h * 0.45) / 2, 0);
      post.castShadow = true;
      g.add(post);
    }
  }
  return g;
};

export const makeHighwaySignObj = () => makeSignBoard(3.7, 1.38, "sign_jawa_sumatra", 1024, 384, drawHighwaySign, true, 2.25);
export const makePlateObj = (label: string, bg: string, fg: string) =>
  makeSignBoard(4.6, 1.15, `plate_${label}`, 768, 192, (g, w, h) => drawPlateSign(g, w, h, label, bg, fg), false, 0.2);
export const makeBtcSignObj = () => makeSignBoard(3.8, 2.0, "sign_btc_bdl", 1024, 540, drawBtcSign, true, 1.35);

// ---- Giant Smartphone prop for S07 ----
export const makePhoneProp = () => {
  const cv = document.createElement("canvas");
  cv.width = 512; cv.height = 896;
  const ctx = cv.getContext("2d")!;
  drawPhoneScreen(ctx, 512, 896, false, 0);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;

  const group = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(1.15, 2.0, 0.1), solid("#252936"));
  body.castShadow = true;
  group.add(body);
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(1.02, 1.82), new THREE.MeshBasicMaterial({ map: tex }));
  screen.position.z = 0.056;
  group.add(screen);
  return {
    group,
    update(off: boolean, typingT: number) {
      drawPhoneScreen(ctx, 512, 896, off, typingT);
      tex.needsUpdate = true;
    },
  };
};

// ---- Smart-sensor pole & Bus shelter for S13 diorama upgrade ----
export const makeBusShelter = (): THREE.Group => {
  const g = new THREE.Group();
  const roof = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.16, 1.5), solid("#1f7a8c"));
  roof.position.y = 2.0; g.add(roof);
  const back = new THREE.Mesh(new THREE.BoxGeometry(3.0, 1.55, 0.1), solid("#d8edf7"));
  back.position.set(0, 1.05, -0.6); g.add(back);
  for (const sx of [-1.4, 1.4]) {
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.0, 0.12), solid("#2b3a4a"));
    p.position.set(sx, 1.0, -0.6); g.add(p);
  }
  const bench = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.14, 0.45), solid("#e6a23c"));
  bench.position.set(0, 0.55, -0.2); g.add(bench);
  return g;
};

export const makeSensorPole = (): THREE.Group => {
  const g = new THREE.Group();
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 2.8, 8), solid("#455060"));
  pole.position.y = 1.4; g.add(pole);
  const arm = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.08, 0.1), solid("#455060"));
  arm.position.set(0.25, 2.7, 0); g.add(arm);
  const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 10), new THREE.MeshBasicMaterial({ color: "#2ce6ff" }));
  beacon.position.set(0.5, 2.82, 0); g.add(beacon);
  return g;
};

export const makeChair = (col = "#7a5234"): THREE.Group => {
  const g = new THREE.Group();
  const seat = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.12, 1.1), solid(col));
  seat.position.y = 0.85; g.add(seat);
  const back = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.25, 0.12), solid(col));
  back.position.set(0, 1.5, -0.49); g.add(back);
  for (const sx of [-0.46, 0.46]) for (const sz of [-0.46, 0.46]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.85, 0.12), solid("#4a3220"));
    leg.position.set(sx, 0.425, sz); g.add(leg);
  }
  return g;
};

export const makeGrassGround = () => rep(grassHD(), 16, 16);
export const makeAsphaltMat = () => lam("ep1_asphalt", () => ({ map: rep(asphaltTex(), 1, 10) }));
export const makeSidewalkMat = (cracked: boolean) =>
  lam(cracked ? "ep1_sw_c" : "ep1_sw_g", () => ({ map: rep(sidewalkTex(cracked), 1, 12) }));
export const makeBoardMat = () => lam("ep1_board", () => ({ map: boardGridTex() }));
export const makeWoodTableMat = () => lam("ep1_wtable", () => ({ map: rep(woodTableTex(), 2, 2) }));
