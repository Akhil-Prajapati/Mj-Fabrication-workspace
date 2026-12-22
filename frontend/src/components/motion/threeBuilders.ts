import * as THREE from "three";

export type WorkerAction =
  | "weld"
  | "paint"
  | "wrench"
  | "walk"
  | "stairs"
  | "inspect"
  | "wave";

export interface MaterialPalette {
  royalBlue: THREE.MeshStandardMaterial;
  slateSteel: THREE.MeshStandardMaterial;
  darkSteel: THREE.MeshStandardMaterial;
  galvSteel: THREE.MeshStandardMaterial;
  stainless: THREE.MeshStandardMaterial;
  safetyOrange: THREE.MeshStandardMaterial;
  roofWhite: THREE.MeshStandardMaterial;
  roofBlueTint: THREE.MeshStandardMaterial;
  polycarbonate: THREE.MeshPhysicalMaterial;
  concrete: THREE.MeshStandardMaterial;
  concreteDark: THREE.MeshStandardMaterial;
  plasterWall: THREE.MeshStandardMaterial;
  glass: THREE.MeshPhysicalMaterial;
  boxTan: THREE.MeshStandardMaterial;
  boxSlate: THREE.MeshStandardMaterial;
  palletWood: THREE.MeshStandardMaterial;
  carBody: THREE.MeshStandardMaterial;
  tire: THREE.MeshStandardMaterial;
  vestOrange: THREE.MeshStandardMaterial;
  reflectSilver: THREE.MeshStandardMaterial;
  shirtBlue: THREE.MeshStandardMaterial;
  denim: THREE.MeshStandardMaterial;
  boot: THREE.MeshStandardMaterial;
  skin: THREE.MeshStandardMaterial;
  helmetWhite: THREE.MeshStandardMaterial;
  weldShield: THREE.MeshStandardMaterial;
  tapeYellow: THREE.MeshStandardMaterial;
  // New realistic workshop prop materials
  paintBlueGloss: THREE.MeshStandardMaterial;
  paintOrangeGloss: THREE.MeshStandardMaterial;
  bucketWhite: THREE.MeshStandardMaterial;
  woodHandle: THREE.MeshStandardMaterial;
  dropCloth: THREE.MeshStandardMaterial;
  rubberBlack: THREE.MeshStandardMaterial;
  brass: THREE.MeshStandardMaterial;
  toolboxRed: THREE.MeshStandardMaterial;
  paperWhite: THREE.MeshStandardMaterial;
}

export function createPalette(): MaterialPalette {
  return {
    royalBlue: new THREE.MeshStandardMaterial({
      color: 0x1558b0,
      metalness: 0.35,
      roughness: 0.38,
    }),
    slateSteel: new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      metalness: 0.55,
      roughness: 0.4,
    }),
    darkSteel: new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      metalness: 0.6,
      roughness: 0.42,
    }),
    galvSteel: new THREE.MeshStandardMaterial({
      color: 0xcbd5e1,
      metalness: 0.72,
      roughness: 0.32,
    }),
    stainless: new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      metalness: 0.9,
      roughness: 0.22,
    }),
    safetyOrange: new THREE.MeshStandardMaterial({
      color: 0xea6a1a,
      metalness: 0.25,
      roughness: 0.42,
    }),
    roofWhite: new THREE.MeshStandardMaterial({
      color: 0xf1f5f9,
      metalness: 0.2,
      roughness: 0.5,
      side: THREE.DoubleSide,
    }),
    roofBlueTint: new THREE.MeshStandardMaterial({
      color: 0xdbeafe,
      metalness: 0.25,
      roughness: 0.45,
      side: THREE.DoubleSide,
    }),
    polycarbonate: new THREE.MeshPhysicalMaterial({
      color: 0xbae6fd,
      metalness: 0.05,
      roughness: 0.18,
      transmission: 0.42,
      transparent: true,
      opacity: 0.82,
      side: THREE.DoubleSide,
    }),
    concrete: new THREE.MeshStandardMaterial({
      color: 0xdce3ec,
      metalness: 0.0,
      roughness: 0.88,
    }),
    concreteDark: new THREE.MeshStandardMaterial({
      color: 0x94a3b8,
      metalness: 0.0,
      roughness: 0.92,
    }),
    plasterWall: new THREE.MeshStandardMaterial({
      color: 0xf1f5f9,
      metalness: 0.0,
      roughness: 0.95,
    }),
    glass: new THREE.MeshPhysicalMaterial({
      color: 0x60a5fa,
      metalness: 0.1,
      roughness: 0.08,
      transparent: true,
      opacity: 0.48,
    }),
    boxTan: new THREE.MeshStandardMaterial({
      color: 0xc29563,
      metalness: 0.0,
      roughness: 0.85,
    }),
    boxSlate: new THREE.MeshStandardMaterial({
      color: 0x64748b,
      metalness: 0.08,
      roughness: 0.7,
    }),
    palletWood: new THREE.MeshStandardMaterial({
      color: 0xa16207,
      metalness: 0.0,
      roughness: 0.92,
    }),
    carBody: new THREE.MeshStandardMaterial({
      color: 0x475569,
      metalness: 0.5,
      roughness: 0.35,
    }),
    tire: new THREE.MeshStandardMaterial({
      color: 0x111827,
      metalness: 0.05,
      roughness: 0.85,
    }),
    vestOrange: new THREE.MeshStandardMaterial({
      color: 0xea6a1a,
      metalness: 0.05,
      roughness: 0.65,
    }),
    reflectSilver: new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      metalness: 0.7,
      roughness: 0.2,
    }),
    shirtBlue: new THREE.MeshStandardMaterial({
      color: 0x1558b0,
      metalness: 0.05,
      roughness: 0.75,
    }),
    denim: new THREE.MeshStandardMaterial({
      color: 0x1e3a5f,
      metalness: 0.02,
      roughness: 0.85,
    }),
    boot: new THREE.MeshStandardMaterial({
      color: 0x111827,
      metalness: 0.12,
      roughness: 0.65,
    }),
    skin: new THREE.MeshStandardMaterial({
      color: 0xd49a6a,
      metalness: 0.0,
      roughness: 0.72,
    }),
    helmetWhite: new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      metalness: 0.15,
      roughness: 0.32,
    }),
    weldShield: new THREE.MeshStandardMaterial({
      color: 0x1f2937,
      metalness: 0.4,
      roughness: 0.35,
    }),
    tapeYellow: new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      metalness: 0.15,
      roughness: 0.4,
    }),
    paintBlueGloss: new THREE.MeshStandardMaterial({
      color: 0x1d4ed8,
      metalness: 0.15,
      roughness: 0.14,
    }),
    paintOrangeGloss: new THREE.MeshStandardMaterial({
      color: 0xea580c,
      metalness: 0.12,
      roughness: 0.16,
    }),
    bucketWhite: new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      metalness: 0.15,
      roughness: 0.48,
    }),
    woodHandle: new THREE.MeshStandardMaterial({
      color: 0xb45309,
      metalness: 0.0,
      roughness: 0.78,
    }),
    dropCloth: new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      metalness: 0.0,
      roughness: 0.96,
    }),
    rubberBlack: new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      metalness: 0.05,
      roughness: 0.9,
    }),
    brass: new THREE.MeshStandardMaterial({
      color: 0xd97706,
      metalness: 0.85,
      roughness: 0.28,
    }),
    toolboxRed: new THREE.MeshStandardMaterial({
      color: 0xc2410c,
      metalness: 0.35,
      roughness: 0.4,
    }),
    paperWhite: new THREE.MeshStandardMaterial({
      color: 0xffffff,
      metalness: 0.0,
      roughness: 0.92,
    }),
  };
}

export function disposePalette(p: MaterialPalette) {
  Object.values(p).forEach((m) => m.dispose());
}

/* -------------------------------------------------------------------------- */
/*  Primitive & Workshop Prop Helpers (all rest strictly flush at y = 0)      */
/* -------------------------------------------------------------------------- */

function addBox(
  parent: THREE.Object3D,
  w: number,
  h: number,
  d: number,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number,
  receiveOnly = false
) {
  const geo = new THREE.BoxGeometry(w, h, d);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(x, y, z);
  mesh.castShadow = !receiveOnly;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function addBeamBetween(
  parent: THREE.Object3D,
  a: THREE.Vector3,
  b: THREE.Vector3,
  w: number,
  d: number,
  mat: THREE.Material
) {
  const dir = new THREE.Vector3().subVectors(b, a);
  const len = dir.length();
  const geo = new THREE.BoxGeometry(w, len, d);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.copy(a).addScaledVector(dir, 0.5);
  mesh.quaternion.setFromUnitVectors(
    new THREE.Vector3(0, 1, 0),
    dir.clone().normalize()
  );
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

/** Helper to tag workers, cars, buckets, boxes & tools so CAD Blueprint hides them! */
function markNonStructural<T extends THREE.Object3D>(obj: T): T {
  obj.userData.excludeFromBlueprint = true;
  return obj;
}

export interface DimensionSpec {
  a: [number, number, number];
  b: [number, number, number];
  /** Optional anchor points on the structure to draw thin CAD extension lines */
  anchorA?: [number, number, number];
  anchorB?: [number, number, number];
  label: string;
}

/** Realistic open paint bucket with wire bail handle, rim lip, liquid surface & drop cloth */
function addPaintBucket(
  parent: THREE.Object3D,
  p: MaterialPalette,
  x: number,
  z: number,
  liquidMat: THREE.Material,
  withDropCloth = true,
  withRestingBrush = false
) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);

  if (withDropCloth) {
    addBox(g, 0.62, 0.008, 0.56, p.dropCloth, 0, 0.004, 0, true);
  }
  const baseY = withDropCloth ? 0.008 : 0;

  // Tapered bucket body
  const body = new THREE.Mesh(
    new THREE.CylinderGeometry(0.155, 0.132, 0.3, 20),
    p.bucketWhite
  );
  body.position.y = baseY + 0.15;
  body.castShadow = true;
  body.receiveShadow = true;
  g.add(body);

  // Colored stripe label around bucket showing paint shade!
  const label = new THREE.Mesh(
    new THREE.CylinderGeometry(0.148, 0.14, 0.1, 20, 1, true),
    liquidMat
  );
  label.position.y = baseY + 0.16;
  g.add(label);

  // Rim ring lip
  const rim = new THREE.Mesh(
    new THREE.TorusGeometry(0.156, 0.014, 8, 22),
    p.galvSteel
  );
  rim.rotation.x = Math.PI / 2;
  rim.position.y = baseY + 0.3;
  rim.castShadow = true;
  g.add(rim);

  // Glossy wet paint surface recessed slightly inside bucket
  const liquid = new THREE.Mesh(
    new THREE.CircleGeometry(0.146, 20),
    liquidMat
  );
  liquid.rotation.x = -Math.PI / 2;
  liquid.position.y = baseY + 0.285;
  g.add(liquid);

  // Curved steel wire bail handle draped to the side
  const bail = new THREE.Mesh(
    new THREE.TorusGeometry(0.165, 0.007, 6, 20, Math.PI),
    p.galvSteel
  );
  bail.position.y = baseY + 0.26;
  bail.rotation.x = Math.PI * 0.44;
  bail.castShadow = true;
  g.add(bail);

  if (withRestingBrush) {
    const brush = new THREE.Group();
    brush.position.set(0.06, baseY + 0.308, 0.0);
    brush.rotation.z = -0.35;
    brush.rotation.x = 0.12;
    addBox(brush, 0.025, 0.016, 0.18, p.woodHandle, 0, 0, -0.06);
    addBox(brush, 0.055, 0.018, 0.04, p.stainless, 0, 0, 0.04);
    addBox(brush, 0.056, 0.017, 0.065, liquidMat, 0, 0, 0.09);
    g.add(brush);
  }

  parent.add(g);
  return markNonStructural(g);
}

/** Realistic orange/slate steel toolbox with silver latches & top carry handle */
function addToolbox(
  parent: THREE.Object3D,
  p: MaterialPalette,
  x: number,
  z: number,
  rotY = 0.2
) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.rotation.y = rotY;
  // Base box
  addBox(g, 0.48, 0.2, 0.24, p.toolboxRed, 0, 0.1, 0);
  // Dark lid overhang
  addBox(g, 0.5, 0.055, 0.26, p.slateSteel, 0, 0.225, 0);
  // Silver latches
  addBox(g, 0.04, 0.06, 0.02, p.stainless, -0.14, 0.195, 0.13);
  addBox(g, 0.04, 0.06, 0.02, p.stainless, 0.14, 0.195, 0.13);
  // Top steel carry handle
  addBox(g, 0.22, 0.025, 0.025, p.galvSteel, 0, 0.295, 0);
  addBox(g, 0.025, 0.05, 0.025, p.darkSteel, -0.1, 0.27, 0);
  addBox(g, 0.025, 0.05, 0.025, p.darkSteel, 0.1, 0.27, 0);
  parent.add(g);
  return markNonStructural(g);
}

/** Safety orange cone with black weighted rubber base & reflective white band */
function addSafetyCone(
  parent: THREE.Object3D,
  p: MaterialPalette,
  x: number,
  z: number
) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  addBox(g, 0.34, 0.032, 0.34, p.rubberBlack, 0, 0.016, 0);
  const cone = new THREE.Mesh(
    new THREE.CylinderGeometry(0.036, 0.13, 0.52, 16),
    p.safetyOrange
  );
  cone.position.y = 0.292;
  cone.castShadow = true;
  g.add(cone);
  const band = new THREE.Mesh(
    new THREE.CylinderGeometry(0.068, 0.088, 0.1, 16),
    p.reflectSilver
  );
  band.position.y = 0.35;
  g.add(band);
  parent.add(g);
  return markNonStructural(g);
}

/** Royal Blue inverter welding machine + coiled black rubber cable running across slab! */
function addWeldingMachine(
  parent: THREE.Object3D,
  p: MaterialPalette,
  x: number,
  z: number,
  cableEnd: THREE.Vector3
) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.rotation.y = 0.35;
  // Rubber feet
  for (const fx of [-0.14, 0.14]) {
    for (const fz of [-0.2, 0.2]) {
      addBox(g, 0.05, 0.03, 0.05, p.rubberBlack, fx, 0.015, fz);
    }
  }
  // Royal blue metal chassis
  addBox(g, 0.36, 0.34, 0.5, p.royalBlue, 0, 0.2, 0);
  // Dark control faceplate
  addBox(g, 0.32, 0.28, 0.03, p.darkSteel, 0, 0.2, 0.25);
  // Current knob + orange switch + brass terminals
  const knob = new THREE.Mesh(
    new THREE.CylinderGeometry(0.035, 0.035, 0.03, 14),
    p.galvSteel
  );
  knob.rotation.x = Math.PI / 2;
  knob.position.set(-0.06, 0.24, 0.275);
  g.add(knob);
  addBox(g, 0.04, 0.05, 0.025, p.safetyOrange, 0.08, 0.24, 0.268);
  const brassL = new THREE.Mesh(
    new THREE.CylinderGeometry(0.022, 0.022, 0.04, 10),
    p.brass
  );
  brassL.rotation.x = Math.PI / 2;
  brassL.position.set(-0.07, 0.12, 0.275);
  g.add(brassL);
  const brassR = brassL.clone();
  brassR.position.x = 0.07;
  g.add(brassR);
  // Top carry handle
  addBox(g, 0.04, 0.05, 0.28, p.darkSteel, 0, 0.4, 0);
  parent.add(g);
  markNonStructural(g);

  // Realistic drooping rubber welding cable resting on concrete slab!
  const start = new THREE.Vector3(x + 0.14, 0.12, z + 0.22);
  const mid1 = new THREE.Vector3(
    THREE.MathUtils.lerp(start.x, cableEnd.x, 0.35),
    0.028,
    Math.max(start.z, cableEnd.z) + 0.35
  );
  const mid2 = new THREE.Vector3(
    THREE.MathUtils.lerp(start.x, cableEnd.x, 0.72),
    0.028,
    cableEnd.z + 0.15
  );
  const curve = new THREE.CatmullRomCurve3([start, mid1, mid2, cableEnd]);
  const cableGeo = new THREE.TubeGeometry(curve, 24, 0.016, 8, false);
  const cableMesh = new THREE.Mesh(cableGeo, p.rubberBlack);
  cableMesh.castShadow = true;
  markNonStructural(cableMesh);
  parent.add(cableMesh);
}

/** Small hex nuts tray lying next to wrenching jobs */
function addBoltTray(
  parent: THREE.Object3D,
  p: MaterialPalette,
  x: number,
  z: number
) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  addBox(g, 0.26, 0.032, 0.18, p.stainless, 0, 0.016, 0);
  for (let i = 0; i < 4; i++) {
    const nut = new THREE.Mesh(
      new THREE.CylinderGeometry(0.018, 0.018, 0.018, 6),
      p.galvSteel
    );
    nut.position.set(-0.075 + i * 0.05, 0.04, (i % 2 === 0 ? -1 : 1) * 0.03);
    g.add(nut);
  }
  parent.add(g);
  markNonStructural(g);
}

/** Build a true steel I-beam column resting cleanly at y = 0 with bolted base plate & gussets. */
function addIBeamColumn(
  parent: THREE.Object3D,
  p: MaterialPalette,
  x: number,
  z: number,
  height: number,
  flangeMat: THREE.Material = p.royalBlue
) {
  const col = new THREE.Group();
  col.position.set(x, 0, z);
  addBox(col, 0.4, 0.035, 0.4, p.darkSteel, 0, 0.0175, 0);
  for (const bx of [-0.145, 0.145]) {
    for (const bz of [-0.145, 0.145]) {
      const washer = new THREE.Mesh(
        new THREE.CylinderGeometry(0.028, 0.028, 0.01, 10),
        p.galvSteel
      );
      washer.position.set(bx, 0.04, bz);
      col.add(washer);
      const bolt = new THREE.Mesh(
        new THREE.CylinderGeometry(0.018, 0.018, 0.055, 6),
        p.stainless
      );
      bolt.position.set(bx, 0.06, bz);
      bolt.castShadow = true;
      col.add(bolt);
    }
  }
  addBox(col, 0.03, 0.24, 0.3, p.slateSteel, 0, 0.15, 0);
  addBox(col, 0.04, height, 0.18, flangeMat, 0, height / 2, 0);
  addBox(col, 0.22, height, 0.035, flangeMat, 0, height / 2, -0.095);
  addBox(col, 0.22, height, 0.035, flangeMat, 0, height / 2, 0.095);
  addBox(col, 0.26, 0.03, 0.26, p.darkSteel, 0, height + 0.015, 0);
  parent.add(col);
  return col;
}

/** Add poured concrete floor slab whose TOP surface sits strictly at y = 0. */
function addSlab(
  parent: THREE.Object3D,
  p: MaterialPalette,
  w: number,
  d: number,
  withGrid = true
) {
  addBox(parent, w, 0.14, d, p.concrete, 0, -0.07, 0, true);
  addBox(parent, w + 0.08, 0.04, d + 0.08, p.concreteDark, 0, -0.14, 0, true);
  if (withGrid) {
    const grid = new THREE.GridHelper(
      Math.max(w, d) - 0.12,
      12,
      0x94a3b8,
      0xcbd5e1
    );
    grid.position.y = 0.002;
    (grid.material as THREE.Material).opacity = 0.38;
    (grid.material as THREE.Material).transparent = true;
    parent.add(grid);
  }
}

/* -------------------------------------------------------------------------- */
/*  Fully Articulated 1.74m (5 ft 9 in) Worker Rig w/ Knees, Elbows & Tools   */
/* -------------------------------------------------------------------------- */

export interface LegJoint {
  hip: THREE.Group;
  knee: THREE.Group;
  ankle: THREE.Group;
}

export interface ArmJoint {
  shoulder: THREE.Group;
  elbow: THREE.Group;
}

export interface WorkerRig {
  group: THREE.Group;
  leftLeg: LegJoint;
  rightLeg: LegJoint;
  leftArm: ArmJoint;
  rightArm: ArmJoint;
  torso: THREE.Group;
  head: THREE.Group;
  shield: THREE.Mesh;
  torchGroup: THREE.Group;
  torchTipMarker: THREE.Object3D;
  brushGroup: THREE.Group;
  brushBristles: THREE.Mesh;
  wrenchGroup: THREE.Group;
  tapeProp: THREE.Mesh;
  clipboard: THREE.Group;
}

/**
 * Biomechanically grounded worker mannequin.
 * Hip y=0.86 -> Thigh 0.42 -> Knee y=-0.42 -> Shin 0.36 -> Ankle y=-0.36 -> Boot 0.08.
 * Boot soles sit STRICTLY at y = 0.000 when straight, and bend naturally at knees/ankles!
 * Local forward is +Z.
 */
export function createWorkerRig(p: MaterialPalette): WorkerRig {
  const group = new THREE.Group();
  markNonStructural(group);

  const makeLeg = (sideX: number): LegJoint => {
    const hip = new THREE.Group();
    hip.position.set(sideX, 0.86, 0);

    // Thigh segment
    const thigh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.072, 0.06, 0.42, 12),
      p.denim
    );
    thigh.position.y = -0.21;
    thigh.castShadow = true;
    hip.add(thigh);

    // Knee cap sphere + pivot
    const knee = new THREE.Group();
    knee.position.set(0, -0.42, 0);
    const kneeCap = new THREE.Mesh(
      new THREE.SphereGeometry(0.061, 10, 10),
      p.denim
    );
    kneeCap.castShadow = true;
    knee.add(kneeCap);

    // Shin segment
    const shin = new THREE.Mesh(
      new THREE.CylinderGeometry(0.058, 0.05, 0.36, 12),
      p.denim
    );
    shin.position.y = -0.18;
    shin.castShadow = true;
    knee.add(shin);

    // Ankle pivot + steel-toe boot (sole sits strictly at y = -0.08 -> world y = 0!)
    const ankle = new THREE.Group();
    ankle.position.set(0, -0.36, 0);
    const bootUpper = addBox(ankle, 0.115, 0.08, 0.18, p.boot, 0, -0.04, 0.02);
    bootUpper.castShadow = true;
    const bootToe = addBox(ankle, 0.112, 0.055, 0.09, p.boot, 0, -0.0525, 0.125);
    bootToe.castShadow = true;
    knee.add(ankle);

    hip.add(knee);
    group.add(hip);
    return { hip, knee, ankle };
  };

  const leftLeg = makeLeg(-0.11);
  const rightLeg = makeLeg(0.11);

  const torso = new THREE.Group();
  torso.position.set(0, 0.88, 0);
  // Heavy work belt + buckle
  addBox(torso, 0.35, 0.075, 0.21, p.boot, 0, 0.02, 0);
  addBox(torso, 0.065, 0.055, 0.03, p.brass, 0, 0.02, 0.105);
  // High-vis Safety Orange vest
  addBox(torso, 0.38, 0.46, 0.22, p.vestOrange, 0, 0.28, 0);
  // Silver reflective safety bands
  addBox(torso, 0.39, 0.046, 0.23, p.reflectSilver, 0, 0.18, 0);
  addBox(torso, 0.39, 0.04, 0.23, p.reflectSilver, 0, 0.34, 0);
  addBox(torso, 0.044, 0.32, 0.23, p.reflectSilver, -0.11, 0.35, 0);
  addBox(torso, 0.044, 0.32, 0.23, p.reflectSilver, 0.11, 0.35, 0);

  // Articulated Shoulder -> Upper Arm -> Elbow -> Forearm -> Gloved Hand
  const makeArm = (sideX: number): ArmJoint => {
    const shoulder = new THREE.Group();
    shoulder.position.set(sideX, 0.46, 0);

    const upper = new THREE.Mesh(
      new THREE.CylinderGeometry(0.054, 0.048, 0.27, 10),
      p.shirtBlue
    );
    upper.position.y = -0.135;
    upper.castShadow = true;
    shoulder.add(upper);

    const elbow = new THREE.Group();
    elbow.position.set(0, -0.27, 0);
    const elbowBall = new THREE.Mesh(
      new THREE.SphereGeometry(0.047, 10, 10),
      p.shirtBlue
    );
    elbow.add(elbowBall);

    const forearm = new THREE.Mesh(
      new THREE.CylinderGeometry(0.046, 0.038, 0.25, 10),
      p.shirtBlue
    );
    forearm.position.y = -0.125;
    forearm.castShadow = true;
    elbow.add(forearm);

    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.048, 10, 10), p.boot);
    hand.position.y = -0.265;
    hand.castShadow = true;
    elbow.add(hand);

    shoulder.add(elbow);
    torso.add(shoulder);
    return { shoulder, elbow };
  };

  const leftArm = makeArm(-0.245);
  const rightArm = makeArm(0.245);

  // --- TOOL 1: Welding Torch (extends straight from right forearm tip) ---
  const torchGroup = new THREE.Group();
  torchGroup.position.set(0, -0.28, 0);
  const torchGrip = new THREE.Mesh(
    new THREE.CylinderGeometry(0.02, 0.024, 0.14, 8),
    p.rubberBlack
  );
  torchGrip.position.y = -0.06;
  torchGroup.add(torchGrip);
  const torchRod = new THREE.Mesh(
    new THREE.CylinderGeometry(0.011, 0.016, 0.22, 8),
    p.brass
  );
  torchRod.position.y = -0.22;
  torchGroup.add(torchRod);
  const torchTipMarker = new THREE.Object3D();
  torchTipMarker.position.set(0, -0.34, 0);
  torchGroup.add(torchTipMarker);
  torchGroup.visible = false;
  rightArm.elbow.add(torchGroup);

  // --- TOOL 2: Paint Brush (wooden handle + chrome ferrule + wet bristles!) ---
  const brushGroup = new THREE.Group();
  brushGroup.position.set(0, -0.28, 0.02);
  addBox(brushGroup, 0.026, 0.15, 0.016, p.woodHandle, 0, -0.07, 0);
  addBox(brushGroup, 0.056, 0.036, 0.022, p.stainless, 0, -0.155, 0);
  const brushBristles = addBox(
    brushGroup,
    0.058,
    0.075,
    0.024,
    p.paintBlueGloss,
    0,
    -0.21,
    0
  );
  brushGroup.visible = false;
  rightArm.elbow.add(brushGroup);

  // --- TOOL 3: Steel Open-End Wrench (chrome handle + U-jaw gripping bolts!) ---
  const wrenchGroup = new THREE.Group();
  wrenchGroup.position.set(0, -0.28, 0.02);
  // Shaft
  addBox(wrenchGroup, 0.024, 0.24, 0.012, p.stainless, 0, -0.11, 0);
  // U-jaw open head at tip
  addBox(wrenchGroup, 0.065, 0.018, 0.015, p.stainless, 0, -0.22, 0);
  addBox(wrenchGroup, 0.018, 0.055, 0.015, p.stainless, -0.024, -0.25, 0);
  addBox(wrenchGroup, 0.018, 0.055, 0.015, p.stainless, 0.024, -0.25, 0);
  wrenchGroup.visible = false;
  rightArm.elbow.add(wrenchGroup);

  // --- TOOL 4: Yellow Tape Measure ---
  const tapeProp = new THREE.Mesh(
    new THREE.BoxGeometry(0.068, 0.068, 0.044),
    p.tapeYellow
  );
  tapeProp.position.set(0, -0.29, 0.04);
  tapeProp.visible = false;
  rightArm.elbow.add(tapeProp);

  // --- TOOL 5: Site Clipboard + Drawing Sheet on Left Hand ---
  const clipboard = new THREE.Group();
  clipboard.position.set(0, -0.28, 0.04);
  clipboard.rotation.x = 0.85;
  addBox(clipboard, 0.2, 0.26, 0.012, p.woodHandle, 0, 0, 0);
  addBox(clipboard, 0.17, 0.22, 0.008, p.paperWhite, 0, 0, 0.009);
  addBox(clipboard, 0.08, 0.022, 0.018, p.stainless, 0, 0.115, 0.012);
  clipboard.visible = false;
  leftArm.elbow.add(clipboard);

  // Head + neck + white hard hat + brim + flip welding shield
  const head = new THREE.Group();
  head.position.set(0, 0.56, 0);
  const neck = new THREE.Mesh(
    new THREE.CylinderGeometry(0.052, 0.058, 0.1, 10),
    p.skin
  );
  neck.position.y = 0.01;
  head.add(neck);
  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.11, 16, 14), p.skin);
  skull.position.y = 0.13;
  skull.castShadow = true;
  head.add(skull);

  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(0.128, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.55),
    p.helmetWhite
  );
  dome.position.y = 0.155;
  dome.castShadow = true;
  head.add(dome);
  const brim = new THREE.Mesh(
    new THREE.CylinderGeometry(0.145, 0.15, 0.022, 16),
    p.helmetWhite
  );
  brim.position.set(0, 0.165, 0.025);
  brim.castShadow = true;
  head.add(brim);

  const shield = addBox(head, 0.21, 0.22, 0.03, p.weldShield, 0, 0.12, 0.118);
  shield.visible = false;
  torso.add(head);
  group.add(torso);

  return {
    group,
    leftLeg,
    rightLeg,
    leftArm,
    rightArm,
    torso,
    head,
    shield,
    torchGroup,
    torchTipMarker,
    brushGroup,
    brushBristles,
    wrenchGroup,
    tapeProp,
    clipboard,
  };
}

/** Realistic human knee-bending walk cycle helper keeping boots near exact floor level */
function poseWalkCycle(worker: WorkerRig, phase: number, amp = 0.44) {
  const sL = Math.sin(phase);
  const sR = Math.sin(phase + Math.PI);

  // Hip swings forward (negative X) & backward (positive X)
  worker.leftLeg.hip.rotation.x = -sL * amp;
  worker.rightLeg.hip.rotation.x = -sR * amp;

  // Real knee flexion: bends backward (positive X) ONLY during swing/lift phase!
  const bendL = Math.max(0, Math.cos(phase - 0.5)) * 0.62 * (amp / 0.44);
  const bendR = Math.max(0, Math.cos(phase + Math.PI - 0.5)) * 0.62 * (amp / 0.44);
  worker.leftLeg.knee.rotation.x = bendL;
  worker.rightLeg.knee.rotation.x = bendR;

  // Subtle ankle heel-to-toe roll
  worker.leftLeg.ankle.rotation.x = -bendL * 0.35 + sL * 0.12;
  worker.rightLeg.ankle.rotation.x = -bendR * 0.35 + sR * 0.12;

  // Natural vertical hip bob & torso counter-twist
  worker.torso.position.y = 0.87 + Math.abs(Math.sin(phase)) * 0.025;
  worker.torso.rotation.y = sL * 0.06;

  // Bent-elbow counter arm swing
  worker.leftArm.shoulder.rotation.x = sL * 0.34;
  worker.leftArm.elbow.rotation.x = -0.35 - Math.max(0, -sL) * 0.25;
  worker.rightArm.shoulder.rotation.x = sR * 0.34;
  worker.rightArm.elbow.rotation.x = -0.35 - Math.max(0, -sR) * 0.25;
}

export interface BuiltScene {
  root: THREE.Group;
  worker: WorkerRig;
  action: WorkerAction;
  dimensions: DimensionSpec[];
  cameraPreset: { pos: [number, number, number]; target: [number, number, number] };
  update: (t: number, showWorker: boolean, weldOn: boolean) => THREE.Vector3 | null;
}

/* -------------------------------------------------------------------------- */
/*  8 Detailed Industrial 3D Models w/ Exact Tool & Foot Alignment            */
/* -------------------------------------------------------------------------- */

/** 1. INDUSTRIAL & GOVT SHED — Welder + Inverter Machine + Cable + Primer Bucket + Toolbox */
export function buildShedModel(p: MaterialPalette): BuiltScene {
  const root = new THREE.Group();
  addSlab(root, p, 6.4, 4.6);

  const colH = 2.95;
  const xs = [-2.2, 0, 2.2];
  const zs = [-1.45, 1.45];

  for (const x of xs) {
    for (const z of zs) {
      addIBeamColumn(root, p, x, z, colH, p.royalBlue);
    }
    const peakY = colH + 0.92;
    const eaveL = new THREE.Vector3(x, colH, -1.55);
    const eaveR = new THREE.Vector3(x, colH, 1.55);
    const apex = new THREE.Vector3(x, peakY, 0);
    addBeamBetween(root, new THREE.Vector3(x, colH, -1.45), new THREE.Vector3(x, colH, 1.45), 0.08, 0.09, p.slateSteel);
    addBeamBetween(root, eaveL, apex, 0.09, 0.09, p.slateSteel);
    addBeamBetween(root, apex, eaveR, 0.09, 0.09, p.slateSteel);
    addBeamBetween(root, new THREE.Vector3(x, colH, 0), apex, 0.05, 0.05, p.slateSteel);
    for (const side of [-1, 1]) {
      const midZ = side * 0.72;
      const topY = colH + 0.46;
      addBeamBetween(root, new THREE.Vector3(x, colH, midZ), new THREE.Vector3(x, topY, midZ), 0.045, 0.045, p.slateSteel);
      addBeamBetween(root, new THREE.Vector3(x, colH, 0), new THREE.Vector3(x, topY, midZ), 0.04, 0.04, p.slateSteel);
    }
  }

  for (const z of zs) {
    addBox(root, 4.66, 0.11, 0.11, p.slateSteel, 0, colH, z);
  }
  for (const pz of [0.45, 0.95, 1.42]) {
    const py = colH + (1 - pz / 1.55) * 0.92 + 0.04;
    addBox(root, 5.1, 0.05, 0.06, p.galvSteel, 0, py, -pz);
    addBox(root, 5.1, 0.05, 0.06, p.galvSteel, 0, py, pz);
  }

  const slopeLen = Math.hypot(1.82, 1.06);
  const slopeAngle = Math.atan2(0.92, 1.55);
  const makeSlope = (sign: number, mat: THREE.Material) => {
    const panel = new THREE.Mesh(
      new THREE.BoxGeometry(5.2, 0.035, slopeLen),
      mat
    );
    panel.position.set(0, colH + 0.505, sign * 0.88);
    panel.rotation.x = sign * slopeAngle;
    panel.castShadow = true;
    panel.receiveShadow = true;
    root.add(panel);
  };
  makeSlope(-1, p.roofWhite);
  makeSlope(1, p.roofBlueTint);
  addBox(root, 5.26, 0.08, 0.24, p.safetyOrange, 0, colH + 0.99, 0);
  addBox(root, 5.24, 0.08, 0.08, p.safetyOrange, 0, colH - 0.06, 1.75);
  addBox(root, 5.24, 0.08, 0.08, p.slateSteel, 0, colH - 0.06, -1.75);

  // Weld gusset bracket on front-left column
  addBox(root, 0.14, 0.18, 0.18, p.galvSteel, -2.06, 1.18, 1.45);

  // Realistic workshop props seated flush on concrete slab!
  addWeldingMachine(root, p, -0.35, 0.85, new THREE.Vector3(-1.35, 0.05, 1.45));
  addPaintBucket(root, p, 0.72, 1.12, p.paintOrangeGloss, true, true);
  addToolbox(root, p, -0.82, 0.22, -0.45);
  addSafetyCone(root, p, 2.55, 1.7);
  addSafetyCone(root, p, -2.65, 1.7);

  // Worker with bent-elbow natural welding stance facing front-left column (torch hits exact gusset x=-2.06, y=1.18!)
  const worker = createWorkerRig(p);
  worker.group.position.set(-1.18, 0, 1.45);
  worker.group.rotation.y = -Math.PI / 2;
  // Slightly wider sturdy stance
  worker.leftLeg.hip.rotation.x = -0.06;
  worker.rightLeg.hip.rotation.x = 0.12;
  worker.leftLeg.knee.rotation.x = 0.08;
  worker.rightLeg.knee.rotation.x = 0.1;
  root.add(worker.group);

  const tipWorld = new THREE.Vector3();
  return {
    root,
    worker,
    action: "weld",
    dimensions: [
      { a: [-2.6, 0.08, 2.38], b: [2.6, 0.08, 2.38], anchorA: [-2.6, 0, 1.75], anchorB: [2.6, 0, 1.75], label: "5.2 m Roof Span" },
      { a: [3.22, 0, -1.45], b: [3.22, 0, 1.45], anchorA: [2.2, 0, -1.45], anchorB: [2.2, 0, 1.45], label: "2.9 m Bay Depth" },
      { a: [-2.98, 0, 1.45], b: [-2.98, 2.95, 1.45], anchorA: [-2.2, 0, 1.45], anchorB: [-2.2, 2.95, 1.45], label: "2.95 m Eave" },
      { a: [3.15, 0, 0], b: [3.15, 3.99, 0], anchorA: [2.6, 0, 0], anchorB: [2.6, 3.99, 0], label: "3.99 m Ridge" },
    ],
    cameraPreset: { pos: [5.5, 3.6, 5.9], target: [0, 1.45, 0] },
    update(t, showWorker, weldOn) {
      worker.group.visible = showWorker;
      worker.torchGroup.visible = weldOn;
      worker.shield.visible = weldOn;
      worker.clipboard.visible = !weldOn;
      worker.torso.position.y = 0.86 + Math.sin(t * 2.2) * 0.008;
      worker.torso.rotation.x = weldOn ? 0.14 : 0.04;

      if (weldOn) {
        const sweep = Math.sin(t * 2.4) * 0.07;
        worker.rightArm.shoulder.rotation.set(-0.98 + sweep * 0.35, sweep, 0);
        worker.rightArm.elbow.rotation.set(-0.42, 0, 0);
        worker.leftArm.shoulder.rotation.set(-0.62, -0.35, 0);
        worker.leftArm.elbow.rotation.set(-0.82, 0, 0);
        worker.head.rotation.set(0.24, sweep * 0.25, 0);
        if (showWorker) {
          worker.torchTipMarker.getWorldPosition(tipWorld);
          return tipWorld;
        }
      } else {
        worker.rightArm.shoulder.rotation.set(-0.45, 0, 0);
        worker.rightArm.elbow.rotation.set(-0.55 + Math.sin(t * 1.8) * 0.12, 0, 0);
        worker.leftArm.shoulder.rotation.set(-0.55, 0.15, 0);
        worker.leftArm.elbow.rotation.set(-0.85, 0, 0);
        worker.head.rotation.set(0.18, Math.sin(t * 1.4) * 0.1, 0);
      }
      return null;
    },
  };
}

/** 2. CANTILEVER PARKING / PETROL SHADE — Worker brushes Royal Blue enamel paint from open bucket! */
export function buildParkingShadeModel(p: MaterialPalette): BuiltScene {
  const root = new THREE.Group();
  addSlab(root, p, 6.4, 4.4);

  addBox(root, 0.08, 0.008, 3.2, p.safetyOrange, 0.25, 0.004, 0.1, true);
  addBox(root, 0.08, 0.008, 3.2, p.safetyOrange, 2.25, 0.004, 0.1, true);
  addBox(root, 1.5, 0.11, 0.16, p.concreteDark, 1.25, 0.055, -0.95);

  for (const x of [-1.85, 1.25]) {
    addIBeamColumn(root, p, x, -1.2, 2.7, p.royalBlue);
    addBox(root, 0.12, 0.16, 3.05, p.slateSteel, x, 2.78, 0.22);
    addBeamBetween(
      root,
      new THREE.Vector3(x, 1.75, -1.1),
      new THREE.Vector3(x, 2.72, 0.35),
      0.09,
      0.09,
      p.slateSteel
    );
  }
  for (const pz of [-0.9, -0.1, 0.7, 1.5]) {
    const py = 2.94 - (pz + 0.9) * 0.08;
    addBox(root, 5.2, 0.06, 0.07, p.galvSteel, -0.25, py, pz);
  }
  const canopy = new THREE.Mesh(
    new THREE.BoxGeometry(5.35, 0.035, 3.25),
    p.polycarbonate
  );
  canopy.position.set(-0.25, 2.92, 0.25);
  canopy.rotation.x = 0.08;
  canopy.castShadow = true;
  root.add(canopy);
  addBox(root, 5.38, 0.09, 0.09, p.safetyOrange, -0.25, 2.79, 1.85);

  // Simple parked car silhouette inside bay (excluded from CAD blueprint!)
  const car = new THREE.Group();
  markNonStructural(car);
  car.position.set(1.25, 0, 0.15);
  addBox(car, 1.48, 0.48, 2.55, p.carBody, 0, 0.48, 0);
  addBox(car, 1.32, 0.42, 1.32, p.glass, 0, 0.9, -0.12);
  addBox(car, 1.28, 0.05, 1.28, p.carBody, 0, 1.12, -0.12);
  for (const wx of [-0.72, 0.72]) {
    for (const wz of [-0.82, 0.82]) {
      const wheel = new THREE.Mesh(
        new THREE.CylinderGeometry(0.27, 0.27, 0.18, 16),
        p.tire
      );
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(wx, 0.27, wz);
      wheel.castShadow = true;
      car.add(wheel);
    }
  }
  root.add(car);

  // Fresh open Royal Blue paint bucket on drop cloth + safety cones + toolbox!
  addPaintBucket(root, p, -1.12, -0.42, p.paintBlueGloss, true, false);
  addSafetyCone(root, p, -2.55, 1.15);
  addSafetyCone(root, p, -0.55, 1.45);
  addToolbox(root, p, -2.35, -0.1, 0.4);

  // Worker standing right beside left rear column BRUSHING fresh Royal Blue enamel paint!
  const worker = createWorkerRig(p);
  worker.group.position.set(-1.08, 0, -0.95);
  worker.group.rotation.y = Math.atan2(-1.85 - -1.08, -1.2 - -0.95);
  worker.brushGroup.visible = true;
  worker.brushBristles.material = p.paintBlueGloss;
  worker.leftLeg.hip.rotation.x = -0.05;
  worker.rightLeg.hip.rotation.x = 0.08;
  root.add(worker.group);

  return {
    root,
    worker,
    action: "paint",
    dimensions: [
      { a: [-2.92, 3.35, 1.85], b: [2.42, 3.35, 1.85], anchorA: [-2.92, 2.79, 1.85], anchorB: [2.42, 2.79, 1.85], label: "5.35 m Canopy" },
      { a: [-3.12, 2.86, -1.2], b: [-3.12, 2.86, 1.85], anchorA: [-2.92, 2.94, -1.2], anchorB: [-2.92, 2.79, 1.85], label: "3.05 m Reach" },
      { a: [-2.68, 0, -1.2], b: [-2.68, 2.7, -1.2], anchorA: [-1.85, 0, -1.2], anchorB: [-1.85, 2.7, -1.2], label: "2.7 m Clear Ht" },
    ],
    cameraPreset: { pos: [5.0, 3.0, 5.2], target: [-0.4, 1.25, -0.15] },
    update(t, showWorker) {
      worker.group.visible = showWorker;
      // Smooth upward-and-downward enamel brushing strokes!
      const stroke = Math.sin(t * 3.1);
      worker.torso.rotation.x = 0.06 + stroke * 0.04;
      worker.rightArm.shoulder.rotation.set(-1.05 + stroke * 0.28, 0, 0.12);
      worker.rightArm.elbow.rotation.set(-0.52 + stroke * 0.24, 0, 0);
      worker.leftArm.shoulder.rotation.set(-0.18, 0, -0.12);
      worker.leftArm.elbow.rotation.set(-0.45, 0, 0);
      worker.head.rotation.set(-0.08 + stroke * 0.06, -0.1, 0);
      return null;
    },
  };
}

/** 3. MS SAFETY WINDOW GRILL — Worker wrenches anchor bolt on projecting MS frame! */
export function buildWindowGrillModel(p: MaterialPalette): BuiltScene {
  const root = new THREE.Group();
  addSlab(root, p, 5.0, 3.4);

  addBox(root, 4.2, 2.85, 0.26, p.plasterWall, 0, 1.425, -0.55);
  addBox(root, 2.45, 0.09, 0.42, p.concreteDark, 0, 0.92, -0.4);
  addBox(root, 2.25, 1.42, 0.08, p.glass, 0, 1.66, -0.42);
  addBox(root, 0.08, 1.46, 0.1, p.slateSteel, 0, 1.66, -0.39);

  const gx = 0;
  const gy = 1.66;
  const gz = -0.22;
  const gw = 2.38;
  const gh = 1.54;
  addBox(root, gw, 0.055, 0.055, p.darkSteel, gx, gy + gh / 2, gz + 0.12);
  addBox(root, gw, 0.055, 0.055, p.darkSteel, gx, gy - gh / 2, gz + 0.12);
  addBox(root, 0.055, gh, 0.055, p.darkSteel, -gw / 2, gy, gz + 0.12);
  addBox(root, 0.055, gh, 0.055, p.darkSteel, gw / 2, gy, gz + 0.12);
  for (const ax of [-gw / 2, gw / 2]) {
    for (const ay of [gy - gh / 2, gy, gy + gh / 2]) {
      addBox(root, 0.05, 0.05, 0.36, p.darkSteel, ax, ay, gz - 0.06);
      // Visible chrome anchor hex bolt on front corner!
      const bolt = new THREE.Mesh(
        new THREE.CylinderGeometry(0.024, 0.024, 0.03, 6),
        p.stainless
      );
      bolt.rotation.x = Math.PI / 2;
      bolt.position.set(ax, ay, gz + 0.16);
      root.add(bolt);
    }
  }
  for (let i = -3; i <= 3; i++) {
    addBox(root, gw - 0.06, 0.028, 0.028, p.slateSteel, 0, gy + i * 0.2, gz + 0.12);
  }
  for (const vx of [-0.72, 0, 0.72]) {
    addBox(root, 0.028, gh - 0.06, 0.028, p.royalBlue, vx, gy, gz + 0.12);
  }

  // Toolbox, hex bolts tray & primer paint bucket on concrete slab
  addToolbox(root, p, 1.35, 0.35, -0.35);
  addBoltTray(root, p, 0.45, 0.38);
  addPaintBucket(root, p, -1.78, 0.32, p.paintOrangeGloss, true, true);

  // Worker standing right at left bottom anchor corner WRENCHING the bolted grill bracket!
  const worker = createWorkerRig(p);
  worker.group.position.set(-1.12, 0, 0.68);
  worker.group.rotation.y = Math.PI - 0.18;
  worker.wrenchGroup.visible = true;
  worker.clipboard.visible = true;
  root.add(worker.group);

  return {
    root,
    worker,
    action: "wrench",
    dimensions: [
      { a: [-1.19, 2.88, -0.1], b: [1.19, 2.88, -0.1], anchorA: [-1.19, 2.43, -0.1], anchorB: [1.19, 2.43, -0.1], label: "2.38 m Grill W" },
      { a: [1.65, 0.89, -0.1], b: [1.65, 2.43, -0.1], anchorA: [1.19, 0.89, -0.1], anchorB: [1.19, 2.43, -0.1], label: "1.54 m Grill H" },
      { a: [-1.58, 0.89, -0.42], b: [-1.58, 0.89, -0.1], anchorA: [-1.19, 0.89, -0.42], anchorB: [-1.19, 0.89, -0.1], label: "320 mm Box" },
    ],
    cameraPreset: { pos: [3.2, 2.2, 4.1], target: [0, 1.25, -0.2] },
    update(t, showWorker) {
      worker.group.visible = showWorker;
      // Realistic ratcheting bolt-tightening motion on corner bolt!
      const crank = Math.sin(t * 4.2);
      worker.torso.rotation.x = 0.12;
      worker.rightArm.shoulder.rotation.set(-1.05 + crank * 0.1, 0, 0);
      worker.rightArm.elbow.rotation.set(-0.55 + crank * 0.15, 0, crank * 0.22);
      worker.wrenchGroup.rotation.z = crank * 0.45;
      worker.leftArm.shoulder.rotation.set(-0.55, 0.22, 0);
      worker.leftArm.elbow.rotation.set(-0.85, 0, 0);
      worker.head.rotation.set(0.16, 0.08, 0);
      return null;
    },
  };
}

/** 4. HEAVY STEEL DOOR & SHADE — Outward-hinged leaf + drop-cloth bucket + toolbox! */
export function buildDoorModel(p: MaterialPalette): BuiltScene {
  const root = new THREE.Group();
  addSlab(root, p, 4.8, 3.8);

  addBox(root, 1.3, 2.75, 0.28, p.plasterWall, -1.25, 1.375, -0.55);
  addBox(root, 1.3, 2.75, 0.28, p.plasterWall, 1.25, 1.375, -0.55);
  addBox(root, 1.25, 0.55, 0.28, p.plasterWall, 0, 2.475, -0.55);
  addBox(root, 0.08, 2.2, 0.22, p.darkSteel, -0.58, 1.1, -0.5);
  addBox(root, 0.08, 2.2, 0.22, p.darkSteel, 0.58, 1.1, -0.5);
  addBox(root, 1.24, 0.08, 0.22, p.darkSteel, 0, 2.18, -0.5);
  // Stainless threshold strip
  addBox(root, 1.16, 0.018, 0.26, p.stainless, 0, 0.009, -0.45);

  const hinge = new THREE.Group();
  hinge.position.set(-0.54, 0, -0.42);
  addBox(hinge, 1.08, 2.1, 0.065, p.royalBlue, 0.54, 1.06, 0);
  for (const sy of [0.42, 0.86, 1.3, 1.74]) {
    addBox(hinge, 0.96, 0.05, 0.08, p.slateSteel, 0.54, sy, 0.005);
  }
  // Brass handle + lock deadbolt plate
  addBox(hinge, 0.065, 0.22, 0.025, p.brass, 0.94, 1.02, 0.042);
  addBox(hinge, 0.036, 0.34, 0.065, p.brass, 0.94, 1.02, 0.072);
  root.add(hinge);

  addBox(root, 1.95, 0.08, 0.95, p.slateSteel, 0, 2.48, 0.0);
  addBox(root, 1.95, 0.04, 0.06, p.safetyOrange, 0, 2.48, 0.48);
  addBeamBetween(root, new THREE.Vector3(-0.9, 2.02, -0.42), new THREE.Vector3(-0.9, 2.46, 0.38), 0.05, 0.05, p.darkSteel);
  addBeamBetween(root, new THREE.Vector3(0.9, 2.02, -0.42), new THREE.Vector3(0.9, 2.46, 0.38), 0.05, 0.05, p.darkSteel);

  addPaintBucket(root, p, -1.35, 0.35, p.paintBlueGloss, true, true);
  addToolbox(root, p, 1.52, 0.35, -0.5);
  addSafetyCone(root, p, -1.78, 1.15);

  const worker = createWorkerRig(p);
  worker.group.position.set(1.02, 0, 0.72);
  worker.group.rotation.y = Math.atan2(0.1 - 1.02, -0.35 - 0.72);
  worker.tapeProp.visible = true;
  worker.clipboard.visible = true;
  root.add(worker.group);

  return {
    root,
    worker,
    action: "inspect",
    dimensions: [
      { a: [-0.54, 0.08, 0.25], b: [0.54, 0.08, 0.25], anchorA: [-0.54, 0, -0.42], anchorB: [0.54, 0, -0.42], label: "1.08 m Door W" },
      { a: [-0.98, 2.88, 0.48], b: [0.98, 2.88, 0.48], anchorA: [-0.98, 2.48, 0.48], anchorB: [0.98, 2.48, 0.48], label: "1.95 m Shade" },
      { a: [1.15, 0, -0.42], b: [1.15, 2.18, -0.42], anchorA: [0.58, 0, -0.42], anchorB: [0.58, 2.18, -0.42], label: "2.18 m Height" },
    ],
    cameraPreset: { pos: [3.3, 2.1, 4.3], target: [0, 1.2, -0.15] },
    update(t, showWorker) {
      hinge.rotation.y = -(Math.sin(t * 1.15) * 0.5 + 0.5) * 0.62;
      worker.group.visible = showWorker;
      worker.rightArm.shoulder.rotation.set(-0.7 + Math.sin(t * 1.8) * 0.08, 0, 0);
      worker.rightArm.elbow.rotation.set(-0.55, 0, 0);
      worker.leftArm.shoulder.rotation.set(-0.52, 0.2, 0);
      worker.leftArm.elbow.rotation.set(-0.8, 0, 0);
      worker.head.rotation.set(0.05, Math.sin(t * 1.2) * 0.14, 0);
      return null;
    },
  };
}

/** 5. BALCONY / CORRIDOR RAILING — Biomechanical knee-bending walk + brush bucket! */
export function buildRailingModel(p: MaterialPalette): BuiltScene {
  const root = new THREE.Group();
  addSlab(root, p, 5.4, 2.8);

  addBox(root, 4.6, 0.14, 0.24, p.concreteDark, 0, 0.07, -0.58);
  const xs = [-2.05, -1.02, 0, 1.02, 2.05];
  for (const x of xs) {
    addBox(root, 0.16, 0.025, 0.16, p.darkSteel, x, 0.1525, -0.58);
    // Corner anchor bolts
    for (const bx of [-0.055, 0.055]) {
      const bolt = new THREE.Mesh(
        new THREE.CylinderGeometry(0.012, 0.012, 0.03, 6),
        p.stainless
      );
      bolt.position.set(x + bx, 0.172, -0.58);
      root.add(bolt);
    }
    addBox(root, 0.055, 1.02, 0.055, p.slateSteel, x, 0.66, -0.58);
  }
  addBox(root, 4.3, 0.06, 0.085, p.stainless, 0, 1.19, -0.58);
  addBox(root, 0.085, 0.06, 1.25, p.stainless, 2.05, 1.19, 0.02);
  addBox(root, 0.055, 1.05, 0.055, p.slateSteel, 2.05, 0.66, 0.6);
  addBox(root, 4.18, 0.04, 0.045, p.slateSteel, 0, 0.24, -0.58);
  for (let x = -1.9; x <= 1.9; x += 0.22) {
    addBox(root, 0.022, 0.9, 0.022, p.royalBlue, x, 0.7, -0.58);
  }
  addBox(root, 0.95, 0.85, 0.02, p.glass, -1.53, 0.7, -0.58);

  addPaintBucket(root, p, -2.05, 0.35, p.paintBlueGloss, true, true);
  addSafetyCone(root, p, 2.2, 0.82);

  const worker = createWorkerRig(p);
  worker.group.position.set(0, 0, 0.28);
  worker.clipboard.visible = true;
  root.add(worker.group);

  return {
    root,
    worker,
    action: "walk",
    dimensions: [
      { a: [-2.05, 1.56, -0.58], b: [2.05, 1.56, -0.58], anchorA: [-2.05, 1.19, -0.58], anchorB: [2.05, 1.19, -0.58], label: "4.1 m Run" },
      { a: [-2.45, 0.14, -0.58], b: [-2.45, 1.19, -0.58], anchorA: [-2.05, 0.14, -0.58], anchorB: [-2.05, 1.19, -0.58], label: "1.05 m Rail Ht" },
      { a: [2.42, 1.19, -0.58], b: [2.42, 1.19, 0.6], anchorA: [2.05, 1.19, -0.58], anchorB: [2.05, 1.19, 0.6], label: "1.18 m Return" },
    ],
    cameraPreset: { pos: [3.9, 2.2, 4.4], target: [0, 0.95, -0.2] },
    update(t, showWorker) {
      worker.group.visible = showWorker;
      const walkX = Math.sin(t * 0.85) * 1.25;
      const dir = Math.cos(t * 0.85) >= 0 ? 1 : -1;
      worker.group.position.x = walkX;
      worker.group.rotation.y = dir > 0 ? Math.PI / 2 - 0.32 : -Math.PI / 2 + 0.32;
      poseWalkCycle(worker, t * 4.4, 0.44);
      worker.leftArm.shoulder.rotation.x = -0.52;
      worker.leftArm.elbow.rotation.x = -0.78;
      return null;
    },
  };
}

/** 6. HEAVY STEEL STAIRCASE — Exact knee-bending stair climb with lifting leading foot! */
export function buildStaircaseModel(p: MaterialPalette): BuiltScene {
  const root = new THREE.Group();
  addSlab(root, p, 6.4, 3.2);

  const steps = 8;
  const run = 0.34;
  const rise = 0.22;
  const startX = -1.65;
  const width = 1.2;

  const bot = new THREE.Vector3(startX - 0.14, 0.08, 0);
  const top = new THREE.Vector3(startX + (steps - 0.5) * run, steps * rise, 0);
  for (const sz of [-width / 2, width / 2]) {
    addBeamBetween(
      root,
      new THREE.Vector3(bot.x, bot.y, sz),
      new THREE.Vector3(top.x, top.y, sz),
      0.08,
      0.16,
      p.slateSteel
    );
  }
  for (let i = 0; i < steps; i++) {
    const tx = startX + i * run;
    const ty = (i + 1) * rise;
    addBox(root, run + 0.04, 0.055, width - 0.04, p.galvSteel, tx, ty - 0.028, 0);
    // Safety orange anti-slip nosing strip on every tread edge!
    addBox(root, 0.035, 0.012, width - 0.06, p.safetyOrange, tx - run / 2 + 0.01, ty + 0.004, 0);
    if (i % 2 === 0 || i === steps - 1) {
      for (const sz of [-width / 2, width / 2]) {
        addBox(root, 0.045, 0.96, 0.045, p.darkSteel, tx, ty + 0.48, sz);
      }
    }
  }
  const landX = startX + steps * run + 0.42;
  const landY = steps * rise;
  addBox(root, 1.15, 0.09, width + 0.08, p.concreteDark, landX, landY - 0.045, 0);
  for (const sz of [-width / 2, width / 2]) {
    addIBeamColumn(root, p, landX + 0.42, sz, landY - 0.09, p.royalBlue);
    addBeamBetween(
      root,
      new THREE.Vector3(startX, rise + 0.96, sz),
      new THREE.Vector3(startX + (steps - 1) * run, landY + 0.96, sz),
      0.055,
      0.055,
      p.royalBlue
    );
    addBox(root, 1.15, 0.055, 0.055, p.royalBlue, landX, landY + 0.96, sz);
    addBox(root, 0.045, 0.96, 0.045, p.darkSteel, landX + 0.52, landY + 0.48, sz);
  }

  addSafetyCone(root, p, -2.5, 0.72);
  addPaintBucket(root, p, -2.15, -0.82, p.paintOrangeGloss, true, true);
  addToolbox(root, p, 0.95, 0.95, 0.2);

  const worker = createWorkerRig(p);
  worker.group.rotation.y = Math.PI / 2;
  root.add(worker.group);

  return {
    root,
    worker,
    action: "stairs",
    dimensions: [
      { a: [-1.65, 0.08, 1.2], b: [1.07, 0.08, 1.2], anchorA: [-1.65, 0, 0.6], anchorB: [1.07, 0, 0.6], label: "2.72 m Run" },
      { a: [2.45, 0, 0], b: [2.45, 1.76, 0], anchorA: [2.05, 0, 0], anchorB: [2.05, 1.76, 0], label: "1.76 m Rise" },
      { a: [1.52, 1.85, -0.6], b: [1.52, 1.85, 0.6], anchorA: [1.52, 1.76, -0.6], anchorB: [1.52, 1.76, 0.6], label: "1.2 m Width" },
    ],
    cameraPreset: { pos: [3.4, 2.8, 5.4], target: [0.1, 1.25, 0] },
    update(t, showWorker) {
      worker.group.visible = showWorker;
      const prog = Math.sin(t * 0.68) * 0.5 + 0.5;
      const stepF = prog * (steps - 1);
      const wx = startX + stepF * run;
      const wy = (stepF + 1) * rise;
      worker.group.position.set(wx, wy, 0);
      const facingUp = Math.cos(t * 0.68) >= 0;
      worker.group.rotation.y = facingUp ? Math.PI / 2 : -Math.PI / 2;
      worker.torso.rotation.x = facingUp ? 0.14 : -0.05;
      // Stronger knee-lift biomechanics matching real stair climbing!
      poseWalkCycle(worker, t * 5.2, 0.58);
      return null;
    },
  };
}

/** 7. WAREHOUSE STORAGE RACK — Worker wrenches footplate anchor bolt w/ clipboard! */
export function buildRackModel(p: MaterialPalette): BuiltScene {
  const root = new THREE.Group();
  addSlab(root, p, 6.0, 3.8);

  const xs = [-1.85, 0, 1.85];
  const zs = [-0.55, 0.55];
  const rackH = 3.15;

  for (const x of xs) {
    for (const z of zs) {
      addBox(root, 0.18, 0.03, 0.18, p.darkSteel, x, 0.015, z);
      for (const bx of [-0.06, 0.06]) {
        const bolt = new THREE.Mesh(
          new THREE.CylinderGeometry(0.015, 0.015, 0.036, 6),
          p.stainless
        );
        bolt.position.set(x + bx, 0.035, z);
        root.add(bolt);
      }
      addBox(root, 0.085, rackH, 0.085, p.royalBlue, x, rackH / 2, z);
    }
    for (let b = 0; b < 4; b++) {
      const y0 = 0.25 + b * 0.72;
      const y1 = y0 + 0.65;
      const za = b % 2 === 0 ? zs[0] : zs[1];
      const zb = b % 2 === 0 ? zs[1] : zs[0];
      addBeamBetween(root, new THREE.Vector3(x, y0, za), new THREE.Vector3(x, y1, zb), 0.035, 0.035, p.royalBlue);
    }
  }

  const levels = [0.85, 1.82, 2.78];
  levels.forEach((ly, lvlIdx) => {
    for (const z of zs) {
      addBox(root, 3.8, 0.1, 0.065, p.safetyOrange, 0, ly, z);
    }
    for (const bx of [-0.92, 0.92]) {
      addBox(root, 1.72, 0.035, 1.04, p.galvSteel, bx, ly + 0.055, 0);
      const skip = lvlIdx === 2 && bx > 0;
      if (!skip) {
        const pallet = addBox(root, 1.15, 0.09, 0.9, p.palletWood, bx, ly + 0.12, 0);
        markNonStructural(pallet);
        const carton = addBox(
          root,
          lvlIdx === 0 ? 1.02 : 0.88,
          lvlIdx === 1 ? 0.56 : 0.48,
          0.78,
          (lvlIdx + (bx > 0 ? 1 : 0)) % 2 === 0 ? p.boxTan : p.boxSlate,
          bx,
          ly + 0.165 + (lvlIdx === 1 ? 0.28 : 0.24),
          0
        );
        markNonStructural(carton);
      }
    }
  });
  markNonStructural(addBox(root, 1.15, 0.09, 0.9, p.palletWood, -0.92, 0.045, 0));
  markNonStructural(addBox(root, 1.0, 0.5, 0.78, p.boxTan, -0.92, 0.34, 0));

  // Realistic rack assembly tools
  addToolbox(root, p, 2.25, 0.92, -0.5);
  addBoltTray(root, p, 1.38, 0.92);
  addSafetyCone(root, p, -2.4, 1.25);

  // Worker right beside right-front upright tightening beam bolt with steel wrench!
  const worker = createWorkerRig(p);
  worker.group.position.set(1.62, 0, 1.28);
  worker.group.rotation.y = Math.PI - 0.12;
  worker.wrenchGroup.visible = true;
  worker.clipboard.visible = true;
  worker.leftLeg.hip.rotation.x = -0.1;
  worker.rightLeg.hip.rotation.x = 0.08;
  worker.leftLeg.knee.rotation.x = 0.14;
  root.add(worker.group);

  return {
    root,
    worker,
    action: "wrench",
    dimensions: [
      { a: [-1.85, 3.55, 0.55], b: [1.85, 3.55, 0.55], anchorA: [-1.85, 3.15, 0.55], anchorB: [1.85, 3.15, 0.55], label: "3.7 m (2-Bay)" },
      { a: [-2.35, 0, 0.55], b: [-2.35, 3.15, 0.55], anchorA: [-1.85, 0, 0.55], anchorB: [-1.85, 3.15, 0.55], label: "3.15 m Height" },
      { a: [2.25, 0.85, -0.55], b: [2.25, 0.85, 0.55], anchorA: [1.85, 0.85, -0.55], anchorB: [1.85, 0.85, 0.55], label: "1.1 m Depth" },
    ],
    cameraPreset: { pos: [4.8, 2.6, 5.2], target: [0.1, 1.4, 0] },
    update(t, showWorker) {
      worker.group.visible = showWorker;
      const crank = Math.sin(t * 4.4);
      worker.torso.rotation.x = 0.14;
      worker.rightArm.shoulder.rotation.set(-1.12 + crank * 0.08, 0, 0);
      worker.rightArm.elbow.rotation.set(-0.48 + crank * 0.14, 0, crank * 0.18);
      worker.wrenchGroup.rotation.z = crank * 0.42;
      worker.leftArm.shoulder.rotation.set(-0.52, 0.25, 0);
      worker.leftArm.elbow.rotation.set(-0.82, 0, 0);
      worker.head.rotation.set(0.18, 0.06, 0);
      return null;
    },
  };
}

/** 8. MAIN / SLIDING GATE — Sliding roller leaf + touch-up bucket + safety cone + waving worker! */
export function buildGateModel(p: MaterialPalette): BuiltScene {
  const root = new THREE.Group();
  addSlab(root, p, 7.0, 3.2);

  addBox(root, 0.44, 2.05, 0.44, p.concreteDark, -1.65, 1.025, 0);
  addBox(root, 0.44, 2.05, 0.44, p.concreteDark, 1.65, 1.025, 0);
  // Pillar caps
  addBox(root, 0.52, 0.08, 0.52, p.slateSteel, -1.65, 2.09, 0);
  addBox(root, 0.52, 0.08, 0.52, p.slateSteel, 1.65, 2.09, 0);
  addBox(root, 3.85, 0.16, 0.32, p.slateSteel, 0, 2.13, 0);
  addBox(root, 5.8, 0.045, 0.12, p.safetyOrange, 0.4, 0.0225, 0.24);

  const gateLeaf = new THREE.Group();
  gateLeaf.position.set(0, 0.09, 0.24);
  addBox(gateLeaf, 2.86, 0.09, 0.09, p.darkSteel, 0, 1.72, 0);
  addBox(gateLeaf, 2.86, 0.09, 0.09, p.darkSteel, 0, 0.06, 0);
  addBox(gateLeaf, 0.09, 1.72, 0.09, p.darkSteel, -1.39, 0.89, 0);
  addBox(gateLeaf, 0.09, 1.72, 0.09, p.darkSteel, 1.39, 0.89, 0);
  for (const wx of [-1.05, 1.05]) {
    const wh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.06, 0.06, 0.07, 14),
      p.galvSteel
    );
    wh.rotation.x = Math.PI / 2;
    wh.position.set(wx, -0.02, 0);
    gateLeaf.add(wh);
  }
  for (let i = 0; i < 7; i++) {
    addBox(
      gateLeaf,
      2.7,
      0.13,
      0.06,
      i === 6 ? p.royalBlue : p.slateSteel,
      0,
      0.26 + i * 0.21,
      0
    );
  }
  root.add(gateLeaf);

  addPaintBucket(root, p, -1.25, 0.95, p.paintBlueGloss, true, true);
  addToolbox(root, p, -2.75, 0.4, 0.35);
  addSafetyCone(root, p, 2.15, 0.95);

  const worker = createWorkerRig(p);
  worker.group.position.set(-2.15, 0, 0.92);
  worker.group.rotation.y = 0.35;
  root.add(worker.group);

  return {
    root,
    worker,
    action: "wave",
    dimensions: [
      { a: [-1.65, 2.62, 0], b: [1.65, 2.62, 0], anchorA: [-1.65, 2.13, 0], anchorB: [1.65, 2.13, 0], label: "3.3 m Clear Span" },
      { a: [-2.28, 0, 0], b: [-2.28, 2.13, 0], anchorA: [-1.65, 0, 0], anchorB: [-1.65, 2.13, 0], label: "2.13 m Lintel" },
      { a: [-1.43, 0.08, 1.05], b: [1.43, 0.08, 1.05], anchorA: [-1.43, 0.09, 0.24], anchorB: [1.43, 0.09, 0.24], label: "2.86 m Gate Leaf" },
    ],
    cameraPreset: { pos: [4.8, 2.5, 5.9], target: [0, 1.05, 0] },
    update(t, showWorker) {
      gateLeaf.position.x = (Math.sin(t * 0.8) * 0.5 + 0.5) * 1.45;
      worker.group.visible = showWorker;
      worker.rightArm.shoulder.rotation.set(0, 0, 2.35 + Math.sin(t * 5.2) * 0.14);
      worker.rightArm.elbow.rotation.set(0, 0, 0.32 + Math.sin(t * 5.2) * 0.25);
      worker.leftArm.shoulder.rotation.set(0, 0, -0.14);
      worker.leftArm.elbow.rotation.set(-0.2, 0, 0);
      worker.head.rotation.set(0, Math.sin(t * 1.4) * 0.1, 0);
      return null;
    },
  };
}

/**
 * Texas, USA Export Assembly:
 * Brushed SS 304 flange-spool with radial gussets & hex bolts mounted on an
 * ISPM-15 wooden export pallet beside a semi-open export crate featuring a
 * crisp 3D Texas Lone Star flag shipping plaque.
 */
export function buildTexasExportModel(p: MaterialPalette): BuiltScene {
  const root = new THREE.Group();
  addSlab(root, p, 5.4, 3.6);

  // --- Wooden ISPM-15 Export Pallet (left/center) ---
  const palletGroup = new THREE.Group();
  palletGroup.position.set(-0.45, 0, 0);
  // 3 bottom stringer runners
  for (const sz of [-0.52, 0, 0.52]) {
    addBox(palletGroup, 1.32, 0.09, 0.1, p.palletWood, 0, 0.045, sz);
  }
  // 6 top deck slats
  for (let i = 0; i < 6; i++) {
    const sx = -0.55 + i * 0.22;
    addBox(palletGroup, 0.17, 0.035, 1.22, p.palletWood, sx, 0.108, 0);
  }
  // Safety-orange shipping corner straps
  for (const sx of [-0.63, 0.63]) {
    addBox(palletGroup, 0.04, 0.12, 1.24, p.safetyOrange, sx, 0.065, 0);
  }
  root.add(palletGroup);

  // --- SS 304 Flange & Pipe Spool Assembly on Pallet ---
  const spoolGroup = new THREE.Group();
  spoolGroup.position.set(-0.45, 0.125, 0);

  // Bottom mounting flange plate (SS 304)
  const botFlange = new THREE.Mesh(
    new THREE.CylinderGeometry(0.46, 0.46, 0.06, 36),
    p.stainless
  );
  botFlange.position.set(0, 0.03, 0);
  botFlange.castShadow = true;
  botFlange.receiveShadow = true;
  spoolGroup.add(botFlange);

  // Orange weld bead collar (bottom joint)
  const botWeld = new THREE.Mesh(
    new THREE.TorusGeometry(0.245, 0.018, 12, 32),
    p.safetyOrange
  );
  botWeld.rotation.x = Math.PI / 2;
  botWeld.position.set(0, 0.068, 0);
  spoolGroup.add(botWeld);

  // Vertical SS 304 cylindrical pipe spool
  const pipeBody = new THREE.Mesh(
    new THREE.CylinderGeometry(0.23, 0.23, 1.12, 36),
    p.galvSteel
  );
  pipeBody.position.set(0, 0.62, 0);
  pipeBody.castShadow = true;
  pipeBody.receiveShadow = true;
  spoolGroup.add(pipeBody);

  // Mid inspection collar ring
  const midRing = new THREE.Mesh(
    new THREE.CylinderGeometry(0.255, 0.255, 0.06, 36),
    p.stainless
  );
  midRing.position.set(0, 0.62, 0);
  spoolGroup.add(midRing);

  // 4 radial gusset stiffener fins at base
  for (let i = 0; i < 4; i++) {
    const angle = (i * Math.PI) / 2;
    const finWrap = new THREE.Group();
    finWrap.rotation.y = angle;
    const shape = new THREE.Shape();
    shape.moveTo(0.22, 0.06);
    shape.lineTo(0.42, 0.06);
    shape.lineTo(0.22, 0.34);
    shape.closePath();
    const finGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.028, bevelEnabled: false });
    finGeo.translate(0, 0, -0.014);
    const fin = new THREE.Mesh(finGeo, p.royalBlue);
    fin.castShadow = true;
    finWrap.add(fin);
    spoolGroup.add(finWrap);
  }

  // Orange weld bead collar (top joint)
  const topWeld = new THREE.Mesh(
    new THREE.TorusGeometry(0.245, 0.018, 12, 32),
    p.safetyOrange
  );
  topWeld.rotation.x = Math.PI / 2;
  topWeld.position.set(0, 1.18, 0);
  spoolGroup.add(topWeld);

  // Top coastal epoxy-coated royal blue flange collar
  const topFlange = new THREE.Mesh(
    new THREE.CylinderGeometry(0.44, 0.44, 0.075, 36),
    p.royalBlue
  );
  topFlange.position.set(0, 1.22, 0);
  topFlange.castShadow = true;
  topFlange.receiveShadow = true;
  spoolGroup.add(topFlange);

  // Inner bore ring recess on top face
  const boreCap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.18, 0.08, 28),
    p.darkSteel
  );
  boreCap.position.set(0, 1.222, 0);
  spoolGroup.add(boreCap);

  // 8 radial hex bolts on bottom & top flange pitch circles
  const boltGeo = new THREE.CylinderGeometry(0.028, 0.028, 0.045, 6);
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    const bx = Math.cos(a) * 0.35;
    const bz = Math.sin(a) * 0.35;
    const bBot = new THREE.Mesh(boltGeo, p.stainless);
    bBot.position.set(bx, 0.08, bz);
    spoolGroup.add(bBot);

    const bTop = new THREE.Mesh(boltGeo, p.brass);
    bTop.position.set(bx, 1.27, bz);
    spoolGroup.add(bTop);
  }

  root.add(spoolGroup);

  // --- Semi-open Wooden Export Crate Frame (right side, 3D Texas Lone Star flag plaque) ---
  const crate = new THREE.Group();
  crate.position.set(1.38, 0, -0.15);
  const cw = 1.12;
  const cd = 1.04;
  const ch = 1.15;
  // Base deck
  addBox(crate, cw, 0.08, cd, p.palletWood, 0, 0.04, 0);
  // 4 corner timber posts
  for (const cx of [-cw / 2 + 0.05, cw / 2 - 0.05]) {
    for (const cz of [-cd / 2 + 0.05, cd / 2 - 0.05]) {
      addBox(crate, 0.08, ch, 0.08, p.palletWood, cx, ch / 2 + 0.06, cz);
    }
  }
  // Horizontal side rails (back & sides, open front look)
  for (const ry of [0.38, 0.78, 1.16]) {
    addBox(crate, cw, 0.09, 0.04, p.palletWood, 0, ry, -cd / 2 + 0.02);
    addBox(crate, 0.04, 0.09, cd, p.palletWood, -cw / 2 + 0.02, ry, 0);
    addBox(crate, 0.04, 0.09, cd, p.palletWood, cw / 2 - 0.02, ry, 0);
  }
  // Front top header + crisp 3D Texas Lone Star flag plaque
  addBox(crate, cw, 0.09, 0.04, p.palletWood, 0, 1.16, cd / 2 - 0.02);
  // Blue hoist band (left 1/3)
  addBox(crate, 0.2, 0.34, 0.032, p.royalBlue, -0.2, 0.62, cd / 2 - 0.018);
  // Upper white stripe (right 2/3)
  addBox(crate, 0.4, 0.17, 0.032, p.paperWhite, 0.1, 0.705, cd / 2 - 0.018);
  // Lower red stripe (right 2/3)
  addBox(crate, 0.4, 0.17, 0.032, p.toolboxRed, 0.1, 0.535, cd / 2 - 0.018);
  // Lone Star emblem (5-point white star centered in blue hoist)
  const starShape = new THREE.Shape();
  const outerR = 0.068;
  const innerR = 0.028;
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const a = (i * Math.PI) / 5 + Math.PI / 2;
    const sx = Math.cos(a) * r;
    const sy = Math.sin(a) * r;
    if (i === 0) starShape.moveTo(sx, sy);
    else starShape.lineTo(sx, sy);
  }
  starShape.closePath();
  const starGeo = new THREE.ExtrudeGeometry(starShape, { depth: 0.012, bevelEnabled: false });
  const starMesh = new THREE.Mesh(starGeo, p.paperWhite);
  starMesh.position.set(-0.2, 0.62, cd / 2 - 0.002);
  crate.add(starMesh);
  // Diagonal timber brace on right side
  const brace = addBox(crate, 0.04, 0.07, 1.32, p.palletWood, cw / 2 - 0.02, 0.66, 0);
  brace.rotation.x = 0.72;
  // Compact bracket box sitting inside crate
  addBox(crate, 0.58, 0.42, 0.5, p.boxSlate, 0, 0.29, -0.05);
  addBox(crate, 0.6, 0.04, 0.52, p.safetyOrange, 0, 0.46, -0.05);
  root.add(crate);

  // Workshop props
  addToolbox(root, p, -1.78, 0.52, 0.2);
  addSafetyCone(root, p, 2.25, 0.62);

  // Worker inspecting flange bolt torque
  const worker = createWorkerRig(p);
  worker.group.position.set(-1.32, 0, 0.32);
  worker.group.rotation.y = 1.25;
  root.add(worker.group);

  return {
    root,
    worker,
    action: "wrench",
    dimensions: [
      {
        a: [-1.11, 0.06, 0.92],
        b: [0.21, 0.06, 0.92],
        anchorA: [-1.11, 0.09, 0.61],
        anchorB: [0.21, 0.09, 0.61],
        label: "1.32 m ISPM-15 Pallet",
      },
      {
        a: [-0.91, 1.66, 0],
        b: [0.01, 1.66, 0],
        anchorA: [-0.89, 1.26, 0],
        anchorB: [-0.01, 1.26, 0],
        label: "Ø0.88 m Export Flange",
      },
      {
        a: [-1.42, 0.125, -0.58],
        b: [-1.42, 1.38, -0.58],
        anchorA: [-0.91, 0.125, 0],
        anchorB: [-0.89, 1.38, 0],
        label: "1.26 m SS 304 Spool",
      },
    ],
    cameraPreset: { pos: [4.0, 2.35, 4.9], target: [0.2, 0.68, 0] },
    update(t, showWorker) {
      // Gentle turntable showcase on the flange spool
      spoolGroup.rotation.y = Math.sin(t * 0.45) * 0.38;
      worker.group.visible = showWorker;
      const w = Math.sin(t * 3.8);
      worker.rightArm.shoulder.rotation.set(-0.95 + w * 0.12, 0.18, 0.18);
      worker.rightArm.elbow.rotation.set(-0.55 + w * 0.18, 0, 0);
      worker.leftArm.shoulder.rotation.set(-0.72, -0.15, -0.18);
      worker.leftArm.elbow.rotation.set(-0.55, 0, 0);
      worker.head.rotation.set(0.2 + Math.sin(t * 1.4) * 0.05, 0.12, 0);
      return null;
    },
  };
}
