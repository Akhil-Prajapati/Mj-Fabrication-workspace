import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { motion } from "framer-motion";
import { RotateCcw, User, Box, Grid3X3, Flame, Camera } from "lucide-react";
import {
  DirectionalSlide,
  SlidingTabs,
  TACTILE_SPRING,
} from "./IndustrialMotion";
import {
  buildDoorModel,
  buildFloridaExportModel,
  buildGateModel,
  buildParkingShadeModel,
  buildRackModel,
  buildRailingModel,
  buildShedModel,
  buildStaircaseModel,
  buildWindowGrillModel,
  createPalette,
  disposePalette,
  type BuiltScene,
  type DimensionSpec,
  type MaterialPalette,
} from "./threeBuilders";

interface ModelSpec {
  id: string;
  label: string;
  title: string;
  heightInfo: string;
  workerActionLabel: string;
  bestFor: string;
  material: string;
  hasWeld?: boolean;
  build: (p: MaterialPalette) => BuiltScene;
}

const MODELS: ModelSpec[] = [
  {
    id: "shed",
    label: "Steel Shed",
    title: "Industrial & Govt Shed",
    heightInfo: "Typical height: 5 – 8 m",
    workerActionLabel: "Welding gusset · welder machine + cable + primer bucket",
    bestFor: "Factories, warehouses, parking & campus bays",
    material: "IS-grade MS I-beam columns, trusses & roofing sheets",
    hasWeld: true,
    build: buildShedModel,
  },
  {
    id: "shade",
    label: "Parking Shade",
    title: "Cantilever Parking Shade",
    heightInfo: "Clearance: ~2.6 – 3.2 m",
    workerActionLabel: "Painting column · open bucket & brush",
    bestFor: "Offices, societies, hospitals & commercial lots",
    material: "MS cantilever columns & polycarbonate / metal sheets",
    build: buildParkingShadeModel,
  },
  {
    id: "grill",
    label: "Window Grill",
    title: "MS Safety Window Grill",
    heightInfo: "Custom window sizes",
    workerActionLabel: "Wrenching anchor bolts · bolt tray & toolbox",
    bestFor: "Full-building apartments, schools & offices",
    material: "Solid MS bars & powder-coated frames",
    build: buildWindowGrillModel,
  },
  {
    id: "door",
    label: "Steel Door",
    title: "Heavy Entrance Door & Shade",
    heightInfo: "Clearance: ~2.1 m",
    workerActionLabel: "Checking hinged latch · brush bucket & clipboard",
    bestFor: "Residential, factory & govt entrances",
    material: "MS / SS frame with weather-proof finish",
    build: buildDoorModel,
  },
  {
    id: "railing",
    label: "Railing",
    title: "Balcony & Safety Railing",
    heightInfo: "Rail height: 1.0 – 1.1 m",
    workerActionLabel: "Knee-bending walk inspection · paint bucket",
    bestFor: "Balconies, corridors, stairs & factories",
    material: "MS or SS 202 / 304, neatly ground welds",
    build: buildRailingModel,
  },
  {
    id: "stairs",
    label: "Staircase",
    title: "Heavy Steel Staircase",
    heightInfo: "Floor-to-floor custom",
    workerActionLabel: "Knee-bending stair climb · safety nosing",
    bestFor: "Mezzanines, fire exits & multi-floor buildings",
    material: "ISMC channel stringers & MS/SS handrails",
    build: buildStaircaseModel,
  },
  {
    id: "rack",
    label: "Storage Rack",
    title: "Heavy Warehouse Rack",
    heightInfo: "Typical height: 3 – 4.5 m",
    workerActionLabel: "Wrenching upright bolt · clipboard & toolbox",
    bestFor: "Godowns, workshops & pallet storage",
    material: "Braced MS uprights & powder-coated orange beams",
    build: buildRackModel,
  },
  {
    id: "gate",
    label: "Main Gate",
    title: "Heavy Sliding Compound Gate",
    heightInfo: "Custom clear span",
    workerActionLabel: "Sliding track gate · paint bucket & cones",
    bestFor: "Factories, schools, societies & farmhouses",
    material: "SHS/RHS frame, floor rail & heavy roller wheels",
    build: buildGateModel,
  },
  {
    id: "florida-export",
    label: "FL Export Kit",
    title: "Florida Export — SS 304 Flange & Crate",
    heightInfo: "Export unit · ISPM-15 pallet",
    workerActionLabel: "Checking coastal flange bolts · CAD → Fabricate → Export",
    bestFor: "Florida, USA (Miami, Tampa, Orlando) & global buyers",
    material: "SS 304/316 spool, epoxy blue flange, brass bolts & crate",
    build: buildFloridaExportModel,
  },
];

const CAMERA_PRESETS = [
  { id: "iso", label: "3/4 View", dir: [0.72, 0.44, 0.78] as const },
  { id: "front", label: "Front", dir: [0.02, 0.24, 1.0] as const },
  { id: "side", label: "Side", dir: [1.0, 0.26, 0.04] as const },
  { id: "top", label: "Top", dir: [0.02, 0.98, 0.28] as const },
];

function disposeObjectTree(obj: THREE.Object3D) {
  obj.traverse((child) => {
    if (child instanceof THREE.Mesh || child instanceof THREE.LineSegments) {
      child.geometry.dispose();
    }
  });
}

function isExcludedFromBlueprint(obj: THREE.Object3D): boolean {
  let curr: THREE.Object3D | null = obj;
  while (curr) {
    if (curr.userData?.excludeFromBlueprint) return true;
    curr = curr.parent;
  }
  return false;
}

function makeDimensionSprite(text: string): THREE.Sprite {
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  const font = "700 30px Inter, system-ui, sans-serif";
  if (ctx) {
    ctx.font = font;
    const textW = Math.ceil(ctx.measureText(text).width);
    const padX = 22;
    const h = 50;
    canvas.width = textW + padX * 2;
    canvas.height = h;
    ctx.font = font;
    // Crisp architectural white-pill background with orange/blue CAD border
    ctx.fillStyle = "rgba(255, 255, 255, 0.96)";
    ctx.strokeStyle = "#C2410C";
    ctx.lineWidth = 3;
    const r = 14;
    ctx.beginPath();
    ctx.moveTo(r, 2);
    ctx.lineTo(canvas.width - r, 2);
    ctx.quadraticCurveTo(canvas.width - 2, 2, canvas.width - 2, r);
    ctx.lineTo(canvas.width - 2, h - r);
    ctx.quadraticCurveTo(canvas.width - 2, h - 2, canvas.width - r, h - 2);
    ctx.lineTo(r, h - 2);
    ctx.quadraticCurveTo(2, h - 2, 2, h - r);
    ctx.lineTo(2, r);
    ctx.quadraticCurveTo(2, 2, r, 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#0F172A";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, canvas.width / 2, h / 2 + 1);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.minFilter = THREE.LinearFilter;
  const mat = new THREE.SpriteMaterial({
    map: tex,
    depthTest: false,
    depthWrite: false,
    transparent: true,
  });
  const sprite = new THREE.Sprite(mat);
  const scaleH = 0.34;
  const aspect = canvas.width / Math.max(1, canvas.height);
  sprite.scale.set(scaleH * aspect, scaleH, 1);
  sprite.renderOrder = 10;
  return sprite;
}

function addDimensionLines(
  dims: DimensionSpec[],
  target: THREE.Group,
  disposables: Array<{ dispose: () => void }>
) {
  const mainLineMat = new THREE.LineBasicMaterial({
    color: 0xea6a1a,
    transparent: true,
    opacity: 0.95,
    depthTest: false,
  });
  const extLineMat = new THREE.LineBasicMaterial({
    color: 0x1558b0,
    transparent: true,
    opacity: 0.45,
    depthTest: false,
  });
  disposables.push(mainLineMat, extLineMat);

  for (const d of dims) {
    const a = new THREE.Vector3(...d.a);
    const b = new THREE.Vector3(...d.b);

    // Main dimension line
    const mainGeo = new THREE.BufferGeometry().setFromPoints([a, b]);
    const mainLine = new THREE.Line(mainGeo, mainLineMat);
    mainLine.renderOrder = 8;
    target.add(mainLine);
    disposables.push(mainGeo);

    // Extension lines from real structure edges to dimension bar
    if (d.anchorA) {
      const extAGeo = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(...d.anchorA),
        a,
      ]);
      const extALine = new THREE.Line(extAGeo, extLineMat);
      extALine.renderOrder = 7;
      target.add(extALine);
      disposables.push(extAGeo);
    }
    if (d.anchorB) {
      const extBGeo = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(...d.anchorB),
        b,
      ]);
      const extBLine = new THREE.Line(extBGeo, extLineMat);
      extBLine.renderOrder = 7;
      target.add(extBLine);
      disposables.push(extBGeo);
    }

    // Crisp CAD tick dots at both endpoints
    const dotGeo = new THREE.SphereGeometry(0.048, 8, 8);
    const dotMat = new THREE.MeshBasicMaterial({
      color: 0xc2410c,
      depthTest: false,
    });
    const dotA = new THREE.Mesh(dotGeo, dotMat);
    dotA.position.copy(a);
    dotA.renderOrder = 9;
    const dotB = new THREE.Mesh(dotGeo, dotMat);
    dotB.position.copy(b);
    dotB.renderOrder = 9;
    target.add(dotA, dotB);
    disposables.push(dotGeo, dotMat);

    // Floating crisp measurement label sprite at midpoint
    const sprite = makeDimensionSprite(d.label);
    sprite.position.copy(a).lerp(b, 0.5);
    target.add(sprite);
    const sm = sprite.material as THREE.SpriteMaterial;
    if (sm.map) disposables.push(sm.map);
    disposables.push(sm);
  }
}

function addEdgeWireframes(
  root: THREE.Group,
  dimensions: DimensionSpec[],
  target: THREE.Group
) {
  const disposables: Array<{ dispose: () => void }> = [];
  const lineMat = new THREE.LineBasicMaterial({
    color: 0x1558b0,
    transparent: true,
    opacity: 0.85,
  });
  disposables.push(lineMat);

  root.traverse((child) => {
    // Exclude workers, cars, paint buckets, toolboxes, welding machine, cones, cartons!
    if (child instanceof THREE.Mesh && !isExcludedFromBlueprint(child)) {
      const edges = new THREE.EdgesGeometry(child.geometry, 24);
      const line = new THREE.LineSegments(edges, lineMat);
      child.updateWorldMatrix(true, false);
      line.applyMatrix4(child.matrixWorld);
      target.add(line);
      disposables.push(edges);
    }
  });

  addDimensionLines(dimensions, target, disposables);
  return disposables;
}

export const SteelCADViewer: React.FC<{ layoutId?: string }> = ({
  layoutId = "cad-model-tabs",
}) => {
  const [activeIdx, setActiveIdx] = useState(0);
  const [direction, setDirection] = useState(1);
  const [showWorker, setShowWorker] = useState(true);
  const [weldOn, setWeldOn] = useState(true);
  const [wireframe, setWireframe] = useState(false);
  const [webglError, setWebglError] = useState(false);

  const mountRef = useRef<HTMLDivElement>(null);
  const stateRef = useRef({
    activeIdx: 0,
    showWorker: true,
    weldOn: true,
    wireframe: false,
  });
  const apiRef = useRef<{
    loadModel: (idx: number) => void;
    setPreset: (dir: readonly [number, number, number]) => void;
    nudgeAzimuth: (dAz: number, dPol?: number) => void;
    syncBlueprint: (bp: boolean) => void;
  } | null>(null);

  useEffect(() => {
    stateRef.current = { activeIdx, showWorker, weldOn, wireframe };
    apiRef.current?.syncBlueprint(wireframe);
  }, [activeIdx, showWorker, weldOn, wireframe]);

  const handleTab = (id: string) => {
    const nextIdx = MODELS.findIndex((m) => m.id === id);
    if (nextIdx === -1 || nextIdx === activeIdx) return;
    setDirection(nextIdx > activeIdx ? 1 : -1);
    setActiveIdx(nextIdx);
    apiRef.current?.loadModel(nextIdx);
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      setWebglError(true);
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.domElement.style.display = "block";
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    // Crisp zero-download PMREM studio reflections for steel & SS railings!
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(36, 16 / 10, 0.1, 80);
    camera.position.set(5.4, 3.6, 5.8);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.045;
    controls.rotateSpeed = 0.7;
    controls.autoRotate = true;
    controls.autoRotateSpeed = 0.75;
    controls.minDistance = 2.6;
    controls.maxDistance = 13.5;
    controls.maxPolarAngle = Math.PI / 2 - 0.04; // Never clip underground!
    controls.target.set(0, 1.35, 0);

    // 3-point daylight studio lighting with crisp soft contact shadows
    const hemi = new THREE.HemisphereLight(0xf0f7ff, 0x94a3b8, 0.9);
    scene.add(hemi);

    const key = new THREE.DirectionalLight(0xfffaf0, 1.85);
    key.position.set(6.5, 9.5, 6.2);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.camera.near = 1;
    key.shadow.camera.far = 28;
    const sd = 5.2;
    key.shadow.camera.left = -sd;
    key.shadow.camera.right = sd;
    key.shadow.camera.top = sd;
    key.shadow.camera.bottom = -sd;
    key.shadow.bias = -0.0005;
    key.shadow.normalBias = 0.02;
    scene.add(key);

    const rim = new THREE.DirectionalLight(0x93c5fd, 0.65);
    rim.position.set(-6, 4.5, -5.5);
    scene.add(rim);

    // Invisible soft ground shadow plane below slabs for depth
    const palette = createPalette();
    const modelHost = new THREE.Group();
    const bpOverlay = new THREE.Group();
    scene.add(modelHost);
    scene.add(bpOverlay);

    // Welding point light + 3D gravity spark particles!
    const weldLight = new THREE.PointLight(0xff9b3d, 0, 5.5, 2);
    scene.add(weldLight);

    const SPARK_COUNT = 32;
    const sparkPositions = new Float32Array(SPARK_COUNT * 3);
    const sparkVel: THREE.Vector3[] = Array.from({ length: SPARK_COUNT }, () => new THREE.Vector3());
    const sparkLife: number[] = Array.from({ length: SPARK_COUNT }, () => 0);
    const sparkGeo = new THREE.BufferGeometry();
    sparkGeo.setAttribute("position", new THREE.BufferAttribute(sparkPositions, 3));
    const sparkMat = new THREE.PointsMaterial({
      color: 0xffd066,
      size: 0.085,
      transparent: true,
      opacity: 0.95,
      depthWrite: false,
    });
    const sparkPoints = new THREE.Points(sparkGeo, sparkMat);
    sparkPoints.frustumCulled = false;
    scene.add(sparkPoints);

    // Camera transition state & smart auto-rotate pause while user interacts
    const camGoalPos = new THREE.Vector3();
    const camGoalTarget = new THREE.Vector3();
    let camLerping = false;
    let resumeRotateTimer = 0;
    const scheduleAutoRotateResume = (delayMs = 3500) => {
      window.clearTimeout(resumeRotateTimer);
      resumeRotateTimer = window.setTimeout(() => {
        if (!reduced && !camLerping) {
          controls.autoRotate = true;
        }
      }, delayMs);
    };
    controls.addEventListener("start", () => {
      camLerping = false;
      controls.autoRotate = false;
      window.clearTimeout(resumeRotateTimer);
    });
    controls.addEventListener("end", () => {
      scheduleAutoRotateResume(3500);
    });

    let currentBuilt: BuiltScene | null = null;
    let bpDisposables: Array<{ dispose: () => void }> = [];

    const rebuildBlueprint = (bp: boolean) => {
      while (bpOverlay.children.length) {
        bpOverlay.remove(bpOverlay.children[0]);
      }
      bpDisposables.forEach((d) => d.dispose());
      bpDisposables = [];

      if (currentBuilt) {
        currentBuilt.root.visible = !bp;
        if (bp) {
          currentBuilt.root.updateMatrixWorld(true);
          bpDisposables = addEdgeWireframes(
            currentBuilt.root,
            currentBuilt.dimensions,
            bpOverlay
          );
        }
      }
    };

    const loadModel = (idx: number) => {
      if (currentBuilt) {
        modelHost.remove(currentBuilt.root);
        disposeObjectTree(currentBuilt.root);
      }
      const spec = MODELS[idx];
      currentBuilt = spec.build(palette);
      modelHost.add(currentBuilt.root);
      rebuildBlueprint(stateRef.current.wireframe);

      camGoalPos.set(...currentBuilt.cameraPreset.pos);
      camGoalTarget.set(...currentBuilt.cameraPreset.target);
      camLerping = true;
    };

    loadModel(stateRef.current.activeIdx);
    // Snap instantly on initial mount
    camera.position.copy(camGoalPos);
    controls.target.copy(camGoalTarget);
    controls.update();
    camLerping = false;

    const setPreset = (dir: readonly [number, number, number]) => {
      if (!currentBuilt) return;
      const t = new THREE.Vector3(...currentBuilt.cameraPreset.target);
      const dist = new THREE.Vector3(...currentBuilt.cameraPreset.pos).distanceTo(t);
      const norm = new THREE.Vector3(dir[0], dir[1], dir[2]).normalize();
      camGoalTarget.copy(t);
      camGoalPos.copy(t).addScaledVector(norm, dist);
      camLerping = true;
    };

    const nudgeAzimuth = (dAz: number, dPol = 0) => {
      camLerping = false;
      const offset = camera.position.clone().sub(controls.target);
      const sph = new THREE.Spherical().setFromVector3(offset);
      sph.theta += dAz;
      sph.phi = Math.max(0.18, Math.min(Math.PI / 2 - 0.05, sph.phi + dPol));
      offset.setFromSpherical(sph);
      camera.position.copy(controls.target).add(offset);
      controls.update();
    };

    apiRef.current = {
      loadModel,
      setPreset,
      nudgeAzimuth,
      syncBlueprint: rebuildBlueprint,
    };

    const resize = () => {
      const w = container.clientWidth || 1;
      const h = container.clientHeight || 1;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(container);

    const mql = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reduced = mql.matches;
    controls.autoRotate = !reduced;
    let isVisible = true;
    let isTabActive = !document.hidden;
    let rafId = 0;
    let lastNow = performance.now();
    let simTime = 0;

    const animate = (now: number) => {
      rafId = 0;
      const dt = Math.min(0.05, (now - lastNow) / 1000);
      lastNow = now;
      if (!reduced) simTime += dt;

      if (camLerping) {
        const lerpAlpha = 1 - Math.exp(-5.5 * dt);
        controls.autoRotate = false;
        camera.position.lerp(camGoalPos, lerpAlpha);
        controls.target.lerp(camGoalTarget, lerpAlpha);
        if (camera.position.distanceTo(camGoalPos) < 0.025) {
          camLerping = false;
          scheduleAutoRotateResume(2800);
        }
      }
      controls.update();

      const { showWorker: sw, weldOn: wo, wireframe: wf } = stateRef.current;
      let tip: THREE.Vector3 | null = null;
      if (currentBuilt) {
        tip = currentBuilt.update(simTime, sw, wo);
      }

      // Real 3D welding arc light & bouncing gravity sparks at EXACT gusset tip!
      if (tip && !wf && !reduced) {
        const flicker = 0.8 + Math.random() * 0.45;
        weldLight.position.copy(tip).add(new THREE.Vector3(0.08, 0.05, 0.08));
        weldLight.intensity = 6.5 * flicker;
        sparkPoints.visible = true;
        for (let i = 0; i < SPARK_COUNT; i++) {
          sparkLife[i] -= dt;
          if (sparkLife[i] <= 0) {
            sparkLife[i] = 0.25 + Math.random() * 0.55;
            sparkPositions[i * 3] = tip.x;
            sparkPositions[i * 3 + 1] = tip.y;
            sparkPositions[i * 3 + 2] = tip.z;
            sparkVel[i].set(
              0.35 + Math.random() * 1.85,
              0.7 + Math.random() * 1.8,
              (Math.random() - 0.5) * 1.8
            );
          } else {
            sparkVel[i].y -= 6.5 * dt;
            sparkPositions[i * 3] += sparkVel[i].x * dt;
            sparkPositions[i * 3 + 1] += sparkVel[i].y * dt;
            sparkPositions[i * 3 + 2] += sparkVel[i].z * dt;
            // Bounce cleanly off slab top y = 0!
            if (sparkPositions[i * 3 + 1] < 0.02) {
              sparkPositions[i * 3 + 1] = 0.02;
              sparkVel[i].y *= -0.35;
              sparkVel[i].x *= 0.65;
              sparkVel[i].z *= 0.65;
            }
          }
        }
        sparkGeo.attributes.position.needsUpdate = true;
      } else {
        weldLight.intensity = 0;
        sparkPoints.visible = false;
      }

      renderer.render(scene, camera);

      if (isVisible && isTabActive) {
        rafId = requestAnimationFrame(animate);
      }
    };

    const startLoop = () => {
      if (!rafId && isVisible && isTabActive) {
        lastNow = performance.now();
        rafId = requestAnimationFrame(animate);
      }
    };

    const io = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
        startLoop();
      },
      { threshold: 0.05 }
    );
    io.observe(container);

    const onVis = () => {
      isTabActive = !document.hidden;
      startLoop();
    };
    const onMql = (e: MediaQueryListEvent) => {
      reduced = e.matches;
      controls.autoRotate = !reduced;
      if (reduced) window.clearTimeout(resumeRotateTimer);
      startLoop();
    };
    document.addEventListener("visibilitychange", onVis);
    mql.addEventListener("change", onMql);

    startLoop();

    return () => {
      apiRef.current = null;
      if (rafId) cancelAnimationFrame(rafId);
      window.clearTimeout(resumeRotateTimer);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      mql.removeEventListener("change", onMql);
      controls.dispose();
      if (currentBuilt) disposeObjectTree(currentBuilt.root);
      rebuildBlueprint(false);
      sparkGeo.dispose();
      sparkMat.dispose();
      disposePalette(palette);
      envRT.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  const active = MODELS[activeIdx];

  return (
    <div className="bg-white border border-[#DDE5F0] rounded-3xl shadow-md overflow-hidden">
      {/* Header + 8 Clean Wrapping Model Pill Tabs (zero scrollbars) */}
      <div className="px-5 sm:px-7 py-4 border-b border-[#DDE5F0] bg-[#F4F7FC] flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div className="shrink-0">
          <div className="text-sm font-bold text-[#0F172A]">
            Interactive 3D Studio
          </div>
          <div className="text-xs text-[#475569]">
            Drag to orbit · Scroll/pinch to zoom · Worker = 5 ft 9 in
          </div>
        </div>
        <SlidingTabs
          items={MODELS.map((m) => ({ id: m.id, label: m.label }))}
          activeId={active.id}
          onChange={handleTab}
          layoutId={layoutId}
          variant="light"
          ariaLabel="Choose 3D steel structure"
        />
      </div>

      {/* Mobile Camera Presets Bar */}
      <div className="sm:hidden px-4 py-2.5 bg-white border-b border-[#EDF2F7] flex flex-wrap items-center gap-1.5">
        {CAMERA_PRESETS.map((p) => (
          <motion.button
            key={p.id}
            type="button"
            whileTap={{ scale: 0.92 }}
            transition={TACTILE_SPRING}
            onClick={() => apiRef.current?.setPreset(p.dir)}
            className="min-h-[36px] px-3 rounded-full bg-[#F4F7FC] border border-[#DDE5F0] text-xs font-semibold text-[#334155] whitespace-nowrap"
          >
            {p.label}
          </motion.button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12">
        <div className="lg:col-span-8 flex flex-col">
          {/* WebGL 3D Studio Viewport */}
          <div
            tabIndex={0}
            role="img"
            aria-label={`Interactive 3D model of ${active.title} with ${active.workerActionLabel}. Drag or use arrow keys to rotate.`}
            onKeyDown={(e) => {
              if (e.key === "ArrowLeft") apiRef.current?.nudgeAzimuth(-0.18);
              else if (e.key === "ArrowRight") apiRef.current?.nudgeAzimuth(0.18);
              else if (e.key === "ArrowUp") {
                e.preventDefault();
                apiRef.current?.nudgeAzimuth(0, -0.14);
              } else if (e.key === "ArrowDown") {
                e.preventDefault();
                apiRef.current?.nudgeAzimuth(0, 0.14);
              }
            }}
            className={`relative h-[320px] sm:h-[440px] select-none cursor-grab active:cursor-grabbing focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#1558B0] transition-colors duration-300 ${
              wireframe
                ? "bg-[#F4F8FF] bg-[linear-gradient(to_right,rgba(21,88,176,0.08)_1px,transparent_1px),linear-gradient(to_bottom,rgba(21,88,176,0.08)_1px,transparent_1px)] bg-[size:28px_28px]"
                : "bg-[radial-gradient(ellipse_at_50%_40%,#FFFFFF_0%,#EFF5FC_60%,#E2ECF8_100%)]"
            }`}
          >
            {webglError ? (
              <div className="w-full h-full flex items-center justify-center p-8 text-center text-sm text-[#475569]">
                Interactive 3D preview requires WebGL on your device. Please view our completed photos in the gallery.
              </div>
            ) : (
              <div ref={mountRef} className="w-full h-full" />
            )}

            {/* Desktop Camera Preset Strip */}
            <div className="hidden sm:flex pointer-events-none absolute top-4 left-4 right-4 items-center justify-between gap-2">
              <div className="pointer-events-auto flex items-center gap-1.5 bg-white/90 backdrop-blur-md border border-[#DDE5F0] rounded-full p-1 shadow-sm">
                <span className="pl-2 pr-1 text-[#475569]">
                  <Camera className="w-3.5 h-3.5" />
                </span>
                {CAMERA_PRESETS.map((p) => (
                  <motion.button
                    key={p.id}
                    type="button"
                    whileTap={{ scale: 0.92 }}
                    transition={TACTILE_SPRING}
                    onClick={() => apiRef.current?.setPreset(p.dir)}
                    className="px-3 py-1 rounded-full text-xs font-semibold text-[#334155] hover:bg-[#EAF2FD] hover:text-[#1558B0] transition-colors"
                  >
                    {p.label}
                  </motion.button>
                ))}
              </div>
            </div>

            {/* Clean Blueprint pill status note */}
            {wireframe && (
              <div className="pointer-events-none hidden sm:flex absolute bottom-4 left-4 items-center gap-2 px-3 py-1.5 rounded-full bg-white/95 border border-[#CFE0F7] text-[11px] font-semibold text-[#1558B0] shadow-sm">
                <span className="w-2 h-2 rounded-full bg-[#EA6A1A]" />
                Structure-only CAD · Dimensions in m / mm
              </div>
            )}

            {/* Desktop Bottom Interactive Controls */}
            <div className="hidden sm:flex absolute bottom-4 right-4 items-center gap-2">
              {active.hasWeld && (
                <motion.button
                  type="button"
                  aria-pressed={weldOn}
                  whileTap={{ scale: 0.93 }}
                  transition={TACTILE_SPRING}
                  onClick={() => setWeldOn((v) => !v)}
                  className={`min-h-[36px] inline-flex items-center gap-1.5 px-3.5 rounded-full text-xs font-bold border shadow-sm transition-colors ${
                    weldOn
                      ? "bg-[#C2410C] border-[#C2410C] text-white"
                      : "bg-white border-[#DDE5F0] text-[#334155]"
                  }`}
                >
                  <Flame className="w-3.5 h-3.5" />
                  <span>{weldOn ? "Welding On" : "Welding Off"}</span>
                </motion.button>
              )}

              <motion.button
                type="button"
                aria-pressed={showWorker}
                whileTap={{ scale: 0.93 }}
                transition={TACTILE_SPRING}
                onClick={() => setShowWorker((v) => !v)}
                className={`min-h-[36px] inline-flex items-center gap-1.5 px-3.5 rounded-full text-xs font-bold border shadow-sm transition-colors ${
                  showWorker
                    ? "bg-[#1558B0] border-[#1558B0] text-white"
                    : "bg-white border-[#DDE5F0] text-[#334155]"
                }`}
              >
                <User className="w-3.5 h-3.5" />
                <span>{showWorker ? "Worker Shown" : "Show Worker"}</span>
              </motion.button>

              <motion.button
                type="button"
                aria-pressed={wireframe}
                whileTap={{ scale: 0.93 }}
                transition={TACTILE_SPRING}
                onClick={() => setWireframe((v) => !v)}
                className="min-h-[36px] inline-flex items-center gap-1.5 px-3.5 rounded-full text-xs font-bold bg-white border border-[#DDE5F0] text-[#334155] hover:border-[#1558B0] shadow-sm transition-colors"
              >
                {wireframe ? (
                  <Grid3X3 className="w-3.5 h-3.5 text-[#1558B0]" />
                ) : (
                  <Box className="w-3.5 h-3.5 text-[#1558B0]" />
                )}
                <span>{wireframe ? "Blueprint" : "Solid 3D"}</span>
              </motion.button>

              <motion.button
                type="button"
                whileTap={{ scale: 0.9, rotate: -60 }}
                transition={TACTILE_SPRING}
                onClick={() => apiRef.current?.setPreset(CAMERA_PRESETS[0].dir)}
                className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-full bg-white border border-[#DDE5F0] text-[#334155] hover:border-[#1558B0] shadow-sm"
                aria-label="Reset camera"
              >
                <RotateCcw className="w-4 h-4" />
              </motion.button>
            </div>
          </div>

          {/* Mobile Controls Bar */}
          <div className="sm:hidden px-4 py-3 bg-[#F4F7FC] border-t border-[#DDE5F0] flex flex-wrap items-center gap-2">
            {active.hasWeld && (
              <button
                type="button"
                aria-pressed={weldOn}
                onClick={() => setWeldOn((v) => !v)}
                className={`min-h-[38px] inline-flex items-center gap-1.5 px-3.5 rounded-full text-xs font-bold border ${
                  weldOn
                    ? "bg-[#C2410C] border-[#C2410C] text-white"
                    : "bg-white border-[#DDE5F0] text-[#334155]"
                }`}
              >
                <Flame className="w-3.5 h-3.5" />
                {weldOn ? "Weld On" : "Weld Off"}
              </button>
            )}
            <button
              type="button"
              aria-pressed={showWorker}
              onClick={() => setShowWorker((v) => !v)}
              className={`min-h-[38px] inline-flex items-center gap-1.5 px-3.5 rounded-full text-xs font-bold border ${
                showWorker
                  ? "bg-[#1558B0] border-[#1558B0] text-white"
                  : "bg-white border-[#DDE5F0] text-[#334155]"
              }`}
            >
              <User className="w-3.5 h-3.5" />
              Worker
            </button>
            <button
              type="button"
              aria-pressed={wireframe}
              onClick={() => setWireframe((v) => !v)}
              className="min-h-[38px] inline-flex items-center gap-1.5 px-3.5 rounded-full text-xs font-bold bg-white border border-[#DDE5F0] text-[#334155]"
            >
              {wireframe ? "Blueprint" : "Solid 3D"}
            </button>
            <button
              type="button"
              onClick={() => apiRef.current?.setPreset(CAMERA_PRESETS[0].dir)}
              aria-label="Reset camera"
              className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-full bg-white border border-[#DDE5F0] text-[#334155]"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Clean Specification Readout */}
        <div className="lg:col-span-4 p-7 lg:p-8 border-t lg:border-t-0 lg:border-l border-[#DDE5F0] flex flex-col justify-between bg-white overflow-hidden">
          <DirectionalSlide slideKey={active.id} direction={direction} className="space-y-5">
            <div>
              <span className="inline-block px-3 py-1 rounded-full bg-[#EAF2FD] text-[#1558B0] text-xs font-bold mb-3">
                {active.heightInfo}
              </span>
              <h3 className="font-display text-2xl font-extrabold text-[#0F172A]">
                {active.title}
              </h3>
              <p className="text-xs font-semibold text-[#C2410C] mt-1.5">
                Live action: {active.workerActionLabel}
              </p>
            </div>

            <div className="space-y-4 pt-4 border-t border-[#EDF2F7] text-sm">
              <div>
                <div className="text-xs font-bold text-[#475569] mb-1">
                  Best suited for
                </div>
                <div className="text-[#0F172A] font-medium leading-snug">
                  {active.bestFor}
                </div>
              </div>
              <div>
                <div className="text-xs font-bold text-[#475569] mb-1">
                  Typical material
                </div>
                <div className="text-[#0F172A] font-medium leading-snug">
                  {active.material}
                </div>
              </div>
            </div>
          </DirectionalSlide>

          <p className="text-xs text-[#475569] mt-6 leading-relaxed">
            Every structure is measured on your site and custom built to fit cleanly.
          </p>
        </div>
      </div>
    </div>
  );
};
