// Billboard character pool & 2D FX cards for Episode 1 (Build the City — Bandar Lampung Chapter).
// Reuses the proven cardShade() + NOINK + multiply contact blob pipeline from templates/bridge/cast.ts.
import * as THREE from "three";
import { Pen, fxContact, fxCloud } from "./toon";
import { drawEp1Char, Ep1Outfit, DrawCharOpts } from "./ep1_cast_draw";
import { NOINK } from "./ink";
import { cardShade, blobMaterial, CARD_K } from "./cardshade";

type Entry = { cv: HTMLCanvasElement; tex: THREE.CanvasTexture; w: number; h: number };
export type Req = { key: string; w: number; h: number; k: number; draw: (p: Pen) => void; tex?: THREE.CanvasTexture };

const makeEntry = (w: number, h: number): Entry => {
  const cv = document.createElement("canvas");
  cv.width = w; cv.height = h;
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return { cv, tex, w, h };
};

export class Pool {
  private live = new Map<string, Entry>();
  private free: Entry[] = [];
  private reqs: Req[] = [];
  req(key: string, w: number, h: number, k: number, draw: (p: Pen) => void) {
    const r: Req = { key: `${w}x${h}|${key}`, w, h, k, draw };
    this.reqs.push(r);
    return r;
  }
  flush() {
    const want = new Map<string, Req[]>();
    for (const r of this.reqs) {
      const l = want.get(r.key);
      if (l) l.push(r); else want.set(r.key, [r]);
    }
    for (const [key, e] of this.live) if (!want.has(key)) { this.live.delete(key); this.free.push(e); }
    for (const [key, rs] of want) {
      let e = this.live.get(key);
      if (!e) {
        const r = rs[0], i = this.free.findIndex((x) => x.w === r.w && x.h === r.h);
        e = i >= 0 ? this.free.splice(i, 1)[0] : makeEntry(r.w, r.h);
        const g = e.cv.getContext("2d")!;
        g.setTransform(1, 0, 0, 1, 0, 0);
        g.clearRect(0, 0, e.w, e.h);
        g.setTransform(r.k, 0, 0, r.k, 0, 0);
        r.draw(new Pen(g));
        e.tex.needsUpdate = true;
        this.live.set(key, e);
      }
      for (const r of rs) r.tex = e.tex;
    }
    this.reqs = [];
  }
}

const blank = (() => {
  const c = document.createElement("canvas");
  c.width = c.height = 2;
  return new THREE.CanvasTexture(c);
})();

export const SU = 0.00216; // 1000 units = 2.16 m
const BODY_GEO = (() => {
  const g = new THREE.PlaneGeometry(600 * SU, 1000 * SU);
  g.translate(0, (975 - 500) * SU, 0);
  return g;
})();
const CARD_GEO = new THREE.PlaneGeometry(1, 1);

export class Actor {
  mesh: THREE.Mesh;
  blob: THREE.Mesh;
  mat: THREE.MeshLambertMaterial;
  dmat: THREE.MeshDepthMaterial;
  r: Req | null = null;
  br: Req | null = null;
  constructor(parent: THREE.Object3D) {
    this.mat = cardShade(new THREE.MeshLambertMaterial({ map: blank, alphaTest: 0.5, side: THREE.DoubleSide }));
    this.mat.alphaToCoverage = false;
    this.dmat = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: blank, alphaTest: 0.5, side: THREE.DoubleSide });
    this.mesh = new THREE.Mesh(BODY_GEO, this.mat);
    this.mesh.customDepthMaterial = this.dmat;
    this.mesh.onBeforeRender = (renderer) => {
      const rt = renderer.getRenderTarget();
      CARD_K.uPx.value = (rt ? rt.height : renderer.domElement.height) / 1920;
    };
    this.mesh.receiveShadow = true;
    this.mesh.visible = false;
    this.mesh.rotation.order = "YXZ";
    this.mesh.renderOrder = 1;
    this.mesh.layers.set(NOINK);
    parent.add(this.mesh);

    const bGeo = new THREE.PlaneGeometry(0.95, 0.95);
    bGeo.rotateX(-Math.PI / 2);
    this.blob = new THREE.Mesh(bGeo, blobMaterial(blank));
    this.blob.visible = false;
    this.blob.renderOrder = 0;
    this.blob.layers.set(NOINK);
    parent.add(this.blob);
  }
  place(
    pool: Pool,
    cam: THREE.Camera,
    pos: [number, number, number],
    outfit: Ep1Outfit,
    opts: DrawCharOpts,
    scale = 1,
    showBlob = true,
    blobHex = "#9e9494",
    keyTag = "",
  ) {
    const qPhase = Math.round(((opts.phase ?? 0) % 1) * 16) / 16;
    const qWave = Math.round((opts.waveT ?? 0) * 8) / 8;
    const qBlink = opts.blink ? 1 : 0;
    const key = `c|${outfit.id}|${opts.expr}|${opts.pose}|${qPhase}|${qWave}|${qBlink}|${opts.facing ?? 0}|${opts.seed ?? 1}|${opts.blockColor ?? ""}|${keyTag}`;
    this.r = pool.req(key, 600, 1000, 1, (p) => drawEp1Char(p, outfit, { ...opts, phase: qPhase, waveT: qWave, blink: qBlink }));
    this.mesh.visible = true;
    this.mesh.position.set(pos[0], pos[1], pos[2]);
    this.mesh.scale.setScalar(scale);
    // Yaw-only billboard facing camera
    this.mesh.rotation.set(0, Math.atan2(cam.position.x - pos[0], cam.position.z - pos[2]), 0);
    if (showBlob) {
      this.br = pool.req(`blob|${blobHex}`, 128, 128, 1, (p) => fxContact(p, blobHex));
      this.blob.visible = true;
      this.blob.position.set(pos[0], pos[1] + 0.03, pos[2]);
      this.blob.scale.setScalar(scale);
    } else {
      this.br = null;
      this.blob.visible = false;
    }
  }
  hide() {
    this.mesh.visible = false;
    this.blob.visible = false;
    this.r = null;
    this.br = null;
  }
  bind() {
    if (this.r?.tex) {
      this.mat.map = this.r.tex;
      this.dmat.map = this.r.tex;
    }
    if (this.br?.tex) {
      (this.blob.material as THREE.MeshBasicMaterial).map = this.br.tex;
    }
  }
}

export class FxCard {
  mesh: THREE.Mesh;
  mat: THREE.MeshBasicMaterial;
  r: Req | null = null;
  constructor(parent: THREE.Object3D, transparent = true) {
    this.mat = new THREE.MeshBasicMaterial({
      map: blank,
      transparent,
      alphaTest: transparent ? 0.02 : 0.5,
      depthWrite: !transparent,
      side: THREE.DoubleSide,
      toneMapped: false,
    });
    this.mesh = new THREE.Mesh(CARD_GEO, this.mat);
    this.mesh.visible = false;
    this.mesh.renderOrder = 3;
    this.mesh.layers.set(NOINK);
    parent.add(this.mesh);
  }
  place(
    pool: Pool,
    cam: THREE.Camera,
    pos: [number, number, number],
    sx: number,
    sy: number,
    key: string,
    cw: number,
    ch: number,
    draw: (p: Pen) => void,
    rotZ = 0,
    opacity = 1,
  ) {
    this.r = pool.req(key, cw, ch, 1, draw);
    this.mesh.visible = true;
    this.mesh.position.set(pos[0], pos[1], pos[2]);
    this.mesh.scale.set(sx, sy, 1);
    this.mesh.quaternion.copy(cam.quaternion);
    if (rotZ) this.mesh.rotateZ(rotZ);
    this.mat.opacity = opacity;
    // Opaque FX badges write depth so world InkPass never draws building/car outlines over them!
    const solidCard = opacity >= 0.95 && !key.startsWith("rain_") && !key.startsWith("spd_") && !key.startsWith("puff_") && !key.startsWith("sw_") && !key.startsWith("wf_");
    this.mat.transparent = !solidCard;
    this.mat.depthWrite = solidCard;
    this.mat.alphaTest = solidCard ? 0.5 : 0.02;
    this.mat.needsUpdate = true;
  }
  hide() {
    this.mesh.visible = false;
    this.r = null;
  }
  bind() {
    if (this.r?.tex) this.mat.map = this.r.tex;
  }
}

export { fxCloud };
