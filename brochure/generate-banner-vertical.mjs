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

const { Document, Page, View, Text, Image, Font, StyleSheet, renderToFile } = ReactPDF;
const h = React.createElement;

const FONT_DIR = "/usr/share/fonts/truetype/lato";
Font.register({
  family: "Lato",
  fonts: [
    { src: `${FONT_DIR}/Lato-Regular.ttf`, fontWeight: 400 },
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
  navyMid: "#132842",
  blue: "#1558B0",
  amber: "#D96218",
  amberSoft: "#FDBA74",
  lineDark: "#233C5B",
  white: "#FFFFFF",
  slateLight: "#CBD5E1",
  slateMuted: "#94A3B8",
};

const s = StyleSheet.create({
  page: {
    fontFamily: "Lato",
    backgroundColor: C.navy,
    color: C.white,
    width: 540,
    height: 960,
    position: "relative",
  },
  photoCard: {
    borderRadius: 6,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#284467",
    position: "relative",
    backgroundColor: C.navyMid,
  },
  photoCap: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: "rgba(11,27,46,0.86)",
    paddingHorizontal: 8,
    paddingVertical: 4.5,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
});

const Pill = ({ label, accent = false }) =>
  h(
    View,
    {
      style: {
        backgroundColor: accent ? "rgba(217,98,24,0.22)" : "rgba(255,255,255,0.06)",
        borderWidth: 0.8,
        borderColor: accent ? C.amber : "#2B4668",
        borderRadius: 4,
        paddingHorizontal: 8,
        paddingVertical: 4,
      },
    },
    h(
      Text,
      {
        style: {
          fontSize: 7.4,
          fontWeight: 800,
          letterSpacing: 0.7,
          color: accent ? C.amberSoft : "#E2E8F0",
        },
      },
      label
    )
  );

const VerticalBanner = () =>
  h(
    Document,
    {
      title: "MJ Fabrication — Vertical 9:16 Industrial & Export Banner",
      author: "MJ Fabrication, Ahmedabad, India",
      subject: "Vertical Mobile / Standee Banner for Industrial & Export Steel Fabrication",
    },
    h(
      Page,
      { size: [540, 960], style: s.page },
      // Top accent strip
      h(
        View,
        { style: { flexDirection: "row", height: 6, width: "100%" } },
        h(View, { style: { width: 170, backgroundColor: C.amber } }),
        h(View, { style: { flex: 1, backgroundColor: C.blue } })
      ),
      // Main body
      h(
        View,
        {
          style: {
            flex: 1,
            paddingHorizontal: 28,
            paddingTop: 22,
            paddingBottom: 16,
            justifyContent: "space-between",
          },
        },
        // 1. Header Lockup
        h(
          View,
          { style: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" } },
          h(
            View,
            { style: { flexDirection: "row", alignItems: "center", gap: 10 } },
            h(
              View,
              { style: { backgroundColor: C.white, paddingHorizontal: 8, paddingVertical: 5, borderRadius: 4 } },
              h(Image, { src: ASSET("mj-logo.png"), style: { width: 44, height: 15, objectFit: "contain" } })
            ),
            h(
              View,
              null,
              h(Text, { style: { fontSize: 13.5, fontWeight: 900, letterSpacing: 1.8, color: C.white } }, "MJ FABRICATION"),
              h(Text, { style: { fontSize: 6.8, color: C.slateMuted, letterSpacing: 1.2, marginTop: 1.5 } }, "AHMEDABAD, INDIA  ·  EST. 2003")
            )
          ),
          h(
            View,
            {
              style: {
                borderWidth: 1,
                borderColor: "#2C4669",
                backgroundColor: C.navyMid,
                paddingHorizontal: 7.5,
                paddingVertical: 4,
                borderRadius: 3,
              },
            },
            h(Text, { style: { fontSize: 6.2, fontWeight: 800, letterSpacing: 0.9, color: "#93C5FD" } }, "GST VERIFIED")
          )
        ),
        // 2. Headline Block
        h(
          View,
          { style: { marginTop: 6 } },
          h(
            View,
            { style: { flexDirection: "row", alignItems: "center", gap: 7, marginBottom: 7 } },
            h(View, { style: { width: 20, height: 2.5, backgroundColor: C.amber } }),
            h(
              Text,
              { style: { fontSize: 7.8, fontWeight: 800, letterSpacing: 1.8, color: C.amberSoft } },
              "BUILD-TO-PRINT INDUSTRIAL & EXPORT STEEL"
            )
          ),
          h(
            Text,
            { style: { fontSize: 29, fontWeight: 900, color: C.white, lineHeight: 1.09, letterSpacing: -0.5 } },
            "Structural Steel,\nValve Skids & Export\nReady Assemblies"
          ),
          h(
            Text,
            { style: { fontSize: 9.6, color: C.slateLight, lineHeight: 1.46, marginTop: 8 } },
            "Heavy steel buildings, refinery valve-mounting skids, manifold frames, warehouse racking, embed plates, platforms & bolted kits — ISPM-15 crated for global dispatch."
          )
        ),
        // 3. Documentary Export Photo Collage
        h(
          View,
          { style: { gap: 8 } },
          // Hero photo: Gulf Valve Skid
          h(
            View,
            { style: { ...s.photoCard, height: 178 } },
            h(Image, { src: ASSET("export-valve-skid.jpg"), style: { width: "100%", height: "100%", objectFit: "cover" } }),
            h(
              View,
              { style: s.photoCap },
              h(Text, { style: { fontSize: 8.2, fontWeight: 900, color: C.white } }, "Valve-Mounting Skids & Manifolds"),
              h(Text, { style: { fontSize: 6.5, fontWeight: 800, color: C.amberSoft, letterSpacing: 0.9 } }, "GULF · OIL & GAS")
            )
          ),
          // Dual middle photos
          h(
            View,
            { style: { flexDirection: "row", gap: 8 } },
            h(
              View,
              { style: { flex: 1, ...s.photoCard, height: 118 } },
              h(Image, { src: ASSET("export-texas-crate.jpg"), style: { width: "100%", height: "100%", objectFit: "cover" } }),
              h(
                View,
                { style: s.photoCap },
                h(Text, { style: { fontSize: 7.2, fontWeight: 900, color: C.white } }, "Embed Plates"),
                h(Text, { style: { fontSize: 5.8, fontWeight: 800, color: C.amberSoft } }, "TEXAS / USA")
              )
            ),
            h(
              View,
              { style: { flex: 1, ...s.photoCard, height: 118 } },
              h(Image, { src: ASSET("export-platform-ladder.jpg"), style: { width: "100%", height: "100%", objectFit: "cover" } }),
              h(
                View,
                { style: s.photoCap },
                h(Text, { style: { fontSize: 7.2, fontWeight: 900, color: C.white } }, "Platforms & Ladders"),
                h(Text, { style: { fontSize: 5.8, fontWeight: 800, color: C.amberSoft } }, "INDUSTRIAL")
              )
            )
          ),
          // Bottom wide container loading strip
          h(
            View,
            { style: { ...s.photoCard, height: 132 } },
            h(Image, { src: ASSET("export-dispatch.jpg"), style: { width: "100%", height: "100%", objectFit: "cover" } }),
            h(
              View,
              { style: s.photoCap },
              h(Text, { style: { fontSize: 7.8, fontWeight: 900, color: C.white } }, "Skid Base Frames & Container Loading"),
              h(Text, { style: { fontSize: 6.2, fontWeight: 800, color: C.amberSoft, letterSpacing: 0.7 } }, "MUNDRA / JNPT")
            )
          )
        ),
        // 4. Capability Pills (clean 3 + 3 balanced rows)
        h(
          View,
          { style: { gap: 6, alignItems: "center" } },
          h(
            View,
            { style: { flexDirection: "row", gap: 6, justifyContent: "center" } },
            h(Pill, { label: "STRUCTURAL SHEDS" }),
            h(Pill, { label: "VALVE SKIDS", accent: true }),
            h(Pill, { label: "EMBED PLATES" })
          ),
          h(
            View,
            { style: { flexDirection: "row", gap: 6, justifyContent: "center" } },
            h(Pill, { label: "HEAVY RACKING" }),
            h(Pill, { label: "PLATFORMS & LADDERS" }),
            h(Pill, { label: "ISPM-15 CRATING", accent: true })
          )
        ),
        // 5. Key Markets & Stats Strip
        h(
          View,
          {
            style: {
              backgroundColor: C.navyMid,
              borderWidth: 1,
              borderColor: C.lineDark,
              borderRadius: 6,
              paddingVertical: 10,
              paddingHorizontal: 12,
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
            },
          },
          h(
            View,
            { style: { flex: 1.55 } },
            h(Text, { style: { fontSize: 6, fontWeight: 800, letterSpacing: 1.1, color: C.amberSoft } }, "EXPORT MARKETS"),
            h(Text, { style: { fontSize: 8.6, fontWeight: 800, color: C.white, marginTop: 2 } }, "Gulf · Texas, USA · Europe · India")
          ),
          h(View, { style: { width: 1, height: 22, backgroundColor: C.lineDark, marginHorizontal: 8 } }),
          h(
            View,
            { style: { alignItems: "center" } },
            h(Text, { style: { fontSize: 6, fontWeight: 800, letterSpacing: 1, color: "#93C5FD" } }, "EXPERIENCE"),
            h(Text, { style: { fontSize: 8.8, fontWeight: 900, color: C.white, marginTop: 2 } }, "20+ Yrs")
          ),
          h(View, { style: { width: 1, height: 22, backgroundColor: C.lineDark, marginHorizontal: 8 } }),
          h(
            View,
            { style: { alignItems: "center" } },
            h(Text, { style: { fontSize: 6, fontWeight: 800, letterSpacing: 1, color: "#93C5FD" } }, "JUSTDIAL"),
            h(Text, { style: { fontSize: 8.8, fontWeight: 900, color: C.white, marginTop: 2 } }, "4.7 / 5")
          )
        )
      ),
      // 6. Bottom Contact & Dual QR Footer
      h(
        View,
        {
          style: {
            backgroundColor: "#071321",
            borderTopWidth: 1,
            borderTopColor: C.lineDark,
            paddingHorizontal: 28,
            paddingVertical: 15,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
          },
        },
        h(
          View,
          { style: { flex: 1, paddingRight: 10 } },
          h(Text, { style: { fontSize: 6.2, fontWeight: 800, letterSpacing: 1.2, color: C.amberSoft } }, "CALL / WHATSAPP RFQ"),
          h(Text, { style: { fontSize: 13.5, fontWeight: 900, color: C.white, marginTop: 1.5 } }, "+91 97129 29748"),
          h(Text, { style: { fontSize: 8.6, fontWeight: 700, color: C.slateLight, marginTop: 3 } }, "mjfabworld62@gmail.com"),
          h(Text, { style: { fontSize: 8.6, fontWeight: 800, color: "#93C5FD", marginTop: 1.5 } }, "mjfabrication.in"),
          h(Text, { style: { fontSize: 6.2, color: C.slateMuted, marginTop: 4 } }, "GSTIN: 24AFZPP4386C1ZY  ·  PDF / DWG / DXF / STEP")
        ),
        h(
          View,
          { style: { flexDirection: "row", gap: 8 } },
          h(
            View,
            { style: { backgroundColor: C.white, borderRadius: 4, padding: 4, alignItems: "center" } },
            h(Image, { src: ASSET("qr-whatsapp.png"), style: { width: 52, height: 52 } }),
            h(Text, { style: { fontSize: 5.5, fontWeight: 900, color: C.navy, marginTop: 2 } }, "WHATSAPP")
          ),
          h(
            View,
            { style: { backgroundColor: C.white, borderRadius: 4, padding: 4, alignItems: "center" } },
            h(Image, { src: ASSET("qr-google-maps.png"), style: { width: 52, height: 52 } }),
            h(Text, { style: { fontSize: 5.5, fontWeight: 900, color: C.navy, marginTop: 2 } }, "REVIEWS")
          )
        )
      )
    )
  );

const pdfOut = path.join(__dirname, "MJ-Fabrication-Banner-Vertical.pdf");
await renderToFile(h(VerticalBanner), pdfOut);
console.log("Generated vertical banner PDF:", pdfOut);
