# Textures & Procedural Surfaces

MJ Fabrication's live UI textures are generated procedurally with zero extra image download payload:

- **Drafting Blueprint Grids:** Pure CSS `linear-gradient` backgrounds in `AboutSummary.tsx` and `SteelCADViewer.tsx`.
- **Subtle Film Grain:** Lightweight inline SVG noise overlay (`components/reactbits/Noise.tsx`).
- **3D PBR Metallic Reflections:** Three.js `PMREMGenerator` + `RoomEnvironment` inside `SteelCADViewer.tsx`.

Reserve this directory for any future commissioned seamless PBR maps (e.g., brushed SS 304 normal/roughness maps or mill-scale steel tiles) if custom GLTF textures are introduced.
