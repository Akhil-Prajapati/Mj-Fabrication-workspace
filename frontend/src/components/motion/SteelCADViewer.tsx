import React, { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { RotateCcw, User, Box, Grid3X3 } from "lucide-react";
import {
  DirectionalSlide,
  SlidingTabs,
  TACTILE_SPRING,
} from "./IndustrialMotion";

type Vec3 = [number, number, number];
type Face = { verts: Vec3[]; rgb: [number, number, number]; label?: string };

function makeBox(
  cx: number,
  cy: number,
  cz: number,
  w: number,
  h: number,
  d: number,
  rgb: [number, number, number]
): Face[] {
  const x0 = cx - w / 2,
    x1 = cx + w / 2;
  const y0 = cy - h / 2,
    y1 = cy + h / 2;
  const z0 = cz - d / 2,
    z1 = cz + d / 2;
  return [
    { verts: [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], rgb },
    { verts: [[x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]], rgb },
    { verts: [[x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]], rgb },
    { verts: [[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]], rgb },
    { verts: [[x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]], rgb },
    { verts: [[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]], rgb },
  ];
}

/**
 * Clean 3D Human Scale Mannequin (inspired by Mint.gg CC0 architectural mannequins).
 * Total height = 1.75 units (ground y = -0.95 -> head top y = +0.80)
 * Gives non-IT visitors instant real-world sense of size!
 */
function buildScaleMannequin(xOffset: number, zOffset: number, scale = 1): Face[] {
  const gY = -0.95;
  const s = scale;
  const skin: [number, number, number] = [234, 106, 26]; // vibrant safety orange mannequin silhouette
  const dark: [number, number, number] = [198, 86, 18];

  const f: Face[] = [];
  // Shoes / feet
  f.push(...makeBox(xOffset - 0.08 * s, gY + 0.04 * s, zOffset + 0.03 * s, 0.1 * s, 0.08 * s, 0.18 * s, dark));
  f.push(...makeBox(xOffset + 0.08 * s, gY + 0.04 * s, zOffset + 0.03 * s, 0.1 * s, 0.08 * s, 0.18 * s, dark));
  // Lower legs
  f.push(...makeBox(xOffset - 0.08 * s, gY + 0.28 * s, zOffset, 0.09 * s, 0.42 * s, 0.09 * s, skin));
  f.push(...makeBox(xOffset + 0.08 * s, gY + 0.28 * s, zOffset, 0.09 * s, 0.42 * s, 0.09 * s, skin));
  // Upper legs
  f.push(...makeBox(xOffset - 0.08 * s, gY + 0.68 * s, zOffset, 0.11 * s, 0.4 * s, 0.11 * s, skin));
  f.push(...makeBox(xOffset + 0.08 * s, gY + 0.68 * s, zOffset, 0.11 * s, 0.4 * s, 0.11 * s, skin));
  // Pelvis
  f.push(...makeBox(xOffset, gY + 0.92 * s, zOffset, 0.29 * s, 0.15 * s, 0.16 * s, dark));
  // Torso
  f.push(...makeBox(xOffset, gY + 1.2 * s, zOffset, 0.34 * s, 0.42 * s, 0.18 * s, skin));
  // Shoulders / Arms
  f.push(...makeBox(xOffset - 0.22 * s, gY + 1.15 * s, zOffset, 0.085 * s, 0.52 * s, 0.09 * s, skin));
  f.push(...makeBox(xOffset + 0.22 * s, gY + 1.15 * s, zOffset, 0.085 * s, 0.52 * s, 0.09 * s, skin));
  // Neck
  f.push(...makeBox(xOffset, gY + 1.46 * s, zOffset, 0.09 * s, 0.1 * s, 0.09 * s, dark));
  // Head (sculpted mannequin silhouette)
  f.push(...makeBox(xOffset, gY + 1.62 * s, zOffset, 0.18 * s, 0.22 * s, 0.19 * s, skin));
  // Hard-hat visor hint
  f.push(...makeBox(xOffset, gY + 1.72 * s, zOffset + 0.02 * s, 0.21 * s, 0.06 * s, 0.23 * s, [255, 255, 255]));
  return f;
}

const STEEL_DARK: [number, number, number] = [30, 41, 59];
const STEEL_BLUE: [number, number, number] = [21, 88, 176];
const ROOF_WHITE: [number, number, number] = [226, 234, 244];
const ORANGE_BEAM: [number, number, number] = [234, 106, 26];

/** 1) Industrial / Govt Shed & Shade */
function buildShed(showPerson: boolean): Face[] {
  const f: Face[] = [];
  const gY = -0.95;
  // Concrete slab base
  f.push(...makeBox(0, gY - 0.04, 0, 2.7, 0.08, 1.9, [203, 213, 225]));
  // 6 heavy steel columns
  for (const x of [-1.15, 0, 1.15]) {
    f.push(...makeBox(x, gY + 0.78, -0.78, 0.1, 1.56, 0.1, STEEL_BLUE));
    f.push(...makeBox(x, gY + 0.78, 0.78, 0.1, 1.56, 0.1, STEEL_BLUE));
    // cross roof tie beams
    f.push(...makeBox(x, gY + 1.56, 0, 0.08, 0.08, 1.66, STEEL_DARK));
  }
  // Eave longitudinal beams
  f.push(...makeBox(0, gY + 1.56, -0.78, 2.46, 0.08, 0.08, STEEL_DARK));
  f.push(...makeBox(0, gY + 1.56, 0.78, 2.46, 0.08, 0.08, STEEL_DARK));
  // Pitched roof ridge beam
  f.push(...makeBox(0, gY + 1.92, 0, 2.52, 0.09, 0.09, ORANGE_BEAM));
  // Left & Right sloped roof planes
  f.push({
    verts: [[-1.32, gY + 1.56, -0.94], [1.32, gY + 1.56, -0.94], [1.32, gY + 1.94, 0], [-1.32, gY + 1.94, 0]],
    rgb: ROOF_WHITE,
  });
  f.push({
    verts: [[-1.32, gY + 1.94, 0], [1.32, gY + 1.94, 0], [1.32, gY + 1.56, 0.94], [-1.32, gY + 1.56, 0.94]],
    rgb: [208, 222, 240],
  });
  if (showPerson) {
    f.push(...buildScaleMannequin(-0.52, 0.15, 0.56));
  }
  return f;
}

/** 2) Building Door + Safety Window Grill */
function buildDoorAndGrill(showPerson: boolean): Face[] {
  const f: Face[] = [];
  const gY = -0.95;
  // Clean wall slab backdrop
  f.push(...makeBox(0, gY + 0.98, -0.14, 2.35, 1.96, 0.12, [232, 238, 246]));
  // Steel Door frame on left
  f.push(...makeBox(-0.62, gY + 0.78, 0, 0.78, 1.56, 0.08, STEEL_DARK));
  // Door panel (royal blue)
  f.push(...makeBox(-0.62, gY + 0.77, 0.03, 0.64, 1.44, 0.06, STEEL_BLUE));
  // Door handle bar
  f.push(...makeBox(-0.4, gY + 0.76, 0.08, 0.04, 0.24, 0.04, ORANGE_BEAM));
  // Window frame on right
  f.push(...makeBox(0.55, gY + 1.02, 0, 0.96, 0.88, 0.08, STEEL_DARK));
  // Window glass recess
  f.push(...makeBox(0.55, gY + 1.02, -0.02, 0.84, 0.76, 0.04, [186, 214, 245]));
  // Horizontal MS safety window grill bars
  for (let i = -3; i <= 3; i++) {
    f.push(...makeBox(0.55, gY + 1.02 + i * 0.1, 0.05, 0.9, 0.026, 0.026, STEEL_DARK));
  }
  // Vertical grill bars
  for (const x of [0.28, 0.55, 0.82]) {
    f.push(...makeBox(x, gY + 1.02, 0.05, 0.026, 0.8, 0.026, STEEL_DARK));
  }
  // Mini entrance shade canopy over door
  f.push(...makeBox(-0.62, gY + 1.66, 0.22, 0.98, 0.06, 0.52, STEEL_DARK));
  if (showPerson) {
    f.push(...buildScaleMannequin(0.05, 0.52, 0.74));
  }
  return f;
}

/** 3) Heavy Balcony / Safety Railing */
function buildRailing(showPerson: boolean): Face[] {
  const f: Face[] = [];
  const gY = -0.95;
  // Floor deck slab
  f.push(...makeBox(0, gY - 0.04, 0, 2.5, 0.08, 1.35, [215, 224, 236]));
  // Main railing posts
  for (const x of [-1.05, -0.35, 0.35, 1.05]) {
    f.push(...makeBox(x, gY + 0.48, -0.3, 0.065, 0.96, 0.065, STEEL_DARK));
  }
  // Top handrail (Royal blue)
  f.push(...makeBox(0, gY + 0.96, -0.3, 2.24, 0.065, 0.09, STEEL_BLUE));
  // Bottom rail
  f.push(...makeBox(0, gY + 0.12, -0.3, 2.18, 0.04, 0.05, STEEL_DARK));
  // Vertical safety balusters
  for (let i = -8; i <= 8; i++) {
    f.push(...makeBox(i * 0.125, gY + 0.54, -0.3, 0.024, 0.8, 0.024, STEEL_DARK));
  }
  // Side return rail
  f.push(...makeBox(1.05, gY + 0.96, 0.08, 0.065, 0.065, 0.8, STEEL_BLUE));
  f.push(...makeBox(1.05, gY + 0.48, 0.45, 0.065, 0.96, 0.065, STEEL_DARK));
  if (showPerson) {
    f.push(...buildScaleMannequin(-0.18, 0.28, 0.86));
  }
  return f;
}

/** 4) Heavy Warehouse Pallet Rack (Blue uprights + Orange beams!) */
function buildStorageRack(showPerson: boolean): Face[] {
  const f: Face[] = [];
  const gY = -0.95;
  // Floor patch
  f.push(...makeBox(0, gY - 0.04, 0, 2.6, 0.08, 1.4, [226, 232, 240]));
  // Royal blue upright rack frames
  for (const x of [-0.95, 0.12, 1.19]) {
    f.push(...makeBox(x, gY + 0.96, -0.38, 0.075, 1.92, 0.075, STEEL_BLUE));
    f.push(...makeBox(x, gY + 0.96, 0.24, 0.075, 1.92, 0.075, STEEL_BLUE));
    // horizontal frame braces
    for (const y of [0.3, 0.95, 1.55]) {
      f.push(...makeBox(x, gY + y, -0.07, 0.04, 0.04, 0.62, STEEL_BLUE));
    }
  }
  // Safety-orange horizontal load beams (3 tiers)
  for (const y of [0.55, 1.18, 1.8]) {
    f.push(...makeBox(0.12, gY + y, -0.38, 2.22, 0.075, 0.06, ORANGE_BEAM));
    f.push(...makeBox(0.12, gY + y, 0.24, 2.22, 0.075, 0.06, ORANGE_BEAM));
    // Neat deck panel
    f.push(...makeBox(-0.42, gY + y + 0.05, -0.07, 0.92, 0.03, 0.56, [203, 213, 225]));
    f.push(...makeBox(0.65, gY + y + 0.05, -0.07, 0.92, 0.03, 0.56, [203, 213, 225]));
  }
  // Example stored cartons on rack
  f.push(...makeBox(-0.45, gY + 0.78, -0.07, 0.52, 0.34, 0.42, [148, 163, 184]));
  f.push(...makeBox(0.65, gY + 1.41, -0.07, 0.58, 0.36, 0.44, [100, 116, 139]));

  if (showPerson) {
    f.push(...buildScaleMannequin(-1.32, 0.28, 0.6));
  }
  return f;
}

interface ModelSpec {
  id: string;
  label: string;
  title: string;
  heightInfo: string;
  bestFor: string;
  material: string;
  build: (showPerson: boolean) => Face[];
}

const MODELS: ModelSpec[] = [
  {
    id: "shed",
    label: "Steel Shed",
    title: "Industrial & Govt Shed",
    heightInfo: "Typical height: 5 – 8 m",
    bestFor: "Factories, warehouses, parking & campus bays",
    material: "IS-grade MS columns, trusses & roofing sheets",
    build: buildShed,
  },
  {
    id: "door",
    label: "Door & Grill",
    title: "Door, Window & Safety Grill",
    heightInfo: "Door clearance: ~2.1 m",
    bestFor: "Apartments, offices, schools & govt buildings",
    material: "Heavy MS / SS with weather-proof finish",
    build: buildDoorAndGrill,
  },
  {
    id: "railing",
    label: "Railing",
    title: "Balcony & Safety Railing",
    heightInfo: "Rail height: 1.0 – 1.1 m",
    bestFor: "Balconies, corridors, stairs & factories",
    material: "MS or Stainless Steel, neat welded joints",
    build: buildRailing,
  },
  {
    id: "rack",
    label: "Storage Rack",
    title: "Heavy Warehouse Rack",
    heightInfo: "Typical height: 3 – 4.5 m",
    bestFor: "Godowns, workshops & pallet storage",
    material: "Powder-coated blue uprights & orange beams",
    build: buildStorageRack,
  },
];

export const SteelCADViewer: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [activeIdx, setActiveIdx] = useState(0);
  const [direction, setDirection] = useState(1);
  const [showPerson, setShowPerson] = useState(true);
  const [wireframe, setWireframe] = useState(false);

  const rotRef = useRef({ rx: -0.34, ry: 0.56, vx: 0, vy: 0 });
  const dragRef = useRef({ active: false, lastX: 0, lastY: 0 });
  const facesRef = useRef<Face[]>(MODELS[0].build(true));
  const wireRef = useRef(wireframe);

  useEffect(() => {
    wireRef.current = wireframe;
  }, [wireframe]);

  useEffect(() => {
    facesRef.current = MODELS[activeIdx].build(showPerson);
  }, [activeIdx, showPerson]);

  const handleTab = (id: string) => {
    const next = MODELS.findIndex((m) => m.id === id);
    if (next === -1 || next === activeIdx) return;
    setDirection(next > activeIdx ? 1 : -1);
    setActiveIdx(next);
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const resize = () => {
      const r = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(r.width * dpr));
      canvas.height = Math.max(1, Math.floor(r.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    const lx = -0.42,
      ly = 0.78,
      lz = 0.46;

    const render = () => {
      const r = canvas.getBoundingClientRect();
      const w = r.width,
        h = r.height;
      ctx.clearRect(0, 0, w, h);

      // Soft daylight sky-to-white background
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, "#EBF3FE");
      bg.addColorStop(0.65, "#F6F9FD");
      bg.addColorStop(1, "#FFFFFF");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      const rot = rotRef.current;
      if (!dragRef.current.active && !reduced) {
        rot.ry += 0.0038 + rot.vy * 0.14;
        rot.vy *= 0.94;
        rot.rx += rot.vx * 0.14;
        rot.vx *= 0.94;
      }

      const cosY = Math.cos(rot.ry),
        sinY = Math.sin(rot.ry);
      const cosX = Math.cos(rot.rx),
        sinX = Math.sin(rot.rx);
      const fov = Math.min(w, h) * 1.1;
      const camZ = 4.3;

      const project = (v: Vec3) => {
        const x1 = v[0] * cosY + v[2] * sinY;
        const z1 = -v[0] * sinY + v[2] * cosY;
        const y2 = v[1] * cosX - z1 * sinX;
        const z2 = v[1] * sinX + z1 * cosX;
        const s = fov / (camZ - z2);
        return { x: w / 2 + x1 * s, y: h / 2 - y2 * s + 12, z: z2, rx: x1, ry: y2, rz: z2 };
      };

      // Clean ground grid
      ctx.strokeStyle = "rgba(21, 88, 176, 0.09)";
      ctx.lineWidth = 1;
      for (let g = -2; g <= 2; g += 0.5) {
        const a = project([g, -0.99, -2]);
        const b = project([g, -0.99, 2]);
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();

        const c = project([-2, -0.99, g]);
        const d = project([2, -0.99, g]);
        ctx.beginPath();
        ctx.moveTo(c.x, c.y);
        ctx.lineTo(d.x, d.y);
        ctx.stroke();
      }

      const projected = facesRef.current.map((face) => {
        const pts = face.verts.map(project);
        const avgZ = pts.reduce((a, p) => a + p.z, 0) / pts.length;
        const ux = pts[1].rx - pts[0].rx,
          uy = pts[1].ry - pts[0].ry,
          uz = pts[1].rz - pts[0].rz;
        const vx = pts[2].rx - pts[0].rx,
          vy = pts[2].ry - pts[0].ry,
          vz = pts[2].rz - pts[0].rz;
        let nx = uy * vz - uz * vy;
        let ny = uz * vx - ux * vz;
        let nz = ux * vy - uy * vx;
        const nLen = Math.hypot(nx, ny, nz) || 1;
        nx /= nLen;
        ny /= nLen;
        nz /= nLen;
        const dot = Math.abs(nx * lx + ny * ly + nz * lz);
        const shade = 0.58 + dot * 0.52;
        return { pts, avgZ, rgb: face.rgb, shade };
      });

      projected.sort((a, b) => a.avgZ - b.avgZ);

      for (const f of projected) {
        ctx.beginPath();
        ctx.moveTo(f.pts[0].x, f.pts[0].y);
        for (let i = 1; i < f.pts.length; i++) ctx.lineTo(f.pts[i].x, f.pts[i].y);
        ctx.closePath();

        if (wireRef.current) {
          ctx.fillStyle = "rgba(21, 88, 176, 0.06)";
          ctx.fill();
          ctx.strokeStyle = "rgba(21, 88, 176, 0.72)";
          ctx.lineWidth = 1;
          ctx.stroke();
        } else {
          const rC = Math.min(255, Math.round(f.rgb[0] * f.shade));
          const gC = Math.min(255, Math.round(f.rgb[1] * f.shade));
          const bC = Math.min(255, Math.round(f.rgb[2] * f.shade));
          ctx.fillStyle = `rgb(${rC}, ${gC}, ${bC})`;
          ctx.fill();
          ctx.strokeStyle = "rgba(15, 23, 42, 0.16)";
          ctx.lineWidth = 0.8;
          ctx.stroke();
        }
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, []);

  const active = MODELS[activeIdx];

  return (
    <div className="bg-white border border-[#DDE5F0] rounded-2xl shadow-sm overflow-hidden">
      {/* Simple Friendly Header */}
      <div className="px-6 py-4 border-b border-[#DDE5F0] bg-[#F4F7FC] flex flex-wrap items-center justify-between gap-4">
        <div className="text-sm font-semibold text-[#0F172A]">
          Interactive 3D Size Preview
          <span className="hidden sm:inline text-[#64748B] font-normal ml-2">
            · Drag to rotate
          </span>
        </div>
        <SlidingTabs
          items={MODELS.map((m) => ({ id: m.id, label: m.label }))}
          activeId={active.id}
          onChange={handleTab}
          layoutId="size-preview-tabs"
          variant="light"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* 3D Canvas */}
        <div className="lg:col-span-8 relative h-[340px] sm:h-[400px] select-none cursor-grab active:cursor-grabbing">
          <canvas
            ref={canvasRef}
            className="w-full h-full block touch-none"
            onPointerDown={(e) => {
              dragRef.current = { active: true, lastX: e.clientX, lastY: e.clientY };
              e.currentTarget.setPointerCapture(e.pointerId);
            }}
            onPointerMove={(e) => {
              if (!dragRef.current.active) return;
              const dx = e.clientX - dragRef.current.lastX;
              const dy = e.clientY - dragRef.current.lastY;
              dragRef.current.lastX = e.clientX;
              dragRef.current.lastY = e.clientY;
              rotRef.current.ry += dx * 0.009;
              rotRef.current.rx = Math.max(-1.15, Math.min(1.15, rotRef.current.rx + dy * 0.009));
              rotRef.current.vy = dx * 0.012;
              rotRef.current.vx = dy * 0.008;
            }}
            onPointerUp={() => (dragRef.current.active = false)}
            onPointerCancel={() => (dragRef.current.active = false)}
          />

          {/* Clear human-scale badge */}
          {showPerson && (
            <div className="pointer-events-none absolute top-4 left-4 inline-flex items-center gap-2 px-3 py-1.5 bg-white/90 border border-[#DDE5F0] rounded-full text-xs font-medium text-[#0F172A] shadow-sm">
              <span className="w-2.5 h-2.5 rounded-full bg-[#EA6A1A]" />
              Orange figure = 5 ft 9 in person for scale
            </div>
          )}

          {/* Friendly Toggle Controls */}
          <div className="absolute bottom-4 right-4 flex items-center gap-2">
            <motion.button
              type="button"
              whileTap={{ scale: 0.94 }}
              transition={TACTILE_SPRING}
              onClick={() => setShowPerson((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors shadow-sm ${
                showPerson
                  ? "bg-[#EA6A1A] border-[#EA6A1A] text-white"
                  : "bg-white border-[#DDE5F0] text-[#334155]"
              }`}
            >
              <User className="w-3.5 h-3.5" />
              <span>{showPerson ? "Hide Person" : "Show Person"}</span>
            </motion.button>

            <motion.button
              type="button"
              whileTap={{ scale: 0.94 }}
              transition={TACTILE_SPRING}
              onClick={() => setWireframe((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-white border border-[#DDE5F0] text-[#334155] hover:border-[#1558B0] shadow-sm transition-colors"
            >
              {wireframe ? (
                <Grid3X3 className="w-3.5 h-3.5 text-[#1558B0]" />
              ) : (
                <Box className="w-3.5 h-3.5 text-[#1558B0]" />
              )}
              <span>{wireframe ? "Outline" : "3D Solid"}</span>
            </motion.button>

            <motion.button
              type="button"
              whileTap={{ scale: 0.9, rotate: -60 }}
              transition={TACTILE_SPRING}
              onClick={() => {
                rotRef.current = { rx: -0.34, ry: 0.56, vx: 0, vy: 0 };
              }}
              className="p-2 rounded-full bg-white border border-[#DDE5F0] text-[#334155] hover:border-[#1558B0] shadow-sm"
              aria-label="Reset view"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </motion.button>
          </div>
        </div>

        {/* Simple Non-IT Description Panel */}
        <div className="lg:col-span-4 p-7 lg:p-8 border-t lg:border-t-0 lg:border-l border-[#DDE5F0] flex flex-col justify-between bg-white overflow-hidden">
          <DirectionalSlide
            slideKey={active.id}
            direction={direction}
            className="space-y-5"
          >
            <div>
              <span className="inline-block px-3 py-1 rounded-full bg-[#EAF2FD] text-[#1558B0] text-xs font-semibold mb-3">
                {active.heightInfo}
              </span>
              <h3 className="font-display text-2xl font-bold text-[#0F172A]">
                {active.title}
              </h3>
            </div>

            <div className="space-y-4 pt-2 border-t border-[#EDF2F7] text-sm">
              <div>
                <div className="text-xs font-semibold text-[#64748B] mb-1">
                  Best for
                </div>
                <div className="text-[#0F172A] font-medium">{active.bestFor}</div>
              </div>
              <div>
                <div className="text-xs font-semibold text-[#64748B] mb-1">
                  Material used
                </div>
                <div className="text-[#0F172A] font-medium">{active.material}</div>
              </div>
            </div>
          </DirectionalSlide>

          <p className="text-xs text-[#64748B] mt-6 leading-relaxed">
            Built to your exact site measurement in Ahmedabad, Gandhinagar &amp; across Gujarat.
          </p>
        </div>
      </div>
    </div>
  );
};
