import { useRef, useState } from "react";
import {
  Download,
  Eye,
  EyeOff,
  LayoutTemplate,
  Palette,
  Printer,
  RotateCcw,
  SlidersHorizontal,
  Type,
  Upload,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  DEFAULT_INVOICE_TEMPLATE,
  INVOICE_PRESETS,
  getContrastingText,
  type InvoiceBorderStyle,
  type InvoiceBorderWidth,
  type InvoiceDensity,
  type InvoiceFontFamily,
  type InvoiceHeaderLayout,
  type InvoiceTemplateConfig,
} from "./invoiceTemplate";
import { toast } from "@/hooks/use-toast";

type EditorTab = "colors" | "lines" | "layout" | "print";

interface Props {
  open: boolean;
  value: InvoiceTemplateConfig;
  simulatePrint: boolean;
  onChange: (next: InvoiceTemplateConfig) => void;
  onToggleSimulatePrint: (val: boolean) => void;
  onPrint: () => void;
  onClose: () => void;
}

const SwitchRow = ({
  label,
  checked,
  onChange,
  hint,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
  hint?: string;
}) => (
  <label className="flex items-center justify-between gap-3 py-1.5 cursor-pointer select-none">
    <div className="min-w-0">
      <div className="text-xs font-medium text-[#0F172A]">{label}</div>
      {hint && <div className="text-[10.5px] text-slate-500">{hint}</div>}
    </div>
    <input
      type="checkbox"
      checked={checked}
      onChange={(e) => onChange(e.target.checked)}
      className="h-4 w-4 rounded accent-[#1558B0] shrink-0 cursor-pointer"
    />
  </label>
);

const ColorField = ({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (hex: string) => void;
}) => (
  <div className="space-y-1">
    <Label className="text-[11px] font-medium text-slate-600">{label}</Label>
    <div className="flex items-center gap-1.5 bg-white border border-[#DDE5F0] rounded-lg px-1.5 h-8">
      <input
        type="color"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-label={label}
        className="w-5 h-5 rounded border-0 bg-transparent p-0 cursor-pointer shrink-0"
      />
      <input
        type="text"
        value={value.toUpperCase()}
        onChange={(e) => {
          const v = e.target.value.trim();
          if (/^#[0-9A-Fa-f]{0,6}$/.test(v)) onChange(v);
        }}
        className="w-full text-[11px] font-mono text-[#0F172A] bg-transparent focus:outline-none uppercase"
      />
    </div>
  </div>
);

export const InvoiceTemplateEditor = ({
  open,
  value,
  simulatePrint,
  onChange,
  onToggleSimulatePrint,
  onPrint,
  onClose,
}: Props) => {
  const [tab, setTab] = useState<EditorTab>("colors");
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!open) return null;

  const update = <K extends keyof InvoiceTemplateConfig>(
    key: K,
    val: InvoiceTemplateConfig[K]
  ) => {
    onChange({ ...value, [key]: val });
  };

  const applyPreset = (presetId: string) => {
    const preset = INVOICE_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    onChange({ ...value, ...preset.values, presetId: preset.id });
    toast({
      title: `Applied "${preset.name}" template`,
      description: "Changes are saved automatically for preview and print.",
    });
  };

  const handleReset = () => {
    onChange({ ...DEFAULT_INVOICE_TEMPLATE });
    toast({
      title: "Template reset to default",
      description: "Classic Blue layout restored.",
    });
  };

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(value, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "mj-invoice-template.json";
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    toast({ title: "Template exported as JSON" });
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        onChange({ ...DEFAULT_INVOICE_TEMPLATE, ...parsed });
        toast({ title: "Template imported successfully" });
      } catch {
        toast({
          title: "Invalid template JSON",
          variant: "destructive",
        });
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  const tabs: { id: EditorTab; label: string; icon: typeof Palette }[] = [
    { id: "colors", label: "Colors", icon: Palette },
    { id: "lines", label: "Lines", icon: SlidersHorizontal },
    { id: "layout", label: "Layout", icon: LayoutTemplate },
    { id: "print", label: "Print", icon: Type },
  ];

  return (
    <aside
      aria-label="Invoice template editor"
      className="w-full lg:w-[332px] xl:w-[356px] shrink-0 bg-white border-t lg:border-t-0 lg:border-l border-[#DDE5F0] flex flex-col max-h-[65vh] lg:max-h-[calc(100vh-8.5rem)] lg:sticky lg:top-[57px] print:hidden shadow-[-4px_0_24px_rgba(15,23,42,0.06)] z-10"
    >
      {/* Header */}
      <div className="px-4 py-3 border-b border-[#E2E8F0] flex items-center justify-between gap-2 bg-[#F8FAFC]">
        <div className="min-w-0">
          <div className="text-sm font-bold text-[#0F172A] flex items-center gap-1.5">
            <Palette className="w-4 h-4 text-[#1558B0]" />
            Template Designer
          </div>
          <p className="text-[11px] text-slate-500">
            Live preview &amp; print styling (auto-saved)
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close template designer"
          className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-500 hover:bg-[#EAF2FD] hover:text-[#1558B0] transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Quick Print Preview Mode Toggle */}
      <div className="px-4 py-2 border-b border-[#EEF0F3] flex items-center justify-between gap-2 bg-white">
        <button
          type="button"
          onClick={() => onToggleSimulatePrint(!simulatePrint)}
          className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border transition-colors ${
            simulatePrint
              ? "bg-[#0F172A] text-white border-[#0F172A]"
              : "bg-[#F4F7FC] text-[#334155] border-[#DDE5F0] hover:bg-[#EAF2FD]"
          }`}
        >
          {simulatePrint ? (
            <Eye className="w-3.5 h-3.5" />
          ) : (
            <EyeOff className="w-3.5 h-3.5" />
          )}
          {simulatePrint ? "Print View ON" : "Simulate Print"}
        </button>

        <Button
          type="button"
          size="sm"
          onClick={onPrint}
          className="h-7 px-3 text-[11px] gap-1.5 bg-[#1558B0] hover:bg-[#10468E] text-white"
        >
          <Printer className="w-3 h-3" />
          Print / PDF
        </Button>
      </div>

      {/* Tabs */}
      <div className="grid grid-cols-4 border-b border-[#E2E8F0] bg-[#F8FAFC] px-1 pt-1">
        {tabs.map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`flex flex-col items-center gap-1 py-2 text-[10.5px] font-semibold rounded-t-lg border-b-2 transition-colors ${
                active
                  ? "text-[#1558B0] border-[#1558B0] bg-white"
                  : "text-slate-500 border-transparent hover:text-[#0F172A]"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* Scrollable Body */}
      <div className="flex-1 overflow-y-auto p-4 space-y-5">
        {tab === "colors" && (
          <>
            {/* Theme Presets */}
            <div className="space-y-2">
              <Label className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                One-Click Presets
              </Label>
              <div className="grid grid-cols-1 gap-1.5">
                {INVOICE_PRESETS.map((p) => {
                  const selected = value.presetId === p.id;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => applyPreset(p.id)}
                      className={`flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg border text-left transition-colors ${
                        selected
                          ? "border-[#1558B0] bg-[#EAF2FD]/60"
                          : "border-[#E2E8F0] bg-white hover:bg-[#F8FAFC]"
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-[#0F172A]">
                          {p.name}
                        </div>
                        <div className="text-[10.5px] text-slate-500">
                          {p.subtitle}
                        </div>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <span
                          className="w-4 h-4 rounded-full border border-black/15"
                          style={{ background: p.values.accentColor }}
                        />
                        <span
                          className="w-4 h-4 rounded-full border border-black/15"
                          style={{ background: p.values.secondaryBarColor }}
                        />
                        <span
                          className="w-4 h-4 rounded-full border border-black/15"
                          style={{ background: p.values.borderColor }}
                        />
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Custom Color Pickers */}
            <div className="space-y-2.5 pt-2 border-t border-[#EEF0F3]">
              <Label className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Custom Colors
              </Label>
              <div className="grid grid-cols-2 gap-2.5">
                <ColorField
                  label="Table Header / Total"
                  value={value.accentColor}
                  onChange={(hex) =>
                    onChange({
                      ...value,
                      presetId: "custom",
                      accentColor: hex,
                      accentTextColor:
                        hex.length === 7
                          ? getContrastingText(hex)
                          : value.accentTextColor,
                    })
                  }
                />
                <ColorField
                  label="Header Bar Text"
                  value={value.accentTextColor}
                  onChange={(hex) =>
                    onChange({
                      ...value,
                      presetId: "custom",
                      accentTextColor: hex,
                    })
                  }
                />
                <ColorField
                  label="Bill To Strip"
                  value={value.secondaryBarColor}
                  onChange={(hex) =>
                    onChange({
                      ...value,
                      presetId: "custom",
                      secondaryBarColor: hex,
                      secondaryBarTextColor:
                        hex.length === 7
                          ? getContrastingText(hex)
                          : value.secondaryBarTextColor,
                    })
                  }
                />
                <ColorField
                  label="Bill To Text"
                  value={value.secondaryBarTextColor}
                  onChange={(hex) =>
                    onChange({
                      ...value,
                      presetId: "custom",
                      secondaryBarTextColor: hex,
                    })
                  }
                />
                <ColorField
                  label="Lines & Borders"
                  value={value.borderColor}
                  onChange={(hex) =>
                    onChange({ ...value, presetId: "custom", borderColor: hex })
                  }
                />
                <ColorField
                  label="Heading / Title"
                  value={value.headingColor}
                  onChange={(hex) =>
                    onChange({
                      ...value,
                      presetId: "custom",
                      headingColor: hex,
                    })
                  }
                />
                <ColorField
                  label="Body Text"
                  value={value.bodyTextColor}
                  onChange={(hex) =>
                    onChange({
                      ...value,
                      presetId: "custom",
                      bodyTextColor: hex,
                    })
                  }
                />
                {value.zebraStripeEnabled && (
                  <ColorField
                    label="Alt Row Tint"
                    value={value.zebraColor}
                    onChange={(hex) =>
                      onChange({
                        ...value,
                        presetId: "custom",
                        zebraColor: hex,
                      })
                    }
                  />
                )}
              </div>

              <div className="pt-1">
                <SwitchRow
                  label="Alternating row stripes"
                  checked={value.zebraStripeEnabled}
                  onChange={(v) => update("zebraStripeEnabled", v)}
                  hint="Soft tint on every second line item"
                />
              </div>
            </div>
          </>
        )}

        {tab === "lines" && (
          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Line Thickness
              </Label>
              <div className="grid grid-cols-3 gap-1.5">
                {(
                  [
                    { id: "thin", label: "Thin (1px)" },
                    { id: "medium", label: "Medium" },
                    { id: "bold", label: "Bold (2px)" },
                  ] as { id: InvoiceBorderWidth; label: string }[]
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => update("borderWidth", opt.id)}
                    className={`py-2 px-2 rounded-lg text-[11px] font-semibold border transition-colors ${
                      value.borderWidth === opt.id
                        ? "bg-[#1558B0] text-white border-[#1558B0]"
                        : "bg-white text-slate-700 border-[#DDE5F0] hover:bg-[#F4F7FC]"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <Label className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Line Style
              </Label>
              <div className="grid grid-cols-3 gap-1.5">
                {(
                  [
                    { id: "solid", label: "Solid" },
                    { id: "dashed", label: "Dashed" },
                    { id: "double", label: "Double" },
                  ] as { id: InvoiceBorderStyle; label: string }[]
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => update("borderStyle", opt.id)}
                    className={`py-2 px-2 rounded-lg text-[11px] font-semibold border transition-colors ${
                      value.borderStyle === opt.id
                        ? "bg-[#1558B0] text-white border-[#1558B0]"
                        : "bg-white text-slate-700 border-[#DDE5F0] hover:bg-[#F4F7FC]"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between items-center">
                <Label className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Outer Corner Radius
                </Label>
                <span className="text-[11px] font-mono text-slate-600">
                  {value.cornerRadius}px
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={12}
                step={2}
                value={value.cornerRadius}
                onChange={(e) => update("cornerRadius", Number(e.target.value))}
                className="w-full accent-[#1558B0]"
              />
            </div>

            <div className="space-y-1.5 pt-2 border-t border-[#EEF0F3]">
              <Label className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Grid Lines
              </Label>
              <SwitchRow
                label="Outer box border"
                checked={value.showOuterBorder}
                onChange={(v) => update("showOuterBorder", v)}
              />
              <SwitchRow
                label="Vertical column dividers"
                checked={value.showVerticalLines}
                onChange={(v) => update("showVerticalLines", v)}
              />
              <SwitchRow
                label="Horizontal item row lines"
                checked={value.showHorizontalItemLines}
                onChange={(v) => update("showHorizontalItemLines", v)}
              />
            </div>

            <div className="space-y-1.5 pt-2 border-t border-[#EEF0F3]">
              <div className="flex justify-between items-center">
                <Label className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Minimum Table Rows (A4 Height)
                </Label>
                <span className="text-[11px] font-mono text-slate-600">
                  {value.minFillerRows}
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={14}
                step={1}
                value={value.minFillerRows}
                onChange={(e) =>
                  update("minFillerRows", Number(e.target.value))
                }
                className="w-full accent-[#1558B0]"
              />
              <p className="text-[10.5px] text-slate-500">
                Set to 0 for compact auto-fit invoices, or 10+ for classic full-page A4 grid.
              </p>
            </div>
          </div>
        )}

        {tab === "layout" && (
          <div className="space-y-4">
            {/* Header Layout */}
            <div className="space-y-1.5">
              <Label className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Header Style
              </Label>
              <div className="grid grid-cols-3 gap-1.5">
                {(
                  [
                    { id: "left-logo", label: "Classic" },
                    { id: "centered", label: "Centered" },
                    { id: "split-accent", label: "Accent Bar" },
                  ] as { id: InvoiceHeaderLayout; label: string }[]
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => update("headerLayout", opt.id)}
                    className={`py-2 px-2 rounded-lg text-[11px] font-semibold border transition-colors ${
                      value.headerLayout === opt.id
                        ? "bg-[#1558B0] text-white border-[#1558B0]"
                        : "bg-white text-slate-700 border-[#DDE5F0] hover:bg-[#F4F7FC]"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <SwitchRow
                label="Show company logo"
                checked={value.showLogo}
                onChange={(v) => update("showLogo", v)}
              />
              {value.showLogo && (
                <div className="pl-1 space-y-1">
                  <div className="flex justify-between text-[10.5px] text-slate-600">
                    <span>Logo height</span>
                    <span className="font-mono">{value.logoHeight}px</span>
                  </div>
                  <input
                    type="range"
                    min={28}
                    max={72}
                    step={2}
                    value={value.logoHeight}
                    onChange={(e) =>
                      update("logoHeight", Number(e.target.value))
                    }
                    className="w-full accent-[#1558B0]"
                  />
                </div>
              )}
              <SwitchRow
                label="Show tagline"
                checked={value.showTagline}
                onChange={(v) => update("showTagline", v)}
              />
              <SwitchRow
                label="Show GSTIN & PAN"
                checked={value.showGstPan}
                onChange={(v) => update("showGstPan", v)}
              />
              <SwitchRow
                label="Filled document title badge"
                checked={value.showDocTitleBadge}
                onChange={(v) => update("showDocTitleBadge", v)}
              />
            </div>

            {/* Columns */}
            <div className="space-y-1 pt-2 border-t border-[#EEF0F3]">
              <Label className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Table Columns
              </Label>
              <SwitchRow
                label="HSN / SAC column"
                checked={value.showHsn}
                onChange={(v) => update("showHsn", v)}
              />
              <SwitchRow
                label="Show unit next to Qty"
                checked={value.showQtyUnit}
                onChange={(v) => update("showQtyUnit", v)}
              />
              <SwitchRow
                label="Discount (%) column"
                checked={value.showDiscountCol}
                onChange={(v) => update("showDiscountCol", v)}
              />
              <SwitchRow
                label="GST % column"
                checked={value.showGstRateCol}
                onChange={(v) => update("showGstRateCol", v)}
              />
            </div>

            {/* Sections */}
            <div className="space-y-1 pt-2 border-t border-[#EEF0F3]">
              <Label className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Visible Sections &amp; Labels
              </Label>
              <SwitchRow
                label="Site name"
                checked={value.showSiteName}
                onChange={(v) => update("showSiteName", v)}
              />
              <SwitchRow
                label="Payment terms"
                checked={value.showPaymentTerms}
                onChange={(v) => update("showPaymentTerms", v)}
              />
              {value.showPaymentTerms && (
                <Input
                  value={value.paymentTermsText}
                  onChange={(e) => update("paymentTermsText", e.target.value)}
                  placeholder="e.g. Due on Receipt"
                  className="h-8 text-xs mb-1"
                />
              )}
              <SwitchRow
                label="Total in words"
                checked={value.showAmountInWords}
                onChange={(v) => update("showAmountInWords", v)}
              />
              <SwitchRow
                label="Bank details"
                checked={value.showBankDetails}
                onChange={(v) => update("showBankDetails", v)}
              />
              <SwitchRow
                label="Notes"
                checked={value.showNotes}
                onChange={(v) => update("showNotes", v)}
              />
              <SwitchRow
                label="Terms & Conditions"
                checked={value.showTerms}
                onChange={(v) => update("showTerms", v)}
              />
              <SwitchRow
                label="Signature block"
                checked={value.showSignature}
                onChange={(v) => update("showSignature", v)}
              />
              {value.showSignature && (
                <div className="space-y-1.5 pb-1">
                  <Input
                    value={value.signatureLabel}
                    onChange={(e) => update("signatureLabel", e.target.value)}
                    placeholder="Authorized signature"
                    className="h-8 text-xs"
                  />
                  <Input
                    value={value.signatureHeading}
                    onChange={(e) => update("signatureHeading", e.target.value)}
                    placeholder="Optional heading (blank = For, Business)"
                    className="h-8 text-xs"
                  />
                </div>
              )}
              <SwitchRow
                label="Diagonal page watermark"
                checked={value.showWatermark}
                onChange={(v) => update("showWatermark", v)}
              />
              {value.showWatermark && (
                <Input
                  value={value.watermarkText}
                  onChange={(e) => update("watermarkText", e.target.value)}
                  placeholder="e.g. ORIGINAL / PAID / DRAFT"
                  className="h-8 text-xs uppercase"
                />
              )}
              <div className="space-y-1 pt-2">
                <Label className="text-[11px] font-medium text-slate-600">
                  Footer Note
                </Label>
                <Input
                  value={value.footerNote}
                  onChange={(e) => update("footerNote", e.target.value)}
                  placeholder="*This is a computer generated receipt"
                  className="h-8 text-xs"
                />
              </div>
            </div>
          </div>
        )}

        {tab === "print" && (
          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Font Family
              </Label>
              <div className="grid grid-cols-3 gap-1.5">
                {(
                  [
                    { id: "sans", label: "Sans" },
                    { id: "serif", label: "Serif" },
                    { id: "mono", label: "Mono" },
                  ] as { id: InvoiceFontFamily; label: string }[]
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => update("fontFamily", opt.id)}
                    className={`py-2 px-2 rounded-lg text-[11px] font-semibold border transition-colors ${
                      value.fontFamily === opt.id
                        ? "bg-[#1558B0] text-white border-[#1558B0]"
                        : "bg-white text-slate-700 border-[#DDE5F0] hover:bg-[#F4F7FC]"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between items-center">
                <Label className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Base Font Size
                </Label>
                <span className="text-[11px] font-mono text-slate-600">
                  {value.fontSize}px
                </span>
              </div>
              <input
                type="range"
                min={9.5}
                max={12.5}
                step={0.5}
                value={value.fontSize}
                onChange={(e) => update("fontSize", Number(e.target.value))}
                className="w-full accent-[#1558B0]"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Row Padding / Density
              </Label>
              <div className="grid grid-cols-3 gap-1.5">
                {(
                  [
                    { id: "compact", label: "Compact" },
                    { id: "normal", label: "Normal" },
                    { id: "spacious", label: "Spacious" },
                  ] as { id: InvoiceDensity; label: string }[]
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => update("density", opt.id)}
                    className={`py-2 px-2 rounded-lg text-[11px] font-semibold border transition-colors ${
                      value.density === opt.id
                        ? "bg-[#1558B0] text-white border-[#1558B0]"
                        : "bg-white text-slate-700 border-[#DDE5F0] hover:bg-[#F4F7FC]"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between items-center">
                <Label className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  A4 Print Margin
                </Label>
                <span className="text-[11px] font-mono text-slate-600">
                  {value.paperMarginMm} mm
                </span>
              </div>
              <input
                type="range"
                min={5}
                max={20}
                step={1}
                value={value.paperMarginMm}
                onChange={(e) =>
                  update("paperMarginMm", Number(e.target.value))
                }
                className="w-full accent-[#1558B0]"
              />
            </div>

            <div className="space-y-2 pt-3 border-t border-[#EEF0F3]">
              <Label className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Backup / Transfer Preset
              </Label>
              <div className="grid grid-cols-2 gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={handleExport}
                  className="text-xs gap-1.5 h-8"
                >
                  <Download className="w-3.5 h-3.5" />
                  Export JSON
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => fileInputRef.current?.click()}
                  className="text-xs gap-1.5 h-8"
                >
                  <Upload className="w-3.5 h-3.5" />
                  Import JSON
                </Button>
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json"
                onChange={handleImport}
                className="hidden"
              />
            </div>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="px-4 py-3 border-t border-[#E2E8F0] bg-[#F8FAFC] flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-[#B42318] transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset Default
        </button>
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={onClose}
          className="h-8 text-xs"
        >
          Done
        </Button>
      </div>
    </aside>
  );
};
