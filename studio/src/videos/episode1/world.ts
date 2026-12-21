// Complete 3D Bandar Lampung World + City-Builder Studio Diorama posed purely from (shotId, frame).
import * as THREE from "three";
import { LIGHTS, LOOK, LightPreset } from "./lights";
import { TONE, CHAR, untone } from "./shade";
import { NOINK } from "./ink";
import { cloudHD, CLOUD_DAY, CLOUD_GOLD, waterNear, rep } from "./paint";
import {
  solid,
  makeTree,
  makePalm,
  makeTuguAdipura,
  makeCar,
  makeAngkot,
  makeScooter,
  makeBaksoCart,
  makeDuck,
  makeBuilding,
  makeHighwaySignObj,
  makePlateObj,
  makeBtcSignObj,
  makePhoneProp,
  makeBusShelter,
  makeSensorPole,
  makeChair,
  makeGrassGround,
  makeAsphaltMat,
  makeSidewalkMat,
  makeBoardMat,
  makeWoodTableMat,
  lam,
} from "./build";
import { Pool, Actor, FxCard } from "./cast";
import {
  HERO_UNI,
  HERO_HIJAB,
  SMA_BOY,
  SMA_GIRL,
  uniVariant,
  commuterOutfit,
  fxSpeedLines,
  fxHeart,
  fxCommentBubble,
  fxQuestion,
  fxWarning,
  fxWifi,
  fxRainSheet,
  fxYearBadge,
} from "./ep1_cast_draw";
import { fxPuff, fxSplash, fxStars } from "./toon";
import { FPS, SHOTS, EV, TABLE_X, TABLE_Y, camAt, clamp01, smooth, bounceOut } from "./story";

export class Ep1World {
  root = new THREE.Group();
  private pool = new Pool();
  private actors: Actor[] = [];
  private fxs: FxCard[] = [];
  private skyMat!: THREE.ShaderMaterial;
  private sunDisc!: THREE.Mesh;
  private sun!: THREE.DirectionalLight;
  private hemi!: THREE.HemisphereLight;
  private cloudSprites: THREE.Mesh[] = [];
  private seaMesh!: THREE.Mesh;
  private seaTex!: THREE.Texture;

  // Dynamic city objects
  private fastCars: THREE.Group[] = [];
  private jamGroup = new THREE.Group();
  private bakso!: { group: THREE.Group; blinkers: THREE.MeshBasicMaterial[] };
  private morningScooters: THREE.Group[] = [];
  private highwaySign!: THREE.Group;
  private plateTK!: THREE.Group;
  private plateTB!: THREE.Group;
  private popBuildings: THREE.Group[] = [];
  private floodMesh!: THREE.Mesh;
  private duck!: THREE.Group;
  private pothole!: THREE.Mesh;
  private phone!: ReturnType<typeof makePhoneProp>;
  private oldSidewalks: THREE.Mesh[] = [];
  private newSidewalks: THREE.Mesh[] = [];
  private newUpgrades = new THREE.Group();

  // Studio Diorama objects (TABLE_X)
  private cursorArrow!: THREE.Group;
  private btcSign!: THREE.Group;
  private crackedTiles: THREE.Mesh[] = [];
  private modCity = new THREE.Group();
  private modSpace = new THREE.Group();
  private modTech = new THREE.Group();
  private modInnov = new THREE.Group();

  // Foreground props
  private fgBranch!: THREE.Group;
  private fgUmbrella!: THREE.Group;
  private fgCoffee!: THREE.Group;
  private fgBlueprint!: THREE.Group;

  constructor() {
    this.buildSkyAndLights();
    this.buildCity();
    this.buildDiorama();
    this.buildForeground();
    // Pre-allocate actor & FX pools
    for (let i = 0; i < 36; i++) this.actors.push(new Actor(this.root));
    for (let i = 0; i < 42; i++) this.fxs.push(new FxCard(this.root, true));
  }

  private buildSkyAndLights() {
    this.skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
      toneMapped: false,
      uniforms: {
        uC0: { value: new THREE.Color() },
        uC1: { value: new THREE.Color() },
        uC2: { value: new THREE.Color() },
        uC3: { value: new THREE.Color() },
        uC4: { value: new THREE.Color() },
        uE: { value: [0, 3, 8, 16, 40] },
      },
      vertexShader: `varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
      fragmentShader: `
        uniform vec3 uC0,uC1,uC2,uC3,uC4; uniform float uE[5]; varying vec3 vD;
        void main(){
          float e = degrees(asin(clamp(vD.y,-1.0,1.0)));
          vec3 col = uC0;
          col = mix(col, uC1, smoothstep(uE[0], uE[1], e));
          col = mix(col, uC2, smoothstep(uE[1], uE[2], e));
          col = mix(col, uC3, smoothstep(uE[2], uE[3], e));
          col = mix(col, uC4, smoothstep(uE[3], uE[4], e));
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
    const sky = new THREE.Mesh(new THREE.SphereGeometry(520, 32, 20), this.skyMat);
    sky.layers.set(NOINK);
    this.root.add(sky);

    this.sunDisc = new THREE.Mesh(
      new THREE.CircleGeometry(18, 24),
      new THREE.MeshBasicMaterial({ color: "#ffcf9e", fog: false, toneMapped: false }),
    );
    this.sunDisc.layers.set(NOINK);
    this.root.add(this.sunDisc);

    // Clouds on NOINK layer
    for (let i = 0; i < 8; i++) {
      const m = new THREE.Mesh(
        new THREE.PlaneGeometry(46, 23),
        new THREE.MeshBasicMaterial({ map: cloudHD(i + 1, CLOUD_DAY), transparent: true, depthWrite: false, fog: true }),
      );
      m.position.set(-90 + i * 28, 42 + (i % 3) * 8, -110 - (i % 2) * 25);
      m.layers.set(NOINK);
      this.cloudSprites.push(m);
      this.root.add(m);
    }

    this.sun = new THREE.DirectionalLight("#fff3e0", 2.8);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048);
    const sc = this.sun.shadow.camera;
    sc.near = 1; sc.far = 220; sc.left = -55; sc.right = 55; sc.top = 55; sc.bottom = -55;
    this.root.add(this.sun, this.sun.target);

    this.hemi = new THREE.HemisphereLight("#dcecff", "#b49a78", 0.55);
    this.root.add(this.hemi);
  }

  private buildCity() {
    // Grass valley ground
    const gTex = makeGrassGround();
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(240, 220), lam("ep1_ground", () => ({ map: gTex })));
    ground.rotation.x = -Math.PI / 2;
    ground.position.set(0, -0.02, -10);
    ground.receiveShadow = true;
    this.root.add(ground);

    // Main Bandar Lampung road (North Bukit z=-52 to South Bay z=+40)
    const roadMat = makeAsphaltMat();
    const mainRoad = new THREE.Mesh(new THREE.PlaneGeometry(9.6, 94), roadMat);
    mainRoad.rotation.x = -Math.PI / 2;
    mainRoad.position.set(0, 0.01, -6);
    mainRoad.receiveShadow = true;
    this.root.add(mainRoad);

    // Cross road at Tugu Adipura roundabout (z = -14)
    const crossRoad = new THREE.Mesh(new THREE.PlaneGeometry(86, 8.8), roadMat);
    crossRoad.rotation.x = -Math.PI / 2;
    crossRoad.position.set(0, 0.008, -14);
    crossRoad.receiveShadow = true;
    this.root.add(crossRoad);

    // Old narrow cracked sidewalks + selokan drain ditch (right side x = 6.3)
    const oldSwMat = makeSidewalkMat(true);
    for (const sx of [-5.25, 5.25]) {
      const sw = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.2, 82), oldSwMat);
      sw.position.set(sx, 0.1, 0);
      sw.receiveShadow = true;
      this.oldSidewalks.push(sw);
      this.root.add(sw);
    }
    const selokanWall = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.35, 82), solid("#807c74"));
    selokanWall.position.set(7.15, 0.02, 0);
    this.root.add(selokanWall);
    const selokanWater = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 82), solid("#2b5d78"));
    selokanWater.rotation.x = -Math.PI / 2;
    selokanWater.position.set(6.42, 0.015, 0);
    this.root.add(selokanWater);

    // New wide clean sidewalks (shown in S14 callback!)
    const newSwMat = makeSidewalkMat(false);
    for (const sx of [-6.4, 6.4]) {
      const sw = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.24, 82), newSwMat);
      sw.position.set(sx, 0.12, 0);
      sw.receiveShadow = true;
      sw.visible = false;
      this.newSidewalks.push(sw);
      this.root.add(sw);
    }
    for (let z = -34; z <= 28; z += 12) {
      if (Math.abs(z + 14) < 8) continue;
      for (const sx of [-7.4, 7.4]) {
        const tr = makeTree(Math.abs(z) + (sx > 0 ? 5 : 1), 5.6);
        tr.position.set(sx, 0.24, z);
        this.newUpgrades.add(tr);
      }
      const sp = makeSensorPole();
      sp.position.set(5.1, 0.24, z + 5);
      this.newUpgrades.add(sp);
    }
    const sh = makeBusShelter();
    sh.position.set(-6.6, 0.24, 8);
    sh.rotation.y = Math.PI / 2;
    this.newUpgrades.add(sh);
    this.newUpgrades.visible = false;
    this.root.add(this.newUpgrades);

    // Iconic Tugu Adipura + Siger roundabout at z = -14
    const tugu = makeTuguAdipura(1.0);
    tugu.position.set(0, 0, -14);
    this.root.add(tugu);

    // North Bukit (distant rolling green hills behind the city — low enough to showcase crisp blue sky & clouds!)
    const hillCols = ["#5ea84f", "#4f9446", "#6bb558", "#488642"];
    const hills: [number, number, number, number][] = [
      [-42, -96, 28, 12], [-10, -102, 34, 15], [24, -98, 30, 13], [52, -94, 26, 11],
      [-28, -112, 36, 17], [14, -116, 40, 18],
    ];
    hills.forEach(([hx, hz, hr, hh], i) => {
      const m = new THREE.Mesh(new THREE.SphereGeometry(hr, 18, 12), solid(hillCols[i % hillCols.length]));
      m.position.set(hx, hh * 0.12 - 3.5, hz);
      m.scale.set(1.35, hh / hr, 0.85);
      m.receiveShadow = true;
      this.root.add(m);
    });
    for (let i = 0; i < 16; i++) {
      const t = makeTree(100 + i, 5.5 + (i % 3) * 1.4);
      t.position.set(-34 + i * 4.8, 0, -45 - (i % 3) * 5);
      this.root.add(t);
    }

    // South Teluk Lampung (bay water + sandy coastal promenade)
    const quay = new THREE.Mesh(new THREE.BoxGeometry(160, 0.4, 8), solid("#d6cfb8"));
    quay.position.set(0, 0.1, 41);
    quay.receiveShadow = true;
    this.root.add(quay);
    this.seaTex = rep(waterNear(), 12, 8);
    this.seaMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(240, 110),
      new THREE.MeshLambertMaterial({ color: "#1d8db8", map: this.seaTex }),
    );
    this.seaMesh.rotation.x = -Math.PI / 2;
    this.seaMesh.position.set(0, -0.08, 96);
    this.root.add(this.seaMesh);
    for (let i = 0; i < 8; i++) {
      const p = makePalm(200 + i, 8.5 + (i % 2) * 1.8);
      p.position.set(-32 + i * 9.5, 0.2, 39.5);
      this.root.add(p);
    }

    // Shophouses & city buildings on both sides (kept outside road & sightline!)
    const walls = ["#e8d8bf", "#d99f73", "#c87b63", "#dce6e0", "#e5c37a", "#9ab5c4"];
    const roofs = ["#b8533d", "#9c4738", "#6f4a3c", "#4e6270"];
    let bi = 0;
    for (const side of [-1, 1]) {
      for (const z of [-34, -26, 2, 11, 20, 29]) {
        const w = 6.2 + (bi % 3) * 0.9;
        const h = 5.8 + (bi % 4) * 1.9;
        const d = 5.8;
        const b = makeBuilding(bi, w, h, d, walls[bi % walls.length], roofs[bi % roofs.length]);
        b.position.set(side * 12.6, 0, z);
        b.rotation.y = side < 0 ? Math.PI / 2 : -Math.PI / 2;
        this.root.add(b);
        if (bi % 2 === 1) this.popBuildings.push(b); // pop up on "tumbuh cepat"!
        bi++;
      }
    }

    // Highway Sign "JAWA <-> SUMATRA" (S01)
    this.highwaySign = makeHighwaySignObj();
    this.highwaySign.position.set(-4.35, 0.1, 19.6);
    this.highwaySign.rotation.y = 0.25;
    this.root.add(this.highwaySign);

    // Merging plaques for S02 ("TANJUNGKARANG" & "TELUKBETUNG")
    this.plateTK = makePlateObj("TANJUNGKARANG", "#1f7a8c", "#ffffff");
    this.plateTB = makePlateObj("TELUKBETUNG", "#d95d43", "#ffffff");
    this.plateTK.visible = this.plateTB.visible = false;
    this.root.add(this.plateTK, this.plateTB);

    // Fast speeding cars for S01 hook
    const carCols = ["#e04b3e", "#2d82b7", "#f2c14e", "#f4f4f6", "#3d9970"];
    for (let i = 0; i < 6; i++) {
      const c = i % 3 === 0 ? makeAngkot() : makeCar(carCols[i % carCols.length]);
      c.visible = false;
      this.fastCars.push(c);
      this.root.add(c);
    }

    // Morning scooters for S03/S04
    for (let i = 0; i < 10; i++) {
      const sc = makeScooter(carCols[i % carCols.length]);
      sc.visible = false;
      this.morningScooters.push(sc);
      this.root.add(sc);
    }

    // Traffic Jam cluster (S06 & S08)
    for (let r = 0; r < 6; r++) {
      for (const lane of [-2.4, 0, 2.4]) {
        const z = -2 + r * 5.8 - (lane === 0 ? 1.0 : 0);
        const v = (r + (lane > 0 ? 1 : 0)) % 4 === 0
          ? makeAngkot(r % 2 ? "#3b9ad9" : "#e8c23a")
          : lane === 0
          ? makeScooter(carCols[(r * 2) % carCols.length])
          : makeCar(carCols[(r + Math.abs(Math.round(lane))) % carCols.length]);
        v.position.set(lane, 0, z);
        this.jamGroup.add(v);
      }
    }
    this.bakso = makeBaksoCart();
    this.bakso.group.position.set(0.3, 0, -6.2);
    this.bakso.group.rotation.y = 0.55;
    this.jamGroup.add(this.bakso.group);
    this.jamGroup.visible = false;
    this.root.add(this.jamGroup);

    // Flood sheet & yellow rubber duck (S05)
    this.floodMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(11.5, 58),
      new THREE.MeshBasicMaterial({ color: "#3296cc", transparent: true, opacity: 0.72 }),
    );
    this.floodMesh.rotation.x = -Math.PI / 2;
    this.floodMesh.position.set(0, 0.28, 6);
    this.floodMesh.visible = false;
    this.root.add(this.floodMesh);

    this.duck = makeDuck();
    this.duck.position.set(-0.4, 0.26, 11.5);
    this.duck.visible = false;
    this.root.add(this.duck);

    // Pothole puddle for S09 deadpan hearts bounce
    this.pothole = new THREE.Mesh(
      new THREE.CircleGeometry(1.45, 24),
      new THREE.MeshBasicMaterial({ color: "#2b4f6e" }),
    );
    this.pothole.rotation.x = -Math.PI / 2;
    this.pothole.position.set(0.35, 0.04, 17.6);
    this.pothole.visible = false;
    this.root.add(this.pothole);

    // Giant smartphone for S07
    this.phone = makePhoneProp();
    this.phone.group.position.set(0, 1.85, 16.5);
    this.phone.group.visible = false;
    this.root.add(this.phone.group);
  }

  private buildDiorama() {
    // Isolated warm studio lawn around TABLE_X so golden-hour cameras are completely unobstructed!
    const lawn = new THREE.Mesh(new THREE.PlaneGeometry(110, 110), solid("#7bb364"));
    lawn.rotation.x = -Math.PI / 2;
    lawn.position.set(TABLE_X, -0.02, 0);
    lawn.receiveShadow = true;
    this.root.add(lawn);

    // Distant stylized warm hills behind the studio
    for (let i = 0; i < 4; i++) {
      const h = new THREE.Mesh(new THREE.SphereGeometry(22, 16, 10), solid(i % 2 ? "#679c59" : "#78aa63"));
      h.position.set(TABLE_X - 36 + i * 24, -4, -38 - (i % 2) * 8);
      h.scale.set(1.5, 0.55, 0.8);
      this.root.add(h);
    }

    // Wooden craft table
    const tableMat = makeWoodTableMat();
    const top = new THREE.Mesh(new THREE.BoxGeometry(12.4, 0.36, 9.6), tableMat);
    top.position.set(TABLE_X, TABLE_Y - 0.18, 0);
    top.castShadow = true; top.receiveShadow = true;
    this.root.add(top);
    for (const sx of [-5.4, 5.4]) for (const sz of [-4.1, 4.1]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.45, TABLE_Y - 0.2, 0.45), solid("#6b4426"));
      leg.position.set(TABLE_X + sx, (TABLE_Y - 0.2) / 2, sz);
      leg.castShadow = true;
      this.root.add(leg);
    }

    // Glowing city-builder game board
    const board = new THREE.Mesh(new THREE.BoxGeometry(10.6, 0.18, 8.2), makeBoardMat());
    board.position.set(TABLE_X, TABLE_Y + 0.09, 0);
    board.receiveShadow = true;
    this.root.add(board);

    // Miniature Tugu Adipura/Siger in the center of the board
    const miniTugu = makeTuguAdipura(0.28);
    miniTugu.position.set(TABLE_X, TABLE_Y + 0.18, 0);
    this.root.add(miniTugu);

    // Miniature city buildings around edges (kept clear of the 4 backseat youths in S11!)
    const bCols = ["#e8d8bf", "#d99f73", "#c87b63", "#9ab5c4", "#e5c37a"];
    [[-4.4, -2.5], [4.4, -2.5], [-4.1, 2.3], [4.1, 2.3], [-4.4, -0.4], [4.4, -0.4]].forEach(([bx, bz], i) => {
      const h = 0.8 + (i % 2) * 0.35;
      const mb = new THREE.Mesh(new THREE.BoxGeometry(1.05, h, 0.95), solid(bCols[i % bCols.length]));
      mb.position.set(TABLE_X + bx, TABLE_Y + 0.18 + h / 2, bz);
      mb.castShadow = true;
      this.root.add(mb);
    });

    // Cracked road tiles (S11 warning state)
    const crackM = solid("#c94a3c");
    [[-2.5, 0], [2.5, 0], [0, 2.4]].forEach(([tx, tz]) => {
      const t = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.24, 1.1), crackM);
      t.position.set(TABLE_X + tx, TABLE_Y + 0.2, tz);
      t.visible = false;
      this.crackedTiles.push(t);
      this.root.add(t);
    });

    // Floating 3D golden cursor arrow (S10)
    this.cursorArrow = new THREE.Group();
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.85, 8), new THREE.MeshBasicMaterial({ color: "#ffe066" }));
    shaft.position.y = 0.85;
    const head = new THREE.Mesh(new THREE.ConeGeometry(0.45, 0.72, 4), new THREE.MeshBasicMaterial({ color: "#ffe066" }));
    head.rotation.x = Math.PI;
    head.position.y = 0.36;
    this.cursorArrow.add(shaft, head);
    this.cursorArrow.position.set(TABLE_X + 1.5, TABLE_Y + 1.6, 1.0);
    this.root.add(this.cursorArrow);

    // 4 Chairs behind the table for "penonton di kursi belakang" (S11)
    [-2.7, -0.9, 0.9, 2.7].forEach((cx, i) => {
      const ch = makeChair(i % 2 ? "#7a5234" : "#8a5e3c");
      ch.position.set(TABLE_X + cx, 2.0, -4.9);
      this.root.add(ch);
    });

    // Crisp unlit "BUILD THE CITY — BANDAR LAMPUNG" sign (S12)
    this.btcSign = makeBtcSignObj();
    this.btcSign.position.set(TABLE_X, TABLE_Y + 0.18, 0.8);
    this.btcSign.visible = false;
    this.root.add(this.btcSign);

    // Upgrade modules for S13 (tata kota, tata ruang, teknologi, inovasi)
    const sw1 = new THREE.Mesh(new THREE.BoxGeometry(8.8, 0.22, 0.85), makeSidewalkMat(false));
    sw1.position.set(TABLE_X, TABLE_Y + 0.28, 1.15);
    const sw2 = sw1.clone();
    sw2.position.set(TABLE_X, TABLE_Y + 0.28, -1.15);
    this.modCity.add(sw1, sw2);

    [[-3.6, 2.2], [-2.2, -1.8], [2.2, 2.2], [3.5, -1.8]].forEach(([tx, tz], i) => {
      const tr = makeTree(300 + i, 1.65);
      tr.position.set(TABLE_X + tx, TABLE_Y + 0.18, tz);
      this.modSpace.add(tr);
    });
    const halte = makeBusShelter();
    halte.scale.setScalar(0.55);
    halte.position.set(TABLE_X - 2.6, TABLE_Y + 0.18, -1.2);
    this.modSpace.add(halte);

    [[-1.3, 1.2], [1.3, -1.2], [3.6, 1.2]].forEach(([px, pz]) => {
      const sp = makeSensorPole();
      sp.scale.setScalar(0.75);
      sp.position.set(TABLE_X + px, TABLE_Y + 0.18, pz);
      this.modTech.add(sp);
    });

    const drain = new THREE.Mesh(new THREE.BoxGeometry(9.0, 0.14, 0.42), solid("#2b9bd4"));
    drain.position.set(TABLE_X, TABLE_Y + 0.24, 1.75);
    this.modInnov.add(drain);

    [this.modCity, this.modSpace, this.modTech, this.modInnov].forEach((m) => {
      m.visible = false;
      this.root.add(m);
    });
  }

  private buildForeground() {
    this.fgBranch = new THREE.Group();
    for (let i = 0; i < 4; i++) {
      const leaf = new THREE.Mesh(new THREE.IcosahedronGeometry(0.45, 0), solid(i % 2 ? "#3f873c" : "#539e48"));
      leaf.position.set(i * 0.28, -i * 0.12, 0);
      this.fgBranch.add(leaf);
    }
    this.fgBranch.visible = false;
    this.root.add(this.fgBranch);

    this.fgUmbrella = new THREE.Group();
    const um = new THREE.Mesh(new THREE.ConeGeometry(0.85, 0.5, 8), solid("#2d6fb8"));
    um.rotation.z = -0.45;
    this.fgUmbrella.add(um);
    this.fgUmbrella.visible = false;
    this.root.add(this.fgUmbrella);

    this.fgCoffee = new THREE.Group();
    const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.22, 0.48, 12), solid("#f4f1ea"));
    const ruler = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.04, 0.22), solid("#f2c94c"));
    ruler.position.set(0.35, -0.2, 0.25);
    this.fgCoffee.add(mug, ruler);
    this.fgCoffee.visible = false;
    this.root.add(this.fgCoffee);

    this.fgBlueprint = new THREE.Group();
    const roll = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 1.35, 12), solid("#2d82b7"));
    roll.rotation.z = 1.1;
    this.fgBlueprint.add(roll);
    this.fgBlueprint.visible = false;
    this.root.add(this.fgBlueprint);
  }

  private applyLight(id: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const s = SHOTS[id - 1];
    const P: LightPreset = LIGHTS[s.light];
    const L = LOOK[s.light];

    // Sky gradient + fog
    const u = this.skyMat.uniforms;
    L.sky.c.forEach((hex, i) => (u[`uC${i}`].value as THREE.Color).copy(untone(hex)));
    u.uE.value = L.sky.e;
    scene.fog = new THREE.Fog(untone(P.fog), P.fogNear, P.fogFar);

    // Two-tone uniforms
    TONE.uLitCol.value.set(...P.lit);
    TONE.uShadeCol.value.set(...P.shade);
    TONE.uShadeLift.value.set(...P.lift);
    TONE.uLambert.value = P.lambert;
    TONE.uSideK.value = P.sideK;
    TONE.uTerm.value = P.term;
    TONE.uBounce.value.set(...L.bounce);
    TONE.uSat.value = L.sat;

    // Character card uniforms
    CHAR.uCharTint.value.set(...P.charTint);
    CHAR.uCharShade.value = P.charShade;
    CHAR.uGrad.value = P.charGrad;
    CHAR.uBodyGrad.value = P.bodyGrad;
    CHAR.uSideTint.value.set(...P.sideTint);

    // Sun frozen per shot relative to camera's opening direction
    const refCam = camAt(id, s.a);
    const fwd = new THREE.Vector3(
      refCam.look[0] - refCam.pos[0],
      0,
      refCam.look[2] - refCam.pos[2],
    ).normalize();
    const az = ((s.sunAz ?? P.az) * Math.PI) / 180;
    const el = ((s.sunEl ?? P.el) * Math.PI) / 180;
    const right = new THREE.Vector3(-fwd.z, 0, fwd.x);
    const dir = new THREE.Vector3()
      .addScaledVector(fwd, Math.cos(az) * Math.cos(el))
      .addScaledVector(right, Math.sin(az) * Math.cos(el))
      .addScaledVector(new THREE.Vector3(0, 1, 0), Math.sin(el))
      .normalize();

    const focusCenter = s.id >= 10 && s.id <= 13 ? new THREE.Vector3(TABLE_X, TABLE_Y, 0) : new THREE.Vector3(0, 0, 8);
    this.sun.position.copy(focusCenter).addScaledVector(dir, 75);
    this.sun.target.position.copy(focusCenter);
    this.sun.target.updateMatrixWorld();
    this.sun.color.set(P.sunCol);
    this.sun.intensity = P.sunI;
    this.sun.shadow.bias = P.bias;
    this.sun.shadow.normalBias = P.normalBias;
    this.hemi.color.set(P.sky);
    this.hemi.groundColor.set(P.ground);
    this.hemi.intensity = P.hemiI;

    // Golden sun disc
    this.sunDisc.visible = s.light === "golden";
    if (this.sunDisc.visible) {
      this.sunDisc.position.copy(cam.position).addScaledVector(dir, 260);
      this.sunDisc.lookAt(cam.position);
    }

    // Cloud palette matching light mood
    this.cloudSprites.forEach((cm, i) => {
      const mat = cm.material as THREE.MeshBasicMaterial;
      mat.map = cloudHD(i + 1, s.light === "golden" ? CLOUD_GOLD : CLOUD_DAY);
      cm.lookAt(cam.position);
    });
    void cam;
  }

  update(id: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene): THREE.Vector3 {
    const t = f / FPS;
    const c = camAt(id, f);
    cam.position.set(...c.pos);
    cam.fov = c.fov;
    cam.updateProjectionMatrix();
    cam.up.set(0, 1, 0);
    cam.lookAt(...c.look);
    if (c.roll) cam.rotateZ(c.roll);

    this.applyLight(id, cam, scene);

    // Hide all dynamic actors/fxs/props first
    for (const a of this.actors) a.hide();
    for (const fx of this.fxs) fx.hide();
    let ai = 0;
    let fi = 0;
    const putActor = (...args: Parameters<Actor["place"]> extends [Pool, THREE.Camera, ...infer R] ? R : never) => {
      if (ai < this.actors.length) this.actors[ai++].place(this.pool, cam, ...args);
    };
    const putFx = (...args: Parameters<FxCard["place"]> extends [Pool, THREE.Camera, ...infer R] ? R : never) => {
      if (fi < this.fxs.length) this.fxs[fi++].place(this.pool, cam, ...args);
    };

    // Reset toggleable props
    this.fastCars.forEach((m) => (m.visible = false));
    this.morningScooters.forEach((m) => (m.visible = false));
    this.jamGroup.visible = false;
    this.highwaySign.visible = false;
    this.plateTK.visible = this.plateTB.visible = false;
    this.floodMesh.visible = false;
    this.duck.visible = false;
    this.pothole.visible = false;
    this.phone.group.visible = false;
    this.cursorArrow.visible = false;
    this.btcSign.visible = false;
    this.crackedTiles.forEach((m) => (m.visible = false));
    [this.modCity, this.modSpace, this.modTech, this.modInnov].forEach((m) => (m.visible = false));
    [this.fgBranch, this.fgUmbrella, this.fgCoffee, this.fgBlueprint].forEach((m) => (m.visible = false));
    const upgraded = id === 14;
    this.oldSidewalks.forEach((m) => (m.visible = !upgraded));
    this.newSidewalks.forEach((m) => (m.visible = upgraded));
    this.newUpgrades.visible = upgraded;
    this.popBuildings.forEach((b) => b.scale.set(1, 1, 1));

    // Gentle scrolling waves on Teluk Lampung
    this.seaTex.offset.y = (t * 0.08) % 1;

    const blinkAt = (seed: number) => (((f + seed * 37) % 62) < 3 ? 1 : 0);

    // ---- SHOT STAGING ----
    if (id === 1) {
      // S01 HOOK: Hero pointing at FULL JAWA<->SUMATRA sign while cars zoom fast behind
      this.highwaySign.visible = true;
      this.highwaySign.position.set(-2.9, 0.1, 19.3);
      this.highwaySign.rotation.y = 0.08;
      const shocked = f >= EV.HOOK_LEWAT;
      putActor(
        [-1.35, 0.18, 21.1],
        HERO_UNI,
        { expr: shocked ? "deadpan" : "proud", pose: shocked ? "stand" : "point_left", blink: blinkAt(1), facing: -1, seed: 11 },
        1.0,
      );
      this.fastCars.forEach((car, i) => {
        car.visible = true;
        const laneX = i % 2 === 0 ? -0.8 : 2.1;
        const dir = i % 2 === 0 ? 1 : -1;
        const z = ((t * 26 + i * 18) % 76) - 38;
        car.position.set(laneX, 0, dir > 0 ? z : -z);
        car.rotation.y = dir > 0 ? 0 : Math.PI;
      });
      putFx([0.6, 2.5, 17.5], 5.5, 2.4, `spd_${Math.floor(f / 2)}`, 512, 256, (p) => fxSpeedLines(p, t), 0, 0.8);
      this.fgBranch.visible = true;
      this.fgBranch.position.set(-5.2, 4.1, 28.0);
    } else if (id === 2) {
      // S02 SETTING: Aerial Tanjungkarang + Telukbetung merge -> 1983 -> buildings pop up!
      this.plateTK.visible = this.plateTB.visible = true;
      const m = smooth((f - EV.TK_TB_START) / (EV.TK_TB_MERGE - EV.TK_TB_START));
      this.plateTK.position.set(-9.5 + m * 6.8, 10.5, -14);
      this.plateTB.position.set(9.5 - m * 6.8, 10.5, -14);
      this.plateTK.lookAt(cam.position);
      this.plateTB.lookAt(cam.position);
      if (f >= EV.BADGE_1983 - 6) {
        putFx([0, 14.2, -14], 7.4, 2.8, "badge1983", 512, 196, (p) => fxYearBadge(p, "1983"));
      }
      const growK = smooth((f - EV.GROW_FAST) / 36);
      this.popBuildings.forEach((b, i) => {
        const sc = 0.2 + 0.8 * bounceOut(clamp01(growK * 1.4 - i * 0.12));
        b.scale.set(1, Math.max(0.05, sc), 1);
      });
      for (let i = 0; i < 6; i++) {
        putActor([i % 2 ? 5.2 : -5.2, 0.2, -6 + i * 3.2], i % 2 ? SMA_BOY : uniVariant(i), { expr: "smile", pose: "walk", phase: (t * 1.8 + i * 0.3) % 1, seed: i + 2 }, 1.0);
      }
    } else if (id === 3) {
      // S03 ESC_MORNING: Thousands of students & scooters pouring into main road
      const spill = smooth((f - EV.SPILL) / 24);
      for (let i = 0; i < 10; i++) {
        const z = 22 - ((t * 5.2 + i * 3.8) % 34);
        const x = (i % 2 === 0 ? -2.2 : 1.5) + Math.sin(i + t * 2) * 0.25;
        this.morningScooters[i].visible = true;
        this.morningScooters[i].position.set(x, 0, z);
        this.morningScooters[i].rotation.y = Math.PI;
        putActor([x, 0.42, z], commuterOutfit(i), { expr: "wide_rushed", pose: "ride", seed: i + 20 }, 0.88, false);
      }
      for (let i = 0; i < 10; i++) {
        const off = (1 - spill) * (i % 2 ? 4 : -4);
        const z = 18 - ((t * 2.4 + i * 2.3) % 24);
        const sx = (i % 2 ? 5.2 : -5.2) + off * 0.25;
        putActor([sx, 0.2, z], i % 3 === 0 ? SMA_GIRL : i % 3 === 1 ? SMA_BOY : uniVariant(i), { expr: "wide_rushed", pose: "walk", phase: (t * 2.4 + i * 0.2) % 1, seed: i + 30 }, 0.96);
        if (i < 3) putFx([sx, 0.6, z + 0.5], 1.2, 1.2, `puff_${Math.floor(f / 3) % 4}`, 256, 256, (p) => fxPuff(p, (t + i * 0.3) % 1), 0, 0.7);
      }
    } else if (id === 4) {
      // S04 ESC_GUTTER: Student balancing on narrow concrete curb beside selokan, scooter whizzes close!
      putActor([5.35, 0.2, 14.5], SMA_BOY, { expr: "sweat_balance", pose: "balance", phase: (t * 2.2) % 1, blink: blinkAt(4), seed: 14 }, 1.0);
      const swz = 16.5 - ((f - 640) * 0.14);
      this.morningScooters[0].visible = true;
      this.morningScooters[0].position.set(3.5, 0, swz);
      this.morningScooters[0].rotation.y = Math.PI;
      putActor([3.5, 0.42, swz], commuterOutfit(0), { expr: "wide_rushed", pose: "ride", seed: 44 }, 0.88, false);
      if (f >= EV.SWERVE - 8 && f <= EV.SWERVE + 35) {
        putFx([4.5, 2.5, 14.2], 1.1, 1.1, `sw_${f % 2}`, 256, 256, (p) => fxPuff(p, 0.4), 0, 0.65);
      }
    } else if (id === 5) {
      // S05 ESC_RAIN: Flood sheet surges down from hills + inverted umbrella + rubber duck!
      this.floodMesh.visible = true;
      const rush = smooth((f - EV.RAIN_HIT) / 40);
      this.floodMesh.position.z = -18 + rush * 26;
      putActor([-2.4, 0.22, 12.6], HERO_HIJAB, { expr: "resigned", pose: "umbrella_flip", umbrellaColor: "#3d82d6", blink: blinkAt(5), seed: 15 }, 1.0);
      this.duck.visible = true;
      const dk = smooth((f - EV.DUCK_IN + 18) / 50);
      this.duck.position.set(-1.3 + Math.sin(t * 4) * 0.1, 0.28 + Math.sin(t * 7) * 0.04, 10.5 + dk * 4.5);
      this.duck.rotation.y = 0.25 + Math.sin(t * 3) * 0.25;
      // Rain overlay cards
      for (let i = 0; i < 4; i++) {
        putFx([-3.5 + i * 2.1, 3.0, 10.5 + (i % 2) * 3], 3.8, 5.2, `rain_${Math.floor(f) % 8}_${i}`, 512, 512, (p) => fxRainSheet(p, t + i * 0.2), 0, 0.78);
      }
      putFx([-1.4, 0.7, 12.6], 1.9, 1.5, `spl_${Math.floor(f / 2) % 4}`, 256, 256, (p) => fxSplash(p, (t * 2) % 1), 0, 0.85);
      this.fgUmbrella.visible = true;
      this.fgUmbrella.position.set(-0.6, 1.05, 18.2);
    } else if (id === 6) {
      // S06 ESC_JAM: Gridlock intersection + bakso cart blinking hazards!
      this.jamGroup.visible = true;
      const blinkOn = Math.floor(f / 6) % 2 === 0;
      this.bakso.blinkers.forEach((m) => m.color.set(f >= EV.BAKSO_BLINK - 18 && blinkOn ? "#ffbe0b" : "#704214"));
      for (let i = 0; i < 4; i++) {
        putFx([-2.4 + i * 1.6, 2.8, 2 + i * 3.5], 1.6, 1.2, `cmt_${i}`, 256, 256, (p) => fxCommentBubble(p, i), 0, 0.92);
      }
    } else if (id === 7) {
      // S07 SNAP_PHONE: Giant comment screen phone typing -> locks off with kick!
      this.phone.group.visible = true;
      this.phone.group.position.set(0.28, 1.85, 16.5);
      const off = f >= EV.PHONE_OFF;
      this.phone.update(off, t);
      putActor([-1.05, 0.1, 16.6], HERO_UNI, { expr: off ? "deadpan" : "annoyed", pose: "phone", blink: blinkAt(7), facing: 1, seed: 17 }, 0.98);
      if (!off) {
        for (let i = 0; i < 3; i++) {
          const rise = ((t * 0.95 + i * 0.34) % 1);
          putFx([-0.05 + (i - 1) * 0.64, 2.95 + rise * 0.45, 16.7], 0.78, 0.68, `cb_${i}`, 256, 256, (p) => fxCommentBubble(p, i), 0, 1);
        }
      }
    } else if (id === 8) {
      // S08 SNAP_WAIT: Awkward wide silence — everyone pockets phone, jam hasn't moved
      this.jamGroup.visible = true;
      putActor([0.0, 0.2, 13.8], HERO_UNI, { expr: "shock", pose: "phone_pocket", blink: blinkAt(8), seed: 18 }, 1.05);
      putActor([-3.8, 0.2, 13.2], SMA_BOY, { expr: "deadpan", pose: "phone_pocket", seed: 28 }, 0.96);
      putActor([3.9, 0.2, 13.0], HERO_HIJAB, { expr: "deadpan", pose: "phone_pocket", seed: 38 }, 0.96);
      putFx([0.0, 3.3, 13.8], 1.15, 1.35, "qmark", 256, 256, fxQuestion);
    } else if (id === 9) {
      // S09 DEADPAN: CU flat face, red heart likes rain down & bounce into pothole!
      this.pothole.visible = true;
      putActor([0.0, 0.1, 16.2], HERO_UNI, { expr: "deadpan", pose: "stand", blink: blinkAt(9), seed: 19 }, 1.0);
      const dropK = clamp01((f - EV.HEARTS_DROP) / 50);
      const heartCols = [-1.45, -0.92, 0.92, 1.45];
      for (let i = 0; i < 8; i++) {
        const rainT = clamp01((f - EV.HEARTS_RAIN + 10) / 30);
        const startX = heartCols[i % 4];
        const hx = startX + (dropK * (0.1 - startX) * 0.35);
        const cycle = (t * 1.4 + i * 0.28) % 1;
        const hy = dropK > 0.1 ? Math.max(0.18, 2.8 * (1 - dropK) + Math.abs(Math.sin(t * 6 + i)) * 0.25) : 3.9 - cycle * 3.1;
        if (rainT > 0) {
          putFx([hx, hy, 16.7 + (i % 2) * 0.35], 0.56, 0.56, "heart", 256, 256, fxHeart, Math.sin(t * 5 + i) * 0.25);
        }
      }
      putActor([-1.8, 0.1, 19.8], HERO_HIJAB, { expr: "deadpan", pose: "stand", seed: 29 }, 0.95);
    } else if (id === 10) {
      // S10 ANALOGY_INTRO (golden): City-builder table diorama + glowing cursor arrow
      this.cursorArrow.visible = true;
      this.cursorArrow.position.set(TABLE_X + Math.sin(t * 1.4) * 2.0, TABLE_Y + 1.55 + Math.sin(t * 4) * 0.28, Math.cos(t * 1.1) * 1.6);
      this.cursorArrow.rotation.y = t * 1.8;
      putActor([TABLE_X - 2.6, TABLE_Y + 0.18, 2.1], HERO_UNI, { expr: "spark", pose: "point_right", blink: blinkAt(10), seed: 51 }, 0.72, true);
      this.fgCoffee.visible = true;
      this.fgCoffee.position.set(TABLE_X + 2.6, TABLE_Y + 0.24, 5.2);
    } else if (id === 11) {
      // S11 ANALOGY_BOARD (golden): 4 youths sitting in backseat chairs folding arms + cracked warning tiles
      this.crackedTiles.forEach((m) => (m.visible = true));
      [-2.7, -0.9, 0.9, 2.7].forEach((cx, i) => {
        putActor([TABLE_X + cx, 2.55, -4.4], [HERO_UNI, HERO_HIJAB, SMA_BOY, SMA_GIRL][i], { expr: "annoyed", pose: "sit_backseat", seed: 60 + i }, 1.18, false);
      });
      if (f >= 1640 && Math.floor(f / 8) % 2 === 0) {
        [[-2.5, 0], [2.5, 0], [0, 2.4]].forEach(([tx, tz], i) => {
          putFx([TABLE_X + tx, TABLE_Y + 1.25, tz], 0.95, 0.95, `warn_${i}`, 256, 256, fxWarning);
        });
      }
    } else if (id === 12) {
      // S12 CONSEQUENCE_BUILD (day): Plant crisp BUILD THE CITY — BANDAR LAMPUNG sign!
      this.btcSign.visible = true;
      const drop = bounceOut(clamp01((f - (EV.SIGN_LAND - 14)) / 18));
      this.btcSign.position.set(TABLE_X, TABLE_Y + 0.18 + (1 - drop) * 4.5, 0.6);
      putActor([TABLE_X - 2.35, TABLE_Y + 0.18, 1.3], HERO_UNI, { expr: "spark", pose: "hold_sign", seed: 71 }, 0.98);
      putActor([TABLE_X + 2.35, TABLE_Y + 0.18, 1.3], HERO_HIJAB, { expr: "happy", pose: "hold_sign", seed: 72 }, 0.98);
      if (f >= EV.SIGN_LAND) {
        putFx([TABLE_X, TABLE_Y + 4.15, 0.9], 2.2, 2.2, `st_${Math.floor(f / 2) % 4}`, 256, 256, (p) => fxStars(p, ((f - EV.SIGN_LAND) / 30) % 1), 0, 0.95);
      }
      this.fgBlueprint.visible = true;
      this.fgBlueprint.position.set(TABLE_X + 1.8, TABLE_Y + 0.4, 5.2);
    } else if (id === 13) {
      // S13 CONSEQUENCE_TECH (day): Snap-in upgrade modules!
      this.btcSign.visible = true;
      this.btcSign.position.set(TABLE_X, TABLE_Y + 0.18, -3.5);
      const showMod = (grp: THREE.Group, startF: number) => {
        const k = clamp01((f - startF) / 14);
        grp.visible = k > 0;
        grp.position.y = (1 - bounceOut(k)) * 3.5;
      };
      showMod(this.modCity, EV.MOD_CITY - 30);
      showMod(this.modSpace, EV.MOD_SPACE - 18);
      showMod(this.modTech, EV.MOD_TECH - 12);
      showMod(this.modInnov, EV.MOD_INNOV - 8);
      const cols = ["#2e8b76", "#f2c14e", "#3b9ad9", "#d95d43"];
      [-2.7, -0.9, 0.9, 2.7].forEach((cx, i) => {
        putActor([TABLE_X + cx, TABLE_Y + 0.18, 2.8], [HERO_UNI, HERO_HIJAB, SMA_BOY, SMA_GIRL][i], { expr: "spark", pose: "hold_block", blockColor: cols[i], seed: 80 + i }, 0.88);
      });
      if (f >= EV.MOD_TECH - 4) {
        [[-1.3, 1.2], [1.3, -1.2], [3.6, 1.2]].forEach(([px, pz], i) => {
          putFx([TABLE_X + px + 0.38, TABLE_Y + 2.85, pz], 1.1, 1.1, `wf_${Math.floor(f / 2) % 6}_${i}`, 256, 256, (p) => fxWifi(p, t + i * 0.25));
        });
      }
    } else if (id === 14) {
      // S14 CALLBACK (day): Transformed Bandar Lampung aerial pull-out, clean wide sidewalks, wave goodbye!
      const pocketed = f >= EV.POCKET_END - 12;
      putActor([5.85, 0.24, 14.5], HERO_UNI, { expr: "happy", pose: pocketed ? "phone_pocket" : "wave", waveT: Math.sin(t * 10), blink: blinkAt(14), seed: 91 }, 1.08);
      for (let i = 0; i < 8; i++) {
        const z = -6 + ((t * 1.4 + i * 4.2) % 28);
        putActor([i % 2 ? 6.4 : -6.4, 0.24, z], i % 3 === 0 ? HERO_HIJAB : i % 3 === 1 ? SMA_BOY : uniVariant(i), { expr: "smile", pose: "walk", phase: (t * 1.5 + i * 0.25) % 1, seed: 95 + i }, 0.96);
      }
      // Smooth cars respecting lanes, staying clear of Tugu Adipura roundabout (z > -4)
      this.fastCars.slice(0, 3).forEach((car, i) => {
        car.visible = true;
        car.position.set(i % 2 ? 2.1 : -2.1, 0, -2 + ((t * 7 + i * 11) % 30));
        car.rotation.y = i % 2 ? 0 : Math.PI;
      });
    }

    this.pool.flush();
    for (const a of this.actors) if (a.mesh.visible) a.bind();
    for (const fx of this.fxs) if (fx.mesh.visible) fx.bind();

    return new THREE.Vector3(...c.look);
  }
}
