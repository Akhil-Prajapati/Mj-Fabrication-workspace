import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const require = createRequire(import.meta.url);

const React = require(path.join(__dirname, "../frontend/node_modules/react"));
const ReactPDF = await import(
  path.join(__dirname, "../frontend/node_modules/@react-pdf/renderer/lib/react-pdf.js")
);

const {
  Document,
  Page,
  View,
  Text,
  Image,
  Link,
  Font,
  StyleSheet,
  renderToFile,
} = ReactPDF;

const h = React.createElement;

const FONT_DIR = "/usr/share/fonts/truetype/lato";
Font.register({
  family: "Lato",
  fonts: [
    { src: `${FONT_DIR}/Lato-Light.ttf`, fontWeight: 300 },
    { src: `${FONT_DIR}/Lato-Regular.ttf`, fontWeight: 400 },
    { src: `${FONT_DIR}/Lato-Italic.ttf`, fontWeight: 400, fontStyle: "italic" },
    { src: `${FONT_DIR}/Lato-Medium.ttf`, fontWeight: 500 },
    { src: `${FONT_DIR}/Lato-Semibold.ttf`, fontWeight: 600 },
    { src: `${FONT_DIR}/Lato-Bold.ttf`, fontWeight: 700 },
    { src: `${FONT_DIR}/Lato-Heavy.ttf`, fontWeight: 800 },
    { src: `${FONT_DIR}/Lato-Black.ttf`, fontWeight: 900 },
  ],
});
Font.registerHyphenationCallback((word) => [word]);

const ASSET = (name) => path.join(__dirname, "assets", name);

const C = {
  navy: "#0B1B2E",
  navyMid: "#142942",
  blue: "#1558B0",
  blueTint: "#EEF4FC",
  amber: "#D96218",
  ink: "#111827",
  body: "#374151",
  muted: "#64748B",
  line: "#D7E0EC",
  lineDark: "#243A59",
  surface: "#F5F7FB",
  white: "#FFFFFF",
};

const s = StyleSheet.create({
  page: {
    fontFamily: "Lato",
    fontSize: 9,
    color: C.ink,
    backgroundColor: C.white,
    position: "relative",
  },
  darkPage: {
    fontFamily: "Lato",
    fontSize: 9,
    color: C.white,
    backgroundColor: C.navy,
    position: "relative",
  },
  body: {
    paddingHorizontal: 34,
    paddingTop: 18,
    paddingBottom: 34,
  },
  topBar: {
    height: 36,
    paddingHorizontal: 34,
    borderBottomWidth: 1,
    borderBottomColor: C.line,
    backgroundColor: C.white,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  brandRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },
  brandText: {
    fontSize: 8.5,
    fontWeight: 900,
    letterSpacing: 1.4,
    color: C.navy,
  },
  topLabel: {
    fontSize: 7,
    fontWeight: 700,
    letterSpacing: 1.3,
    color: C.muted,
  },
  footer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: 28,
    paddingHorizontal: 34,
    backgroundColor: C.surface,
    borderTopWidth: 1,
    borderTopColor: C.line,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  footerText: { fontSize: 6.6, color: C.muted },
  footerNo: { fontSize: 7, fontWeight: 800, color: C.navy, letterSpacing: 0.8 },
  eyebrowRow: { flexDirection: "row", alignItems: "center", gap: 7, marginBottom: 4 },
  eyebrowBar: { width: 18, height: 2.5, backgroundColor: C.amber },
  eyebrow: { fontSize: 7.2, fontWeight: 800, letterSpacing: 1.8, color: C.amber },
  h1: { fontSize: 19.5, fontWeight: 900, color: C.navy, lineHeight: 1.15, letterSpacing: -0.3 },
  lead: { fontSize: 8.5, color: C.body, lineHeight: 1.48, marginTop: 4.5 },
  card: {
    borderWidth: 1,
    borderColor: C.line,
    borderRadius: 6,
    backgroundColor: C.white,
    overflow: "hidden",
  },
  tagBlue: {
    backgroundColor: C.blueTint,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 3,
    alignSelf: "flex-start",
  },
  tagBlueText: { fontSize: 5.9, fontWeight: 800, letterSpacing: 0.8, color: C.blue },
  tagAmber: {
    backgroundColor: C.amber,
    paddingHorizontal: 6,
    paddingVertical: 2.2,
    borderRadius: 3,
    alignSelf: "flex-start",
  },
  tagAmberText: { fontSize: 5.9, fontWeight: 800, letterSpacing: 0.8, color: C.white },
});

const Dot = ({ color = C.blue }) =>
  h(View, {
    style: {
      width: 3.6,
      height: 3.6,
      borderRadius: 1.8,
      backgroundColor: color,
      marginTop: 3.5,
      marginRight: 5,
      flexShrink: 0,
    },
  });

const Bullet = ({ text, size = 7.1, color = C.blue, gap = 2.1 }) =>
  h(
    View,
    { style: { flexDirection: "row", alignItems: "flex-start", marginBottom: gap } },
    h(Dot, { color }),
    h(Text, { style: { fontSize: size, color: C.body, lineHeight: 1.38, flex: 1 } }, text)
  );

const SpecCell = ({ label, value }) =>
  h(
    View,
    { style: { flex: 1 } },
    h(Text, { style: { fontSize: 5.5, fontWeight: 800, letterSpacing: 0.7, color: C.muted } }, label),
    h(Text, { style: { fontSize: 7.1, fontWeight: 800, color: C.navy, marginTop: 1.5, lineHeight: 1.28 } }, value)
  );

const HeaderBar = ({ label }) =>
  h(
    View,
    { style: s.topBar },
    h(
      View,
      { style: s.brandRow },
      h(Image, { src: ASSET("mj-logo.png"), style: { width: 26, height: 9, objectFit: "contain" } }),
      h(Text, { style: s.brandText }, "MJ FABRICATION"),
      h(Text, { style: { fontSize: 6.7, color: C.muted, marginLeft: 3 } }, "|  INDUSTRIAL & EXPORT STEELWORK")
    ),
    h(Text, { style: s.topLabel }, label)
  );

const FooterBar = ({ num, total = 6 }) =>
  h(
    View,
    { style: s.footer },
    h(
      Text,
      { style: s.footerText },
      "MJ Fabrication  ·  Ahmedabad, India  ·  GSTIN: 24AFZPP4386C1ZY  ·  +91 97129 29748  ·  mjfabworld62@gmail.com  ·  mjfabrication.in"
    ),
    h(Text, { style: s.footerNo }, `0${num} / 0${total}`)
  );

const Heading = ({ eyebrow, title, subtitle }) =>
  h(
    View,
    { style: { marginBottom: 11 } },
    h(View, { style: s.eyebrowRow }, h(View, { style: s.eyebrowBar }), h(Text, { style: s.eyebrow }, eyebrow)),
    h(Text, { style: s.h1 }, title),
    subtitle ? h(Text, { style: s.lead }, subtitle) : null
  );

// =========================================================================
// PAGE 1: INTERNATIONAL B2B COVER (STRICTLY INDUSTRIAL / EXPORT)
// =========================================================================
const Page1Cover = () =>
  h(
    Page,
    { size: "A4", style: s.page },
    h(
      View,
      { style: { backgroundColor: C.navy, paddingTop: 30, paddingBottom: 24, paddingHorizontal: 36, position: "relative" } },
      h(View, { style: { position: "absolute", top: 0, left: 0, right: 0, height: 6, backgroundColor: C.amber } }),
      h(
        View,
        { style: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" } },
        h(
          View,
          { style: { flexDirection: "row", alignItems: "center", gap: 10 } },
          h(
            View,
            { style: { backgroundColor: C.white, paddingHorizontal: 9, paddingVertical: 5.5, borderRadius: 4 } },
            h(Image, { src: ASSET("mj-logo.png"), style: { width: 48, height: 16.5, objectFit: "contain" } })
          ),
          h(
            View,
            null,
            h(Text, { style: { fontSize: 12.5, fontWeight: 900, letterSpacing: 1.8, color: C.white } }, "MJ FABRICATION"),
            h(Text, { style: { fontSize: 6.8, color: "#94A3B8", letterSpacing: 1.3, marginTop: 1.5 } }, "AHMEDABAD, INDIA  ·  EXPORT BASE")
          )
        ),
        h(
          View,
          { style: { borderWidth: 1, borderColor: "#2C4669", paddingHorizontal: 9, paddingVertical: 4.5, borderRadius: 3 } },
          h(Text, { style: { fontSize: 6.8, fontWeight: 800, letterSpacing: 1.3, color: "#CBD5E1" } }, "EST. 2003  ·  B2B PROFILE")
        )
      ),
      h(
        View,
        { style: { marginTop: 30 } },
        h(
          View,
          { style: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 9 } },
          h(View, { style: { width: 24, height: 2.5, backgroundColor: C.amber } }),
          h(Text, { style: { fontSize: 7.8, fontWeight: 800, letterSpacing: 2, color: "#FDBA74" } }, "BUILD-TO-PRINT INDUSTRIAL STEEL FABRICATION")
        ),
        h(
          Text,
          { style: { fontSize: 31, fontWeight: 900, color: C.white, lineHeight: 1.1, letterSpacing: -0.5 } },
          "Structural Steel, Skids &\nCustom Export Assemblies"
        ),
        h(
          Text,
          { style: { fontSize: 9.6, color: "#CBD5E1", lineHeight: 1.52, marginTop: 10, maxWidth: 485 } },
          "Indian steel fabrication partner for global industrial buyers, EPC contractors, and OEMs — manufacturing structural steel buildings, valve skids, manifold frames, heavy racking, embedded plates, bolted kits, and access platforms with ISPM-15 export crating."
        )
      )
    ),
    // Export hero photo
    h(
      View,
      { style: { height: 278, width: "100%", position: "relative" } },
      h(Image, { src: ASSET("export-valve-skid.jpg"), style: { width: "100%", height: "100%", objectFit: "cover" } }),
      h(
        View,
        {
          style: {
            position: "absolute",
            bottom: 10,
            left: 36,
            backgroundColor: "rgba(11,27,46,0.9)",
            paddingHorizontal: 9,
            paddingVertical: 4,
            borderRadius: 3,
          },
        },
        h(
          Text,
          { style: { fontSize: 6.4, fontWeight: 700, color: C.white, letterSpacing: 0.7 } },
          "HEAVY VALVE-MOUNTING SKID & MANIFOLD FRAME  ·  ISPM-15 EXPORT CRATING"
        )
      )
    ),
    h(
      View,
      { style: { flexDirection: "row", height: 4 } },
      h(View, { style: { width: 120, backgroundColor: C.amber } }),
      h(View, { style: { flex: 1, backgroundColor: C.blue } })
    ),
    h(
      View,
      { style: { flex: 1, paddingHorizontal: 36, paddingTop: 20, paddingBottom: 24, justifyContent: "space-between" } },
      // 3 strictly industrial / export thumbnails
      h(
        View,
        { style: { flexDirection: "row", gap: 10 } },
        ...[
          ["real-shed.jpg", "STEEL BUILDINGS", "Open-Span Industrial Sheds"],
          ["export-texas-crate.jpg", "ISPM-15 CRATING", "Embed Plates & Channels"],
          ["export-dispatch.jpg", "CONTAINER DISPATCH", "Mundra / Nhava Sheva"],
        ].map(([img, tag, cap], i) =>
          h(
            View,
            { key: i, style: { flex: 1, ...s.card } },
            h(Image, { src: ASSET(img), style: { width: "100%", height: 76, objectFit: "cover" } }),
            h(
              View,
              { style: { paddingHorizontal: 7, paddingVertical: 6 } },
              h(Text, { style: { fontSize: 5.8, fontWeight: 800, letterSpacing: 0.9, color: C.amber } }, tag),
              h(Text, { style: { fontSize: 7.4, fontWeight: 800, color: C.navy, marginTop: 1.5 } }, cap)
            )
          )
        )
      ),
      // Verifiable KPI strip
      h(
        View,
        {
          style: {
            flexDirection: "row",
            borderTopWidth: 1,
            borderBottomWidth: 1,
            borderColor: C.line,
            paddingVertical: 13,
          },
        },
        ...[
          ["2003", "ESTABLISHED"],
          ["20+ YRS", "FABRICATION EXPERIENCE"],
          ["MS / SS", "IS-GRADE · 304 / 316"],
          ["GST VERIFIED", "24AFZPP4386C1ZY"],
        ].map(([val, lbl], i) =>
          h(
            View,
            {
              key: i,
              style: {
                flex: 1,
                borderLeftWidth: i === 0 ? 0 : 1,
                borderLeftColor: C.line,
                paddingLeft: i === 0 ? 0 : 14,
              },
            },
            h(Text, { style: { fontSize: 15, fontWeight: 900, color: C.navy } }, val),
            h(Text, { style: { fontSize: 6.1, fontWeight: 700, letterSpacing: 0.8, color: C.muted, marginTop: 2 } }, lbl)
          )
        )
      ),
      h(
        View,
        { style: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" } },
        h(
          View,
          null,
          h(Text, { style: { fontSize: 8, fontWeight: 800, color: C.navy } }, "+91 97129 29748   ·   mjfabworld62@gmail.com   ·   mjfabrication.in"),
          h(Text, { style: { fontSize: 6.8, color: C.muted, marginTop: 2 } }, "Nava Naroda, Ahmedabad, Gujarat 382330, India  ·  Ports: Mundra / Nhava Sheva")
        ),
        h(
          View,
          { style: { alignItems: "flex-end" } },
          h(Text, { style: { fontSize: 6, fontWeight: 800, letterSpacing: 1, color: C.blue } }, "EXPORT FOCUS"),
          h(Text, { style: { fontSize: 7.4, fontWeight: 800, color: C.navy, marginTop: 1 } }, "Gulf · Texas, USA · Europe")
        )
      )
    )
  );

// =========================================================================
// PAGE 2: MANUFACTURING BASE & INTERNATIONAL CREDENTIALS
// =========================================================================
const Page2About = () =>
  h(
    Page,
    { size: "A4", style: s.page },
    h(HeaderBar, { label: "01  /  MANUFACTURING BASE" }),
    h(
      View,
      { style: s.body },
      h(Heading, {
        eyebrow: "01  /  COMPANY PROFILE",
        title: "Reliable Steel Fabrication Partner in Gujarat, India",
        subtitle:
          "Established in 2003 in Ahmedabad's engineering corridor, MJ Fabrication manufactures structural steelwork, heavy industrial frames, storage racking, and build-to-print export components with direct highway access to Mundra and Nhava Sheva seaports.",
      }),
      h(
        View,
        { style: { flexDirection: "row", gap: 14, marginTop: 4 } },
        h(
          View,
          { style: { flex: 1.12 } },
          h(Text, { style: { fontSize: 9.2, fontWeight: 800, color: C.navy, marginBottom: 5 } }, "In-House Welding + Vetted GIDC Processing"),
          h(
            Text,
            { style: { fontSize: 8.1, color: C.body, lineHeight: 1.52, marginBottom: 6 } },
            "Core manufacturing — material cutting, fit-up, MIG / Arc / TIG welding, grinding, surface prep, priming, and dimensional inspection — is executed directly at our Nava Naroda facility. Raw MS and SS stock is sourced from verified Ahmedabad distributors with wall-thickness and weight checks prior to fabrication."
          ),
          h(
            Text,
            { style: { fontSize: 8.1, color: C.body, lineHeight: 1.52, marginBottom: 6 } },
            "For specialized operations including CNC laser cutting, hydraulic press-brake bending, heavy plate rolling, oven powder coating, and hot-dip galvanizing, we coordinate vetted Naroda, Odhav, and Vatva GIDC partner units under one single accountable invoice."
          ),
          h(
            Text,
            { style: { fontSize: 8.1, color: C.body, lineHeight: 1.52 } },
            "We accept Metric (mm) and Imperial (in) drawings in PDF, DWG, DXF, or STEP formats — providing inspection photos prior to ISPM-15 export crating."
          )
        ),
        h(
          View,
          { style: { flex: 0.96, backgroundColor: C.navy, borderRadius: 6, padding: 12 } },
          h(Text, { style: { fontSize: 6.6, fontWeight: 800, letterSpacing: 1.3, color: "#FDBA74", marginBottom: 6 } }, "EXPORT & COMPANY CREDENTIALS"),
          ...[
            ["Entity Name", "MJ Fabrication"],
            ["Established", "2003 (20+ Years)"],
            ["Tax ID (GSTIN)", "24AFZPP4386C1ZY"],
            ["Facility Base", "Ahmedabad, Gujarat, India"],
            ["Nearest Ports", "Mundra · Nhava Sheva"],
            ["Drawing Units", "Metric (mm) & Imperial (in)"],
            ["File Formats", "PDF · DWG · DXF · STEP"],
            ["Direct Phone", "+91 97129 29748"],
            ["RFQ Email", "mjfabworld62@gmail.com"],
          ].map(([k, v], i) =>
            h(
              View,
              {
                key: i,
                style: {
                  flexDirection: "row",
                  justifyContent: "space-between",
                  paddingVertical: 4.2,
                  borderBottomWidth: i < 8 ? 0.6 : 0,
                  borderBottomColor: C.lineDark,
                },
              },
              h(Text, { style: { fontSize: 6.9, color: "#94A3B8" } }, k),
              h(Text, { style: { fontSize: 7.1, color: C.white, fontWeight: 700 } }, v)
            )
          )
        )
      ),
      h(
        View,
        { style: { flexDirection: "row", gap: 12, marginTop: 14 } },
        ...[
          {
            img: "real-welding.jpg",
            badge: "IN-HOUSE FABRICATION",
            title: "Active MIG / Arc / TIG Welding Bay",
            desc: "Structural I-beams, box-section trusses, gusset plates, skids, and bolted sub-assemblies welded to drawing tolerances.",
          },
          {
            img: "real-qc.jpg",
            badge: "QUALITY VERIFICATION",
            title: "Squareness, Gauge & Weld-Bead Inspection",
            desc: "Gusseted base plates, hole centers, flatness, and weld joints verified with steel squares & calipers before coating.",
          },
        ].map((p, i) =>
          h(
            View,
            { key: i, style: { flex: 1, ...s.card } },
            h(Image, { src: ASSET(p.img), style: { width: "100%", height: 158, objectFit: "cover" } }),
            h(
              View,
              { style: { padding: 9 } },
              h(View, { style: s.tagBlue }, h(Text, { style: s.tagBlueText }, p.badge)),
              h(Text, { style: { fontSize: 9.2, fontWeight: 800, color: C.navy, marginTop: 4.5 } }, p.title),
              h(Text, { style: { fontSize: 7.2, color: C.muted, lineHeight: 1.4, marginTop: 2.5 } }, p.desc)
            )
          )
        )
      ),
      h(
        View,
        { style: { marginTop: 14, backgroundColor: C.surface, borderWidth: 1, borderColor: C.line, borderRadius: 6, padding: 12 } },
        h(Text, { style: { fontSize: 7, fontWeight: 800, letterSpacing: 1.3, color: C.navy, marginBottom: 8 } }, "WHY INTERNATIONAL BUYERS SOURCE FROM MJ FABRICATION"),
        h(
          View,
          { style: { flexDirection: "row", gap: 12 } },
          ...[
            ["01", "Direct Cost Advantage", "Competitive Gujarat workshop rates paired with verified IS-standard raw steel sourcing."],
            ["02", "Single-Invoice Execution", "Welding, CNC laser, bending, coating & export packing managed under one clear GST entity."],
            ["03", "Build-to-Print Focus", "Clear tolerance checks, pre-dispatch QC photos, and honest scope confirmation prior to build."],
            ["04", "Port-Ready Packing", "Moisture-protected ISPM-15 timber crates built for sea container or air-freight dispatch."],
          ].map(([n, t, d], i) =>
            h(
              View,
              { key: i, style: { flex: 1 } },
              h(Text, { style: { fontSize: 12.5, fontWeight: 900, color: C.amber } }, n),
              h(Text, { style: { fontSize: 8.1, fontWeight: 800, color: C.navy, marginTop: 2 } }, t),
              h(Text, { style: { fontSize: 6.9, color: C.body, lineHeight: 1.38, marginTop: 2.5 } }, d)
            )
          )
        )
      ),
      h(
        View,
        { style: { marginTop: 13, borderTopWidth: 1, borderBottomWidth: 1, borderColor: C.line, paddingVertical: 10, alignItems: "center" } },
        h(Text, { style: { fontSize: 6.2, fontWeight: 800, letterSpacing: 1.4, color: C.muted, marginBottom: 5 } }, "TARGET INDUSTRIAL SECTORS"),
        h(
          Text,
          { style: { fontSize: 7.7, fontWeight: 700, color: C.navy, textAlign: "center" } },
          "Oil, Gas & Refinery Support   ·   EPC & Structural Contractors   ·   Warehousing & Logistics   ·   Chemical & Power Plants   ·   Heavy Machinery OEMs"
        )
      )
    ),
    h(FooterBar, { num: 2 })
  );

// =========================================================================
// PAGE 3: INDUSTRIAL SCOPE MATRIX & RFQ-TO-SHIP WORKFLOW
// =========================================================================
const B2B_SERVICES = [
  ["01", "Valve Skids & Manifold Frames", "Heavy MS / SS 304 / SS 316, flanges, saddle supports", "Zinc-rich / epoxy / HDG", "Per BOM"],
  ["02", "Structural Steel Buildings", "H-columns, trusses, purlins, wind bracing & roofing", "Primer + industrial enamel", "10–30 days"],
  ["03", "Embedded Plates & Bolted Kits", "Gusseted base plates, anchor plates, slotted C-channels", "Raw, primed, or galvanized", "5–18 days"],
  ["04", "Heavy Warehouse Racking", "ISMC channels, cantilever arms, uprights & cross-bracing", "Industrial enamel / powder coat", "4–14 days"],
  ["05", "Platforms, Stairs & Ladders", "Checkered-plate decks, SHS columns, caged safety ladders", "Anti-rust primer / epoxy / HDG", "7–20 days"],
  ["06", "Custom Skids & Machine Guards", "Pump/motor base frames, safety guards, brackets & frames", "Primed, painted, powder coat", "3–14 days"],
];

const Page3Scope = () =>
  h(
    Page,
    { size: "A4", style: s.page },
    h(HeaderBar, { label: "02  /  SCOPE & WORKFLOW" }),
    h(
      View,
      { style: s.body },
      h(Heading, {
        eyebrow: "02  /  INDUSTRIAL & EXPORT SCOPE",
        title: "Build-to-Print Steelwork, Coatings & Execution Flow",
        subtitle:
          "Clear capability reference for procurement managers, EPC estimators, and OEM engineers evaluating Indian steel fabrication sourcing.",
      }),
      h(
        View,
        { style: { borderTopWidth: 2, borderTopColor: C.navy, marginTop: 4 } },
        h(
          View,
          {
            style: {
              flexDirection: "row",
              backgroundColor: C.surface,
              paddingVertical: 7.5,
              paddingHorizontal: 8,
              borderBottomWidth: 1,
              borderBottomColor: C.line,
            },
          },
          h(Text, { style: { width: 22, fontSize: 6.2, fontWeight: 800, color: C.muted } }, "#"),
          h(Text, { style: { flex: 1.3, fontSize: 6.2, fontWeight: 800, color: C.muted, letterSpacing: 0.7 } }, "ASSEMBLY / SCOPE"),
          h(Text, { style: { flex: 1.45, fontSize: 6.2, fontWeight: 800, color: C.muted, letterSpacing: 0.7 } }, "TYPICAL MATERIAL & SPEC"),
          h(Text, { style: { flex: 1.15, fontSize: 6.2, fontWeight: 800, color: C.muted, letterSpacing: 0.7 } }, "SURFACE FINISH"),
          h(Text, { style: { width: 58, fontSize: 6.2, fontWeight: 800, color: C.muted, letterSpacing: 0.7, textAlign: "right" } }, "LEAD TIME")
        ),
        ...B2B_SERVICES.map(([no, name, mat, fin, time], i) =>
          h(
            View,
            {
              key: no,
              style: {
                flexDirection: "row",
                alignItems: "center",
                paddingVertical: 11,
                paddingHorizontal: 8,
                borderBottomWidth: 1,
                borderBottomColor: C.line,
                backgroundColor: i % 2 === 1 ? "#FAFBFD" : C.white,
              },
            },
            h(Text, { style: { width: 22, fontSize: 8, fontWeight: 900, color: C.amber } }, no),
            h(Text, { style: { flex: 1.3, fontSize: 8.3, fontWeight: 800, color: C.navy, paddingRight: 6 } }, name),
            h(Text, { style: { flex: 1.45, fontSize: 7.4, color: C.body, lineHeight: 1.34, paddingRight: 6 } }, mat),
            h(Text, { style: { flex: 1.15, fontSize: 7.4, color: C.body, lineHeight: 1.34, paddingRight: 4 } }, fin),
            h(Text, { style: { width: 58, fontSize: 7.4, fontWeight: 800, color: C.blue, textAlign: "right" } }, time)
          )
        )
      ),
      h(
        View,
        { style: { marginTop: 22 } },
        h(View, { style: s.eyebrowRow }, h(View, { style: s.eyebrowBar }), h(Text, { style: s.eyebrow }, "INTERNATIONAL ORDER PROCESS")),
        h(Text, { style: { fontSize: 13.5, fontWeight: 900, color: C.navy, marginBottom: 9 } }, "4-Step RFQ to Export Dispatch Pipeline"),
        h(
          View,
          { style: { flexDirection: "row", gap: 9 } },
          ...[
            ["STEP 01", "Submit RFQ & Drawings", "Email PDF, DWG, DXF, or STEP drawings with grade, thickness, quantity & destination port."],
            ["STEP 02", "Scope Review & Quote", "We confirm practical fabrication specs, finish options, packing & unit pricing promptly."],
            ["STEP 03", "Fabricate & Coat", "In-house welding & assembly plus vetted GIDC CNC laser cutting, bending, or galvanizing."],
            ["STEP 04", "QC Photos & Ship", "Dimensional check photos shared prior to moisture-protected ISPM-15 export crating."],
          ].map(([st, t, d], i) =>
            h(
              View,
              {
                key: i,
                style: {
                  flex: 1,
                  backgroundColor: i === 3 ? C.navy : C.surface,
                  borderWidth: 1,
                  borderColor: i === 3 ? C.navy : C.line,
                  borderRadius: 6,
                  padding: 11,
                },
              },
              h(
                View,
                {
                  style: {
                    backgroundColor: i === 3 ? C.amber : C.blue,
                    alignSelf: "flex-start",
                    paddingHorizontal: 5.5,
                    paddingVertical: 2,
                    borderRadius: 2.5,
                    marginBottom: 5,
                  },
                },
                h(Text, { style: { fontSize: 5.8, fontWeight: 900, color: C.white, letterSpacing: 0.7 } }, st)
              ),
              h(Text, { style: { fontSize: 8.4, fontWeight: 800, color: i === 3 ? C.white : C.navy } }, t),
              h(Text, { style: { fontSize: 6.9, color: i === 3 ? "#CBD5E1" : C.body, lineHeight: 1.4, marginTop: 3 } }, d)
            )
          )
        )
      ),
      h(
        View,
        { style: { marginTop: 20, backgroundColor: C.navy, borderRadius: 6, padding: 14 } },
        h(
          View,
          { style: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 9 } },
          h(Text, { style: { fontSize: 7.2, fontWeight: 800, letterSpacing: 1.4, color: "#FDBA74" } }, "MATERIALS, PROCESSES & CORROSION PROTECTION"),
          h(Text, { style: { fontSize: 6.4, color: "#94A3B8" } }, "In-House + Vetted GIDC Partner Network")
        ),
        h(
          View,
          { style: { flexDirection: "row", gap: 10 } },
          ...[
            ["STRUCTURAL STEEL", "IS-grade MS H-beams, I-beams, ISMC channels, SHS/RHS box pipes, angles & heavy plates."],
            ["STAINLESS STEEL", "SS 202 / 304 / 316 sheet, pipe & plate fabrications matched to buyer chemical/coastal specs."],
            ["WELDING & FORMING", "MIG, Arc & TIG welding · CNC laser cutting · hydraulic press-brake bending & plate rolling."],
            ["PROTECTIVE COATINGS", "Zinc-rich & industrial epoxy primer · oven powder coating · hot-dip galvanizing (HDG)."],
          ].map(([t, d], i) =>
            h(
              View,
              { key: i, style: { flex: 1, borderLeftWidth: 2, borderLeftColor: i % 2 === 0 ? C.amber : "#3B82F6", paddingLeft: 8 } },
              h(Text, { style: { fontSize: 6.4, fontWeight: 800, letterSpacing: 0.7, color: C.white } }, t),
              h(Text, { style: { fontSize: 6.8, color: "#CBD5E1", lineHeight: 1.4, marginTop: 3 } }, d)
            )
          )
        )
      ),
      h(
        View,
        {
          style: {
            marginTop: 15,
            backgroundColor: C.blueTint,
            borderLeftWidth: 3.5,
            borderLeftColor: C.blue,
            borderRadius: 4,
            padding: 10,
          },
        },
        h(Text, { style: { fontSize: 7.1, fontWeight: 800, color: C.blue, marginBottom: 2 } }, "COMPLIANCE & TRANSPARENCY"),
        h(
          Text,
          { style: { fontSize: 7.4, color: C.navy, lineHeight: 1.42 } },
          "All fabrication is performed in Ahmedabad, India against buyer-approved shop drawings. No overseas local office or US PE stamp is claimed — final local engineering stamps and on-site installation remain with the buyer's licensed engineer and contractor."
        )
      )
    ),
    h(FooterBar, { num: 3 })
  );

// =========================================================================
// PAGE 4: HEAVY STRUCTURAL, RACKING & ACCESS SYSTEMS
// =========================================================================
const Page4Industrial = () =>
  h(
    Page,
    { size: "A4", style: s.page },
    h(HeaderBar, { label: "03  /  INDUSTRIAL & STRUCTURAL SHOWCASE" }),
    h(
      View,
      { style: s.body },
      h(Heading, {
        eyebrow: "03  /  HEAVY STRUCTURAL CAPABILITY",
        title: "Steel Buildings, Warehouse Racking & Industrial Access",
        subtitle:
          "Representative industrial-scale fabrication suited for manufacturing plants, logistics depots, EPC yards, and flat-pack modular supply.",
      }),
      // Featured 01: Open-Span Structural Steel Building
      h(
        View,
        { style: { ...s.card, marginBottom: 11 } },
        h(
          View,
          { style: { position: "relative", height: 184 } },
          h(Image, { src: ASSET("real-shed.jpg"), style: { width: "100%", height: "100%", objectFit: "cover" } }),
          h(View, { style: { position: "absolute", bottom: 9, left: 12, ...s.tagAmber } }, h(Text, { style: s.tagAmberText }, "01  ·  STRUCTURAL STEEL BUILDINGS"))
        ),
        h(
          View,
          { style: { padding: 10.5 } },
          h(Text, { style: { fontSize: 11.4, fontWeight: 900, color: C.navy } }, "Open-Span Industrial Steel Truss Shed & Depot Framing"),
          h(
            Text,
            { style: { fontSize: 7.4, color: C.body, lineHeight: 1.42, marginTop: 2.5 } },
            "Clear-span steel truss structure with wide-flange columns bolted to concrete pedestals, diagonal rod wind bracing, Z-purlins, corrugated roofing sheets, and rainwater downspouts — suitable for factory bays, warehouses, and bolted kit exports."
          ),
          h(
            View,
            { style: { flexDirection: "row", gap: 10, marginTop: 7, paddingTop: 6.5, borderTopWidth: 0.8, borderTopColor: C.line } },
            h(SpecCell, { label: "FRAME TYPE", value: "MS Truss · H-Columns" }),
            h(SpecCell, { label: "CONNECTIONS", value: "Welded / Bolted Base" }),
            h(SpecCell, { label: "COATING", value: "Zinc / Epoxy / Enamel" }),
            h(SpecCell, { label: "SUPPLY MODE", value: "Turnkey or Bolted Kit" })
          )
        )
      ),
      // 02: Heavy Warehouse Cantilever Racks
      h(
        View,
        { style: { ...s.card, flexDirection: "row", marginBottom: 11 } },
        h(Image, { src: ASSET("real-racks.jpg"), style: { width: 242, height: 158, objectFit: "cover" } }),
        h(
          View,
          { style: { flex: 1, padding: 11, justifyContent: "space-between" } },
          h(
            View,
            null,
            h(View, { style: s.tagBlue }, h(Text, { style: s.tagBlueText }, "02  ·  HEAVY STORAGE SYSTEMS")),
            h(Text, { style: { fontSize: 10.4, fontWeight: 900, color: C.navy, marginTop: 4 } }, "Cantilever Pipe, Bar & Steel Stock Racks"),
            h(
              Text,
              { style: { fontSize: 7.2, color: C.body, lineHeight: 1.4, marginTop: 2.5, marginBottom: 4 } },
              "Double-sided bolted industrial racks engineered for round MS pipes, SHS/RHS box bundles, and structural steel stock inside forklift-operated warehouses."
            ),
            h(Bullet, { text: "ISMC upright columns, heavy cantilever arms & cross-bracing", size: 6.8 }),
            h(Bullet, { text: "Floor-bolted base plates for safe daily dynamic loading", size: 6.8 })
          ),
          h(
            View,
            { style: { flexDirection: "row", gap: 8, marginTop: 5, paddingTop: 5, borderTopWidth: 0.8, borderTopColor: C.line } },
            h(SpecCell, { label: "STRUCTURE", value: "ISMC Channel & Plate" }),
            h(SpecCell, { label: "FINISH", value: "Enamel / Powder Coat" }),
            h(SpecCell, { label: "LEAD TIME", value: "4–14 Days" })
          )
        )
      ),
      // 03: External Industrial Egress Staircase
      h(
        View,
        { style: { ...s.card, flexDirection: "row" } },
        h(
          View,
          { style: { flex: 1, padding: 11, justifyContent: "space-between" } },
          h(
            View,
            null,
            h(View, { style: s.tagBlue }, h(Text, { style: s.tagBlueText }, "03  ·  INDUSTRIAL ACCESS & EGRESS")),
            h(Text, { style: { fontSize: 10.4, fontWeight: 900, color: C.navy, marginTop: 4 } }, "External MS Multi-Flight Fire-Exit Staircase"),
            h(
              Text,
              { style: { fontSize: 7.2, color: C.body, lineHeight: 1.4, marginTop: 2.5, marginBottom: 4 } },
              "Self-supporting dog-leg access staircase built on vertical SHS steel columns with gusseted anchor base plates, ISMC channel stringers, and continuous safety handrails."
            ),
            h(Bullet, { text: "Grounded steel columns bolted onto concrete footing pedestals", size: 6.8 }),
            h(Bullet, { text: "Anti-slip checkered-plate steps & weather-sealed coating", size: 6.8 })
          ),
          h(
            View,
            { style: { flexDirection: "row", gap: 8, marginTop: 5, paddingTop: 5, borderTopWidth: 0.8, borderTopColor: C.line } },
            h(SpecCell, { label: "BEST FOR", value: "Plants & Warehouses" }),
            h(SpecCell, { label: "MATERIAL", value: "SHS Columns + ISMC" }),
            h(SpecCell, { label: "LEAD TIME", value: "7–18 Days" })
          )
        ),
        h(Image, { src: ASSET("real-staircase.jpg"), style: { width: 242, height: 158, objectFit: "cover" } })
      )
    ),
    h(FooterBar, { num: 4 })
  );

// =========================================================================
// PAGE 5: GLOBAL EXPORT FOCUS — GULF, TEXAS & PROCESS PLANTS
// =========================================================================
const Page5Export = () =>
  h(
    Page,
    { size: "A4", style: s.page },
    h(HeaderBar, { label: "04  /  GULF, TEXAS & EXPORT FOCUS" }),
    h(
      View,
      { style: s.body },
      h(Heading, {
        eyebrow: "04  /  INTERNATIONAL EXPORT CAPABILITIES",
        title: "Build-to-Print Assemblies for Gulf, Texas & Global Buyers",
        subtitle:
          "Manufactured in Ahmedabad, India strictly against buyer drawings, material grades, and BOM tolerances — finished and crated for international sea or air dispatch.",
      }),
      h(
        View,
        {
          style: {
            backgroundColor: C.blueTint,
            borderLeftWidth: 3.5,
            borderLeftColor: C.blue,
            borderRadius: 4,
            paddingHorizontal: 10,
            paddingVertical: 6.5,
            marginBottom: 10,
          },
        },
        h(
          Text,
          { style: { fontSize: 7.1, color: C.navy, lineHeight: 1.36 } },
          "Scope Note: Assemblies below represent MJ Fabrication's build-to-print export capabilities and typical industrial scopes quoted against client-supplied drawings and material specifications."
        )
      ),
      // 04: Gulf Valve Skids & Manifold Frames (REALISTIC PHOTO)
      h(
        View,
        { style: { ...s.card, flexDirection: "row", marginBottom: 9, borderColor: C.amber, borderWidth: 1.1 } },
        h(Image, { src: ASSET("export-valve-skid.jpg"), style: { width: 226, height: 148, objectFit: "cover" } }),
        h(
          View,
          { style: { flex: 1, padding: 10, justifyContent: "space-between" } },
          h(
            View,
            null,
            h(View, { style: s.tagAmber }, h(Text, { style: s.tagAmberText }, "EXPORT FOCUS  ·  GULF · OIL, GAS & REFINERY")),
            h(Text, { style: { fontSize: 10, fontWeight: 900, color: C.navy, marginTop: 3.5 } }, "Valve-Mounting Skids & Manifold Frames"),
            h(
              Text,
              { style: { fontSize: 6.8, color: C.body, lineHeight: 1.36, marginTop: 2, marginBottom: 3.5 } },
              "Epoxy-primed I-beam skid bases with welded lifting lugs, bolted-flange pipe spools, and valve saddle supports staged beside ISPM-15 export crates."
            ),
            h(Bullet, { text: "Valve-mounting skids, spool supports & pipe-rack frames", size: 6.6, color: C.amber, gap: 1.6 }),
            h(Bullet, { text: "Zinc-rich / epoxy primer or hot-dip galvanized finish", size: 6.6, color: C.amber, gap: 1.6 })
          ),
          h(
            View,
            { style: { flexDirection: "row", gap: 8, marginTop: 4, paddingTop: 4, borderTopWidth: 0.8, borderTopColor: C.line } },
            h(SpecCell, { label: "MARKETS", value: "UAE · Saudi · Oman · Qatar" }),
            h(SpecCell, { label: "MATERIALS", value: "MS / SS 304 / 316" }),
            h(SpecCell, { label: "PACKING", value: "ISPM-15 Crate" })
          )
        )
      ),
      // 05: Texas USA ISPM-15 Crated Embed Plates, Base Plates & Channels (REALISTIC PHOTO)
      h(
        View,
        { style: { ...s.card, flexDirection: "row", marginBottom: 9, borderColor: C.blue, borderWidth: 1.1 } },
        h(
          View,
          { style: { flex: 1, padding: 10, justifyContent: "space-between" } },
          h(
            View,
            null,
            h(View, { style: s.tagBlue }, h(Text, { style: s.tagBlueText }, "EXPORT FOCUS  ·  TEXAS, USA & NORTH AMERICA")),
            h(Text, { style: { fontSize: 10, fontWeight: 900, color: C.navy, marginTop: 3.5 } }, "Embed Plates, Base Plates & Slotted Channels"),
            h(
              Text,
              { style: { fontSize: 6.8, color: C.body, lineHeight: 1.36, marginTop: 2, marginBottom: 3.5 } },
              "Build-to-print flat-pack steel kits steel-strapped with timber dunnage & VCI anti-corrosion film inside stamped ISPM-15 crates for sea freight."
            ),
            h(Bullet, { text: "Gusseted anchor / embed plates & galvanized brackets (in/mm)", size: 6.6, gap: 1.6 }),
            h(Bullet, { text: "No US PE stamp claimed — final local stamps stay with buyer", size: 6.6, gap: 1.6 })
          ),
          h(
            View,
            { style: { flexDirection: "row", gap: 8, marginTop: 4, paddingTop: 4, borderTopWidth: 0.8, borderTopColor: C.line } },
            h(SpecCell, { label: "MARKETS", value: "Houston · DFW · USA" }),
            h(SpecCell, { label: "UNITS", value: "in & mm Drawings" }),
            h(SpecCell, { label: "PORTS", value: "Mundra / JNPT" })
          )
        ),
        h(Image, { src: ASSET("export-texas-crate.jpg"), style: { width: 226, height: 148, objectFit: "cover" } })
      ),
      // 06: Process Plant Maintenance Platforms & Caged Ladders (REALISTIC PHOTO)
      h(
        View,
        { style: { ...s.card, flexDirection: "row", marginBottom: 9 } },
        h(Image, { src: ASSET("export-platform-ladder.jpg"), style: { width: 226, height: 148, objectFit: "cover" } }),
        h(
          View,
          { style: { flex: 1, padding: 10, justifyContent: "space-between" } },
          h(
            View,
            null,
            h(View, { style: s.tagBlue }, h(Text, { style: s.tagBlueText }, "INDUSTRIAL SECTOR  ·  CHEMICAL, POWER & OEM")),
            h(Text, { style: { fontSize: 10, fontWeight: 900, color: C.navy, marginTop: 3.5 } }, "Plant Platforms & Caged Safety Ladders"),
            h(
              Text,
              { style: { fontSize: 6.8, color: C.body, lineHeight: 1.36, marginTop: 2, marginBottom: 3.5 } },
              "Grounded SHS-column mezzanine walkways with gusseted anchor base plates, checkered-plate decking, safety toe-boards, guardrails & caged vertical ladders."
            ),
            h(Bullet, { text: "Mezzanine catwalks, yellow toe-boards & continuous pipe rails", size: 6.6, gap: 1.6 }),
            h(Bullet, { text: "Bolted knock-down sections ready for export crating", size: 6.6, gap: 1.6 })
          ),
          h(
            View,
            { style: { flexDirection: "row", gap: 8, marginTop: 4, paddingTop: 4, borderTopWidth: 0.8, borderTopColor: C.line } },
            h(SpecCell, { label: "MATERIALS", value: "MS / SS 304 / Checkered" }),
            h(SpecCell, { label: "ORDER TYPE", value: "Prototype / Batch" }),
            h(SpecCell, { label: "TURNAROUND", value: "Per BOM" })
          )
        )
      ),
      // 07: Export Dispatch & Container Loading (REALISTIC PHOTO)
      h(
        View,
        { style: { ...s.card, flexDirection: "row" } },
        h(
          View,
          { style: { flex: 1, padding: 10, justifyContent: "space-between" } },
          h(
            View,
            null,
            h(View, { style: s.tagAmber }, h(Text, { style: s.tagAmberText }, "DISPATCH & LOGISTICS  ·  EXPORT READY")),
            h(Text, { style: { fontSize: 10, fontWeight: 900, color: C.navy, marginTop: 3.5 } }, "Skid Base Frames & Container Loading"),
            h(
              Text,
              { style: { fontSize: 6.8, color: C.body, lineHeight: 1.36, marginTop: 2, marginBottom: 3.5 } },
              "Heavy welded I-beam equipment bases and heat-treated, steel-strapped wooden export crates loaded by forklift directly into 20ft / 40ft ocean containers."
            ),
            h(Bullet, { text: "Pre-dispatch caliper QC photos shared before sealing crates", size: 6.6, color: C.amber, gap: 1.6 }),
            h(Bullet, { text: "Direct highway freight to Mundra & Nhava Sheva seaports", size: 6.6, color: C.amber, gap: 1.6 })
          ),
          h(
            View,
            { style: { flexDirection: "row", gap: 8, marginTop: 4, paddingTop: 4, borderTopWidth: 0.8, borderTopColor: C.line } },
            h(SpecCell, { label: "CONTAINERS", value: "20ft / 40ft / Flat Rack" }),
            h(SpecCell, { label: "CRATING", value: "Heat-Treated ISPM-15" }),
            h(SpecCell, { label: "ORIGIN", value: "Ahmedabad, India" })
          )
        ),
        h(Image, { src: ASSET("export-dispatch.jpg"), style: { width: 226, height: 148, objectFit: "cover" } })
      )
    ),
    h(FooterBar, { num: 5 })
  );

// =========================================================================
// PAGE 6: INTERNATIONAL CONTACT, TRUST & RFQ CHECKLIST
// =========================================================================
const InfoRow = ({ label, value, href }) =>
  h(
    View,
    { style: { marginBottom: 11 } },
    h(Text, { style: { fontSize: 6.4, fontWeight: 800, letterSpacing: 1.3, color: "#FDBA74" } }, label),
    href
      ? h(
          Link,
          { src: href, style: { textDecoration: "none", marginTop: 2 } },
          h(Text, { style: { fontSize: 11.2, fontWeight: 800, color: C.white } }, value)
        )
      : h(Text, { style: { fontSize: 9.4, fontWeight: 600, color: "#E2E8F0", lineHeight: 1.44, marginTop: 2 } }, value)
  );

const Page6Contact = () =>
  h(
    Page,
    { size: "A4", style: s.darkPage },
    h(View, { style: { height: 6, backgroundColor: C.amber } }),
    h(
      View,
      {
        style: {
          flex: 1,
          paddingHorizontal: 40,
          paddingTop: 46,
          paddingBottom: 30,
          justifyContent: "space-between",
        },
      },
      h(
        View,
        null,
        h(
          View,
          { style: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 10 } },
          h(View, { style: { width: 22, height: 3, backgroundColor: C.amber } }),
          h(Text, { style: { fontSize: 7.6, fontWeight: 800, letterSpacing: 2, color: "#FDBA74" } }, "GLOBAL RFQ & INQUIRIES")
        ),
        h(Text, { style: { fontSize: 31, fontWeight: 900, color: C.white, lineHeight: 1.12 } }, "Request a Build-to-Print\nExport Fabrication Quote"),
        h(
          Text,
          { style: { fontSize: 9.6, color: "#CBD5E1", lineHeight: 1.54, marginTop: 11, maxWidth: 460 } },
          "Send your PDF, DWG, DXF, or STEP drawings directly to our Ahmedabad export desk. We review material grades, tolerances, surface coatings, and export packing requirements before issuing a clear quote."
        ),
        h(View, { style: { height: 1, backgroundColor: C.lineDark, marginVertical: 24 } }),
        h(
          View,
          { style: { flexDirection: "row", gap: 26 } },
          h(
            View,
            { style: { flex: 1.2 } },
            h(InfoRow, { label: "DIRECT PHONE & WHATSAPP", value: "+91 97129 29748", href: "tel:+919712929748" }),
            h(InfoRow, { label: "EXPORT & RFQ EMAIL", value: "mjfabworld62@gmail.com", href: "mailto:mjfabworld62@gmail.com" }),
            h(InfoRow, { label: "WEBSITE", value: "https://mjfabrication.in", href: "https://mjfabrication.in/" }),
            h(InfoRow, {
              label: "MANUFACTURING BASE (INDIA)",
              value:
                "31, Maheshwari Park Society, Amarpark RCC Road,\nVasant Vihar 2, Nava Naroda,\nAhmedabad, Gujarat 382330, India",
            }),
            h(
              View,
              { style: { flexDirection: "row", gap: 24, marginTop: 2 } },
              h(
                View,
                null,
                h(Text, { style: { fontSize: 6.4, fontWeight: 800, letterSpacing: 1.3, color: "#FDBA74" } }, "TAX ID (GSTIN)"),
                h(Text, { style: { fontSize: 9, fontWeight: 800, color: C.white, marginTop: 2 } }, "24AFZPP4386C1ZY")
              ),
              h(
                View,
                null,
                h(Text, { style: { fontSize: 6.4, fontWeight: 800, letterSpacing: 1.3, color: "#FDBA74" } }, "HOURS (IST)"),
                h(Text, { style: { fontSize: 8.8, fontWeight: 700, color: C.white, marginTop: 2 } }, "Mon – Sun · 9 AM – 7 PM")
              )
            )
          ),
          h(
            View,
            { style: { flex: 1 } },
            h(
              View,
              { style: { flexDirection: "row", gap: 11 } },
              h(
                View,
                { style: { flex: 1, backgroundColor: C.white, borderRadius: 6, padding: 9, alignItems: "center" } },
                h(Image, { src: ASSET("qr-whatsapp.png"), style: { width: 88, height: 88 } }),
                h(Text, { style: { fontSize: 7, fontWeight: 900, color: C.navy, marginTop: 5 } }, "WHATSAPP RFQ"),
                h(Text, { style: { fontSize: 5.8, color: C.muted, marginTop: 1 } }, "Direct workshop chat")
              ),
              h(
                View,
                { style: { flex: 1, backgroundColor: C.white, borderRadius: 6, padding: 9, alignItems: "center" } },
                h(Image, { src: ASSET("qr-google-maps.png"), style: { width: 88, height: 88 } }),
                h(Text, { style: { fontSize: 7, fontWeight: 900, color: C.navy, marginTop: 5 } }, "GOOGLE MAPS"),
                h(Text, { style: { fontSize: 5.8, color: C.muted, marginTop: 1 } }, "Verify location & reviews")
              )
            ),
            h(
              View,
              {
                style: {
                  marginTop: 14,
                  backgroundColor: C.navyMid,
                  borderWidth: 1,
                  borderColor: C.lineDark,
                  borderLeftWidth: 3,
                  borderLeftColor: "#3B82F6",
                  borderRadius: 5,
                  padding: 11,
                },
              },
              h(Text, { style: { fontSize: 6.2, fontWeight: 800, letterSpacing: 1.1, color: "#93C5FD" } }, "VERIFIED BUSINESS PROFILES"),
              h(Text, { style: { fontSize: 9, fontWeight: 900, color: C.white, marginTop: 2 } }, "4.7 / 5.0 Justdial Rating"),
              h(
                Text,
                { style: { fontSize: 6.9, color: "#CBD5E1", lineHeight: 1.38, marginTop: 2 } },
                "Listed on Google Business Profile, Justdial & IndiaMART. Scan Maps QR above for live customer reviews."
              )
            )
          )
        ),
        // International RFQ Checklist
        h(
          View,
          {
            style: {
              marginTop: 24,
              backgroundColor: C.navyMid,
              borderWidth: 1,
              borderColor: C.lineDark,
              borderRadius: 7,
              padding: 14,
            },
          },
          h(Text, { style: { fontSize: 7, fontWeight: 800, letterSpacing: 1.4, color: "#FDBA74", marginBottom: 8 } }, "INTERNATIONAL RFQ CHECKLIST (FOR FASTEST QUOTING)"),
          h(
            View,
            { style: { flexDirection: "row", gap: 12 } },
            ...[
              ["01", "Drawing Package", "PDF, DWG, DXF, or STEP files with mm or inch dimensions."],
              ["02", "Material & Grade", "MS structural grade, SS 304 / 316, thickness & BOM list."],
              ["03", "Finish & Quantity", "Zinc/epoxy primer, powder coat, or hot-dip galvanizing."],
              ["04", "Port & Schedule", "Destination port (e.g., Jebel Ali, Houston) & target date."],
            ].map(([n, t, d], i) =>
              h(
                View,
                { key: i, style: { flex: 1 } },
                h(Text, { style: { fontSize: 12, fontWeight: 900, color: C.amber } }, n),
                h(Text, { style: { fontSize: 7.8, fontWeight: 800, color: C.white, marginTop: 2 } }, t),
                h(Text, { style: { fontSize: 6.7, color: "#CBD5E1", lineHeight: 1.38, marginTop: 2 } }, d)
              )
            )
          )
        ),
        h(
          View,
          { style: { marginTop: 18, borderTopWidth: 1, borderBottomWidth: 1, borderColor: C.lineDark, paddingVertical: 11 } },
          h(Text, { style: { fontSize: 6.2, fontWeight: 800, letterSpacing: 1.4, color: "#93C5FD", marginBottom: 3 } }, "EXPORT CORRIDORS & SEAPORT DISPATCH"),
          h(
            Text,
            { style: { fontSize: 7.8, color: "#CBD5E1", lineHeight: 1.5 } },
            "Gulf (UAE · Saudi Arabia · Oman · Qatar)  ·  USA (Houston · Dallas–Fort Worth)  ·  Europe  ·  Pan-India\nManufacturing Base: Ahmedabad, India  ·  ISPM-15 Packing  ·  Ports: Mundra / Nhava Sheva"
          )
        )
      ),
      h(
        View,
        { style: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" } },
        h(
          View,
          { style: { flexDirection: "row", alignItems: "center", gap: 10 } },
          h(
            View,
            { style: { backgroundColor: C.white, paddingHorizontal: 8, paddingVertical: 4.5, borderRadius: 4 } },
            h(Image, { src: ASSET("mj-logo.png"), style: { width: 38, height: 13, objectFit: "contain" } })
          ),
          h(
            View,
            null,
            h(Text, { style: { fontSize: 9.2, fontWeight: 900, letterSpacing: 1.5, color: C.white } }, "MJ FABRICATION"),
            h(Text, { style: { fontSize: 6.6, color: "#94A3B8", marginTop: 1 } }, "Industrial & Structural Steel Fabrication · Est. 2003")
          )
        ),
        h(
          View,
          { style: { alignItems: "flex-end" } },
          h(Text, { style: { fontSize: 6.5, color: "#94A3B8" } }, "© 2027 MJ Fabrication, Ahmedabad, Gujarat, India"),
          h(Text, { style: { fontSize: 7.2, fontWeight: 800, color: "#CBD5E1", marginTop: 2 } }, "06 / 06")
        )
      )
    )
  );

const Brochure = () =>
  h(
    Document,
    {
      title: "MJ Fabrication — International B2B Steel Fabrication Profile",
      author: "MJ Fabrication, Ahmedabad, India",
      subject: "Structural Steel, Valve Skids, Racking, Embed Plates & Export Fabrication",
    },
    h(Page1Cover),
    h(Page2About),
    h(Page3Scope),
    h(Page4Industrial),
    h(Page5Export),
    h(Page6Contact)
  );

const outFile = path.join(__dirname, "MJ-Fabrication-Industrial-Brochure.pdf");
await renderToFile(h(Brochure), outFile);
console.log("Generated 6-page international B2B PDF:", outFile);
