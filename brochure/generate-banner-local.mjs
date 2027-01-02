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
    paddingVertical: 4.2,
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
        paddingHorizontal: 7.5,
        paddingVertical: 4,
      },
    },
    h(
      Text,
      {
        style: {
          fontSize: 7.1,
          fontWeight: 800,
          letterSpacing: 0.6,
          color: accent ? C.amberSoft : "#E2E8F0",
        },
      },
      label
    )
  );

const LocalBanner = () =>
  h(
    Document,
    {
      title: "MJ Fabrication — Local Ahmedabad & Gujarat Vertical Banner",
      author: "MJ Fabrication, Nava Naroda, Ahmedabad",
      subject: "Sheds, Petrol Pump Canopies, AMC/GMC & School Work, Racks, Gates & Railings",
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
            paddingBottom: 15,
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
              h(Text, { style: { fontSize: 6.8, color: C.slateMuted, letterSpacing: 1.1, marginTop: 1.5 } }, "NAVA NARODA, AHMEDABAD  ·  EST. 2003")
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
          { style: { marginTop: 5 } },
          h(
            View,
            { style: { flexDirection: "row", alignItems: "center", gap: 7, marginBottom: 7 } },
            h(View, { style: { width: 20, height: 2.5, backgroundColor: C.amber } }),
            h(
              Text,
              { style: { fontSize: 7.6, fontWeight: 800, letterSpacing: 1.7, color: C.amberSoft } },
              "AHMEDABAD · GANDHINAGAR · ALL GUJARAT"
            )
          ),
          h(
            Text,
            { style: { fontSize: 28.5, fontWeight: 900, color: C.white, lineHeight: 1.09, letterSpacing: -0.5 } },
            "Heavy Sheds, Canopies,\nRacks & Complete Site\nSteel Fabrication"
          ),
          h(
            Text,
            { style: { fontSize: 9.5, color: C.slateLight, lineHeight: 1.46, marginTop: 8 } },
            "Genuine gauge MS & SS work with in-house welding plus local GIDC powder coating & CNC laser cutting — delivered under one clear GST bill."
          )
        ),
        // 3. 5-Photo Realistic Gujarat Site Collage (1 hero + 2x2 grid)
        h(
          View,
          { style: { gap: 8 } },
          // Hero photo: Factory / Govt Shed
          h(
            View,
            { style: { ...s.photoCard, height: 176 } },
            h(Image, { src: ASSET("real-shed.jpg"), style: { width: "100%", height: "100%", objectFit: "cover" } }),
            h(
              View,
              { style: s.photoCap },
              h(Text, { style: { fontSize: 8.2, fontWeight: 900, color: C.white } }, "Industrial & Government Steel Sheds"),
              h(Text, { style: { fontSize: 6.4, fontWeight: 800, color: C.amberSoft, letterSpacing: 0.8 } }, "GIDC / DEPOT")
            )
          ),
          // Row 2: Petrol Pump Canopy + School / Civic Walkway
          h(
            View,
            { style: { flexDirection: "row", gap: 8 } },
            h(
              View,
              { style: { flex: 1, ...s.photoCard, height: 122 } },
              h(Image, { src: ASSET("real-petrol-canopy.jpg"), style: { width: "100%", height: "100%", objectFit: "cover" } }),
              h(
                View,
                { style: s.photoCap },
                h(Text, { style: { fontSize: 7.2, fontWeight: 900, color: C.white } }, "Petrol Pump & Parking"),
                h(Text, { style: { fontSize: 5.7, fontWeight: 800, color: C.amberSoft } }, "CANOPY")
              )
            ),
            h(
              View,
              { style: { flex: 1, ...s.photoCard, height: 122 } },
              h(Image, { src: ASSET("real-campus.jpg"), style: { width: "100%", height: "100%", objectFit: "cover" } }),
              h(
                View,
                { style: s.photoCap },
                h(Text, { style: { fontSize: 7.2, fontWeight: 900, color: C.white } }, "School & Civic Work"),
                h(Text, { style: { fontSize: 5.7, fontWeight: 800, color: C.amberSoft } }, "AMC / GMC")
              )
            )
          ),
          // Row 3: Warehouse Racks + Heavy Sliding Main Gate
          h(
            View,
            { style: { flexDirection: "row", gap: 8 } },
            h(
              View,
              { style: { flex: 1, ...s.photoCard, height: 122 } },
              h(Image, { src: ASSET("real-racks.jpg"), style: { width: "100%", height: "100%", objectFit: "cover" } }),
              h(
                View,
                { style: s.photoCap },
                h(Text, { style: { fontSize: 7.2, fontWeight: 900, color: C.white } }, "Warehouse Racks"),
                h(Text, { style: { fontSize: 5.7, fontWeight: 800, color: C.amberSoft } }, "STORAGE")
              )
            ),
            h(
              View,
              { style: { flex: 1, ...s.photoCard, height: 122 } },
              h(Image, { src: ASSET("real-gate.jpg"), style: { width: "100%", height: "100%", objectFit: "cover" } }),
              h(
                View,
                { style: s.photoCap },
                h(Text, { style: { fontSize: 7.2, fontWeight: 900, color: C.white } }, "Gates, Grills & Stairs"),
                h(Text, { style: { fontSize: 5.7, fontWeight: 800, color: C.amberSoft } }, "SITE WORK")
              )
            )
          )
        ),
        // 4. Balanced 3 + 3 Capability Pills
        h(
          View,
          { style: { gap: 6, alignItems: "center" } },
          h(
            View,
            { style: { flexDirection: "row", gap: 6, justifyContent: "center" } },
            h(Pill, { label: "FACTORY SHEDS", accent: true }),
            h(Pill, { label: "PETROL PUMP SHADES" }),
            h(Pill, { label: "AMC / GMC / SCHOOL" })
          ),
          h(
            View,
            { style: { flexDirection: "row", gap: 6, justifyContent: "center" } },
            h(Pill, { label: "STORAGE RACKS" }),
            h(Pill, { label: "GATES & RAILINGS" }),
            h(Pill, { label: "FARMHOUSE GAZEBOS", accent: true })
          )
        ),
        // 5. Local Service Coverage & Rating Strip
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
            { style: { flex: 1.65 } },
            h(Text, { style: { fontSize: 6, fontWeight: 800, letterSpacing: 1.1, color: C.amberSoft } }, "SERVICE AREAS"),
            h(Text, { style: { fontSize: 8.2, fontWeight: 800, color: C.white, marginTop: 2 } }, "Naroda · Odhav · Vatva · Gandhinagar · Sanand")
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
          h(Text, { style: { fontSize: 6.2, fontWeight: 800, letterSpacing: 1.2, color: C.amberSoft } }, "FREE SITE CHECK & QUOTE (24 HRS)"),
          h(Text, { style: { fontSize: 13.5, fontWeight: 900, color: C.white, marginTop: 1.5 } }, "+91 97129 29748"),
          h(Text, { style: { fontSize: 8.4, fontWeight: 700, color: C.slateLight, marginTop: 3 } }, "mjfabworld62@gmail.com  ·  mjfabrication.in"),
          h(Text, { style: { fontSize: 6.2, color: C.slateMuted, marginTop: 3.5 } }, "31, Maheshwari Park, Vasant Vihar 2, Nava Naroda, Ahmedabad"),
          h(Text, { style: { fontSize: 6.1, color: "#93C5FD", marginTop: 2 } }, "Open Mon–Sun · 9 AM – 7 PM  ·  GST: 24AFZPP4386C1ZY")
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
            h(Text, { style: { fontSize: 5.5, fontWeight: 900, color: C.navy, marginTop: 2 } }, "LOCATION")
          )
        )
      )
    )
  );

const pdfOut = path.join(__dirname, "MJ-Fabrication-Banner-Local.pdf");
await renderToFile(h(LocalBanner), pdfOut);
console.log("Generated local vertical banner PDF:", pdfOut);
