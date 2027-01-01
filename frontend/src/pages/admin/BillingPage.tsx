import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import gsap from "gsap";
import {
  ArrowLeft,
  ArrowRightLeft,
  CheckCircle2,
  Clock,
  Download,
  FileArchive,
  FileDown,
  FileText,
  IndianRupee,
  Link2,
  Mail,
  MessageCircle,
  MoreHorizontal,
  Palette,
  Pencil,
  Plus,
  PlusCircle,
  Printer,
  Receipt,
  Search,
  Settings,
  Trash2,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  companyApi,
  financeApi,
  formatINR,
  INDIAN_STATES,
  materialsApi,
  partiesApi,
  todayISO,
  type CompanyProfileData,
  type DocType,
  type DocumentDetail,
  type DocumentItemInput,
  type DocumentSummary,
  type MaterialRecord,
  type PartyRecord,
} from "@/api/phpClient";
import { toast } from "@/hooks/use-toast";
import { PaginationBar } from "@/components/admin/PaginationBar";
import {
  SearchableCombobox,
  type ComboboxOption,
} from "@/components/admin/SearchableCombobox";
import { PageHeader } from "@/components/admin/PageHeader";
import { StatCard } from "@/components/admin/StatCard";
import { SegmentedTabs } from "@/components/admin/SegmentedTabs";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { EmptyState } from "@/components/admin/EmptyState";
import { TableRowsSkeleton } from "@/components/admin/LoadingState";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { DatePickerField } from "@/components/admin/DatePickerField";
import { useUserStore } from "@/stores/user-store";
import { isOwnerRole } from "@/components/auth/AuthGuard";
import { InvoiceTemplateEditor } from "@/components/admin/InvoiceTemplateEditor";
import {
  borderWidthToPx,
  fontFamilyToCss,
  loadInvoiceTemplate,
  saveInvoiceTemplate,
  type InvoiceTemplateConfig,
} from "@/components/admin/invoiceTemplate";

const DOC_LABELS: Record<DocType, string> = {
  quotation: "Quotation",
  invoice: "Tax Invoice",
  challan: "Delivery Challan",
  vendor_bill: "Vendor Bill",
};

const PRINT_TITLES: Record<DocType, string> = {
  quotation: "Quotation",
  invoice: "Invoice",
  challan: "Delivery Challan",
  vendor_bill: "Vendor Bill",
};

const TAB_ITEMS = [
  { value: "all", label: "All" },
  { value: "invoice", label: "Invoices" },
  { value: "quotation", label: "Quotations" },
  { value: "challan", label: "Challans" },
  { value: "vendor_bill", label: "Vendor Bills" },
] as const;

const CREATE_TYPE_TABS = [
  { value: "invoice", label: "Invoice" },
  { value: "quotation", label: "Estimate / Quote" },
  { value: "challan", label: "Challan" },
  { value: "vendor_bill", label: "Vendor Bill" },
] as const;

const EMPTY_ITEM = (): DocumentItemInput => ({
  material_id: null,
  item_name: "",
  description: "",
  hsn_code: "",
  quantity: 1,
  unit: "nos",
  rate: 0,
  discount_percent: 0,
  gst_rate: 18,
});

function formatDMY(iso: string | undefined | null): string {
  if (!iso) return "";
  const parts = iso.slice(0, 10).split("-");
  if (parts.length !== 3) return iso;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

function formatPlainAmount(val: number | string | undefined | null): string {
  const num = Number(val ?? 0);
  if (!Number.isFinite(num)) return "0.00";
  return new Intl.NumberFormat("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(num);
}

function inrWords(amount: number): string {
  const num = Math.round(Number(amount) || 0);
  if (num === 0) return "Zero Rupees only";
  const a = [
    "",
    "One",
    "Two",
    "Three",
    "Four",
    "Five",
    "Six",
    "Seven",
    "Eight",
    "Nine",
    "Ten",
    "Eleven",
    "Twelve",
    "Thirteen",
    "Fourteen",
    "Fifteen",
    "Sixteen",
    "Seventeen",
    "Eighteen",
    "Nineteen",
  ];
  const b = [
    "",
    "",
    "Twenty",
    "Thirty",
    "Forty",
    "Fifty",
    "Sixty",
    "Seventy",
    "Eighty",
    "Ninety",
  ];
  const twoDigits = (n: number): string =>
    n < 20 ? a[n] : `${b[Math.floor(n / 10)]}${n % 10 ? " " + a[n % 10] : ""}`;
  const threeDigits = (n: number): string => {
    const h = Math.floor(n / 100);
    const r = n % 100;
    return `${h ? a[h] + " Hundred" : ""}${h && r ? " " : ""}${
      r ? twoDigits(r) : ""
    }`;
  };
  let n = num;
  const crore = Math.floor(n / 10000000);
  n %= 10000000;
  const lakh = Math.floor(n / 100000);
  n %= 100000;
  const thousand = Math.floor(n / 1000);
  n %= 1000;
  const rest = n;
  const parts: string[] = [];
  if (crore) parts.push(`${threeDigits(crore)} Crore`);
  if (lakh) parts.push(`${twoDigits(lakh)} Lakh`);
  if (thousand) parts.push(`${twoDigits(thousand)} Thousand`);
  if (rest) parts.push(threeDigits(rest));
  return `${parts.join(" ")} Rupees only`;
}

interface NumberSeriesRow {
  id: string;
  prefix: string;
  nextNumber: string;
  suffix: string;
  isDefault: boolean;
}

interface DocNumberConfig {
  mode: "auto" | "manual";
  series: NumberSeriesRow[];
}

const NUMBER_SERIES_STORAGE_KEY = "mj_doc_number_series_v1";

const DEFAULT_NUMBER_CONFIGS: Record<DocType, DocNumberConfig> = {
  invoice: {
    mode: "auto",
    series: [{ id: "inv-default", prefix: "INV-", nextNumber: "011", suffix: "", isDefault: true }],
  },
  quotation: {
    mode: "auto",
    series: [{ id: "qtn-default", prefix: "QTN-", nextNumber: "001", suffix: "", isDefault: true }],
  },
  challan: {
    mode: "auto",
    series: [{ id: "dc-default", prefix: "DC-", nextNumber: "001", suffix: "", isDefault: true }],
  },
  vendor_bill: {
    mode: "auto",
    series: [{ id: "bill-default", prefix: "BILL-", nextNumber: "001", suffix: "", isDefault: true }],
  },
};

function formatSeriesPreview(row: Pick<NumberSeriesRow, "prefix" | "nextNumber" | "suffix">): string {
  return `${row.prefix || ""}${row.nextNumber || "1"}${row.suffix || ""}`;
}

function incrementPaddedNumber(numStr: string): string {
  const raw = (numStr || "1").trim();
  const digits = raw.replace(/\D/g, "");
  if (!digits) return "1";
  const next = Number(digits) + 1;
  return String(next).padStart(digits.length, "0");
}

function loadNumberConfigs(): Record<DocType, DocNumberConfig> {
  try {
    const raw = localStorage.getItem(NUMBER_SERIES_STORAGE_KEY);
    if (!raw) return DEFAULT_NUMBER_CONFIGS;
    const parsed = JSON.parse(raw) as Partial<Record<DocType, DocNumberConfig>>;
    return {
      invoice: parsed.invoice?.series?.length ? parsed.invoice : DEFAULT_NUMBER_CONFIGS.invoice,
      quotation: parsed.quotation?.series?.length ? parsed.quotation : DEFAULT_NUMBER_CONFIGS.quotation,
      challan: parsed.challan?.series?.length ? parsed.challan : DEFAULT_NUMBER_CONFIGS.challan,
      vendor_bill: parsed.vendor_bill?.series?.length ? parsed.vendor_bill : DEFAULT_NUMBER_CONFIGS.vendor_bill,
    };
  } catch {
    return DEFAULT_NUMBER_CONFIGS;
  }
}

function saveNumberConfigs(configs: Record<DocType, DocNumberConfig>) {
  try {
    localStorage.setItem(NUMBER_SERIES_STORAGE_KEY, JSON.stringify(configs));
  } catch {
    // ignore storage errors
  }
}

function getDefaultPreviewForType(cfg: DocNumberConfig): string {
  if (cfg.mode !== "auto" || !cfg.series.length) return "";
  const chosen = cfg.series.find((s) => s.isDefault) || cfg.series[0];
  return formatSeriesPreview(chosen);
}

function extractPanFromGstin(gstin?: string): string {
  const g = (gstin || "").trim().toUpperCase();
  if (g.length === 15) return g.slice(2, 12);
  return "";
}

function currentMonthISO(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

function monthRangeISO(ym: string): { from: string; to: string; label: string } {
  const [yStr, mStr] = ym.split("-");
  const y = Number(yStr) || new Date().getFullYear();
  const m = Number(mStr) || 1;
  const lastDay = new Date(y, m, 0).getDate();
  const label = new Date(y, m - 1, 1).toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric",
  });
  const mm = String(m).padStart(2, "0");
  return {
    from: `${y}-${mm}-01`,
    to: `${y}-${mm}-${String(lastDay).padStart(2, "0")}`,
    label,
  };
}

function shiftMonthISO(ym: string, delta: number): string {
  const [yStr, mStr] = ym.split("-");
  const d = new Date(Number(yStr) || 2026, (Number(mStr) || 1) - 1 + delta, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

function currentFinancialYearISO(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = now.getMonth() + 1;
  return m >= 4 ? `${y}-${String(y + 1).slice(-2)}` : `${y - 1}-${String(y).slice(-2)}`;
}

function fyFromDateISO(iso: string): string {
  const m = /^(\d{4})-(\d{2})/.exec(iso || "");
  if (!m) return currentFinancialYearISO();
  const y = Number(m[1]);
  const mo = Number(m[2]);
  return mo >= 4 ? `${y}-${String(y + 1).slice(-2)}` : `${y - 1}-${String(y).slice(-2)}`;
}

function fyRangeISO(fy: string): { from: string; to: string; label: string } {
  const m = /^(\d{4})-(\d{2})$/.exec(fy);
  const startY = m ? Number(m[1]) : Number(currentFinancialYearISO().slice(0, 4));
  const endY = startY + 1;
  return {
    from: `${startY}-04-01`,
    to: `${endY}-03-31`,
    label: `FY ${startY}-${String(endY).slice(-2)}`,
  };
}

/**
 * Compute the next FY-resetting GST invoice number (`INV-001`, `INV-002`, ...)
 * strictly from existing `INV-*` / `MJF/INV*` invoices in the target Financial Year.
 * On April 1 of a new FY (e.g. 2027-04-01 -> FY 2027-28), resets to `INV-001`.
 */
function computeNextInvNumberForFy(
  docs: DocumentSummary[],
  docDateIso: string,
  fallback: string
): string {
  const targetFy = fyFromDateISO(docDateIso);
  let maxSeq = 0;
  for (const d of docs) {
    if (d.doc_type !== "invoice") continue;
    const num = (d.doc_number || "").trim();
    if (!/^(INV-|MJF\/INV)/i.test(num)) continue;
    const rowFy = fyFromDateISO((d.doc_date || "").slice(0, 10));
    if (rowFy !== targetFy) continue;
    const m = /(\d+)$/.exec(num);
    if (m) {
      const val = Number(m[1]);
      if (val > maxSeq) maxSeq = val;
    }
  }
  if (maxSeq === 0 && !docs.length) return fallback || "INV-001";
  return `INV-${String(maxSeq + 1).padStart(3, "0")}`;
}

const BillingPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const user = useUserStore((s) => s.user);
  const canEdit = isOwnerRole(user?.role as string);
  const isAccountant = !canEdit;
  const [accountantPeriod, setAccountantPeriod] = useState<"month" | "fy">("month");
  const [selectedMonth, setSelectedMonth] = useState<string>(() =>
    currentMonthISO()
  );
  const [selectedFy, setSelectedFy] = useState<string>(() =>
    currentFinancialYearISO()
  );
  const [viewMode, setViewMode] = useState<"list" | "create" | "view">("list");
  const [tab, setTab] = useState<"all" | DocType>(
    isAccountant
      ? "invoice"
      : (searchParams.get("tab") as "all" | DocType) || "all"
  );
  const [docs, setDocs] = useState<DocumentSummary[]>([]);
  const [parties, setParties] = useState<PartyRecord[]>([]);
  const [materials, setMaterials] = useState<MaterialRecord[]>([]);
  const [company, setCompany] = useState<CompanyProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // Full-page Create / Edit form state
  const [editingDocId, setEditingDocId] = useState<number | null>(null);
  const [docType, setDocType] = useState<DocType>("invoice");
  const [docNumber, setDocNumber] = useState("");
  const [partyId, setPartyId] = useState("");
  const [docDate, setDocDate] = useState(todayISO());
  const [dueDate, setDueDate] = useState(todayISO());
  const [placeOfSupply, setPlaceOfSupply] = useState("24");
  const [siteName, setSiteName] = useState("");
  const [billingAddress, setBillingAddress] = useState("");
  const [shippingAddress, setShippingAddress] = useState("");
  const [taxMode, setTaxMode] = useState<"exclusive" | "inclusive">("exclusive");
  const [itemAccounts, setItemAccounts] = useState<string[]>(["Sales"]);
  const [discountType, setDiscountType] = useState<"percent" | "amount">("percent");
  const [discountValue, setDiscountValue] = useState<number>(0);
  const [receiveNow, setReceiveNow] = useState(false);
  const [receiveMode, setReceiveMode] = useState<"bank" | "upi" | "cash" | "cheque">("bank");
  const [receiveRef, setReceiveRef] = useState("");
  const [notes, setNotes] = useState("Thank you for your business.");
  const [terms, setTerms] = useState("");
  const [showAdditional, setShowAdditional] = useState(false);
  const [items, setItems] = useState<DocumentItemInput[]>([EMPTY_ITEM()]);
  const [enquiryId, setEnquiryId] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [loadingLastItems, setLoadingLastItems] = useState(false);
  const [numberConfigs, setNumberConfigs] = useState<Record<DocType, DocNumberConfig>>(() =>
    loadNumberConfigs()
  );
  const [showNumSettings, setShowNumSettings] = useState(false);
  const [draftNumConfig, setDraftNumConfig] = useState<DocNumberConfig>(
    () => loadNumberConfigs().invoice
  );
  const [editingSeriesId, setEditingSeriesId] = useState<string | null>(null);
  const viewWrapRef = useRef<HTMLDivElement>(null);
  const customerPanelRef = useRef<HTMLDivElement>(null);

  // Payment modal (small focused action dialog)
  const [payDoc, setPayDoc] = useState<DocumentSummary | null>(null);
  const [payForm, setPayForm] = useState({
    amount: "",
    payment_date: todayISO(),
    payment_mode: "bank" as "cash" | "upi" | "bank" | "cheque",
    reference_no: "",
    notes: "",
  });

  // Full-page Print / View state
  const [viewDoc, setViewDoc] = useState<DocumentDetail | null>(null);
  const [invoiceTemplate, setInvoiceTemplate] = useState<InvoiceTemplateConfig>(
    () => loadInvoiceTemplate()
  );
  const [showTemplateEditor, setShowTemplateEditor] = useState(false);
  const [simulatePrint, setSimulatePrint] = useState(false);

  const handleUpdateTemplate = (next: InvoiceTemplateConfig) => {
    setInvoiceTemplate(next);
    saveInvoiceTemplate(next);
  };

  // Keep @page margin at 0mm to suppress Windows Chrome/Edge URL/date/"Admin" print headers & footers,
  // and apply the template's margin as balanced internal padding on the A4 sheet itself.
  useEffect(() => {
    const styleId = "mj-print-page-style";
    let styleEl = document.getElementById(styleId) as HTMLStyleElement | null;
    if (!styleEl) {
      styleEl = document.createElement("style");
      styleEl.id = styleId;
      document.head.appendChild(styleEl);
    }
    const margin = Math.max(4, Math.min(20, Number(invoiceTemplate.paperMarginMm) || 8));
    document.documentElement.style.setProperty("--mj-print-margin", `${margin}mm`);
    styleEl.textContent = `@page { size: A4 portrait; margin: 0 !important; }`;
  }, [invoiceTemplate.paperMarginMm]);

  // Use clean invoice number as PDF filename / print title instead of "Admin"
  useEffect(() => {
    if (!viewDoc) return;
    let prevTitle = document.title;
    const onBeforePrint = () => {
      prevTitle = document.title;
      const docLabel = viewDoc.doc_number || PRINT_TITLES[viewDoc.doc_type] || "Invoice";
      document.title = `${docLabel} - MJ Fabrication`;
    };
    const onAfterPrint = () => {
      document.title = prevTitle;
    };
    window.addEventListener("beforeprint", onBeforePrint);
    window.addEventListener("afterprint", onAfterPrint);
    return () => {
      window.removeEventListener("beforeprint", onBeforePrint);
      window.removeEventListener("afterprint", onAfterPrint);
    };
  }, [viewDoc]);

  // Delete confirm dialog
  const [deleteTarget, setDeleteTarget] = useState<DocumentSummary | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Quick-edit Customer / Vendor directly from invoice dropdown
  const [quickEditParty, setQuickEditParty] = useState<PartyRecord | null>(null);
  const [quickPartyForm, setQuickPartyForm] = useState({
    name: "",
    company_name: "",
    phone: "",
    email: "",
    gstin: "",
    state_code: "24",
    address: "",
  });
  const [savingQuickParty, setSavingQuickParty] = useState(false);

  // Quick-edit Item directly from invoice line dropdown
  const [quickEditItemIdx, setQuickEditItemIdx] = useState<number | null>(null);
  const [quickItemForm, setQuickItemForm] = useState({
    item_name: "",
    hsn_code: "",
    unit: "nos",
    rate: 0,
    gst_rate: 18,
    material_id: null as number | null,
    updateCatalog: false,
  });
  const [savingQuickItem, setSavingQuickItem] = useState(false);

  const openQuickEditParty = (party: PartyRecord | null) => {
    if (!party) return;
    setQuickEditParty(party);
    setQuickPartyForm({
      name: party.name || "",
      company_name: party.company_name || "",
      phone: party.phone || "",
      email: party.email || "",
      gstin: party.gstin || "",
      state_code: party.state_code || "24",
      address: party.address || "",
    });
  };

  const handleSaveQuickParty = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickEditParty) return;
    if (!quickPartyForm.name.trim()) {
      toast({ title: "Name is required", variant: "destructive" });
      return;
    }
    setSavingQuickParty(true);
    try {
      const updatedParty: PartyRecord = {
        ...quickEditParty,
        name: quickPartyForm.name.trim(),
        company_name: quickPartyForm.company_name.trim(),
        phone: quickPartyForm.phone.trim(),
        email: quickPartyForm.email.trim(),
        gstin: quickPartyForm.gstin.trim().toUpperCase(),
        state_code: quickPartyForm.state_code || "24",
        address: quickPartyForm.address.trim(),
      };
      await partiesApi.update(quickEditParty.id, updatedParty);
      setParties((prev) =>
        prev.map((p) => (p.id === updatedParty.id ? updatedParty : p))
      );
      if (String(updatedParty.id) === partyId) {
        const addrBits = [updatedParty.address];
        if (updatedParty.gstin) addrBits.push(`GSTN : ${updatedParty.gstin}`);
        setBillingAddress(addrBits.filter(Boolean).join(", "));
        if (updatedParty.state_code) setPlaceOfSupply(updatedParty.state_code);
      }
      toast({
        title: `${docType === "vendor_bill" ? "Vendor" : "Customer"} updated`,
        description: updatedParty.name,
      });
      setQuickEditParty(null);
    } catch (err) {
      toast({
        title: "Could not update party",
        description: (err as Error).message,
        variant: "destructive",
      });
    } finally {
      setSavingQuickParty(false);
    }
  };

  const openQuickEditItem = (idx: number) => {
    const row = items[idx];
    if (!row) return;
    setQuickEditItemIdx(idx);
    setQuickItemForm({
      item_name: row.item_name || "",
      hsn_code: row.hsn_code || "",
      unit: row.unit || "nos",
      rate: Number(row.rate || 0),
      gst_rate: Number(row.gst_rate ?? 18),
      material_id: row.material_id ?? null,
      updateCatalog: false,
    });
  };

  const handleSaveQuickItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (quickEditItemIdx === null) return;
    const cleanName = quickItemForm.item_name.trim();
    if (!cleanName) {
      toast({ title: "Item name is required", variant: "destructive" });
      return;
    }
    setSavingQuickItem(true);
    try {
      updateItem(quickEditItemIdx, {
        item_name: cleanName,
        hsn_code: quickItemForm.hsn_code.trim(),
        unit: quickItemForm.unit.trim() || "nos",
        rate: Number(quickItemForm.rate || 0),
        gst_rate: Number(quickItemForm.gst_rate ?? 18),
      });

      if (quickItemForm.updateCatalog && quickItemForm.material_id) {
        const existingMat = materials.find(
          (m) => m.id === quickItemForm.material_id
        );
        if (existingMat) {
          const updatedMat: MaterialRecord = {
            ...existingMat,
            name: cleanName,
            hsn_code: quickItemForm.hsn_code.trim(),
            unit: quickItemForm.unit.trim() || "nos",
            gst_rate: Number(quickItemForm.gst_rate ?? 18),
            buy_rate:
              docType === "vendor_bill"
                ? Number(quickItemForm.rate || 0)
                : existingMat.buy_rate,
            sell_rate:
              docType === "vendor_bill"
                ? existingMat.sell_rate
                : Number(quickItemForm.rate || 0),
          };
          await materialsApi.update(existingMat.id, updatedMat);
          setMaterials((prev) =>
            prev.map((m) => (m.id === updatedMat.id ? updatedMat : m))
          );
        }
      }

      toast({
        title: "Item updated",
        description: quickItemForm.updateCatalog && quickItemForm.material_id
          ? `${cleanName} · updated on bill & catalog`
          : cleanName,
      });
      setQuickEditItemIdx(null);
    } catch (err) {
      toast({
        title: "Updated on bill, catalog save failed",
        description: (err as Error).message,
        variant: "destructive",
      });
    } finally {
      setSavingQuickItem(false);
    }
  };

  // Sync URL ?tab= changes (e.g. from global search or sidebar)
  useEffect(() => {
    if (isAccountant) {
      if (tab !== "invoice") setTab("invoice");
      return;
    }
    const paramTab = searchParams.get("tab") as "all" | DocType | null;
    if (
      paramTab &&
      ["all", "quotation", "invoice", "challan", "vendor_bill"].includes(paramTab) &&
      paramTab !== tab
    ) {
      setTab(paramTab);
      setPage(1);
    }
  }, [searchParams, tab, isAccountant]);

  const activeMonthRange = monthRangeISO(selectedMonth);
  const activeFyRange = fyRangeISO(selectedFy);
  const activeAccountantRange =
    accountantPeriod === "fy" ? activeFyRange : activeMonthRange;

  const fyOptions = Array.from(
    new Set([
      currentFinancialYearISO(),
      ...docs
        .filter((d) => d.doc_type === "invoice" && d.doc_date)
        .map((d) => fyFromDateISO((d.doc_date || "").slice(0, 10))),
    ])
  ).sort((a, b) => b.localeCompare(a));

  const loadAll = async (filterTab = isAccountant ? "invoice" : tab) => {
    setLoading(true);
    try {
      const [dRes, pRes, mRes, cRes] = await Promise.all([
        financeApi.list(isAccountant ? "invoice" : filterTab),
        partiesApi.list("all"),
        canEdit ? materialsApi.list() : Promise.resolve({ data: [] as MaterialRecord[] }),
        companyApi.get(),
      ]);
      setDocs(dRes.data || []);
      setParties(pRes.data || []);
      setMaterials(mRes.data || []);
      const comp = cRes.data || null;
      setCompany(comp);
      if (comp?.terms && !terms) {
        setTerms(comp.terms);
      }
    } catch (err) {
      toast({
        title: "Failed to load billing data",
        description: (err as Error).message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll(tab);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab]);

  const openCreatePage = (type: DocType, enq?: string | null) => {
    const startDate = todayISO();
    setEditingDocId(null);
    setDocType(type);
    setDocNumber(
      type === "invoice"
        ? computeNextInvNumberForFy(
            docs,
            startDate,
            getDefaultPreviewForType(numberConfigs[type])
          )
        : getDefaultPreviewForType(numberConfigs[type])
    );
    setPartyId("");
    setDocDate(startDate);
    setDueDate(startDate);
    setPlaceOfSupply(company?.state_code || "24");
    setSiteName("");
    setBillingAddress("");
    setShippingAddress("");
    setTaxMode("exclusive");
    setItemAccounts([type === "vendor_bill" ? "Purchase" : "Sales"]);
    setDiscountType("percent");
    setDiscountValue(0);
    setReceiveNow(false);
    setReceiveMode("bank");
    setReceiveRef("");
    setNotes("Thank you for your business.");
    setTerms(company?.terms || "General Terms & Conditions apply.");
    setShowAdditional(false);
    setEnquiryId(enq ? Number(enq) : null);
    setItems([EMPTY_ITEM()]);
    setViewMode("create");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const openEditPage = async (docId: number) => {
    try {
      const res = await financeApi.get(docId);
      const d = res.data;
      setEditingDocId(d.id);
      setDocType(d.doc_type);
      setDocNumber(d.doc_number);
      setPartyId(String(d.party_id));
      setDocDate(d.doc_date?.slice(0, 10) || todayISO());
      setDueDate(d.due_date?.slice(0, 10) || d.doc_date?.slice(0, 10) || todayISO());
      setPlaceOfSupply(d.place_of_supply || company?.state_code || "24");
      setSiteName(d.site_name || "");
      const party = parties.find((p) => p.id === d.party_id);
      const addrBits = [d.party_address || party?.address || ""];
      if (d.party_gstin) addrBits.push(`GSTN : ${d.party_gstin}`);
      setBillingAddress(addrBits.filter(Boolean).join(", "));
      setShippingAddress(
        d.site_name || (d.party_address ? d.party_address : "")
      );
      setTaxMode("exclusive");
      setDiscountType("percent");
      setDiscountValue(0);
      setReceiveNow(false);
      setReceiveRef("");
      setNotes(d.notes || "Thank you for your business.");
      setTerms(d.terms || company?.terms || "General Terms & Conditions apply.");
      setShowAdditional(false);
      setEnquiryId(null);
      setItems(
        d.items.length
          ? d.items.map((it) => ({
              material_id: it.material_id ?? null,
              item_name: it.item_name,
              description: it.description || "",
              hsn_code: it.hsn_code || "",
              quantity: Number(it.quantity),
              unit: it.unit || "nos",
              rate: Number(it.rate),
              discount_percent: Number(it.discount_percent || 0),
              gst_rate: Number(it.gst_rate ?? 18),
            }))
          : [EMPTY_ITEM()]
      );
      setItemAccounts(
        (d.items.length ? d.items : [null]).map(() =>
          d.doc_type === "vendor_bill" ? "Purchase" : "Sales"
        )
      );
      setViewMode("create");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      toast({
        title: "Failed to load document for editing",
        description: (err as Error).message,
        variant: "destructive",
      });
    }
  };

  // GSAP entrance animation when switching between List / Create / View modes
  useEffect(() => {
    const el = viewWrapRef.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        { opacity: 0, y: 12 },
        { opacity: 1, y: 0, duration: 0.28, ease: "power2.out", clearProps: "transform" }
      );
    }, el);
    return () => ctx.revert();
  }, [viewMode]);

  // GSAP reveal when customer details strip opens
  useEffect(() => {
    const el = customerPanelRef.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        { opacity: 0, y: -6 },
        { opacity: 1, y: 0, duration: 0.24, ease: "power2.out", clearProps: "transform" }
      );
    }, el);
    return () => ctx.revert();
  }, [partyId, showAdditional]);

  // Open full Create page from ?new=quotation&enquiry_id=X
  useEffect(() => {
    const newParam = searchParams.get("new") as DocType | null;
    if (
      canEdit &&
      newParam &&
      ["quotation", "invoice", "challan", "vendor_bill"].includes(newParam)
    ) {
      openCreatePage(newParam, searchParams.get("enquiry_id"));
      const next = new URLSearchParams(searchParams);
      next.delete("new");
      next.delete("enquiry_id");
      setSearchParams(next, { replace: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams, setSearchParams]);

  // Support deep-linking from copied invoice links (?view=ID)
  useEffect(() => {
    const viewParam = searchParams.get("view");
    if (viewParam && /^\d+$/.test(viewParam)) {
      handleViewPrint(Number(viewParam));
      const next = new URLSearchParams(searchParams);
      next.delete("view");
      setSearchParams(next, { replace: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams, setSearchParams]);

  const companyState = company?.state_code || "24";
  const isInterstate = placeOfSupply !== companyState;

  const filtered = docs.filter((d) => {
    if (
      isAccountant &&
      (d.doc_type !== "invoice" || !/^(INV|MJF\/INV)/i.test(d.doc_number || ""))
    ) {
      return false;
    }
    const iso = (d.doc_date || "").slice(0, 10);
    if (isAccountant) {
      if (iso < activeAccountantRange.from || iso > activeAccountantRange.to) return false;
    } else {
      if (dateFrom && iso < dateFrom) return false;
      if (dateTo && iso > dateTo) return false;
    }
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      d.doc_number.toLowerCase().includes(q) ||
      (d.party_name || "").toLowerCase().includes(q) ||
      (d.site_name || "").toLowerCase().includes(q)
    );
  });

  // Live summary computed from active filtered view (updates with From/To & Search!)
  const summaryTotal = filtered.reduce((s, d) => s + Number(d.grand_total || 0), 0);
  const summaryDue = filtered.reduce((s, d) => {
    if (!["invoice", "vendor_bill"].includes(d.doc_type)) return s;
    return s + Math.max(0, Number(d.grand_total) - Number(d.paid_amount));
  }, 0);
  const summaryPaid = filtered.filter((d) => d.status === "paid").length;

  const pagedDocs = filtered.slice((page - 1) * pageSize, page * pageSize);
  const allPageSelected =
    pagedDocs.length > 0 && pagedDocs.every((d) => selectedIds.includes(d.id));
  const toggleSelectRow = (id: number) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };
  const toggleSelectPage = () => {
    if (allPageSelected) {
      const pageSet = new Set(pagedDocs.map((d) => d.id));
      setSelectedIds((prev) => prev.filter((id) => !pageSet.has(id)));
    } else {
      setSelectedIds((prev) =>
        Array.from(new Set([...prev, ...pagedDocs.map((d) => d.id)]))
      );
    }
  };

  const applicableParties = parties.filter((p) =>
    docType === "vendor_bill"
      ? p.party_type === "vendor" || p.party_type === "both"
      : p.party_type === "client" || p.party_type === "both"
  );
  const selectedParty = parties.find((p) => String(p.id) === partyId) || null;

  const partyOptions: ComboboxOption[] = applicableParties.map((p) => ({
    value: String(p.id),
    label: p.name,
    sublabel: [p.company_name, p.gstin, p.phone].filter(Boolean).join(" · "),
    keywords: `${p.name} ${p.company_name || ""} ${p.gstin || ""} ${
      p.phone || ""
    }`,
  }));

  const stateOptions: ComboboxOption[] = INDIAN_STATES.map((s) => ({
    value: s.code,
    label: `${s.name} (${s.code})`,
    keywords: `${s.code} ${s.name}`,
  }));

  const materialOptions: ComboboxOption[] = materials.map((m) => ({
    value: String(m.id),
    label: m.name,
    sublabel: [
      m.hsn_code ? `HSN: ${m.hsn_code}` : "",
      m.unit,
      Number(m.sell_rate || m.buy_rate || 0) > 0
        ? formatINR(docType === "vendor_bill" ? m.buy_rate : m.sell_rate)
        : "",
    ]
      .filter(Boolean)
      .join(" · "),
    keywords: `${m.name} ${m.hsn_code || ""} ${m.category || ""}`,
  }));

  const updateItem = (idx: number, patch: Partial<DocumentItemInput>) => {
    setItems((prev) =>
      prev.map((row, i) => (i === idx ? { ...row, ...patch } : row))
    );
  };

  const pickMaterial = (idx: number, matId: string) => {
    const mat = materials.find((m) => String(m.id) === matId);
    if (!mat) return;
    updateItem(idx, {
      material_id: mat.id,
      item_name: mat.name,
      hsn_code: mat.hsn_code || "",
      unit: mat.unit || "kg",
      rate:
        docType === "vendor_bill"
          ? Number(mat.buy_rate || 0)
          : Number(mat.sell_rate || mat.buy_rate || 0),
      gst_rate: Number(mat.gst_rate ?? 18),
    });
  };

  const handleSelectParty = (val: string) => {
    setPartyId(val);
    const p = parties.find((x) => String(x.id) === val);
    if (!p) {
      setBillingAddress("");
      setShippingAddress("");
      return;
    }
    if (p.state_code) setPlaceOfSupply(p.state_code);
    const stateName =
      INDIAN_STATES.find((s) => s.code === (p.state_code || "24"))?.name ||
      "Gujarat";
    const pan = extractPanFromGstin(p.gstin);
    const billParts = [
      p.address || "",
      p.gstin ? `GSTIN : ${p.gstin}` : "",
      pan ? `PAN : ${pan}` : "",
      p.phone ? `Ph : ${p.phone}` : "",
    ].filter(Boolean);
    setBillingAddress(billParts.join(", "));
    setShippingAddress(p.address ? `${p.address}, ${stateName}, India` : `${stateName}, India`);
  };

  const lastDocForParty = partyId
    ? docs.find(
        (d) =>
          String(d.party_id) === partyId &&
          d.doc_type === (docType === "vendor_bill" ? "vendor_bill" : "invoice")
      )
    : undefined;

  const handleLoadLastInvoiceItems = async () => {
    if (!lastDocForParty) return;
    setLoadingLastItems(true);
    try {
      const res = await financeApi.get(lastDocForParty.id);
      const prevItems = res.data?.items || [];
      if (prevItems.length === 0) {
        toast({ title: "No line items found on previous invoice" });
        return;
      }
      setItems(
        prevItems.map((it) => ({
          material_id: it.material_id ?? null,
          item_name: it.item_name,
          description: it.description || "",
          hsn_code: it.hsn_code || "",
          quantity: Number(it.quantity) || 1,
          unit: it.unit || "nos",
          rate: Number(it.rate) || 0,
          discount_percent: Number(it.discount_percent) || 0,
          gst_rate: Number(it.gst_rate ?? 18),
        }))
      );
      setItemAccounts(
        prevItems.map(() => (docType === "vendor_bill" ? "Purchase" : "Sales"))
      );
      toast({
        title: `Loaded items from ${lastDocForParty.doc_number}`,
      });
    } catch (err) {
      toast({
        title: "Could not load previous items",
        description: (err as Error).message,
        variant: "destructive",
      });
    } finally {
      setLoadingLastItems(false);
    }
  };

  // Compute live subtotal / discount / GST / round off / grand total (supports Tax Exclusive & Tax Inclusive)
  const rawBaseTotal = items.reduce((sum, it) => {
    const qty = Number(it.quantity) || 0;
    const rate = Number(it.rate) || 0;
    const gst = Number(it.gst_rate) || 0;
    const effRate = taxMode === "inclusive" ? rate / (1 + gst / 100) : rate;
    return sum + qty * effRate;
  }, 0);

  const effectiveDiscountAmt =
    discountType === "percent"
      ? rawBaseTotal * (Math.min(100, Math.max(0, Number(discountValue) || 0)) / 100)
      : Math.min(rawBaseTotal, Math.max(0, Number(discountValue) || 0));

  const effectiveDiscountPct =
    rawBaseTotal > 0 ? (effectiveDiscountAmt / rawBaseTotal) * 100 : 0;

  const liveTotals = items.reduce(
    (acc, it) => {
      const qty = Number(it.quantity) || 0;
      const rate = Number(it.rate) || 0;
      const gst = Number(it.gst_rate) || 0;
      const effRate = taxMode === "inclusive" ? rate / (1 + gst / 100) : rate;
      const base = qty * effRate;
      const disc = base * (effectiveDiscountPct / 100);
      const taxable = base - disc;
      const tax = taxable * (gst / 100);
      return {
        subtotal: acc.subtotal + base,
        discount: acc.discount + disc,
        taxable: acc.taxable + taxable,
        tax: acc.tax + tax,
        grand: acc.grand + taxable + tax,
      };
    },
    { subtotal: 0, discount: 0, taxable: 0, tax: 0, grand: 0 }
  );

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!partyId) {
      toast({
        title: `Please select a ${
          docType === "vendor_bill" ? "vendor" : "customer"
        }`,
        variant: "destructive",
      });
      return;
    }
    const cleanItems = items
      .filter((i) => i.item_name.trim() !== "")
      .map((it) => {
        const gst = Number(it.gst_rate) || 0;
        const rate = Number(it.rate) || 0;
        const normalizedRate =
          taxMode === "inclusive" ? Number((rate / (1 + gst / 100)).toFixed(4)) : rate;
        return {
          ...it,
          rate: normalizedRate,
          discount_percent: Number(effectiveDiscountPct.toFixed(4)),
        };
      });
    if (cleanItems.length === 0) {
      toast({ title: "Add at least one line item", variant: "destructive" });
      return;
    }
    setSaving(true);
    try {
      let savedId: number;
      if (editingDocId !== null) {
        const res = await financeApi.update(editingDocId, {
          doc_type: docType,
          doc_number: docNumber.trim() || undefined,
          party_id: Number(partyId),
          doc_date: docDate,
          due_date: dueDate,
          place_of_supply: placeOfSupply,
          site_name: siteName,
          notes,
          terms,
          items: cleanItems,
        });
        savedId = res.id;
        toast({
          title: `${DOC_LABELS[docType]} updated`,
          description: `${res.doc_number} · ${formatINR(res.grand_total)}`,
        });
      } else {
        const res = await financeApi.create({
          doc_type: docType,
          doc_number: docNumber.trim() || undefined,
          party_id: Number(partyId),
          doc_date: docDate,
          due_date: dueDate,
          place_of_supply: placeOfSupply,
          site_name: siteName,
          notes,
          terms,
          enquiry_id: enquiryId,
          items: cleanItems,
        });
        savedId = res.id;

        if (
          receiveNow &&
          (docType === "invoice" || docType === "vendor_bill") &&
          res.grand_total > 0
        ) {
          try {
            await financeApi.recordPayment({
              party_id: Number(partyId),
              document_id: res.id,
              direction: docType === "vendor_bill" ? "out" : "in",
              amount: Number(res.grand_total),
              payment_date: docDate,
              payment_mode: receiveMode,
              reference_no: receiveRef.trim(),
              notes: `Settled on ${res.doc_number}`,
            });
          } catch {
            // Document saved; user can record payment from list view if needed
          }
        }

        // Auto-increment the matching numbering series in localStorage
        const activeCfg = numberConfigs[docType];
        if (activeCfg.mode === "auto") {
          const matchedIdx = activeCfg.series.findIndex(
            (s) => formatSeriesPreview(s) === docNumber.trim()
          );
          if (matchedIdx >= 0) {
            const updatedSeries = activeCfg.series.map((s, idx) =>
              idx === matchedIdx
                ? { ...s, nextNumber: incrementPaddedNumber(s.nextNumber) }
                : s
            );
            const nextConfigs = {
              ...numberConfigs,
              [docType]: { ...activeCfg, series: updatedSeries },
            };
            setNumberConfigs(nextConfigs);
            saveNumberConfigs(nextConfigs);
          }
        }

        toast({
          title: `${DOC_LABELS[docType]} saved`,
          description: `${res.doc_number} · ${formatINR(res.grand_total)}`,
        });
      }

      setEditingDocId(null);
      await loadAll(tab);
      const updated = await financeApi.get(savedId);
      setViewDoc(updated.data);
      setViewMode("view");
      if (!updated.data?.items || updated.data.items.length === 0) {
        toast({
          title: "Warning: Line items missing after save",
          description: "Please click Edit and re-save this document before sending it.",
          variant: "destructive",
        });
      }
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      toast({
        title: "Failed to save document",
        description: (err as Error).message,
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleConvert = async (
    doc: DocumentSummary,
    target: "invoice" | "challan"
  ) => {
    try {
      const res = await financeApi.convert(doc.id, target, todayISO());
      toast({
        title: `Converted to ${DOC_LABELS[target]}`,
        description: res.doc_number,
      });
      await loadAll(tab);
      if (viewMode === "view") {
        const nextDoc = await financeApi.get(res.id);
        setViewDoc(nextDoc.data);
      }
    } catch (err) {
      toast({
        title: "Conversion failed",
        description: (err as Error).message,
        variant: "destructive",
      });
    }
  };

  const handleRecordPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!payDoc) return;
    const amount = Number(payForm.amount);
    if (!amount || amount <= 0) return;
    setSaving(true);
    try {
      await financeApi.recordPayment({
        party_id: payDoc.party_id,
        document_id: payDoc.id,
        direction: payDoc.doc_type === "vendor_bill" ? "out" : "in",
        amount,
        payment_date: payForm.payment_date,
        payment_mode: payForm.payment_mode,
        reference_no: payForm.reference_no,
        notes: payForm.notes,
      });
      toast({ title: "Payment recorded" });
      setPayDoc(null);
      await loadAll(tab);
    } catch (err) {
      toast({
        title: "Payment failed",
        description: (err as Error).message,
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleViewPrint = async (id: number) => {
    try {
      const res = await financeApi.get(id);
      setViewDoc(res.data);
      setViewMode("view");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      toast({
        title: "Could not load document",
        description: (err as Error).message,
        variant: "destructive",
      });
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await financeApi.remove(deleteTarget.id);
      toast({ title: "Document deleted" });
      const deletedId = deleteTarget.id;
      setDeleteTarget(null);
      await loadAll(tab);
      if (viewDoc?.id === deletedId) {
        setViewDoc(null);
        setViewMode("list");
      }
    } catch (err) {
      toast({
        title: "Delete failed",
        description: (err as Error).message,
        variant: "destructive",
      });
    } finally {
      setDeleting(false);
    }
  };

  /* ------------------------------------------------------------------------ */
  /*                    VIEW 1: FULL-PAGE ZYBRA CREATE EDITOR                 */
  /* ------------------------------------------------------------------------ */
  if (viewMode === "create") {
    return (
      <div ref={viewWrapRef} className="space-y-5">
        <PageHeader
          title={
            editingDocId !== null
              ? `Edit ${DOC_LABELS[docType]} · ${docNumber || ""}`
              : `New ${DOC_LABELS[docType]}${
                  enquiryId ? ` · Enquiry #${enquiryId}` : ""
                }`
          }
          description={
            isInterstate
              ? "Interstate supply — IGST will be applied automatically."
              : "Intrastate supply — CGST + SGST will be split equally."
          }
          actions={
            <div className="flex flex-wrap items-center gap-2">
              <SegmentedTabs
                items={CREATE_TYPE_TABS}
                value={docType}
                onChange={(key) => {
                  const next = key as DocType;
                  setDocType(next);
                  setDocNumber(getDefaultPreviewForType(numberConfigs[next]));
                  setPartyId("");
                  setBillingAddress("");
                  setShippingAddress("");
                  setItemAccounts(
                    items.map(() => (next === "vendor_bill" ? "Purchase" : "Sales"))
                  );
                }}
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setViewMode("list")}
                className="gap-1.5"
              >
                <ArrowLeft className="w-4 h-4" />
                Back
              </Button>
            </div>
          }
        />

        {/* Full-Width Zybra-Style Document Sheet */}
        <form
          onSubmit={handleCreate}
          className="bg-white border border-border rounded-2xl shadow-sm"
        >
          <div className="px-6 py-4 border-b border-[#E5ECF5] flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-display text-base font-bold text-[#0F172A]">
              {PRINT_TITLES[docType]}
            </h3>
            <span className="text-xs font-medium text-slate-500">
              Tax mode:{" "}
              <strong className="text-[#1558B0]">
                {isInterstate
                  ? "Inter-State (IGST)"
                  : "Intra-State (CGST + SGST)"}
              </strong>
            </span>
          </div>

          <div className="p-5 sm:p-6 space-y-5">
            {/* Top Meta Grid — clean, spacious, zero overlap at any width */}
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-4 items-end">
                <div className="sm:col-span-2 lg:col-span-4 space-y-1.5 min-w-0">
                  <Label className="text-xs font-semibold text-[#DC2626]">
                    {docType === "vendor_bill"
                      ? "Vendor Name *"
                      : "Customer Name *"}
                  </Label>
                  <SearchableCombobox
                    options={partyOptions}
                    value={partyId}
                    onChange={(val) => handleSelectParty(val)}
                    onEditSelected={
                      canEdit && selectedParty
                        ? () => openQuickEditParty(selectedParty)
                        : undefined
                    }
                    editSelectedLabel="Edit"
                    placeholder={`Select ${
                      docType === "vendor_bill" ? "Vendor" : "Customer"
                    }`}
                    searchPlaceholder="Search name, GSTIN, phone..."
                    emptyText="No matching party found."
                  />
                </div>

                <div className="lg:col-span-2 space-y-1.5 min-w-0">
                  <Label className="text-xs font-semibold text-[#DC2626]">
                    {docType === "quotation" ? "Quote Date" : "Invoice Date"}
                  </Label>
                  <DatePickerField
                    aria-label="Document date"
                    value={docDate}
                    onChange={(nextIso) => {
                      const prevFy = fyFromDateISO(docDate);
                      const nextFy = fyFromDateISO(nextIso);
                      setDocDate(nextIso);
                      // Auto-reset / switch INV-NNN when changing date into another Financial Year
                      if (!editingDocId && docType === "invoice" && prevFy !== nextFy) {
                        setDocNumber(
                          computeNextInvNumberForFy(docs, nextIso, "INV-001")
                        );
                      }
                    }}
                    className="h-9 text-sm w-full"
                  />
                </div>

                <div className="lg:col-span-2 space-y-1.5 min-w-0">
                  <Label className="text-xs font-semibold text-slate-700">
                    Due Date
                  </Label>
                  <DatePickerField
                    aria-label="Due date"
                    value={dueDate}
                    onChange={setDueDate}
                    className="h-9 text-sm w-full"
                  />
                </div>

                <div className="lg:col-span-2 space-y-1.5 min-w-0">
                  <div className="flex items-center gap-1.5">
                    <Label className="text-xs font-semibold text-[#DC2626]">
                      {docType === "quotation" ? "Quote #" : "Invoice #"}
                    </Label>
                    <button
                      type="button"
                      title="Configure auto-number series"
                      aria-label="Configure invoice number settings"
                      onClick={() => {
                        setDraftNumConfig(
                          JSON.parse(JSON.stringify(numberConfigs[docType]))
                        );
                        setEditingSeriesId(null);
                        setShowNumSettings(true);
                      }}
                      className="text-slate-500 hover:text-[#1558B0] transition-colors p-0.5 rounded hover:bg-[#EAF2FD]"
                    >
                      <Settings className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  {numberConfigs[docType].mode === "auto" &&
                  editingDocId === null ? (
                    <Select
                      value={
                        docNumber ||
                        getDefaultPreviewForType(numberConfigs[docType])
                      }
                      onValueChange={(val) => setDocNumber(val)}
                    >
                      <SelectTrigger className="h-9 text-sm w-full bg-white font-medium tabular-nums">
                        <SelectValue placeholder="Select number" />
                      </SelectTrigger>
                      <SelectContent>
                        {numberConfigs[docType].series.map((s) => {
                          const preview = formatSeriesPreview(s);
                          return (
                            <SelectItem
                              key={s.id}
                              value={preview}
                              className="text-sm tabular-nums"
                            >
                              {preview}
                            </SelectItem>
                          );
                        })}
                      </SelectContent>
                    </Select>
                  ) : (
                    <Input
                      placeholder="Enter number manually"
                      className="h-9 text-sm w-full tabular-nums"
                      value={docNumber}
                      onChange={(e) => setDocNumber(e.target.value)}
                    />
                  )}
                </div>

                <div className="lg:col-span-2 space-y-1.5 min-w-0">
                  <Label className="text-xs font-semibold text-slate-700">
                    Place of Supply
                  </Label>
                  <SearchableCombobox
                    options={stateOptions}
                    value={placeOfSupply}
                    onChange={(val) => setPlaceOfSupply(val)}
                    placeholder="Select State"
                    searchPlaceholder="Search state..."
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-end gap-3">
                <div className="w-full sm:w-80 space-y-1.5">
                  <Label className="text-xs font-semibold text-slate-700">
                    Reference / PO / Site
                  </Label>
                  <Input
                    placeholder="e.g. PO #42 or Naroda Shed"
                    className="h-9 text-sm"
                    value={siteName}
                    onChange={(e) => setSiteName(e.target.value)}
                  />
                </div>

                <button
                  type="button"
                  onClick={() => setShowAdditional((s) => !s)}
                  className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg border border-[#DDE5F0] bg-white hover:bg-[#EAF2FD] hover:border-[#1558B0]/40 text-xs font-semibold text-[#1558B0] transition-colors shrink-0"
                >
                  Additional Fields
                  {selectedParty && !showAdditional && (
                    <span
                      title="Customer billing & shipping addresses ready"
                      className="w-1.5 h-1.5 rounded-full bg-[#1558B0]"
                    />
                  )}
                  <PlusCircle
                    className={`w-3.5 h-3.5 transition-transform duration-150 ${
                      showAdditional ? "rotate-45" : ""
                    }`}
                  />
                </button>
              </div>
            </div>

            {/* Billing & Shipping Address Strip — toggled cleanly by "Additional Fields +" */}
            {showAdditional && (
              <div
                ref={customerPanelRef}
                className="space-y-3 border-t border-b border-[#E5ECF5] py-4 bg-[#F8FAFD] -mx-5 sm:-mx-6 px-5 sm:px-6"
              >
                <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
                  <Label className="md:col-span-2 text-xs font-semibold text-slate-700">
                    Billing Address :
                  </Label>
                  <Input
                    className="md:col-span-10 h-9 bg-white text-xs"
                    placeholder="Auto-filled when you select a customer..."
                    value={billingAddress}
                    onChange={(e) => setBillingAddress(e.target.value)}
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
                  <Label className="md:col-span-2 text-xs font-semibold text-slate-700">
                    Shipping Address :
                  </Label>
                  <div className="md:col-span-10 flex flex-col sm:flex-row gap-2">
                    <Input
                      className="flex-1 h-9 bg-white text-xs"
                      placeholder="Site or delivery address..."
                      value={shippingAddress}
                      onChange={(e) => setShippingAddress(e.target.value)}
                    />
                    {billingAddress && (
                      <button
                        type="button"
                        onClick={() => setShippingAddress(billingAddress)}
                        className="h-9 px-3 rounded-lg border border-[#DDE5F0] bg-white hover:bg-[#EAF2FD] text-[11px] font-semibold text-[#1558B0] whitespace-nowrap shrink-0 transition-colors"
                      >
                        Same as Billing
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Utility Strip above table: Add last Invoice's Items + Tax Exclusive / Inclusive */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                {lastDocForParty && (
                  <button
                    type="button"
                    disabled={loadingLastItems}
                    onClick={handleLoadLastInvoiceItems}
                    className="text-xs font-semibold text-[#1558B0] hover:underline disabled:opacity-50"
                  >
                    {loadingLastItems
                      ? "Loading items..."
                      : `Add last ${
                          docType === "vendor_bill" ? "Bill's" : "Invoice's"
                        } Items (${lastDocForParty.doc_number})`}
                  </button>
                )}
              </div>
              <div className="w-44">
                <Select
                  value={taxMode}
                  onValueChange={(v) =>
                    setTaxMode(v as "exclusive" | "inclusive")
                  }
                >
                  <SelectTrigger className="h-8 text-xs bg-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="exclusive" className="text-xs">
                      Tax Exclusive
                    </SelectItem>
                    <SelectItem value="inclusive" className="text-xs">
                      Tax Inclusive
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Full-Width Bordered Line Items Table (matching Zybra columns) */}
            <div className="border border-[#CBD5E1] rounded-xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[900px] border-collapse text-xs">
                  <thead>
                    <tr className="bg-[#F4F7FC] border-b border-[#CBD5E1] text-[11px] uppercase tracking-[0.04em] text-slate-600">
                      <th className="py-2.5 px-3 text-left font-bold border-r border-[#E2E8F0] w-[26%]">
                        Item
                      </th>
                      <th className="py-2.5 px-3 text-left font-bold border-r border-[#E2E8F0] w-[20%]">
                        Description / HSN
                      </th>
                      <th className="py-2.5 px-2 text-right font-bold border-r border-[#E2E8F0] w-[9%]">
                        Qty
                      </th>
                      <th className="py-2.5 px-2 text-right font-bold border-r border-[#E2E8F0] w-[10%]">
                        Rate (₹)
                      </th>
                      <th className="py-2.5 px-2 text-left font-bold border-r border-[#E2E8F0] w-[11%]">
                        Account
                      </th>
                      <th className="py-2.5 px-2 text-center font-bold border-r border-[#E2E8F0] w-[11%]">
                        Tax ({isInterstate ? "IGST" : "GST"})
                      </th>
                      <th className="py-2.5 px-3 text-right font-bold w-[13%]">
                        Total
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.map((it, idx) => {
                      const qty = Number(it.quantity) || 0;
                      const rate = Number(it.rate) || 0;
                      const gst = Number(it.gst_rate) || 0;
                      const effRate =
                        taxMode === "inclusive" ? rate / (1 + gst / 100) : rate;
                      const base = qty * effRate;
                      const lineTotal = base * (1 + gst / 100);
                      return (
                        <tr
                          key={idx}
                          className="border-b border-[#E5ECF5] align-top"
                        >
                          <td className="p-2.5 border-r border-[#E5ECF5]">
                            <SearchableCombobox
                              options={materialOptions}
                              value={
                                it.material_id
                                  ? String(it.material_id)
                                  : it.item_name
                              }
                              allowCustomText
                              placeholder="Search items or type..."
                              searchPlaceholder="Type item name or HSN..."
                              emptyText="No match — press Enter to use custom name."
                              buttonClassName="h-9 text-xs border-input"
                              onEditSelected={() => openQuickEditItem(idx)}
                              editSelectedLabel="Edit"
                              onChange={(val, opt) => {
                                if (opt) {
                                  pickMaterial(idx, val);
                                } else {
                                  updateItem(idx, {
                                    material_id: null,
                                    item_name: val,
                                  });
                                }
                              }}
                            />
                            {it.item_name && (
                              <div className="text-[10.5px] text-slate-400 mt-1 px-1 truncate">
                                Selected: {it.item_name}
                              </div>
                            )}
                          </td>
                          <td className="p-2.5 border-r border-[#EEF0F3] space-y-1.5">
                            <input
                              type="text"
                              placeholder="Optional note / spec"
                              value={it.description || ""}
                              onChange={(e) =>
                                updateItem(idx, { description: e.target.value })
                              }
                              className="w-full h-8 px-2.5 rounded-lg border border-input text-xs text-[#0F172A] placeholder:text-slate-400 focus:outline-none focus:border-ring focus:ring-2 focus:ring-ring/20"
                            />
                            <div className="flex items-center gap-1.5 px-1">
                              <span className="text-[10px] text-slate-400 font-medium">
                                HSN:
                              </span>
                              <input
                                type="text"
                                placeholder="7308"
                                value={it.hsn_code || ""}
                                onChange={(e) =>
                                  updateItem(idx, { hsn_code: e.target.value })
                                }
                                className="w-24 h-5 px-1.5 rounded border border-dashed border-[#D5D9E0] font-mono text-[10px] text-slate-700 focus:outline-none focus:border-ring"
                              />
                            </div>
                          </td>
                          <td className="p-2.5 border-r border-[#EEF0F3] space-y-1">
                            <input
                              type="number"
                              step="0.01"
                              min="0"
                              value={it.quantity}
                              onChange={(e) =>
                                updateItem(idx, {
                                  quantity: Number(e.target.value || 0),
                                })
                              }
                              className="w-full h-9 px-2 rounded-lg border border-input text-right text-xs tabular-nums focus:outline-none focus:border-ring focus:ring-2 focus:ring-ring/20"
                            />
                            <input
                              type="text"
                              value={it.unit}
                              onChange={(e) =>
                                updateItem(idx, { unit: e.target.value })
                              }
                              className="w-full h-5 px-1 rounded text-right text-[10px] text-slate-500 uppercase bg-transparent focus:outline-none focus:bg-[#F6F7F9]"
                            />
                          </td>
                          <td className="p-2.5 border-r border-[#EEF0F3]">
                            <input
                              type="number"
                              step="0.01"
                              min="0"
                              value={it.rate}
                              onChange={(e) =>
                                updateItem(idx, {
                                  rate: Number(e.target.value || 0),
                                })
                              }
                              className="w-full h-9 px-2 rounded-lg border border-input text-right text-xs tabular-nums focus:outline-none focus:border-ring focus:ring-2 focus:ring-ring/20"
                            />
                          </td>
                          <td className="p-2.5 border-r border-[#E5ECF5]">
                            <Select
                              value={
                                itemAccounts[idx] ||
                                (docType === "vendor_bill" ? "Purchase" : "Sales")
                              }
                              onValueChange={(v) =>
                                setItemAccounts((prev) => {
                                  const copy = [...prev];
                                  copy[idx] = v;
                                  return copy;
                                })
                              }
                            >
                              <SelectTrigger className="h-9 text-xs px-2">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="Sales" className="text-xs">
                                  Sales
                                </SelectItem>
                                <SelectItem value="Job Work" className="text-xs">
                                  Job Work
                                </SelectItem>
                                <SelectItem value="Purchase" className="text-xs">
                                  Purchase
                                </SelectItem>
                              </SelectContent>
                            </Select>
                          </td>
                          <td className="p-2.5 border-r border-[#E5ECF5]">
                            <Select
                              value={String(it.gst_rate)}
                              onValueChange={(v) =>
                                updateItem(idx, { gst_rate: Number(v) })
                              }
                            >
                              <SelectTrigger className="h-9 text-xs px-2">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="0" className="text-xs">
                                  0% (Nil)
                                </SelectItem>
                                <SelectItem value="5" className="text-xs">
                                  {isInterstate ? "IGST 5%" : "GST 5%"}
                                </SelectItem>
                                <SelectItem value="12" className="text-xs">
                                  {isInterstate ? "IGST 12%" : "GST 12%"}
                                </SelectItem>
                                <SelectItem value="18" className="text-xs">
                                  {isInterstate ? "IGST 18%" : "GST 18%"}
                                </SelectItem>
                                <SelectItem value="28" className="text-xs">
                                  {isInterstate ? "IGST 28%" : "GST 28%"}
                                </SelectItem>
                              </SelectContent>
                            </Select>
                          </td>
                          <td className="p-2.5 text-right">
                            <div className="flex items-center justify-end gap-1.5 h-9">
                              <span className="font-semibold text-[#0F172A] tabular-nums">
                                {formatPlainAmount(lineTotal)}
                              </span>
                              <button
                                type="button"
                                aria-label="Remove row"
                                title="Remove row"
                                onClick={() => {
                                  setItems((p) =>
                                    p.length > 1
                                      ? p.filter((_, i) => i !== idx)
                                      : p
                                  );
                                  setItemAccounts((p) =>
                                    p.length > 1
                                      ? p.filter((_, i) => i !== idx)
                                      : p
                                  );
                                }}
                                className="w-6 h-6 rounded-md inline-flex items-center justify-center text-slate-400 hover:bg-red-50 hover:text-[#DC2626]"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                  <tfoot>
                    <tr className="bg-[#F4F7FC]">
                      <td colSpan={2} className="py-2.5 px-3">
                        <button
                          type="button"
                          onClick={() => {
                            setItems((p) => [...p, EMPTY_ITEM()]);
                            setItemAccounts((p) => [
                              ...p,
                              docType === "vendor_bill" ? "Purchase" : "Sales",
                            ]);
                          }}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#1558B0] hover:underline"
                        >
                          <Plus className="w-3.5 h-3.5" /> Add Row
                        </button>
                      </td>
                      <td className="py-2.5 px-2 text-right font-semibold text-slate-700 tabular-nums">
                        {items
                          .reduce((s, r) => s + (Number(r.quantity) || 0), 0)
                          .toFixed(2)}
                      </td>
                      <td colSpan={3} />
                      <td className="py-2.5 px-3 text-right font-bold text-[#0F172A] tabular-nums">
                        {formatPlainAmount(liveTotals.subtotal)}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>

            {/* Bottom Summary Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start pt-1">
              <div className="lg:col-span-7 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-slate-700">
                      Terms and Conditions
                    </Label>
                    <Textarea
                      rows={3}
                      className="text-xs"
                      value={terms}
                      onChange={(e) => setTerms(e.target.value)}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-slate-700">
                      Notes / Remarks
                    </Label>
                    <Textarea
                      rows={3}
                      className="text-xs"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                    />
                  </div>
                </div>

                {/* Inline "I have received the payment" checkbox (new documents only) */}
                {editingDocId === null &&
                  (docType === "invoice" || docType === "vendor_bill") && (
                  <div className="rounded-xl border border-[#DDE5F0] bg-[#F8FAFD] p-3.5 space-y-3">
                    <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#1558B0] cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={receiveNow}
                        onChange={(e) => setReceiveNow(e.target.checked)}
                        className="h-4 w-4 rounded border-slate-300 text-[#1558B0] focus:ring-[#1558B0]"
                      />
                      {docType === "vendor_bill"
                        ? "I have paid this vendor bill"
                        : "I have received the payment"}
                    </label>
                    {receiveNow && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="space-y-1">
                          <Label className="text-[11px] text-slate-600">
                            Payment Mode
                          </Label>
                          <Select
                            value={receiveMode}
                            onValueChange={(v) =>
                              setReceiveMode(
                                v as "bank" | "upi" | "cash" | "cheque"
                              )
                            }
                          >
                            <SelectTrigger className="h-8 bg-white text-xs">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="bank" className="text-xs">
                                Bank / NEFT / RTGS
                              </SelectItem>
                              <SelectItem value="upi" className="text-xs">
                                UPI
                              </SelectItem>
                              <SelectItem value="cash" className="text-xs">
                                Cash
                              </SelectItem>
                              <SelectItem value="cheque" className="text-xs">
                                Cheque
                              </SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-1">
                          <Label className="text-[11px] text-slate-600">
                            UTR / Reference No.
                          </Label>
                          <Input
                            placeholder="Optional reference"
                            className="h-8 bg-white text-xs"
                            value={receiveRef}
                            onChange={(e) => setReceiveRef(e.target.value)}
                          />
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div className="lg:col-span-5 bg-[#F8FAFD] border border-[#DDE5F0] rounded-xl p-4 space-y-2.5 text-[13px]">
                <div className="flex justify-between text-slate-600 tabular-nums">
                  <span>Subtotal</span>
                  <span className="font-medium text-[#0F172A]">
                    {formatINR(liveTotals.subtotal)}
                  </span>
                </div>

                {/* Discount row (% or ₹ toggle matching Zybra) */}
                <div className="flex items-center justify-between gap-2 text-slate-600">
                  <div className="flex items-center gap-1.5">
                    <span>Discount</span>
                    <select
                      aria-label="Discount type"
                      value={discountType}
                      onChange={(e) =>
                        setDiscountType(e.target.value as "percent" | "amount")
                      }
                      className="h-6 rounded border border-[#DDE5F0] bg-white px-1 text-[11px] font-semibold text-slate-700"
                    >
                      <option value="percent">%</option>
                      <option value="amount">₹</option>
                    </select>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={discountValue}
                      onChange={(e) =>
                        setDiscountValue(Number(e.target.value || 0))
                      }
                      className="w-20 h-7 px-2 rounded border border-[#DDE5F0] bg-white text-right text-xs tabular-nums focus:outline-none focus:border-[#1558B0]"
                    />
                    <span className="w-20 text-right tabular-nums text-xs text-slate-500">
                      -{formatPlainAmount(liveTotals.discount)}
                    </span>
                  </div>
                </div>

                {isInterstate ? (
                  <div className="flex justify-between text-slate-600 tabular-nums">
                    <span>IGST</span>
                    <span>{formatINR(liveTotals.tax)}</span>
                  </div>
                ) : (
                  <>
                    <div className="flex justify-between text-slate-600 tabular-nums">
                      <span>CGST</span>
                      <span>{formatINR(liveTotals.tax / 2)}</span>
                    </div>
                    <div className="flex justify-between text-slate-600 tabular-nums">
                      <span>SGST</span>
                      <span>{formatINR(liveTotals.tax / 2)}</span>
                    </div>
                  </>
                )}
                <div className="flex justify-between text-slate-500 text-xs tabular-nums">
                  <span>Round Off</span>
                  <span>
                    {(Math.round(liveTotals.grand) - liveTotals.grand).toFixed(
                      2
                    )}
                  </span>
                </div>
                <div className="flex justify-between items-baseline font-display font-bold text-2xl text-[#0F172A] pt-2.5 border-t border-border tabular-nums">
                  <span>Total</span>
                  <span>{formatINR(Math.round(liveTotals.grand))}</span>
                </div>
                <div className="pt-2 border-t border-dashed border-[#DDE5F0] text-right">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Amount in words
                  </p>
                  <p className="text-xs font-semibold text-[#1558B0] leading-snug mt-0.5">
                    {inrWords(Math.round(liveTotals.grand))}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Action Bar */}
          <div className="px-6 py-4 border-t border-[#EEF0F3] bg-[#F8F9FB] rounded-b-2xl flex justify-end gap-2.5">
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => setViewMode("list")}
            >
              Cancel
            </Button>
            <Button type="submit" size="sm" disabled={saving} className="px-6">
              {saving
                ? "Saving..."
                : editingDocId !== null
                ? `Update ${DOC_LABELS[docType]}`
                : `Save ${DOC_LABELS[docType]}`}
            </Button>
          </div>
        </form>

        {/* Exact Zybra Invoice / Document Number Settings Modal */}
        <Dialog open={showNumSettings} onOpenChange={setShowNumSettings}>
          <DialogContent className="max-w-2xl bg-white p-0 gap-0 overflow-hidden">
            <DialogHeader className="px-6 py-4 border-b border-[#E5ECF5]">
              <DialogTitle className="text-base font-bold text-[#0F172A]">
                {PRINT_TITLES[docType]} Number
              </DialogTitle>
            </DialogHeader>

            <div className="px-6 py-5 space-y-5 text-sm text-slate-700">
              <p className="text-[13px] text-slate-600 leading-relaxed">
                Your {PRINT_TITLES[docType].toLowerCase()} numbers are set on
                auto-generate mode to save your time. Are you sure about
                changing this setting?
              </p>

              {/* Option 1: Auto-generate */}
              <div className="space-y-3">
                <label className="flex items-center gap-2.5 cursor-pointer font-medium text-[#0F172A] text-[13px]">
                  <input
                    type="radio"
                    name="num-mode"
                    checked={draftNumConfig.mode === "auto"}
                    onChange={() =>
                      setDraftNumConfig((prev) => ({ ...prev, mode: "auto" }))
                    }
                    className="accent-[#1558B0] w-4 h-4"
                  />
                  Continue auto-generating{" "}
                  {PRINT_TITLES[docType].toLowerCase()} numbers
                </label>

                {draftNumConfig.mode === "auto" && (
                  <div className="pl-6 space-y-2">
                    <div className="border border-[#DDE5F0] rounded-lg overflow-hidden">
                      <table className="w-full text-xs border-collapse">
                        <thead>
                          <tr className="bg-[#F8FAFD] border-b border-[#DDE5F0] text-[#0F172A] font-semibold">
                            <th className="py-2 px-2.5 border-r border-[#DDE5F0] text-center">
                              Prefix
                            </th>
                            <th className="py-2 px-2.5 border-r border-[#DDE5F0] text-center">
                              Next Number
                            </th>
                            <th className="py-2 px-2.5 border-r border-[#DDE5F0] text-center">
                              Suffix
                            </th>
                            <th className="py-2 px-2.5 border-r border-[#DDE5F0] text-center">
                              Preview
                            </th>
                            <th className="py-2 px-2.5 border-r border-[#DDE5F0] text-center w-16">
                              Default
                            </th>
                            <th className="py-2 px-2.5 text-center w-20">
                              Action
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#E5ECF5]">
                          {draftNumConfig.series.map((row) => {
                            const isEditing = editingSeriesId === row.id;
                            return (
                              <tr key={row.id} className="bg-white">
                                <td className="py-2 px-2 border-r border-[#E5ECF5] text-center">
                                  {isEditing ? (
                                    <Input
                                      value={row.prefix}
                                      onChange={(e) =>
                                        setDraftNumConfig((prev) => ({
                                          ...prev,
                                          series: prev.series.map((r) =>
                                            r.id === row.id
                                              ? { ...r, prefix: e.target.value }
                                              : r
                                          ),
                                        }))
                                      }
                                      className="h-7 text-xs text-center"
                                    />
                                  ) : (
                                    row.prefix || "-"
                                  )}
                                </td>
                                <td className="py-2 px-2 border-r border-[#E5ECF5] text-center tabular-nums">
                                  {isEditing ? (
                                    <Input
                                      value={row.nextNumber}
                                      onChange={(e) =>
                                        setDraftNumConfig((prev) => ({
                                          ...prev,
                                          series: prev.series.map((r) =>
                                            r.id === row.id
                                              ? {
                                                  ...r,
                                                  nextNumber: e.target.value,
                                                }
                                              : r
                                          ),
                                        }))
                                      }
                                      className="h-7 text-xs text-center tabular-nums"
                                    />
                                  ) : (
                                    row.nextNumber
                                  )}
                                </td>
                                <td className="py-2 px-2 border-r border-[#E5ECF5] text-center">
                                  {isEditing ? (
                                    <Input
                                      value={row.suffix}
                                      onChange={(e) =>
                                        setDraftNumConfig((prev) => ({
                                          ...prev,
                                          series: prev.series.map((r) =>
                                            r.id === row.id
                                              ? { ...r, suffix: e.target.value }
                                              : r
                                          ),
                                        }))
                                      }
                                      className="h-7 text-xs text-center"
                                    />
                                  ) : (
                                    row.suffix || "-"
                                  )}
                                </td>
                                <td className="py-2 px-2 border-r border-[#E5ECF5] text-center font-semibold text-[#0F172A] tabular-nums">
                                  {formatSeriesPreview(row)}
                                </td>
                                <td className="py-2 px-2 border-r border-[#E5ECF5] text-center">
                                  <input
                                    type="radio"
                                    name="default-series"
                                    checked={row.isDefault}
                                    onChange={() =>
                                      setDraftNumConfig((prev) => ({
                                        ...prev,
                                        series: prev.series.map((r) => ({
                                          ...r,
                                          isDefault: r.id === row.id,
                                        })),
                                      }))
                                    }
                                    className="accent-[#1558B0] w-3.5 h-3.5 cursor-pointer"
                                  />
                                </td>
                                <td className="py-2 px-2">
                                  <div className="flex items-center justify-center gap-2">
                                    <button
                                      type="button"
                                      title={isEditing ? "Done editing" : "Edit"}
                                      onClick={() =>
                                        setEditingSeriesId(
                                          isEditing ? null : row.id
                                        )
                                      }
                                      className="text-slate-500 hover:text-[#1558B0] transition-colors"
                                    >
                                      {isEditing ? (
                                        <CheckCircle2 className="w-3.5 h-3.5 text-[#15803D]" />
                                      ) : (
                                        <Pencil className="w-3.5 h-3.5" />
                                      )}
                                    </button>
                                    <button
                                      type="button"
                                      title="Delete series"
                                      disabled={draftNumConfig.series.length <= 1}
                                      onClick={() =>
                                        setDraftNumConfig((prev) => {
                                          const remaining = prev.series.filter(
                                            (r) => r.id !== row.id
                                          );
                                          if (
                                            remaining.length &&
                                            !remaining.some((r) => r.isDefault)
                                          ) {
                                            remaining[0].isDefault = true;
                                          }
                                          return { ...prev, series: remaining };
                                        })
                                      }
                                      className="text-slate-400 hover:text-red-600 disabled:opacity-30 transition-colors"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                      <button
                        type="button"
                        onClick={() => {
                          const newId = `series-${Date.now()}`;
                          setDraftNumConfig((prev) => ({
                            ...prev,
                            series: [
                              ...prev.series,
                              {
                                id: newId,
                                prefix:
                                  docType === "invoice"
                                    ? "INV/26-27/"
                                    : `${docType.slice(0, 3).toUpperCase()}-`,
                                nextNumber: "001",
                                suffix: "",
                                isDefault: prev.series.length === 0,
                              },
                            ],
                          }));
                          setEditingSeriesId(newId);
                        }}
                        className="text-xs font-semibold text-[#1558B0] hover:underline"
                      >
                        + Add Row
                      </button>
                      <span className="text-[11px] text-slate-500">
                        Prefix and suffix can use letters, numbers and special
                        characters (e.g. / - _ .)
                      </span>
                    </div>
                  </div>
                )}
              </div>

              {/* Option 2: Manual */}
              <label className="flex items-center gap-2.5 cursor-pointer font-medium text-[#0F172A] text-[13px]">
                <input
                  type="radio"
                  name="num-mode"
                  checked={draftNumConfig.mode === "manual"}
                  onChange={() =>
                    setDraftNumConfig((prev) => ({ ...prev, mode: "manual" }))
                  }
                  className="accent-[#1558B0] w-4 h-4"
                />
                I will add them manually each time
              </label>
            </div>

            <div className="px-6 py-3.5 border-t border-[#E5ECF5] bg-[#F8FAFD] flex justify-end gap-2">
              <Button
                type="button"
                size="sm"
                onClick={() => {
                  const cleanCfg: DocNumberConfig = {
                    ...draftNumConfig,
                    series: draftNumConfig.series.length
                      ? draftNumConfig.series
                      : DEFAULT_NUMBER_CONFIGS[docType].series,
                  };
                  const nextConfigs = { ...numberConfigs, [docType]: cleanCfg };
                  setNumberConfigs(nextConfigs);
                  saveNumberConfigs(nextConfigs);
                  setDocNumber(getDefaultPreviewForType(cleanCfg));
                  setEditingSeriesId(null);
                  setShowNumSettings(false);
                  toast({
                    title: `${PRINT_TITLES[docType]} numbering updated`,
                    description:
                      cleanCfg.mode === "auto"
                        ? `Default: ${getDefaultPreviewForType(cleanCfg)}`
                        : "Manual numbering enabled",
                  });
                }}
              >
                Save
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => setShowNumSettings(false)}
              >
                Cancel
              </Button>
            </div>
          </DialogContent>
        </Dialog>

        {/* Quick-Edit Selected Customer / Vendor directly from dropdown */}
        <Dialog
          open={!!quickEditParty}
          onOpenChange={(o) => !o && setQuickEditParty(null)}
        >
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle className="text-base font-bold">
                Edit {docType === "vendor_bill" ? "Vendor" : "Customer"} Details
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSaveQuickParty} className="space-y-3.5 pt-1">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="sm:col-span-2 space-y-1">
                  <Label className="text-xs font-semibold text-slate-700">
                    Display Name *
                  </Label>
                  <Input
                    required
                    value={quickPartyForm.name}
                    onChange={(e) =>
                      setQuickPartyForm((p) => ({ ...p, name: e.target.value }))
                    }
                    className="h-9 text-sm"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs font-semibold text-slate-700">
                    Phone
                  </Label>
                  <Input
                    value={quickPartyForm.phone}
                    onChange={(e) =>
                      setQuickPartyForm((p) => ({ ...p, phone: e.target.value }))
                    }
                    className="h-9 text-sm"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs font-semibold text-slate-700">
                    Email
                  </Label>
                  <Input
                    type="email"
                    value={quickPartyForm.email}
                    onChange={(e) =>
                      setQuickPartyForm((p) => ({ ...p, email: e.target.value }))
                    }
                    className="h-9 text-sm"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs font-semibold text-slate-700">
                    GSTIN
                  </Label>
                  <Input
                    value={quickPartyForm.gstin}
                    onChange={(e) =>
                      setQuickPartyForm((p) => ({
                        ...p,
                        gstin: e.target.value.toUpperCase(),
                      }))
                    }
                    className="h-9 text-sm font-mono"
                    maxLength={15}
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs font-semibold text-slate-700">
                    State
                  </Label>
                  <Select
                    value={quickPartyForm.state_code}
                    onValueChange={(v) =>
                      setQuickPartyForm((p) => ({ ...p, state_code: v }))
                    }
                  >
                    <SelectTrigger className="h-9 text-sm">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {INDIAN_STATES.map((s) => (
                        <SelectItem key={s.code} value={s.code} className="text-xs">
                          {s.name} ({s.code})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="sm:col-span-2 space-y-1">
                  <Label className="text-xs font-semibold text-slate-700">
                    Billing Address
                  </Label>
                  <Textarea
                    value={quickPartyForm.address}
                    onChange={(e) =>
                      setQuickPartyForm((p) => ({ ...p, address: e.target.value }))
                    }
                    className="min-h-[68px] text-sm"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2 border-t border-[#EEF0F3]">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => setQuickEditParty(null)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  size="sm"
                  disabled={savingQuickParty}
                  className="bg-[#1558B0] hover:bg-[#0F448B] text-white"
                >
                  {savingQuickParty ? "Saving..." : "Save Changes"}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>

        {/* Quick-Edit Selected Item directly from dropdown */}
        <Dialog
          open={quickEditItemIdx !== null}
          onOpenChange={(o) => !o && setQuickEditItemIdx(null)}
        >
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle className="text-base font-bold">
                Edit Line Item
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSaveQuickItem} className="space-y-3.5 pt-1">
              <div className="space-y-1">
                <Label className="text-xs font-semibold text-slate-700">
                  Item Name *
                </Label>
                <Input
                  required
                  value={quickItemForm.item_name}
                  onChange={(e) =>
                    setQuickItemForm((p) => ({ ...p, item_name: e.target.value }))
                  }
                  className="h-9 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label className="text-xs font-semibold text-slate-700">
                    HSN / SAC
                  </Label>
                  <Input
                    value={quickItemForm.hsn_code}
                    onChange={(e) =>
                      setQuickItemForm((p) => ({ ...p, hsn_code: e.target.value }))
                    }
                    className="h-9 text-sm font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs font-semibold text-slate-700">
                    Unit
                  </Label>
                  <Input
                    value={quickItemForm.unit}
                    onChange={(e) =>
                      setQuickItemForm((p) => ({ ...p, unit: e.target.value }))
                    }
                    className="h-9 text-sm"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs font-semibold text-slate-700">
                    Rate (₹)
                  </Label>
                  <Input
                    type="number"
                    step="0.01"
                    min="0"
                    value={quickItemForm.rate}
                    onChange={(e) =>
                      setQuickItemForm((p) => ({
                        ...p,
                        rate: Number(e.target.value),
                      }))
                    }
                    className="h-9 text-sm tabular-nums"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs font-semibold text-slate-700">
                    GST %
                  </Label>
                  <Input
                    type="number"
                    step="0.01"
                    min="0"
                    max="28"
                    value={quickItemForm.gst_rate}
                    onChange={(e) =>
                      setQuickItemForm((p) => ({
                        ...p,
                        gst_rate: Number(e.target.value),
                      }))
                    }
                    className="h-9 text-sm tabular-nums"
                  />
                </div>
              </div>
              {quickItemForm.material_id && canEdit && (
                <label className="flex items-center gap-2 text-xs text-slate-700 bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg px-3 py-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={quickItemForm.updateCatalog}
                    onChange={(e) =>
                      setQuickItemForm((p) => ({
                        ...p,
                        updateCatalog: e.target.checked,
                      }))
                    }
                    className="rounded border-slate-300 text-[#1558B0]"
                  />
                  <span>Also update in Item Catalog (applies to future bills)</span>
                </label>
              )}
              <div className="flex justify-end gap-2 pt-2 border-t border-[#EEF0F3]">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => setQuickEditItemIdx(null)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  size="sm"
                  disabled={savingQuickItem}
                  className="bg-[#1558B0] hover:bg-[#0F448B] text-white"
                >
                  {savingQuickItem ? "Saving..." : "Apply Changes"}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>
    );
  }

  /* ------------------------------------------------------------------------ */
  /*               VIEW 2: FULL-PAGE EXACT ZYBRA PRINT / PDF VIEW             */
  /* ------------------------------------------------------------------------ */
  if (viewMode === "view" && viewDoc) {
    const posStateName =
      INDIAN_STATES.find((s) => s.code === viewDoc.place_of_supply)?.name ||
      "Gujarat";
    const totalQty = viewDoc.items.reduce(
      (s, i) => s + Number(i.quantity || 0),
      0
    );
    const partyPan = extractPanFromGstin(viewDoc.party_gstin);
    const companyPan =
      company?.pan || extractPanFromGstin(company?.gstin) || "";
    const uniqueRates = Array.from(
      new Set(viewDoc.items.map((i) => Number(i.gst_rate || 0)))
    );
    const primaryRate = uniqueRates.length === 1 ? uniqueRates[0] : 18;
    const halfPrimaryRate = primaryRate / 2;
    const tpl = invoiceTemplate;
    const borderPx = borderWidthToPx(tpl.borderWidth);
    const borderSpec = `${borderPx} ${tpl.borderStyle} ${tpl.borderColor}`;
    const thinDividerSpec = `1px ${tpl.borderStyle} ${tpl.borderColor}`;
    const cellPadY =
      tpl.density === "compact"
        ? "py-1"
        : tpl.density === "spacious"
        ? "py-2.5"
        : "py-1.5";
    const totalRowsFiller = Math.max(0, tpl.minFillerRows - viewDoc.items.length);
    const viewDue = Math.max(
      0,
      Number(viewDoc.grand_total) - Number(viewDoc.paid_amount)
    );
    const hideChrome = simulatePrint;

    // Count active columns for dynamic spanning (Sr. + Item + Qty + Rate + Amount = 5 base cols!)
    const itemColsCount =
      5 +
      (tpl.showHsn ? 1 : 0) +
      (tpl.showDiscountCol ? 1 : 0) +
      (tpl.showGstRateCol ? 1 : 0);

    return (
      <div
        ref={viewWrapRef}
        className={`-m-4 sm:-m-6 print:m-0 min-h-[calc(100vh-4rem)] ${
          hideChrome ? "bg-white" : "bg-[#F2F4F8]"
        } print:bg-white`}
      >
        {/* Minimal Top Action Bar (hidden when printing) */}
        <div className="sticky top-0 z-20 flex items-center justify-between gap-3 px-4 sm:px-6 py-2.5 bg-white border-b border-[#E2E8F0] print:hidden">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => {
                setShowTemplateEditor(false);
                setSimulatePrint(false);
                setViewMode("list");
              }}
              aria-label="Back to list"
              title="Back"
              className="w-9 h-9 rounded-lg flex items-center justify-center text-[#1558B0] hover:bg-[#EAF2FD] transition-colors shrink-0"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div className="hidden sm:flex items-center gap-2 text-xs text-slate-500 min-w-0">
              <span className="font-semibold text-[#0F172A] truncate">
                {DOC_LABELS[viewDoc.doc_type]}
              </span>
              <span>·</span>
              <span className="font-semibold text-[#1558B0] tabular-nums">
                {viewDoc.doc_number}
              </span>
              <span className="hidden md:inline">· {viewDoc.party_name}</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Template Designer Trigger */}
            <button
              type="button"
              onClick={() => setShowTemplateEditor((v) => !v)}
              className={`h-9 px-3 rounded-md border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors shadow-[0_1px_2px_rgba(15,23,42,0.04)] ${
                showTemplateEditor
                  ? "bg-[#1558B0] text-white border-[#1558B0]"
                  : "bg-white text-[#1558B0] border-[#D8E1EC] hover:bg-[#EAF2FD]"
              }`}
            >
              <Palette className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Customize</span>
            </button>

            {/* Joined segmented action strip */}
            <div className="inline-flex items-center bg-white border border-[#D8E1EC] rounded-md divide-x divide-[#E2E8F0] shadow-[0_1px_2px_rgba(15,23,42,0.04)] overflow-hidden">
            {canEdit && (
              <button
                type="button"
                title="Edit"
                aria-label="Edit document"
                onClick={() => openEditPage(viewDoc.id)}
                className="h-9 w-9 flex items-center justify-center text-[#1558B0] hover:bg-[#EAF2FD] transition-colors"
              >
                <Pencil className="w-3.5 h-3.5" />
              </button>
            )}
            <button
              type="button"
              title="Print"
              aria-label="Print document"
              onClick={() => window.print()}
              className="h-9 w-9 flex items-center justify-center text-[#1558B0] hover:bg-[#EAF2FD] transition-colors"
            >
              <Printer className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              title="Copy invoice link"
              aria-label="Copy invoice link"
              onClick={() => {
                const url = `${window.location.origin}/admin/invoices?tab=${viewDoc.doc_type}&view=${viewDoc.id}`;
                navigator.clipboard?.writeText(url).catch(() => {});
                toast({
                  title: "Link copied",
                  description: `${viewDoc.doc_number} link copied to clipboard.`,
                });
              }}
              className="h-9 w-9 flex items-center justify-center text-[#1558B0] hover:bg-[#EAF2FD] transition-colors"
            >
              <Link2 className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              title="Share via WhatsApp"
              aria-label="Share via WhatsApp"
              onClick={() => {
                const docTitle = PRINT_TITLES[viewDoc.doc_type];
                const rawDigits = (viewDoc.party_phone || "").replace(/\D/g, "");
                const waPhone =
                  rawDigits.length === 10
                    ? `91${rawDigits}`
                    : rawDigits.length >= 11
                    ? rawDigits
                    : "";
                const dueText =
                  viewDue > 0
                    ? `\nBalance Due: ₹${viewDue.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
                    : "\nStatus: Paid";
                const msg =
                  `Hello ${viewDoc.party_name},\n\n` +
                  `Please find the summary for ${docTitle} *${viewDoc.doc_number}* from MJ Fabrication:\n` +
                  `Date: ${viewDoc.doc_date}\n` +
                  `Total Amount: ₹${Number(viewDoc.grand_total).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` +
                  dueText +
                  (viewDoc.due_date ? `\nDue Date: ${viewDoc.due_date}` : "") +
                  `\n\nThank you for your business!\nMJ Fabrication`;
                const target = waPhone
                  ? `https://wa.me/${waPhone}?text=${encodeURIComponent(msg)}`
                  : `https://wa.me/?text=${encodeURIComponent(msg)}`;
                window.open(target, "_blank", "noopener,noreferrer");
              }}
              className="h-9 w-9 flex items-center justify-center text-[#15803D] hover:bg-[#DCFCE7] transition-colors"
            >
              <MessageCircle className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              title="Share via Email"
              aria-label="Share via Email"
              onClick={() => {
                const docTitle = PRINT_TITLES[viewDoc.doc_type];
                const dueText =
                  viewDue > 0
                    ? `\nBalance Due: ₹${viewDue.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
                    : "\nStatus: Paid";
                const subject = `${docTitle} ${viewDoc.doc_number} - MJ Fabrication`;
                const body =
                  `Hello ${viewDoc.party_name},\n\n` +
                  `Please find the summary for ${docTitle} ${viewDoc.doc_number} from MJ Fabrication:\n\n` +
                  `Date: ${viewDoc.doc_date}\n` +
                  `Total Amount: ₹${Number(viewDoc.grand_total).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` +
                  dueText +
                  (viewDoc.due_date ? `\nDue Date: ${viewDoc.due_date}` : "") +
                  `\n\nPlease let us know if you need the PDF copy or have any questions.\n\nRegards,\nMJ Fabrication`;
                const recipient = (viewDoc.party_email || "").trim();
                window.location.href = `mailto:${encodeURIComponent(recipient)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
              }}
              className="h-9 w-9 flex items-center justify-center text-[#1558B0] hover:bg-[#EAF2FD] transition-colors"
            >
              <Mail className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              title="Save as A4 PDF"
              aria-label="Save as A4 PDF"
              onClick={() => window.print()}
              className="h-9 w-9 flex items-center justify-center text-[#1558B0] hover:bg-[#EAF2FD] transition-colors"
            >
              <FileDown className="w-3.5 h-3.5" />
            </button>
            {canEdit &&
              ["invoice", "vendor_bill"].includes(viewDoc.doc_type) &&
              viewDue > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setPayDoc(viewDoc);
                    setPayForm({
                      amount: String(viewDue.toFixed(2)),
                      payment_date: todayISO(),
                      payment_mode: "bank",
                      reference_no: "",
                      notes: "",
                    });
                  }}
                  className="h-9 px-3.5 flex items-center gap-1.5 text-xs font-semibold text-[#0F172A] hover:bg-[#EAF2FD] hover:text-[#1558B0] whitespace-nowrap transition-colors"
                >
                  {viewDoc.doc_type === "vendor_bill"
                    ? "Record Payment"
                    : "Add Receipt"}
                </button>
              )}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  aria-label="More actions"
                  title="More actions"
                  className="h-9 w-9 flex items-center justify-center text-[#1558B0] hover:bg-[#EAF2FD] transition-colors focus:outline-none"
                >
                  <MoreHorizontal className="w-4 h-4" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48 bg-white">
                <DropdownMenuItem
                  onClick={() => setShowTemplateEditor(true)}
                  className="gap-2 text-xs cursor-pointer"
                >
                  <Palette className="w-3.5 h-3.5" />
                  Customize Template
                </DropdownMenuItem>
                {canEdit && (
                  <DropdownMenuItem
                    onClick={() => openEditPage(viewDoc.id)}
                    className="gap-2 text-xs cursor-pointer"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    Edit {PRINT_TITLES[viewDoc.doc_type]}
                  </DropdownMenuItem>
                )}
                <DropdownMenuItem
                  onClick={() => window.print()}
                  className="gap-2 text-xs cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  Download A4 PDF
                </DropdownMenuItem>
                {canEdit &&
                  viewDoc.doc_type === "quotation" &&
                  viewDoc.status !== "converted" && (
                    <>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        onClick={() => handleConvert(viewDoc, "invoice")}
                        className="gap-2 text-xs cursor-pointer"
                      >
                        <ArrowRightLeft className="w-3.5 h-3.5" />
                        Convert to Invoice
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() => handleConvert(viewDoc, "challan")}
                        className="gap-2 text-xs cursor-pointer"
                      >
                        <ArrowRightLeft className="w-3.5 h-3.5" />
                        Convert to Challan
                      </DropdownMenuItem>
                    </>
                  )}
                {canEdit && (
                  <>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      onClick={() => setDeleteTarget(viewDoc)}
                      className="gap-2 text-xs text-[#B42318] focus:text-[#B42318] focus:bg-[#FEF3F2] cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Delete {PRINT_TITLES[viewDoc.doc_type]}
                    </DropdownMenuItem>
                  </>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
          </div>
        </div>

        {/* Workspace Split: Live Paper Showcase + Docked Editable Template Designer */}
        <div className="flex flex-col lg:flex-row items-stretch print:block">
        <div className="flex-1 min-w-0 py-7 px-3 sm:px-6 print:p-0">
          {(viewDoc.items_missing ||
            (viewDoc.items.length === 0 &&
              (Number(viewDoc.taxable_total) > 0 ||
                Number(viewDoc.grand_total) > 0))) && (
            <div className="max-w-[860px] mx-auto mb-4 rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs text-amber-900 print:hidden">
              <div>
                <p className="font-semibold">
                  Line items are missing for {viewDoc.doc_number}
                </p>
                <p className="text-amber-800/90 mt-0.5">
                  Saved totals exist ({formatINR(viewDoc.grand_total)}), but zero
                  item rows were returned from the database. Re-add the items via
                  Edit and save before printing or sending.
                </p>
              </div>
              {canEdit && (
                <Button
                  type="button"
                  size="sm"
                  onClick={() => openEditPage(viewDoc.id)}
                  className="bg-amber-700 hover:bg-amber-800 text-white shrink-0"
                >
                  <Pencil className="w-3.5 h-3.5 mr-1.5" />
                  Edit &amp; Restore Items
                </Button>
              )}
            </div>
          )}
          <div
            className={`zybra-print-page max-w-[860px] mx-auto bg-white relative print:max-w-none print:mx-0 print:shadow-none ${
              hideChrome
                ? "p-2 sm:p-4 shadow-none"
                : "p-5 sm:p-8 shadow-[0_8px_30px_rgba(15,23,42,0.09)]"
            }`}
          >
            {/* Screen-only diagonal status ribbon (skip green Paid ribbon on invoice paper) */}
            {!hideChrome &&
              viewDoc.status !== "paid" &&
              (() => {
                const isOverdue =
                  ["invoice", "vendor_bill"].includes(viewDoc.doc_type) &&
                  viewDoc.status !== "paid" &&
                  Number(viewDoc.grand_total) > Number(viewDoc.paid_amount) &&
                  viewDoc.due_date &&
                  viewDoc.due_date.slice(0, 10) < todayISO();
                const label = isOverdue
                  ? "Overdue"
                  : viewDoc.status === "paid"
                  ? "Paid"
                  : viewDoc.status === "partially_paid"
                  ? "Partial"
                  : viewDoc.status === "unpaid"
                  ? "Unpaid"
                  : viewDoc.status === "converted"
                  ? "Converted"
                  : viewDoc.status === "sent"
                  ? "Sent"
                  : viewDoc.status === "draft"
                  ? "Draft"
                  : viewDoc.status;
                const bg = isOverdue
                  ? "bg-[#DC2626]"
                  : viewDoc.status === "paid"
                  ? "bg-[#15803D]"
                  : viewDoc.status === "partially_paid"
                  ? "bg-[#D97706]"
                  : viewDoc.status === "unpaid"
                  ? "bg-[#C2410C]"
                  : viewDoc.status === "sent"
                  ? "bg-[#1558B0]"
                  : "bg-slate-600";
                return (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none select-none overflow-hidden w-28 h-28 absolute top-0 left-0 z-10 print:hidden"
                  >
                    <div
                      className={`${bg} text-white text-[10.5px] font-bold tracking-wide text-center py-1 w-36 -rotate-45 -translate-x-9 translate-y-5 shadow-sm`}
                    >
                      {label}
                    </div>
                  </div>
                );
              })()}
            <div
              className="zybra-print-sheet bg-white relative overflow-hidden leading-[1.35]"
              style={{
                border: tpl.showOuterBorder ? borderSpec : "none",
                borderRadius: `${tpl.cornerRadius}px`,
                color: tpl.bodyTextColor,
                fontFamily: fontFamilyToCss(tpl.fontFamily),
                fontSize: `${tpl.fontSize}px`,
              }}
            >
              {/* Optional printable diagonal watermark */}
              {tpl.showWatermark && tpl.watermarkText.trim() && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none select-none absolute inset-0 flex items-center justify-center z-0 overflow-hidden"
                >
                  <span
                    className="font-extrabold uppercase tracking-[0.22em] -rotate-[32deg] whitespace-nowrap"
                    style={{
                      fontSize: "clamp(42px, 8vw, 76px)",
                      color: tpl.accentColor,
                      opacity: 0.08,
                    }}
                  >
                    {tpl.watermarkText}
                  </span>
                </div>
              )}

              {/* Split-accent top stripe when headerLayout is split-accent */}
              {tpl.headerLayout === "split-accent" && (
                <div
                  className="zybra-print-bar h-2 w-full"
                  style={{ backgroundColor: tpl.accentColor }}
                />
              )}

              {/* Top Header */}
              <div
                className={`relative z-10 px-3.5 pt-3 pb-3 ${
                  tpl.headerLayout === "centered"
                    ? "flex flex-col items-center text-center gap-2"
                    : "flex justify-between items-start gap-3"
                }`}
                style={{ borderBottom: borderSpec }}
              >
                <div
                  className={`min-w-0 flex-1 ${
                    tpl.headerLayout === "centered"
                      ? "flex flex-col items-center gap-1.5"
                      : "flex items-center gap-4"
                  }`}
                >
                  {tpl.showLogo && (
                    <div className="shrink-0 flex items-center justify-center">
                      <img
                        src="/images/mj-logo-clean.webp"
                        alt="MJ Fabrication"
                        style={{ height: `${tpl.logoHeight}px` }}
                        className="w-auto object-contain block"
                      />
                    </div>
                  )}
                  <div className="space-y-0.5 min-w-0">
                    <h1
                      className="text-[1.82em] font-bold tracking-tight leading-tight uppercase"
                      style={{ color: tpl.headingColor }}
                    >
                      {company?.business_name || "MJ FABRICATION"}
                    </h1>
                    {tpl.showTagline && company?.tagline && (
                      <p
                        className="text-[0.95em] font-medium opacity-80"
                        style={{ color: tpl.headingColor }}
                      >
                        {company.tagline}
                      </p>
                    )}
                    {company?.address && (
                      <p className="text-[0.95em] whitespace-pre-line leading-[1.32] opacity-90">
                        {company.address}
                      </p>
                    )}
                    <p className="text-[0.95em]">
                      {company?.phone ? `M: ${company.phone}` : ""}
                      {company?.phone && company?.email ? " , " : ""}
                      {company?.email ? `Email: ${company.email}` : ""}
                    </p>
                    {tpl.showGstPan && (company?.gstin || companyPan) && (
                      <p className="text-[0.95em]">
                        {company?.gstin ? (
                          <span className="font-bold">
                            GSTIN: {company.gstin}
                          </span>
                        ) : null}
                        {company?.gstin && companyPan ? " , " : ""}
                        {companyPan ? <span>PAN: {companyPan}</span> : null}
                      </p>
                    )}
                  </div>
                </div>
                <div
                  className={
                    tpl.headerLayout === "centered"
                      ? "mt-0.5"
                      : "text-right pt-0.5 shrink-0"
                  }
                >
                  {tpl.showDocTitleBadge ? (
                    <span
                      className="zybra-print-bar inline-block px-3 py-1 font-bold uppercase tracking-wider text-[1.02em]"
                      style={{
                        backgroundColor: tpl.accentColor,
                        color: tpl.accentTextColor,
                        borderRadius: `${Math.min(6, tpl.cornerRadius)}px`,
                      }}
                    >
                      {PRINT_TITLES[viewDoc.doc_type]}
                    </span>
                  ) : (
                    <span
                      className="text-[1.1em] font-semibold"
                      style={{ color: tpl.headingColor }}
                    >
                      {PRINT_TITLES[viewDoc.doc_type]}
                    </span>
                  )}
                </div>
              </div>

              {/* Bill To & Doc Meta */}
              <div
                className="relative z-10 grid grid-cols-2"
                style={{ borderBottom: borderSpec }}
              >
                <div style={{ borderRight: borderSpec }}>
                  <div
                    className="zybra-print-bar font-semibold px-2 py-0.5"
                    style={{
                      backgroundColor: tpl.secondaryBarColor,
                      color: tpl.secondaryBarTextColor,
                      borderBottom: borderSpec,
                    }}
                  >
                    {viewDoc.doc_type === "vendor_bill" ? "Vendor" : "Bill To"}
                  </div>
                  <div className="px-2 py-1.5 space-y-0.5 leading-[1.32]">
                    <p
                      className="font-bold text-[1.05em]"
                      style={{ color: tpl.headingColor }}
                    >
                      {viewDoc.party_name}
                    </p>
                    {viewDoc.party_company &&
                      viewDoc.party_company.trim().toLowerCase() !==
                        (viewDoc.party_name || "").trim().toLowerCase() && (
                        <p>{viewDoc.party_company}</p>
                      )}
                    {viewDoc.party_address && (
                      <p className="whitespace-pre-line text-[0.95em]">
                        {viewDoc.party_address}
                      </p>
                    )}
                    {tpl.showGstPan && partyPan && (
                      <p className="text-[0.95em]">PAN: {partyPan}</p>
                    )}
                    <p className="font-bold">
                      Place of Supply: {posStateName} ({viewDoc.place_of_supply})
                    </p>
                    {tpl.showGstPan && viewDoc.party_gstin && (
                      <p className="font-bold">GSTIN: {viewDoc.party_gstin}</p>
                    )}
                    {tpl.showSiteName && viewDoc.site_name && (
                      <p>
                        <span className="font-semibold">Site:</span>{" "}
                        {viewDoc.site_name}
                      </p>
                    )}
                  </div>
                </div>

                <div className="px-2.5 py-2 space-y-0.5 leading-[1.35]">
                  <p>
                    <span className="font-bold">
                      {PRINT_TITLES[viewDoc.doc_type]} No:
                    </span>{" "}
                    {viewDoc.doc_number}
                  </p>
                  <p>
                    <span className="font-bold">
                      {PRINT_TITLES[viewDoc.doc_type]} Date:
                    </span>{" "}
                    {formatDMY(viewDoc.doc_date)}
                  </p>
                  {tpl.showPaymentTerms && (
                    <p>
                      <span className="font-bold">Payment Terms:</span>{" "}
                      {tpl.paymentTermsText || "Due on Receipt"}
                    </p>
                  )}
                  <p>
                    <span className="font-bold">
                      {PRINT_TITLES[viewDoc.doc_type]} Due Date:
                    </span>{" "}
                    {formatDMY(viewDoc.due_date)}
                  </p>
                </div>
              </div>

              {/* Line Items Table — Customizable Columns, Borders & Stripes */}
              <div className="zybra-print-items-wrap relative z-10">
              <table className="relative z-10 w-full border-collapse table-fixed">
                <thead>
                  <tr
                    className="zybra-print-bar font-bold"
                    style={{
                      backgroundColor: tpl.accentColor,
                      color: tpl.accentTextColor,
                      borderBottom: borderSpec,
                    }}
                  >
                    <th
                      className="px-1.5 py-1 text-left w-[5%]"
                      style={{
                        borderRight: tpl.showVerticalLines
                          ? borderSpec
                          : "none",
                      }}
                    >
                      Sr.
                    </th>
                    <th
                      className="px-2 py-1 text-left"
                      style={{
                        borderRight: tpl.showVerticalLines
                          ? borderSpec
                          : "none",
                      }}
                    >
                      Item &amp; Description
                    </th>
                    {tpl.showHsn && (
                      <th
                        className="px-1.5 py-1 text-center w-[12%]"
                        style={{
                          borderRight: tpl.showVerticalLines
                            ? borderSpec
                            : "none",
                        }}
                      >
                        HSN / SAC
                      </th>
                    )}
                    <th
                      className="px-1.5 py-1 text-center w-[12%]"
                      style={{
                        borderRight: tpl.showVerticalLines
                          ? borderSpec
                          : "none",
                      }}
                    >
                      Qty
                    </th>
                    <th
                      className="px-1.5 py-1 text-center w-[13%]"
                      style={{
                        borderRight: tpl.showVerticalLines
                          ? borderSpec
                          : "none",
                      }}
                    >
                      Rate
                    </th>
                    {tpl.showDiscountCol && (
                      <th
                        className="px-1.5 py-1 text-center w-[9%]"
                        style={{
                          borderRight: tpl.showVerticalLines
                            ? borderSpec
                            : "none",
                        }}
                      >
                        Disc%
                      </th>
                    )}
                    {tpl.showGstRateCol && (
                      <th
                        className="px-1.5 py-1 text-center w-[8%]"
                        style={{
                          borderRight: tpl.showVerticalLines
                            ? borderSpec
                            : "none",
                        }}
                      >
                        GST%
                      </th>
                    )}
                    <th className="px-2 py-1 text-center w-[16%]">Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {viewDoc.items.map((it, idx) => {
                    const base = Number(it.quantity) * Number(it.rate);
                    const taxable = Number(
                      it.taxable_amount ??
                        base * (1 - Number(it.discount_percent || 0) / 100)
                    );
                    const rowBg =
                      tpl.zebraStripeEnabled && idx % 2 === 1
                        ? tpl.zebraColor
                        : "transparent";
                    const vLine = tpl.showVerticalLines ? borderSpec : "none";
                    const hLine = tpl.showHorizontalItemLines
                      ? thinDividerSpec
                      : "none";
                    return (
                      <tr
                        key={it.id ?? `row-${idx}`}
                        className="align-top"
                        style={{
                          backgroundColor: rowBg,
                          borderBottom: hLine,
                        }}
                      >
                        <td
                          className={`px-1.5 ${cellPadY} text-left`}
                          style={{ borderRight: vLine }}
                        >
                          {idx + 1}
                        </td>
                        <td
                          className={`px-2 ${cellPadY}`}
                          style={{ borderRight: vLine }}
                        >
                          <div className="font-normal">
                            {it.item_name || "(Untitled item)"}
                          </div>
                          {it.description && (
                            <div className="text-[0.9em] opacity-75 mt-0.5">
                              {it.description}
                            </div>
                          )}
                        </td>
                        {tpl.showHsn && (
                          <td
                            className={`px-1.5 ${cellPadY} text-center`}
                            style={{ borderRight: vLine }}
                          >
                            {it.hsn_code || ""}
                          </td>
                        )}
                        <td
                          className={`px-1.5 ${cellPadY} text-right tabular-nums whitespace-nowrap`}
                          style={{ borderRight: vLine }}
                        >
                          {Number(it.quantity).toFixed(2)}
                          {tpl.showQtyUnit && (
                            <>
                              {" "}
                              <span className="text-[0.78em] uppercase font-medium">
                                {it.unit}
                              </span>
                            </>
                          )}
                        </td>
                        <td
                          className={`px-2 ${cellPadY} text-right tabular-nums`}
                          style={{ borderRight: vLine }}
                        >
                          {formatPlainAmount(Number(it.rate))}
                        </td>
                        {tpl.showDiscountCol && (
                          <td
                            className={`px-1.5 ${cellPadY} text-right tabular-nums`}
                            style={{ borderRight: vLine }}
                          >
                            {Number(it.discount_percent || 0).toFixed(0)}%
                          </td>
                        )}
                        {tpl.showGstRateCol && (
                          <td
                            className={`px-1.5 ${cellPadY} text-right tabular-nums`}
                            style={{ borderRight: vLine }}
                          >
                            {Number(it.gst_rate || 0)}%
                          </td>
                        )}
                        <td
                          className={`px-2 ${cellPadY} text-right tabular-nums`}
                        >
                          {formatPlainAmount(taxable)}
                        </td>
                      </tr>
                    );
                  })}
                  {/* Configurable empty spacer rows for A4 body height */}
                  {Array.from({ length: totalRowsFiller }).map((_, i) => (
                    <tr
                      key={`pad-${i}`}
                      style={{
                        height:
                          tpl.density === "compact"
                            ? "24px"
                            : tpl.density === "spacious"
                            ? "40px"
                            : "34px",
                      }}
                    >
                      {Array.from({ length: itemColsCount }).map((__, ci) => (
                        <td
                          key={ci}
                          style={{
                            borderRight:
                              tpl.showVerticalLines && ci < itemColsCount - 1
                                ? borderSpec
                                : "none",
                          }}
                        />
                      ))}
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr
                    className="zybra-print-bar font-bold"
                    style={{
                      backgroundColor: tpl.accentColor,
                      color: tpl.accentTextColor,
                      borderTop: borderSpec,
                      borderBottom: borderSpec,
                    }}
                  >
                    <td
                      className="px-1.5 py-0.5"
                      style={{
                        borderRight: tpl.showVerticalLines
                          ? borderSpec
                          : "none",
                      }}
                    />
                    <td
                      className="px-2 py-0.5"
                      style={{
                        borderRight: tpl.showVerticalLines
                          ? borderSpec
                          : "none",
                      }}
                    >
                      Total
                    </td>
                    {tpl.showHsn && (
                      <td
                        className="px-1.5 py-0.5"
                        style={{
                          borderRight: tpl.showVerticalLines
                            ? borderSpec
                            : "none",
                        }}
                      />
                    )}
                    <td
                      className="px-1.5 py-0.5 text-right tabular-nums"
                      style={{
                        borderRight: tpl.showVerticalLines
                          ? borderSpec
                          : "none",
                      }}
                    >
                      {totalQty.toFixed(2)}
                    </td>
                    <td
                      className="px-1.5 py-0.5"
                      style={{
                        borderRight: tpl.showVerticalLines
                          ? borderSpec
                          : "none",
                      }}
                    />
                    {tpl.showDiscountCol && (
                      <td
                        className="px-1.5 py-0.5"
                        style={{
                          borderRight: tpl.showVerticalLines
                            ? borderSpec
                            : "none",
                        }}
                      />
                    )}
                    {tpl.showGstRateCol && (
                      <td
                        className="px-1.5 py-0.5"
                        style={{
                          borderRight: tpl.showVerticalLines
                            ? borderSpec
                            : "none",
                        }}
                      />
                    )}
                    <td className="px-2 py-0.5 text-right tabular-nums whitespace-nowrap">
                      ₹ {formatPlainAmount(viewDoc.taxable_total)}
                    </td>
                  </tr>
                </tfoot>
              </table>
              </div>

              {/* Bottom Split Section */}
              <div className="relative z-10 grid grid-cols-12">
                <div
                  className="col-span-7 px-2 py-1.5 space-y-2 text-[0.95em] leading-[1.35]"
                  style={{ borderRight: borderSpec }}
                >
                  {tpl.showAmountInWords && (
                    <div>
                      <p className="font-bold text-[1.04em]">Total in words:</p>
                      <p>{inrWords(viewDoc.grand_total)}</p>
                    </div>
                  )}

                  {tpl.showBankDetails && company?.bank_name && (
                    <div className="pt-0.5">
                      <p className="font-bold">Bank Details:</p>
                      <p>Bank Name: {company.bank_name}</p>
                      <p>Account Number: {company.bank_account}</p>
                      <p>IFSC: {company.bank_ifsc}</p>
                    </div>
                  )}

                  {tpl.showNotes && (
                    <div className="pt-0.5">
                      <p className="font-bold">Notes:</p>
                      <p className="whitespace-pre-line">
                        {viewDoc.notes || "Thank you for your business."}
                      </p>
                    </div>
                  )}

                  {tpl.showTerms && (
                    <div className="pt-0.5">
                      <p className="font-bold">Terms &amp; Conditions:</p>
                      <p className="whitespace-pre-line">
                        {viewDoc.terms ||
                          company?.terms ||
                          "General Terms & Conditions apply."}
                      </p>
                    </div>
                  )}
                </div>

                <div className="col-span-5 flex flex-col justify-between">
                  <div className="tabular-nums">
                    <div className="flex justify-between px-2.5 pt-1 pb-0.5">
                      <span className="font-bold">Subtotal:</span>
                      <span>{formatINR(viewDoc.taxable_total)}</span>
                    </div>
                    {Number(viewDoc.is_interstate) === 1 ? (
                      <div className="flex justify-between px-2.5 py-0.5">
                        <span className="font-bold">IGST {primaryRate}%:</span>
                        <span>{formatINR(viewDoc.igst_total)}</span>
                      </div>
                    ) : (
                      <>
                        <div className="flex justify-between px-2.5 py-0.5">
                          <span className="font-bold">
                            CGST {halfPrimaryRate}%:
                          </span>
                          <span>{formatINR(viewDoc.cgst_total)}</span>
                        </div>
                        <div className="flex justify-between px-2.5 py-0.5">
                          <span className="font-bold">
                            SGST {halfPrimaryRate}%:
                          </span>
                          <span>{formatINR(viewDoc.sgst_total)}</span>
                        </div>
                      </>
                    )}
                    <div
                      className="zybra-print-bar flex justify-between font-bold px-2.5 py-0.5 mt-0.5"
                      style={{
                        backgroundColor: tpl.accentColor,
                        color: tpl.accentTextColor,
                        borderTop: borderSpec,
                        borderBottom: borderSpec,
                      }}
                    >
                      <span>Total :</span>
                      <span>{formatINR(viewDoc.grand_total)}</span>
                    </div>
                  </div>

                  {tpl.showSignature && (
                    <div className="px-3 pt-4 pb-3 text-center flex flex-col justify-between min-h-[168px]">
                      <p className="font-medium">
                        {tpl.signatureHeading.trim()
                          ? tpl.signatureHeading
                          : `For, ${company?.business_name || "MJ FABRICATION"}`}
                      </p>
                      <div aria-hidden="true" className="flex-1 min-h-[104px]" />
                      <p className="font-bold pt-2">
                        {tpl.signatureLabel || "Authorized signature"}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
            {tpl.footerNote.trim() && (
              <p
                className="text-[9.5px] mt-1 pl-2"
                style={{ color: tpl.bodyTextColor }}
              >
                {tpl.footerNote}
              </p>
            )}
          </div>
        </div>

        {/* Live Docked Template Customizer */}
        <InvoiceTemplateEditor
          open={showTemplateEditor}
          value={invoiceTemplate}
          simulatePrint={simulatePrint}
          onChange={handleUpdateTemplate}
          onToggleSimulatePrint={setSimulatePrint}
          onPrint={() => window.print()}
          onClose={() => setShowTemplateEditor(false)}
        />
        </div>

        {/* Record Payment Modal (accessible directly from Zybra "Add Receipt" button) */}
        <Dialog open={!!payDoc} onOpenChange={(o) => !o && setPayDoc(null)}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>
                {payDoc?.doc_type === "vendor_bill"
                  ? "Pay Vendor Bill"
                  : "Receive Payment"}{" "}
                — {payDoc?.doc_number}
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleRecordPayment} className="space-y-4">
              <div className="grid grid-cols-2 gap-3.5">
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-slate-700">
                    Amount (₹)
                  </Label>
                  <Input
                    type="number"
                    step="0.01"
                    required
                    className="tabular-nums"
                    value={payForm.amount}
                    onChange={(e) =>
                      setPayForm((p) => ({ ...p, amount: e.target.value }))
                    }
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-slate-700">
                    Date
                  </Label>
                  <DatePickerField
                    aria-label="Payment date"
                    value={payForm.payment_date}
                    onChange={(iso) =>
                      setPayForm((p) => ({ ...p, payment_date: iso }))
                    }
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3.5">
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-slate-700">
                    Mode
                  </Label>
                  <Select
                    value={payForm.payment_mode}
                    onValueChange={(v) =>
                      setPayForm((p) => ({
                        ...p,
                        payment_mode: v as typeof p.payment_mode,
                      }))
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="bank">Bank / NEFT / RTGS</SelectItem>
                      <SelectItem value="upi">UPI</SelectItem>
                      <SelectItem value="cash">Cash</SelectItem>
                      <SelectItem value="cheque">Cheque</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-slate-700">
                    UTR / Ref No.
                  </Label>
                  <Input
                    value={payForm.reference_no}
                    onChange={(e) =>
                      setPayForm((p) => ({ ...p, reference_no: e.target.value }))
                    }
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2 border-t border-[#EEF0F3]">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => setPayDoc(null)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  size="sm"
                  disabled={saving}
                  className="bg-[#067647] text-white hover:bg-[#055B37]"
                >
                  {saving ? "Saving..." : "Save Payment"}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>

        <ConfirmDialog
          open={!!deleteTarget}
          onOpenChange={(o) => !o && setDeleteTarget(null)}
          title={`Delete ${deleteTarget?.doc_number || "document"}?`}
          description="This document will be permanently deleted from billing records."
          confirmLabel="Delete Document"
          loading={deleting}
          onConfirm={handleConfirmDelete}
        />
      </div>
    );
  }

  /* ------------------------------------------------------------------------ */
  /*                        VIEW 3: PAGINATED LIST VIEW                       */
  /* ------------------------------------------------------------------------ */
  return (
    <div ref={viewWrapRef} className="space-y-5">
      <PageHeader
        title={isAccountant ? "Tax Invoices" : "Invoices & Quotes"}
        description={
          isAccountant
            ? `GST tax invoices for ${activeAccountantRange.label} — view, print A4 PDF, or download ZIP.`
            : "Create GST tax invoices, quotations, delivery challans, and vendor bills with exact A4 printable layouts."
        }
        actions={
          <div className="flex flex-wrap items-center gap-2">
            {docs.length > 0 && (
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  const first = filtered[0] || docs[0];
                  setShowTemplateEditor(true);
                  handleViewPrint(first.id);
                }}
                className="gap-1.5 border-[#1558B0]/30 text-[#1558B0] hover:bg-[#EAF2FD]"
              >
                <Palette className="w-3.5 h-3.5" />
                Template Design
              </Button>
            )}
            {canEdit ? (
              <>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => openCreatePage("quotation")}
                >
                  New Quote
                </Button>
                <Button
                  size="sm"
                  onClick={() => openCreatePage(tab === "all" ? "invoice" : tab)}
                >
                  <Plus className="w-4 h-4" />{" "}
                  {tab === "all" ? "New Invoice" : `New ${DOC_LABELS[tab]}`}
                </Button>
              </>
            ) : (
              <span className="inline-flex items-center px-3 py-1.5 rounded-full bg-[#EAF2FD] border border-[#CFE0F7] text-[11.5px] font-semibold text-[#1558B0]">
                Read-only access
              </span>
            )}
          </div>
        }
      />

      {/* Summary Strip — Accountant sees ONLY invoice count for selected Month or Full Year (no totals) */}
      {isAccountant ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <StatCard
            label={`Invoices (${activeAccountantRange.label})`}
            value={String(filtered.length)}
            subtitle={
              accountantPeriod === "fy"
                ? "Tax invoices in selected financial year"
                : "Tax invoices in selected month"
            }
            icon={FileText}
            accent="navy"
          />
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            label={tab === "all" ? "Total Documents" : `${DOC_LABELS[tab]}s`}
            value={String(filtered.length)}
            subtitle={dateFrom || dateTo ? "In selected date range" : "In current view"}
            icon={FileText}
            accent="navy"
          />
          <StatCard
            label="Total Value"
            value={formatINR(summaryTotal)}
            subtitle="Gross billed amount"
            icon={Receipt}
            accent="slate"
          />
          <StatCard
            label="Balance Due"
            value={formatINR(summaryDue)}
            subtitle="Unpaid invoices & bills"
            icon={Clock}
            accent={summaryDue > 0 ? "orange" : "emerald"}
            valueClassName={summaryDue > 0 ? "text-[#C2410C]" : "text-[#067647]"}
          />
          <StatCard
            label="Paid Documents"
            value={String(summaryPaid)}
            subtitle="Fully settled"
            icon={CheckCircle2}
            accent="emerald"
          />
        </div>
      )}

      {/* Toolbar: Tabs (Owner) / Month Picker (Accountant) + Search + Bulk ZIP */}
      <div className="space-y-3">
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3">
          {isAccountant ? (
            <div className="flex flex-wrap items-center gap-2">
              <SegmentedTabs
                items={[
                  { value: "month", label: "Month" },
                  { value: "fy", label: "Full Year" },
                ]}
                value={accountantPeriod}
                onChange={(key) => {
                  setAccountantPeriod(key as "month" | "fy");
                  setSelectedIds([]);
                  setPage(1);
                }}
              />
              {accountantPeriod === "month" ? (
                <div className="inline-flex items-center gap-1.5 bg-white border border-[#DDE5F0] rounded-lg px-2 h-9 w-fit">
                  <button
                    type="button"
                    aria-label="Previous month"
                    onClick={() => {
                      setSelectedMonth((m) => shiftMonthISO(m, -1));
                      setSelectedIds([]);
                      setPage(1);
                    }}
                    className="w-6 h-6 rounded flex items-center justify-center text-slate-600 hover:bg-[#EAF2FD] hover:text-[#1558B0] font-bold"
                  >
                    ‹
                  </button>
                  <input
                    type="month"
                    aria-label="Select invoice month"
                    value={selectedMonth}
                    onChange={(e) => {
                      if (e.target.value) {
                        setSelectedMonth(e.target.value);
                        setSelectedIds([]);
                        setPage(1);
                      }
                    }}
                    className="text-xs font-semibold text-[#0F172A] bg-transparent focus:outline-none px-1"
                  />
                  <button
                    type="button"
                    aria-label="Next month"
                    onClick={() => {
                      setSelectedMonth((m) => shiftMonthISO(m, 1));
                      setSelectedIds([]);
                      setPage(1);
                    }}
                    className="w-6 h-6 rounded flex items-center justify-center text-slate-600 hover:bg-[#EAF2FD] hover:text-[#1558B0] font-bold"
                  >
                    ›
                  </button>
                </div>
              ) : (
                <select
                  aria-label="Select financial year"
                  value={selectedFy}
                  onChange={(e) => {
                    setSelectedFy(e.target.value);
                    setSelectedIds([]);
                    setPage(1);
                  }}
                  className="h-9 rounded-lg border border-[#DDE5F0] bg-white px-3 text-xs font-semibold text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#1558B0]/25"
                >
                  {fyOptions.map((fyOpt) => (
                    <option key={fyOpt} value={fyOpt}>
                      FY {fyOpt} (Apr–Mar)
                    </option>
                  ))}
                </select>
              )}
            </div>
          ) : (
            <SegmentedTabs
              items={TAB_ITEMS}
              value={tab}
              onChange={(key) => {
                const nextTab = key as "all" | DocType;
                setTab(nextTab);
                setSelectedIds([]);
                setPage(1);
                const next = new URLSearchParams(searchParams);
                if (nextTab === "all") next.delete("tab");
                else next.set("tab", nextTab);
                setSearchParams(next, { replace: true });
              }}
            />
          )}

          <div className="flex flex-wrap items-center gap-2">
            {!isAccountant && (
            <div className="flex items-center gap-1.5 bg-white border border-[#DDE5F0] rounded-lg px-2 h-9">
              <span className="text-[11px] font-semibold text-slate-500">From</span>
              <input
                type="date"
                aria-label="Filter from date"
                value={dateFrom}
                onChange={(e) => {
                  setDateFrom(e.target.value);
                  setPage(1);
                }}
                className="text-xs text-[#0F172A] bg-transparent focus:outline-none w-[118px]"
              />
              <span className="text-slate-300">–</span>
              <span className="text-[11px] font-semibold text-slate-500">To</span>
              <input
                type="date"
                aria-label="Filter to date"
                value={dateTo}
                onChange={(e) => {
                  setDateTo(e.target.value);
                  setPage(1);
                }}
                className="text-xs text-[#0F172A] bg-transparent focus:outline-none w-[118px]"
              />
              {(dateFrom || dateTo) && (
                <button
                  type="button"
                  title="Clear date filter"
                  onClick={() => {
                    setDateFrom("");
                    setDateTo("");
                    setPage(1);
                  }}
                  className="text-slate-400 hover:text-slate-700 p-0.5"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
            )}

            <div className="relative w-full sm:w-56">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <Input
                placeholder="Search doc no., party..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                className="pl-9 h-9 bg-white text-sm"
              />
            </div>

            <Button
              asChild
              size="sm"
              variant="outline"
              className="h-9 gap-1.5 border-[#1558B0]/30 text-[#1558B0] hover:bg-[#EAF2FD] whitespace-nowrap"
            >
              <a
                href={financeApi.bulkZipUrl(
                  selectedIds.length > 0
                    ? { ids: selectedIds }
                    : isAccountant
                    ? {
                        type: "invoice",
                        from: activeAccountantRange.from,
                        to: activeAccountantRange.to,
                      }
                    : { type: tab, from: dateFrom, to: dateTo }
                )}
              >
                <FileArchive className="w-4 h-4" />
                {selectedIds.length > 0
                  ? `ZIP (${selectedIds.length})`
                  : isAccountant
                  ? accountantPeriod === "fy"
                    ? "ZIP Year"
                    : "ZIP Month"
                  : dateFrom || dateTo
                  ? "ZIP Range"
                  : "Download ZIP"}
              </a>
            </Button>
          </div>
        </div>

        {/* Zybra-style selection action bar */}
        {selectedIds.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2 rounded-lg bg-[#EAF2FD] border border-[#CFE0F7] text-xs">
            <div className="flex items-center gap-3 font-semibold text-[#1558B0]">
              <span>{selectedIds.length} selected</span>
              {selectedIds.length < filtered.length && (
                <button
                  type="button"
                  onClick={() => setSelectedIds(filtered.map((d) => d.id))}
                  className="underline hover:text-[#0F3F80]"
                >
                  Select all {filtered.length} filtered
                </button>
              )}
            </div>
            <div className="flex items-center gap-2">
              <Button asChild size="sm" className="h-7 px-3 text-xs gap-1.5 bg-[#1558B0] hover:bg-[#10468E] text-white">
                <a href={financeApi.bulkZipUrl({ ids: selectedIds })}>
                  <FileArchive className="w-3.5 h-3.5" />
                  Download Selected ZIP
                </a>
              </Button>
              <button
                type="button"
                onClick={() => setSelectedIds([])}
                className="text-slate-600 hover:text-[#0F172A] font-medium px-2"
              >
                Clear
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Table */}
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-[13px]">
            <thead className="bg-[#F8F9FB] border-b border-[#EEF0F3] text-[11px] uppercase tracking-[0.04em] text-slate-500">
              <tr>
                <th className="w-10 py-2.5 pl-4 pr-2 text-center">
                  <input
                    type="checkbox"
                    aria-label="Select all rows on this page"
                    checked={allPageSelected}
                    onChange={toggleSelectPage}
                    className="h-4 w-4 rounded border-slate-300 accent-[#1558B0] cursor-pointer"
                  />
                </th>
                <th className="text-left py-2.5 px-4 font-semibold whitespace-nowrap">
                  Number
                </th>
                <th className="text-left py-2.5 px-4 font-semibold whitespace-nowrap">
                  Type
                </th>
                <th className="text-left py-2.5 px-4 font-semibold whitespace-nowrap">
                  Party
                </th>
                <th className="text-left py-2.5 px-4 font-semibold whitespace-nowrap">
                  Date
                </th>
                <th className="text-right py-2.5 px-4 font-semibold whitespace-nowrap">
                  Total
                </th>
                <th className="text-right py-2.5 px-4 font-semibold whitespace-nowrap">
                  Due
                </th>
                <th className="text-center py-2.5 px-4 font-semibold whitespace-nowrap">
                  Status
                </th>
                <th className="text-right py-2.5 px-4 font-semibold whitespace-nowrap">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF0F3]">
              {loading ? (
                <TableRowsSkeleton rows={5} cols={9} />
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={9}>
                    <EmptyState
                      icon={FileText}
                      title="No documents found"
                      description={
                        search
                          ? "Try another document number, party name, or site."
                          : "Create your first quotation, GST invoice, or vendor bill."
                      }
                      action={
                        canEdit && !search && (
                          <Button
                            size="sm"
                            onClick={() =>
                              openCreatePage(tab === "all" ? "invoice" : tab)
                            }
                          >
                            <Plus className="w-4 h-4" />{" "}
                            {tab === "all"
                              ? "New Invoice"
                              : `New ${DOC_LABELS[tab]}`}
                          </Button>
                        )
                      }
                    />
                  </td>
                </tr>
              ) : (
                pagedDocs.map((doc) => {
                  const due = Math.max(
                    0,
                    Number(doc.grand_total) - Number(doc.paid_amount)
                  );
                  return (
                    <tr
                      key={doc.id}
                      onClick={() => handleViewPrint(doc.id)}
                      className={`cursor-pointer transition-colors ${
                        selectedIds.includes(doc.id)
                          ? "bg-[#EAF2FD]/70 hover:bg-[#EAF2FD]"
                          : "hover:bg-[#F1F6FE]"
                      }`}
                    >
                      <td
                        className="w-10 py-3 pl-4 pr-2 text-center"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <input
                          type="checkbox"
                          aria-label={`Select ${doc.doc_number}`}
                          checked={selectedIds.includes(doc.id)}
                          onChange={() => toggleSelectRow(doc.id)}
                          className="h-4 w-4 rounded border-slate-300 accent-[#1558B0] cursor-pointer"
                        />
                      </td>
                      <td className="py-3 px-4 font-semibold whitespace-nowrap tabular-nums">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleViewPrint(doc.id);
                          }}
                          className="text-[#1558B0] hover:text-[#0F3F80] hover:underline font-semibold focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1558B0] rounded"
                        >
                          {doc.doc_number}
                        </button>
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-500 whitespace-nowrap">
                        {DOC_LABELS[doc.doc_type]}
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-medium text-[#0F172A] truncate max-w-[200px]">
                          {doc.party_name}
                        </div>
                        {doc.site_name && (
                          <div className="text-[11px] text-slate-400 truncate max-w-[200px]">
                            Site: {doc.site_name}
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-500 whitespace-nowrap tabular-nums">
                        {formatDMY(doc.doc_date)}
                      </td>
                      <td className="py-3 px-4 text-right font-semibold text-[#0F172A] whitespace-nowrap tabular-nums">
                        {formatINR(doc.grand_total)}
                      </td>
                      <td className="py-3 px-4 text-right text-xs font-semibold text-[#C2410C] whitespace-nowrap tabular-nums">
                        {["invoice", "vendor_bill"].includes(doc.doc_type) &&
                        due > 0
                          ? formatINR(due)
                          : "—"}
                      </td>
                      <td className="py-3 px-4 text-center whitespace-nowrap">
                        <StatusBadge status={doc.status} />
                      </td>
                      <td
                        className="py-3 px-4"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            size="icon"
                            variant="ghost"
                            aria-label={`View or print ${doc.doc_number}`}
                            title="View / Print A4"
                            className="h-8 w-8 text-slate-500 hover:bg-muted hover:text-[#0F172A]"
                            onClick={() => handleViewPrint(doc.id)}
                          >
                            <Printer className="w-4 h-4" />
                          </Button>
                          {canEdit &&
                            doc.doc_type === "quotation" &&
                            doc.status !== "converted" && (
                              <Button
                                size="sm"
                                variant="outline"
                                className="h-8 text-[11.5px] px-2.5 gap-1"
                                onClick={() => handleConvert(doc, "invoice")}
                              >
                                <ArrowRightLeft className="w-3 h-3 text-[#C2410C]" />
                                To Bill
                              </Button>
                            )}
                          {canEdit &&
                            ["invoice", "vendor_bill"].includes(doc.doc_type) &&
                            due > 0 && (
                              <Button
                                size="sm"
                                variant="outline"
                                className="h-8 text-[11.5px] px-2.5 gap-1 hover:border-[#ABEFC6] hover:bg-[#ECFDF3] hover:text-[#067647]"
                                onClick={() => {
                                  setPayDoc(doc);
                                  setPayForm({
                                    amount: String(due.toFixed(2)),
                                    payment_date: todayISO(),
                                    payment_mode: "bank",
                                    reference_no: "",
                                    notes: "",
                                  });
                                }}
                              >
                                <IndianRupee className="w-3 h-3 text-[#067647]" />
                                {doc.doc_type === "vendor_bill"
                                  ? "Pay"
                                  : "Receive"}
                              </Button>
                            )}
                          {canEdit && (
                            <>
                              <Button
                                size="icon"
                                variant="ghost"
                                aria-label={`Edit ${doc.doc_number}`}
                                title={`Edit ${doc.doc_number}`}
                                className="h-8 w-8 text-slate-500 hover:bg-[#EAF2FD] hover:text-[#1558B0]"
                                onClick={() => openEditPage(doc.id)}
                              >
                                <Pencil className="w-3.5 h-3.5" />
                              </Button>
                              <Button
                                size="icon"
                                variant="ghost"
                                aria-label={`Delete ${doc.doc_number}`}
                                title={`Delete ${doc.doc_number}`}
                                className="h-8 w-8 text-slate-400 hover:bg-[#FEF3F2] hover:text-[#B42318]"
                                onClick={() => setDeleteTarget(doc)}
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </Button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
        <PaginationBar
          page={page}
          pageSize={pageSize}
          totalItems={filtered.length}
          onPageChange={setPage}
          onPageSizeChange={setPageSize}
        />
      </Card>

      {/* Record Payment Modal */}
      <Dialog open={!!payDoc} onOpenChange={(o) => !o && setPayDoc(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>
              {payDoc?.doc_type === "vendor_bill"
                ? "Pay Vendor Bill"
                : "Receive Payment"}{" "}
              — {payDoc?.doc_number}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleRecordPayment} className="space-y-4">
            <div className="grid grid-cols-2 gap-3.5">
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-slate-700">
                  Amount (₹)
                </Label>
                <Input
                  type="number"
                  step="0.01"
                  required
                  className="tabular-nums"
                  value={payForm.amount}
                  onChange={(e) =>
                    setPayForm((p) => ({ ...p, amount: e.target.value }))
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-slate-700">
                  Date
                </Label>
                <DatePickerField
                  aria-label="Payment date"
                  value={payForm.payment_date}
                  onChange={(iso) =>
                    setPayForm((p) => ({ ...p, payment_date: iso }))
                  }
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3.5">
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-slate-700">
                  Mode
                </Label>
                <Select
                  value={payForm.payment_mode}
                  onValueChange={(v) =>
                    setPayForm((p) => ({
                      ...p,
                      payment_mode: v as typeof p.payment_mode,
                    }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="bank">Bank / NEFT / RTGS</SelectItem>
                    <SelectItem value="upi">UPI</SelectItem>
                    <SelectItem value="cash">Cash</SelectItem>
                    <SelectItem value="cheque">Cheque</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-slate-700">
                  UTR / Ref No.
                </Label>
                <Input
                  value={payForm.reference_no}
                  onChange={(e) =>
                    setPayForm((p) => ({ ...p, reference_no: e.target.value }))
                  }
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2 border-t border-[#EEF0F3]">
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => setPayDoc(null)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                size="sm"
                disabled={saving}
                className="bg-[#067647] text-white hover:bg-[#055B37]"
              >
                {saving ? "Saving..." : "Save Payment"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(o) => !o && setDeleteTarget(null)}
        title={`Delete ${deleteTarget?.doc_number || "document"}?`}
        description="This document will be permanently deleted from billing records."
        confirmLabel="Delete Document"
        loading={deleting}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
};

export default BillingPage;
