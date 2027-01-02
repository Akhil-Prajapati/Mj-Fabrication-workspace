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
    position: "relative",
    width: 1200,
    height: 450,
  },
  photoCard: {
    flex: 1,
    borderRadius: 6,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#284467",
    position: "relative",
    backgroundColor: C.navyMid,
  },
  photoCaption: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: "rgba(11,27,46,0.84)",
    paddingHorizontal: 9,
    paddingVertical: 5,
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
        backgroundColor: accent ? "rgba(217,98,24,0.2)" : "rgba(255,255,255,0.06)",
        borderWidth: 0.8,
        borderColor: accent ? C.amber : "#2B4668",
        borderRadius: 4,
        paddingHorizontal: 8.5,
        paddingVertical: 4,
      },
    },
    h(
      Text,
      {
        style: {
          fontSize: 7.8,
          fontWeight: 800,
          letterSpacing: 0.8,
          color: accent ? C.amberSoft : "#E2E8F0",
        },
      },
      label
    )
  );

const PhotoTile = ({ img, tag, label }) =>
  h(
    View,
    { style: s.photoCard },
    h(Image, { src: ASSET(img), style: { width: "100%", height: "100%", objectFit: "cover" } }),
    h(
      View,
      { style: s.photoCaption },
      h(Text, { style: { fontSize: 7.8, fontWeight: 900, color: C.white, letterSpacing: 0.4 } }, label),
      h(Text, { style: { fontSize: 6.4, fontWeight: 800, color: C.amberSoft, letterSpacing: 0.8 } }, tag)
    )
  );

const HorizontalBanner = () =>
  h(
    Document,
    {
      title: "MJ Fabrication — Horizontal Industrial & Export Banner",
      author: "MJ Fabrication, Ahmedabad, India",
      subject: "Wide Banner Overview of Industrial & Export Steel Fabrication",
    },
    h(
      Page,
      { size: [1200, 450], style: s.page },
      // Top thin amber & blue accent bar
      h(
        View,
        { style: { flexDirection: "row", height: 6, width: "100%" } },
        h(View, { style: { width: 320, backgroundColor: C.amber } }),
        h(View, { style: { flex: 1, backgroundColor: C.blue } })
      ),
      // Main middle area: Left Copy + Right 2x2 Photo Grid
      h(
        View,
        {
          style: {
            flex: 1,
            flexDirection: "row",
            paddingHorizontal: 38,
            paddingTop: 24,
            paddingBottom: 18,
            gap: 30,
          },
        },
        // LEFT COLUMN (~55%)
        h(
          View,
          { style: { flex: 1.18, justifyContent: "space-between" } },
          // Brand Lockup Row
          h(
            View,
            { style: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" } },
            h(
              View,
              { style: { flexDirection: "row", alignItems: "center", gap: 11 } },
              h(
                View,
                {
                  style: {
                    backgroundColor: C.white,
                    paddingHorizontal: 10,
                    paddingVertical: 5.5,
                    borderRadius: 5,
                  },
                },
                h(Image, { src: ASSET("mj-logo.png"), style: { width: 52, height: 18, objectFit: "contain" } })
              ),
              h(
                View,
                null,
                h(Text, { style: { fontSize: 16, fontWeight: 900, letterSpacing: 2, color: C.white } }, "MJ FABRICATION"),
                h(Text, { style: { fontSize: 7.8, color: C.slateMuted, letterSpacing: 1.4, marginTop: 1.5 } }, "AHMEDABAD, INDIA  ·  EST. 2003")
              )
            ),
            h(
              View,
              {
                style: {
                  borderWidth: 1,
                  borderColor: "#2C4669",
                  backgroundColor: C.navyMid,
                  paddingHorizontal: 9,
                  paddingVertical: 4.5,
                  borderRadius: 4,
                },
              },
              h(Text, { style: { fontSize: 7.4, fontWeight: 800, letterSpacing: 1.1, color: "#93C5FD" } }, "GST: 24AFZPP4386C1ZY")
            )
          ),
          // Headline + Description
          h(
            View,
            { style: { marginTop: 8 } },
            h(
              View,
              { style: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 8 } },
              h(View, { style: { width: 24, height: 3, backgroundColor: C.amber } }),
              h(
                Text,
                { style: { fontSize: 8.8, fontWeight: 800, letterSpacing: 2, color: C.amberSoft } },
                "BUILD-TO-PRINT INDUSTRIAL & EXPORT STEEL FABRICATION"
              )
            ),
            h(
              Text,
              { style: { fontSize: 34, fontWeight: 900, color: C.white, lineHeight: 1.09, letterSpacing: -0.6 } },
              "Structural Steel, Valve Skids\n& Export-Ready Assemblies"
            ),
            h(
              Text,
              { style: { fontSize: 10.6, color: C.slateLight, lineHeight: 1.48, marginTop: 10, maxWidth: 590 } },
              "Manufacturing heavy steel buildings, refinery valve-mounting skids, manifold frames, warehouse cantilever racking, embed plates, access platforms & bolted steel kits directly to client drawings (mm / in) — finished & ISPM-15 crated for global dispatch."
            )
          ),
          // Capability Pills
          h(
            View,
            { style: { flexDirection: "row", flexWrap: "wrap", gap: 7, marginTop: 8 } },
            h(Pill, { label: "STRUCTURAL SHEDS", accent: false }),
            h(Pill, { label: "VALVE SKIDS & MANIFOLDS", accent: true }),
            h(Pill, { label: "EMBED PLATES & CHANNELS", accent: false }),
            h(Pill, { label: "HEAVY RACKING", accent: false }),
            h(Pill, { label: "PLATFORMS & LADDERS", accent: false }),
            h(Pill, { label: "ISPM-15 EXPORT CRATING", accent: true })
          ),
          // Markets + Stats strip
          h(
            View,
            {
              style: {
                flexDirection: "row",
                alignItems: "center",
                borderTopWidth: 1,
                borderTopColor: C.lineDark,
                paddingTop: 12,
                gap: 18,
              },
            },
            h(
              View,
              null,
              h(Text, { style: { fontSize: 6.8, fontWeight: 800, letterSpacing: 1.2, color: C.amberSoft } }, "EXPORT MARKETS"),
              h(Text, { style: { fontSize: 9.8, fontWeight: 800, color: C.white, marginTop: 2 } }, "Gulf (UAE · Saudi · Oman · Qatar)  ·  Texas, USA  ·  Europe")
            ),
            h(View, { style: { width: 1, height: 24, backgroundColor: C.lineDark } }),
            h(
              View,
              null,
              h(Text, { style: { fontSize: 6.8, fontWeight: 800, letterSpacing: 1.2, color: "#93C5FD" } }, "EXPERIENCE"),
              h(Text, { style: { fontSize: 9.8, fontWeight: 800, color: C.white, marginTop: 2 } }, "20+ Years")
            ),
            h(View, { style: { width: 1, height: 24, backgroundColor: C.lineDark } }),
            h(
              View,
              null,
              h(Text, { style: { fontSize: 6.8, fontWeight: 800, letterSpacing: 1.2, color: "#93C5FD" } }, "RATING"),
              h(Text, { style: { fontSize: 9.8, fontWeight: 800, color: C.white, marginTop: 2 } }, "4.7 / 5 Justdial")
            )
          )
        ),
        // RIGHT COLUMN (~45%): 2x2 Export Documentary Photo Grid
        h(
          View,
          { style: { flex: 0.94, gap: 9 } },
          h(
            View,
            { style: { flex: 1, flexDirection: "row", gap: 9 } },
            h(PhotoTile, { img: "export-valve-skid.jpg", tag: "GULF", label: "Valve Skids & Manifolds" }),
            h(PhotoTile, { img: "export-texas-crate.jpg", tag: "TEXAS / USA", label: "ISPM-15 Embed Plates" })
          ),
          h(
            View,
            { style: { flex: 1, flexDirection: "row", gap: 9 } },
            h(PhotoTile, { img: "export-platform-ladder.jpg", tag: "INDUSTRIAL", label: "Platforms & Ladders" }),
            h(PhotoTile, { img: "export-dispatch.jpg", tag: "SEAPORT", label: "Container Dispatch" })
          )
        )
      ),
      // Bottom Contact & QR Strip
      h(
        View,
        {
          style: {
            height: 64,
            backgroundColor: "#071321",
            borderTopWidth: 1,
            borderTopColor: C.lineDark,
            paddingHorizontal: 38,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
          },
        },
        h(
          View,
          { style: { flexDirection: "row", alignItems: "center", gap: 26 } },
          h(
            View,
            null,
            h(Text, { style: { fontSize: 6.6, fontWeight: 800, letterSpacing: 1.2, color: C.amberSoft } }, "CALL / WHATSAPP RFQ"),
            h(Text, { style: { fontSize: 12.2, fontWeight: 900, color: C.white, marginTop: 1.5 } }, "+91 97129 29748")
          ),
          h(View, { style: { width: 1, height: 24, backgroundColor: C.lineDark } }),
          h(
            View,
            null,
            h(Text, { style: { fontSize: 6.6, fontWeight: 800, letterSpacing: 1.2, color: C.amberSoft } }, "EMAIL DRAWINGS"),
            h(Text, { style: { fontSize: 11.2, fontWeight: 800, color: C.white, marginTop: 1.5 } }, "mjfabworld62@gmail.com")
          ),
          h(View, { style: { width: 1, height: 24, backgroundColor: C.lineDark } }),
          h(
            View,
            null,
            h(Text, { style: { fontSize: 6.6, fontWeight: 800, letterSpacing: 1.2, color: C.amberSoft } }, "WEBSITE"),
            h(Text, { style: { fontSize: 11.2, fontWeight: 800, color: C.white, marginTop: 1.5 } }, "mjfabrication.in")
          ),
          h(View, { style: { width: 1, height: 24, backgroundColor: C.lineDark } }),
          h(
            View,
            null,
            h(Text, { style: { fontSize: 6.6, fontWeight: 800, letterSpacing: 1.2, color: "#93C5FD" } }, "FILES & PORTS"),
            h(Text, { style: { fontSize: 9.2, fontWeight: 700, color: C.slateLight, marginTop: 2 } }, "PDF / DWG / DXF / STEP  ·  Mundra / Nhava Sheva")
          )
        ),
        // Right mini dual QR codes
        h(
          View,
          { style: { flexDirection: "row", alignItems: "center", gap: 10 } },
          h(
            View,
            { style: { flexDirection: "row", alignItems: "center", gap: 6, backgroundColor: C.white, borderRadius: 4, padding: 3.5 } },
            h(Image, { src: ASSET("qr-whatsapp.png"), style: { width: 38, height: 38 } }),
            h(
              View,
              { style: { paddingRight: 4 } },
              h(Text, { style: { fontSize: 6.4, fontWeight: 900, color: C.navy } }, "WHATSAPP"),
              h(Text, { style: { fontSize: 5.4, color: "#475569" } }, "Quick Quote")
            )
          ),
          h(
            View,
            { style: { flexDirection: "row", alignItems: "center", gap: 6, backgroundColor: C.white, borderRadius: 4, padding: 3.5 } },
            h(Image, { src: ASSET("qr-google-maps.png"), style: { width: 38, height: 38 } }),
            h(
              View,
              { style: { paddingRight: 4 } },
              h(Text, { style: { fontSize: 6.4, fontWeight: 900, color: C.navy } }, "REVIEWS"),
              h(Text, { style: { fontSize: 5.4, color: "#475569" } }, "Google Maps")
            )
          )
        )
      )
    )
  );

const pdfOut = path.join(__dirname, "MJ-Fabrication-Banner.pdf");
await renderToFile(h(HorizontalBanner), pdfOut);
console.log("Generated horizontal banner PDF:", pdfOut);
