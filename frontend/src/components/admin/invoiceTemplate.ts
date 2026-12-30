export type InvoiceHeaderLayout = "left-logo" | "centered" | "split-accent";
export type InvoiceBorderStyle = "solid" | "dashed" | "double";
export type InvoiceBorderWidth = "thin" | "medium" | "bold";
export type InvoiceFontFamily = "sans" | "serif" | "mono";
export type InvoiceDensity = "compact" | "normal" | "spacious";

export interface InvoiceTemplateConfig {
  presetId: string;
  // Colors
  accentColor: string;
  accentTextColor: string;
  secondaryBarColor: string;
  secondaryBarTextColor: string;
  borderColor: string;
  headingColor: string;
  bodyTextColor: string;
  zebraStripeEnabled: boolean;
  zebraColor: string;
  // Lines & Borders
  showOuterBorder: boolean;
  borderWidth: InvoiceBorderWidth;
  borderStyle: InvoiceBorderStyle;
  showVerticalLines: boolean;
  showHorizontalItemLines: boolean;
  cornerRadius: number;
  // Header & Branding
  headerLayout: InvoiceHeaderLayout;
  showLogo: boolean;
  logoHeight: number;
  showTagline: boolean;
  showGstPan: boolean;
  showDocTitleBadge: boolean;
  // Columns & Body Sections
  showHsn: boolean;
  showQtyUnit: boolean;
  showDiscountCol: boolean;
  showGstRateCol: boolean;
  showSiteName: boolean;
  showPaymentTerms: boolean;
  paymentTermsText: string;
  showAmountInWords: boolean;
  showBankDetails: boolean;
  showNotes: boolean;
  showTerms: boolean;
  showSignature: boolean;
  signatureHeading: string;
  signatureLabel: string;
  footerNote: string;
  showWatermark: boolean;
  watermarkText: string;
  // Typography & Print
  fontFamily: InvoiceFontFamily;
  fontSize: number;
  density: InvoiceDensity;
  minFillerRows: number;
  paperMarginMm: number;
}

export const INVOICE_TEMPLATE_STORAGE_KEY = "mj_invoice_template_v1";

export const DEFAULT_INVOICE_TEMPLATE: InvoiceTemplateConfig = {
  presetId: "classic-blue",
  accentColor: "#5AA9F8",
  accentTextColor: "#000000",
  secondaryBarColor: "#E3E7FF",
  secondaryBarTextColor: "#000000",
  borderColor: "#000000",
  headingColor: "#000000",
  bodyTextColor: "#0F172A",
  zebraStripeEnabled: false,
  zebraColor: "#F8FAFC",
  showOuterBorder: true,
  borderWidth: "thin",
  borderStyle: "solid",
  showVerticalLines: true,
  showHorizontalItemLines: false,
  cornerRadius: 0,
  headerLayout: "left-logo",
  showLogo: true,
  logoHeight: 44,
  showTagline: false,
  showGstPan: true,
  showDocTitleBadge: false,
  showHsn: true,
  showQtyUnit: true,
  showDiscountCol: false,
  showGstRateCol: false,
  showSiteName: true,
  showPaymentTerms: true,
  paymentTermsText: "Due on Receipt",
  showAmountInWords: true,
  showBankDetails: true,
  showNotes: true,
  showTerms: true,
  showSignature: true,
  signatureHeading: "",
  signatureLabel: "Authorized signature",
  footerNote: "*This is a computer generated receipt",
  showWatermark: false,
  watermarkText: "ORIGINAL",
  fontFamily: "sans",
  fontSize: 11,
  density: "normal",
  minFillerRows: 10,
  paperMarginMm: 10,
};

export interface InvoicePreset {
  id: string;
  name: string;
  subtitle: string;
  values: Partial<InvoiceTemplateConfig>;
}

export const INVOICE_PRESETS: InvoicePreset[] = [
  {
    id: "classic-blue",
    name: "Classic Blue",
    subtitle: "Crisp GST sheet",
    values: {
      accentColor: "#5AA9F8",
      accentTextColor: "#000000",
      secondaryBarColor: "#E3E7FF",
      secondaryBarTextColor: "#000000",
      borderColor: "#000000",
      headingColor: "#000000",
      bodyTextColor: "#0F172A",
      zebraStripeEnabled: false,
      borderWidth: "thin",
      borderStyle: "solid",
      showVerticalLines: true,
      showHorizontalItemLines: false,
      cornerRadius: 0,
      headerLayout: "left-logo",
      showDocTitleBadge: false,
    },
  },
  {
    id: "industrial-navy",
    name: "Industrial Navy",
    subtitle: "Executive brand",
    values: {
      accentColor: "#0F172A",
      accentTextColor: "#FFFFFF",
      secondaryBarColor: "#EAF2FD",
      secondaryBarTextColor: "#1558B0",
      borderColor: "#94A3B8",
      headingColor: "#0F172A",
      bodyTextColor: "#1E293B",
      zebraStripeEnabled: true,
      zebraColor: "#F8FAFC",
      borderWidth: "thin",
      borderStyle: "solid",
      showVerticalLines: false,
      showHorizontalItemLines: true,
      cornerRadius: 4,
      headerLayout: "split-accent",
      showDocTitleBadge: true,
    },
  },
  {
    id: "ember-steel",
    name: "Ember Steel",
    subtitle: "MJ accent orange",
    values: {
      accentColor: "#C2410C",
      accentTextColor: "#FFFFFF",
      secondaryBarColor: "#FFF3EB",
      secondaryBarTextColor: "#9A3412",
      borderColor: "#CBD5E1",
      headingColor: "#0F172A",
      bodyTextColor: "#1E293B",
      zebraStripeEnabled: true,
      zebraColor: "#FFFBF7",
      borderWidth: "thin",
      borderStyle: "solid",
      showVerticalLines: true,
      showHorizontalItemLines: true,
      cornerRadius: 4,
      headerLayout: "split-accent",
      showDocTitleBadge: true,
    },
  },
  {
    id: "emerald-gst",
    name: "Emerald GST",
    subtitle: "Clean modern",
    values: {
      accentColor: "#0F766E",
      accentTextColor: "#FFFFFF",
      secondaryBarColor: "#ECFDF5",
      secondaryBarTextColor: "#065F46",
      borderColor: "#94A3B8",
      headingColor: "#064E3B",
      bodyTextColor: "#0F172A",
      zebraStripeEnabled: true,
      zebraColor: "#F0FDFA",
      borderWidth: "thin",
      borderStyle: "solid",
      showVerticalLines: false,
      showHorizontalItemLines: true,
      cornerRadius: 6,
      headerLayout: "centered",
      showDocTitleBadge: true,
    },
  },
  {
    id: "minimal-bw",
    name: "Minimal B&W",
    subtitle: "Toner saver",
    values: {
      accentColor: "#F1F5F9",
      accentTextColor: "#000000",
      secondaryBarColor: "#FFFFFF",
      secondaryBarTextColor: "#000000",
      borderColor: "#000000",
      headingColor: "#000000",
      bodyTextColor: "#000000",
      zebraStripeEnabled: false,
      borderWidth: "thin",
      borderStyle: "solid",
      showVerticalLines: true,
      showHorizontalItemLines: true,
      cornerRadius: 0,
      headerLayout: "left-logo",
      showDocTitleBadge: false,
    },
  },
];

export function borderWidthToPx(width: InvoiceBorderWidth): string {
  if (width === "bold") return "2px";
  if (width === "medium") return "1.5px";
  return "1px";
}

export function fontFamilyToCss(family: InvoiceFontFamily): string {
  if (family === "serif") return 'Georgia, "Times New Roman", serif';
  if (family === "mono")
    return '"SFMono-Regular", Consolas, "Liberation Mono", Menlo, monospace';
  return '"Inter", "Plus Jakarta Sans", system-ui, -apple-system, sans-serif';
}

export function getContrastingText(hex: string): "#000000" | "#FFFFFF" {
  const clean = hex.replace("#", "");
  if (clean.length !== 6) return "#000000";
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.6 ? "#000000" : "#FFFFFF";
}

export function loadInvoiceTemplate(): InvoiceTemplateConfig {
  if (typeof window === "undefined") return DEFAULT_INVOICE_TEMPLATE;
  try {
    const raw = window.localStorage.getItem(INVOICE_TEMPLATE_STORAGE_KEY);
    if (!raw) return DEFAULT_INVOICE_TEMPLATE;
    const parsed = JSON.parse(raw) as Partial<InvoiceTemplateConfig>;
    return { ...DEFAULT_INVOICE_TEMPLATE, ...parsed };
  } catch {
    return DEFAULT_INVOICE_TEMPLATE;
  }
}

export function saveInvoiceTemplate(cfg: InvoiceTemplateConfig): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      INVOICE_TEMPLATE_STORAGE_KEY,
      JSON.stringify(cfg)
    );
  } catch {
    // Ignore quota errors
  }
}
