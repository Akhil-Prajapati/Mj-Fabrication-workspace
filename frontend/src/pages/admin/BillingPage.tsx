import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  Plus,
  Printer,
  ArrowRightLeft,
  IndianRupee,
  Trash2,
  Loader2,
  Search,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  financeApi,
  partiesApi,
  materialsApi,
  companyApi,
  formatINR,
  todayISO,
  INDIAN_STATES,
  type DocType,
  type DocumentSummary,
  type DocumentDetail,
  type DocumentItemInput,
  type PartyRecord,
  type MaterialRecord,
  type CompanyProfileData,
} from "@/api/phpClient";
import { toast } from "@/hooks/use-toast";
import { PaginationBar } from "@/components/admin/PaginationBar";
import {
  SearchableCombobox,
  type ComboboxOption,
} from "@/components/admin/SearchableCombobox";

const DOC_LABELS: Record<DocType, string> = {
  quotation: "Quotation",
  invoice: "Tax Invoice",
  challan: "Delivery Challan",
  vendor_bill: "Vendor Bill",
};

const STATUS_BADGE: Record<string, string> = {
  paid: "bg-emerald-50 text-emerald-700 border-emerald-200",
  partially_paid: "bg-amber-50 text-amber-700 border-amber-200",
  unpaid: "bg-red-50 text-red-700 border-red-200",
  overdue: "bg-red-100 text-red-800 border-red-300",
  converted: "bg-blue-50 text-blue-700 border-blue-200",
  draft: "bg-slate-100 text-slate-700 border-slate-200",
  sent: "bg-sky-50 text-sky-700 border-sky-200",
  accepted: "bg-emerald-50 text-emerald-700 border-emerald-200",
  cancelled: "bg-slate-100 text-slate-500 border-slate-200",
};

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

function inrWords(amount: number): string {
  const num = Math.round(Number(amount) || 0);
  if (num === 0) return "Zero Rupees only";
  const a = [
    "", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine",
    "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen",
    "Seventeen", "Eighteen", "Nineteen",
  ];
  const b = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];
  const twoDigits = (n: number): string =>
    n < 20 ? a[n] : `${b[Math.floor(n / 10)]}${n % 10 ? " " + a[n % 10] : ""}`;
  const threeDigits = (n: number): string => {
    const h = Math.floor(n / 100);
    const r = n % 100;
    return `${h ? a[h] + " Hundred" : ""}${h && r ? " " : ""}${r ? twoDigits(r) : ""}`;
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
  if (crore) parts.push(`${twoDigits(crore)} Crore`);
  if (lakh) parts.push(`${twoDigits(lakh)} Lakh`);
  if (thousand) parts.push(`${twoDigits(thousand)} Thousand`);
  if (rest) parts.push(threeDigits(rest));
  return `${parts.join(" ")} Rupees only`;
}

const BillingPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [tab, setTab] = useState<"all" | DocType>(
    (searchParams.get("tab") as "all" | DocType) || "all"
  );
  const [docs, setDocs] = useState<DocumentSummary[]>([]);
  const [parties, setParties] = useState<PartyRecord[]>([]);
  const [materials, setMaterials] = useState<MaterialRecord[]>([]);
  const [company, setCompany] = useState<CompanyProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // Create modal
  const [createOpen, setCreateOpen] = useState(false);
  const [docType, setDocType] = useState<DocType>("quotation");
  const [partyId, setPartyId] = useState<string>("");
  const [docDate, setDocDate] = useState(todayISO());
  const [dueDate, setDueDate] = useState(todayISO());
  const [placeOfSupply, setPlaceOfSupply] = useState("24");
  const [siteName, setSiteName] = useState("");
  const [notes, setNotes] = useState("");
  const [items, setItems] = useState<DocumentItemInput[]>([EMPTY_ITEM()]);
  const [enquiryId, setEnquiryId] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);

  // Payment modal
  const [payDoc, setPayDoc] = useState<DocumentSummary | null>(null);
  const [payForm, setPayForm] = useState({
    amount: "",
    payment_date: todayISO(),
    payment_mode: "bank" as "cash" | "upi" | "bank" | "cheque",
    reference_no: "",
    notes: "",
  });

  // Print preview modal
  const [viewDoc, setViewDoc] = useState<DocumentDetail | null>(null);

  const loadAll = async (filterTab = tab) => {
    setLoading(true);
    try {
      const [dRes, pRes, mRes, cRes] = await Promise.all([
        financeApi.list(filterTab),
        partiesApi.list("all"),
        materialsApi.list(),
        companyApi.get(),
      ]);
      setDocs(dRes.data || []);
      setParties(pRes.data || []);
      setMaterials(mRes.data || []);
      setCompany(cRes.data || null);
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

  // Open new document modal from ?new=quotation&enquiry_id=X
  useEffect(() => {
    const newParam = searchParams.get("new") as DocType | null;
    if (
      newParam &&
      ["quotation", "invoice", "challan", "vendor_bill"].includes(newParam)
    ) {
      setDocType(newParam);
      const eq = searchParams.get("enquiry_id");
      setEnquiryId(eq ? Number(eq) : null);
      setItems([EMPTY_ITEM()]);
      setCreateOpen(true);
      const next = new URLSearchParams(searchParams);
      next.delete("new");
      next.delete("enquiry_id");
      setSearchParams(next, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  const companyState = company?.state_code || "24";
  const isInterstate = placeOfSupply !== companyState;

  const liveTotals = items.reduce(
    (acc, it) => {
      const base = (Number(it.quantity) || 0) * (Number(it.rate) || 0);
      const disc = base * ((Number(it.discount_percent) || 0) / 100);
      const taxable = base - disc;
      const tax = taxable * ((Number(it.gst_rate) || 0) / 100);
      return {
        taxable: acc.taxable + taxable,
        tax: acc.tax + tax,
        grand: acc.grand + taxable + tax,
      };
    },
    { taxable: 0, tax: 0, grand: 0 }
  );

  const filtered = docs.filter((d) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      d.doc_number.toLowerCase().includes(q) ||
      (d.party_name || "").toLowerCase().includes(q) ||
      (d.site_name || "").toLowerCase().includes(q)
    );
  });

  const pagedDocs = filtered.slice((page - 1) * pageSize, page * pageSize);

  const applicableParties = parties.filter((p) => {
    if (docType === "vendor_bill") {
      return p.party_type === "vendor" || p.party_type === "both";
    }
    return p.party_type === "client" || p.party_type === "both";
  });

  const partyOptions: ComboboxOption[] = applicableParties.map((p) => ({
    value: String(p.id),
    label: p.name,
    sublabel: [p.company_name, p.gstin, p.phone].filter(Boolean).join(" · "),
    keywords: `${p.name} ${p.company_name || ""} ${p.gstin || ""} ${p.phone || ""}`,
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
      `${m.unit}`,
      Number(m.sell_rate || m.buy_rate || 0) > 0
        ? formatINR(docType === "vendor_bill" ? m.buy_rate : m.sell_rate)
        : "",
    ]
      .filter(Boolean)
      .join(" · "),
    keywords: `${m.name} ${m.hsn_code || ""} ${m.category || ""}`,
  }));

  const updateItem = (
    idx: number,
    patch: Partial<DocumentItemInput>
  ) => {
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

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!partyId) {
      toast({ title: "Select a client/vendor", variant: "destructive" });
      return;
    }
    const cleanItems = items.filter((i) => i.item_name.trim() !== "");
    if (cleanItems.length === 0) {
      toast({ title: "Add at least one item", variant: "destructive" });
      return;
    }
    setSaving(true);
    try {
      const res = await financeApi.create({
        doc_type: docType,
        party_id: Number(partyId),
        doc_date: docDate,
        due_date: dueDate,
        place_of_supply: placeOfSupply,
        site_name: siteName,
        notes,
        enquiry_id: enquiryId,
        items: cleanItems,
      });
      toast({
        title: `${DOC_LABELS[docType]} created`,
        description: `${res.doc_number} · ${formatINR(res.grand_total)}`,
      });
      setCreateOpen(false);
      setPartyId("");
      setSiteName("");
      setNotes("");
      setEnquiryId(null);
      setItems([EMPTY_ITEM()]);
      await loadAll(tab);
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
    } catch (err) {
      toast({
        title: "Could not load document",
        description: (err as Error).message,
        variant: "destructive",
      });
    }
  };

  const handleDelete = async (doc: DocumentSummary) => {
    if (!window.confirm(`Delete ${doc.doc_number}?`)) return;
    try {
      await financeApi.remove(doc.id);
      toast({ title: "Document deleted" });
      await loadAll(tab);
    } catch (err) {
      toast({
        title: "Delete failed",
        description: (err as Error).message,
        variant: "destructive",
      });
    }
  };

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5 bg-white border border-[#DDE5F0] rounded-xl p-1">
          {(
            [
              ["all", "All"],
              ["quotation", "Quotations"],
              ["invoice", "Invoices"],
              ["challan", "Challans"],
              ["vendor_bill", "Vendor Bills"],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => {
                setTab(key);
                setPage(1);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                tab === key
                  ? "bg-[#1558B0] text-white"
                  : "text-slate-600 hover:bg-[#EFF6FF] hover:text-[#1558B0]"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative w-full sm:w-56">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <Input
              placeholder="Search doc no., party..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="pl-9 rounded-xl bg-white border-[#DDE5F0] h-9 text-sm"
            />
          </div>
          <Button
            size="sm"
            onClick={() => {
              setDocType(tab === "all" ? "quotation" : tab);
              setItems([EMPTY_ITEM()]);
              setCreateOpen(true);
            }}
            className="bg-[#1558B0] hover:bg-[#0F448B] rounded-xl gap-1.5 h-9"
          >
            <Plus className="w-4 h-4" /> New Document
          </Button>
        </div>
      </div>

      {/* Table */}
      <Card className="border-[#DDE5F0] rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-[#F8FAFC] border-b border-[#EDF2F7] text-xs text-slate-500">
              <tr>
                <th className="text-left py-3 px-4 font-semibold whitespace-nowrap">Number</th>
                <th className="text-left py-3 px-4 font-semibold whitespace-nowrap">Type</th>
                <th className="text-left py-3 px-4 font-semibold whitespace-nowrap">Party</th>
                <th className="text-left py-3 px-4 font-semibold whitespace-nowrap">Date</th>
                <th className="text-right py-3 px-4 font-semibold whitespace-nowrap">Total</th>
                <th className="text-right py-3 px-4 font-semibold whitespace-nowrap">Due</th>
                <th className="text-center py-3 px-4 font-semibold whitespace-nowrap">Status</th>
                <th className="text-right py-3 px-4 font-semibold whitespace-nowrap">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EDF2F7]">
              {loading ? (
                <tr>
                  <td colSpan={8} className="py-10 text-center text-slate-500">
                    <Loader2 className="w-5 h-5 animate-spin inline mr-2 text-[#1558B0]" />
                    Loading documents...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-10 text-center text-slate-400">
                    No documents found. Click "New Document" to create a quote or GST bill.
                  </td>
                </tr>
              ) : (
                pagedDocs.map((doc) => {
                  const due = Math.max(
                    0,
                    Number(doc.grand_total) - Number(doc.paid_amount)
                  );
                  return (
                    <tr key={doc.id} className="hover:bg-[#F8FAFC]">
                      <td className="py-3 px-4 font-semibold text-[#0F172A] whitespace-nowrap">
                        {doc.doc_number}
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-500 whitespace-nowrap">
                        {DOC_LABELS[doc.doc_type]}
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-medium text-slate-800 truncate max-w-[180px]">
                          {doc.party_name}
                        </div>
                        {doc.site_name && (
                          <div className="text-[11px] text-slate-400 truncate max-w-[180px]">
                            Site: {doc.site_name}
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-500 whitespace-nowrap">
                        {doc.doc_date}
                      </td>
                      <td className="py-3 px-4 text-right font-bold text-[#0F172A] whitespace-nowrap tabular-nums">
                        {formatINR(doc.grand_total)}
                      </td>
                      <td className="py-3 px-4 text-right text-xs font-semibold text-orange-600 whitespace-nowrap tabular-nums">
                        {["invoice", "vendor_bill"].includes(doc.doc_type) &&
                        due > 0
                          ? formatINR(due)
                          : "—"}
                      </td>
                      <td className="py-3 px-4 text-center">
                        <span
                          className={`inline-block text-[11px] font-semibold px-2.5 py-0.5 rounded-full border capitalize ${
                            STATUS_BADGE[doc.status] || STATUS_BADGE.draft
                          }`}
                        >
                          {doc.status.replace("_", " ")}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            size="icon"
                            variant="ghost"
                            aria-label={`View or print ${doc.doc_number}`}
                            title="View / Print A4"
                            className="h-8 w-8 rounded-lg text-slate-500 hover:bg-[#EFF6FF] hover:text-[#1558B0]"
                            onClick={() => handleViewPrint(doc.id)}
                          >
                            <Printer className="w-4 h-4" />
                          </Button>
                          {doc.doc_type === "quotation" &&
                            doc.status !== "converted" && (
                              <Button
                                size="sm"
                                variant="outline"
                                className="h-7 text-[11px] px-2 rounded-lg gap-1 border-[#DDE5F0] text-slate-700 hover:bg-[#EFF6FF] hover:text-[#1558B0] hover:border-[#1558B0]/35"
                                onClick={() => handleConvert(doc, "invoice")}
                              >
                                <ArrowRightLeft className="w-3 h-3 text-[#1558B0]" />
                                To Bill
                              </Button>
                            )}
                          {["invoice", "vendor_bill"].includes(doc.doc_type) &&
                            due > 0 && (
                              <Button
                                size="sm"
                                variant="outline"
                                className="h-7 text-[11px] px-2 rounded-lg gap-1 border-[#DDE5F0] text-slate-700 hover:bg-emerald-50 hover:text-emerald-700 hover:border-emerald-300"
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
                                <IndianRupee className="w-3 h-3 text-emerald-600" />
                                {doc.doc_type === "vendor_bill"
                                  ? "Pay"
                                  : "Receive"}
                              </Button>
                            )}
                          <Button
                            size="icon"
                            variant="ghost"
                            aria-label={`Delete ${doc.doc_number}`}
                            title={`Delete ${doc.doc_number}`}
                            className="h-8 w-8 rounded-lg text-slate-500 hover:bg-red-50 hover:text-[#DC2626]"
                            onClick={() => handleDelete(doc)}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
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

      {/* Create Document Modal — Zybra-style Tabular Editor */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="max-w-6xl w-[96vw] max-h-[92vh] overflow-y-auto p-0 gap-0 rounded-xl border-[#CBD5E1]">
          <DialogHeader className="px-6 py-4 border-b border-[#EDF2F7] bg-white sticky top-0 z-10">
            <div className="flex flex-wrap items-center justify-between gap-3 pr-8">
              <DialogTitle className="text-lg font-bold text-[#0F172A]">
                {DOC_LABELS[docType]}
                {enquiryId ? ` · From Enquiry #${enquiryId}` : ""}
              </DialogTitle>
              <div className="flex items-center gap-2">
                {(
                  [
                    ["quotation", "Quotation"],
                    ["invoice", "Invoice"],
                    ["challan", "Challan"],
                    ["vendor_bill", "Vendor Bill"],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => {
                      setDocType(key);
                      setPartyId("");
                    }}
                    className={`px-3 py-1 rounded-md text-xs font-semibold border transition-colors ${
                      docType === key
                        ? "bg-[#1558B0] text-white border-[#1558B0]"
                        : "bg-white text-slate-600 border-[#DDE5F0] hover:bg-[#EFF6FF] hover:text-[#1558B0] hover:border-[#1558B0]/35"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          </DialogHeader>

          <form onSubmit={handleCreate} className="p-6 space-y-5 bg-white">
            {/* Top Header Grid (Zybra-style) */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5 items-end">
              <div className="md:col-span-4 space-y-1">
                <Label className="text-xs font-semibold text-red-600">
                  {docType === "vendor_bill" ? "Vendor Name *" : "Customer Name *"}
                </Label>
                <SearchableCombobox
                  options={partyOptions}
                  value={partyId}
                  onChange={(val) => {
                    setPartyId(val);
                    const p = parties.find((x) => String(x.id) === val);
                    if (p?.state_code) setPlaceOfSupply(p.state_code);
                  }}
                  placeholder={`Select ${
                    docType === "vendor_bill" ? "Vendor" : "Customer"
                  }`}
                  searchPlaceholder="Search name, GSTIN, phone..."
                  emptyText="No matching party found."
                />
              </div>

              <div className="md:col-span-2 space-y-1">
                <Label className="text-xs font-semibold text-slate-700">
                  {docType === "quotation" ? "Quote Date" : "Invoice Date"}
                </Label>
                <Input
                  type="date"
                  className="h-9 rounded-md border-[#DDE5F0] text-sm"
                  value={docDate}
                  onChange={(e) => setDocDate(e.target.value)}
                />
              </div>

              <div className="md:col-span-2 space-y-1">
                <Label className="text-xs font-semibold text-slate-700">
                  Due Date
                </Label>
                <Input
                  type="date"
                  className="h-9 rounded-md border-[#DDE5F0] text-sm"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                />
              </div>

              <div className="md:col-span-2 space-y-1">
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

              <div className="md:col-span-2 space-y-1">
                <Label className="text-xs font-semibold text-slate-700">
                  Site / Reference
                </Label>
                <Input
                  placeholder="e.g. Naroda Shed"
                  className="h-9 rounded-md border-[#DDE5F0] text-sm"
                  value={siteName}
                  onChange={(e) => setSiteName(e.target.value)}
                />
              </div>
            </div>

            {/* Zybra-style Bordered Line Items Table */}
            <div className="border border-[#CBD5E1] rounded-lg overflow-visible">
              <div className="overflow-x-auto overflow-y-visible">
                <table className="w-full min-w-[780px] border-collapse text-xs">
                  <thead>
                    <tr className="bg-[#F8FAFC] border-b border-[#CBD5E1] text-slate-700">
                      <th className="py-2.5 px-3 text-left font-bold border-r border-[#E2E8F0] w-[32%]">
                        Item
                      </th>
                      <th className="py-2.5 px-3 text-left font-bold border-r border-[#E2E8F0] w-[20%]">
                        Description / HSN
                      </th>
                      <th className="py-2.5 px-2 text-right font-bold border-r border-[#E2E8F0] w-[10%]">
                        Qty
                      </th>
                      <th className="py-2.5 px-2 text-right font-bold border-r border-[#E2E8F0] w-[12%]">
                        Rate (₹)
                      </th>
                      <th className="py-2.5 px-2 text-center font-bold border-r border-[#E2E8F0] w-[12%]">
                        Tax ({isInterstate ? "IGST" : "GST"})
                      </th>
                      <th className="py-2.5 px-3 text-right font-bold w-[14%]">
                        Total
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.map((it, idx) => {
                      const base =
                        (Number(it.quantity) || 0) * (Number(it.rate) || 0);
                      const taxable =
                        base * (1 - (Number(it.discount_percent) || 0) / 100);
                      const lineTotal =
                        taxable * (1 + (Number(it.gst_rate) || 0) / 100);
                      return (
                        <tr
                          key={idx}
                          className="border-b border-[#E2E8F0] align-top"
                        >
                          <td className="p-2 border-r border-[#E2E8F0]">
                            <SearchableCombobox
                              options={materialOptions}
                              value={
                                it.material_id
                                  ? String(it.material_id)
                                  : it.item_name
                              }
                              allowCustomText
                              placeholder="Search 139 items or type..."
                              searchPlaceholder="Type item name or HSN..."
                              emptyText="No match — press Enter to use custom name."
                              buttonClassName="h-8 text-xs border-[#E2E8F0]"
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
                              <div className="text-[10px] text-slate-400 mt-1 px-1 truncate">
                                Selected: {it.item_name}
                              </div>
                            )}
                          </td>
                          <td className="p-2 border-r border-[#E2E8F0] space-y-1">
                            <input
                              type="text"
                              placeholder="Optional note / spec"
                              value={it.description || ""}
                              onChange={(e) =>
                                updateItem(idx, { description: e.target.value })
                              }
                              className="w-full h-7 px-2 rounded border border-[#E2E8F0] text-xs focus:outline-none focus:border-[#1558B0]"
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
                                className="w-24 h-5 px-1 rounded border border-dashed border-[#CBD5E1] text-[10px] text-slate-700 focus:outline-none focus:border-[#1558B0]"
                              />
                            </div>
                          </td>
                          <td className="p-2 border-r border-[#E2E8F0] space-y-1">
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
                              className="w-full h-8 px-2 rounded border border-[#E2E8F0] text-right text-xs tabular-nums focus:outline-none focus:border-[#1558B0]"
                            />
                            <input
                              type="text"
                              value={it.unit}
                              onChange={(e) =>
                                updateItem(idx, { unit: e.target.value })
                              }
                              className="w-full h-5 px-1 rounded text-right text-[10px] text-slate-500 uppercase bg-transparent focus:outline-none focus:bg-[#F8FAFC]"
                            />
                          </td>
                          <td className="p-2 border-r border-[#E2E8F0]">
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
                              className="w-full h-8 px-2 rounded border border-[#E2E8F0] text-right text-xs tabular-nums focus:outline-none focus:border-[#1558B0]"
                            />
                          </td>
                          <td className="p-2 border-r border-[#E2E8F0]">
                            <select
                              value={it.gst_rate}
                              onChange={(e) =>
                                updateItem(idx, {
                                  gst_rate: Number(e.target.value),
                                })
                              }
                              className="w-full h-8 px-1.5 rounded border border-[#E2E8F0] bg-white text-xs text-center focus:outline-none focus:border-[#1558B0]"
                            >
                              <option value={0}>0% (Nil)</option>
                              <option value={5}>
                                {isInterstate ? "IGST 5%" : "GST 5%"}
                              </option>
                              <option value={12}>
                                {isInterstate ? "IGST 12%" : "GST 12%"}
                              </option>
                              <option value={18}>
                                {isInterstate ? "IGST 18%" : "GST 18%"}
                              </option>
                              <option value={28}>
                                {isInterstate ? "IGST 28%" : "GST 28%"}
                              </option>
                            </select>
                          </td>
                          <td className="p-2 text-right">
                            <div className="flex items-center justify-end gap-1.5 h-8">
                              <span className="font-semibold text-[#0F172A] tabular-nums">
                                {formatINR(lineTotal)}
                              </span>
                              <button
                                type="button"
                                aria-label="Remove line item"
                                title="Remove row"
                                onClick={() =>
                                  setItems((p) =>
                                    p.length > 1
                                      ? p.filter((_, i) => i !== idx)
                                      : p
                                  )
                                }
                                className="w-5 h-5 rounded-full inline-flex items-center justify-center text-slate-400 hover:bg-red-50 hover:text-red-600"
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
                    <tr className="bg-[#F8FAFC]">
                      <td colSpan={2} className="py-2 px-3">
                        <button
                          type="button"
                          onClick={() => setItems((p) => [...p, EMPTY_ITEM()])}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#1558B0] hover:underline"
                        >
                          <Plus className="w-3.5 h-3.5" /> Add Row
                        </button>
                      </td>
                      <td className="py-2 px-2 text-right font-semibold text-slate-700 tabular-nums">
                        {items
                          .reduce((s, r) => s + (Number(r.quantity) || 0), 0)
                          .toFixed(2)}
                      </td>
                      <td colSpan={2} />
                      <td className="py-2 px-3 text-right font-bold text-[#0F172A] tabular-nums">
                        {formatINR(liveTotals.taxable)}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>

            {/* Bottom Summary Grid (Zybra-style) */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start pt-1">
              <div className="md:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label className="text-xs font-semibold text-slate-700">
                    Terms &amp; Conditions
                  </Label>
                  <Textarea
                    rows={3}
                    className="text-xs rounded-md border-[#DDE5F0] bg-[#F8FAFC]"
                    value={company?.terms || "General Terms & Conditions apply."}
                    readOnly
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs font-semibold text-slate-700">
                    Notes / Remarks
                  </Label>
                  <Textarea
                    rows={3}
                    className="text-xs rounded-md border-[#DDE5F0]"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Thank you for your business."
                  />
                </div>
              </div>

              <div className="md:col-span-5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg p-4 space-y-2 text-sm">
                <div className="flex justify-between text-slate-600 tabular-nums">
                  <span>Subtotal</span>
                  <span className="font-medium">
                    {formatINR(liveTotals.taxable)}
                  </span>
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
                <div className="flex justify-between items-baseline font-extrabold text-xl text-[#0F172A] pt-2 border-t border-[#CBD5E1] tabular-nums">
                  <span>Total</span>
                  <span>{formatINR(Math.round(liveTotals.grand))}</span>
                </div>
              </div>
            </div>

            {/* Footer Action Bar */}
            <div className="flex justify-end gap-2 pt-3 border-t border-[#EDF2F7]">
              <Button
                type="button"
                variant="outline"
                className="rounded-md border-[#CBD5E1] px-5"
                onClick={() => setCreateOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={saving}
                className="bg-[#1558B0] hover:bg-[#0F448B] rounded-md px-6 font-semibold"
              >
                {saving ? "Saving..." : `Save ${DOC_LABELS[docType]}`}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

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
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label>Amount (₹)</Label>
                <Input
                  type="number"
                  step="0.01"
                  required
                  value={payForm.amount}
                  onChange={(e) =>
                    setPayForm((p) => ({ ...p, amount: e.target.value }))
                  }
                />
              </div>
              <div className="space-y-1">
                <Label>Date</Label>
                <Input
                  type="date"
                  required
                  value={payForm.payment_date}
                  onChange={(e) =>
                    setPayForm((p) => ({ ...p, payment_date: e.target.value }))
                  }
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label>Mode</Label>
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
              <div className="space-y-1">
                <Label>UTR / Ref No.</Label>
                <Input
                  value={payForm.reference_no}
                  onChange={(e) =>
                    setPayForm((p) => ({ ...p, reference_no: e.target.value }))
                  }
                />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setPayDoc(null)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={saving}
                className="bg-emerald-600 hover:bg-emerald-700"
              >
                {saving ? "Saving..." : "Save Payment"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Printable A4 GST Document Modal */}
      <Dialog open={!!viewDoc} onOpenChange={(o) => !o && setViewDoc(null)}>
        <DialogContent className="max-w-3xl max-h-[92vh] overflow-y-auto print:max-w-none print:shadow-none print:border-0">
          {viewDoc && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 print:hidden border-b pb-3 pr-6">
                <span className="font-bold text-[#0F172A]">
                  {DOC_LABELS[viewDoc.doc_type]} — {viewDoc.doc_number}
                </span>
                <div className="flex flex-wrap gap-2">
                  {viewDoc.doc_type === "quotation" &&
                    viewDoc.status !== "converted" && (
                      <>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            handleConvert(viewDoc, "challan");
                            setViewDoc(null);
                          }}
                        >
                          Convert to Challan
                        </Button>
                        <Button
                          size="sm"
                          className="bg-[#1558B0] hover:bg-[#0F448B]"
                          onClick={() => {
                            handleConvert(viewDoc, "invoice");
                            setViewDoc(null);
                          }}
                        >
                          Convert to Invoice
                        </Button>
                      </>
                    )}
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => window.print()}
                    className="gap-1.5"
                  >
                    <Printer className="w-4 h-4" /> Print A4
                  </Button>
                </div>
              </div>

              {/* A4 Printable Sheet (Zybra-style GST Invoice Layout) */}
              <div className="bg-white border border-slate-800 text-[11px] text-slate-900 overflow-x-auto">
                {/* Top Header */}
                <div className="p-4 flex justify-between items-start border-b border-slate-800">
                  <div className="space-y-0.5 max-w-[75%]">
                    <h2 className="text-xl font-extrabold tracking-tight text-black">
                      {company?.business_name || "MJ FABRICATION"}
                    </h2>
                    {company?.address && (
                      <p className="text-[11px] leading-snug whitespace-pre-line">
                        {company.address}
                      </p>
                    )}
                    <p className="text-[11px]">
                      {company?.phone ? `M: ${company.phone}` : ""}
                      {company?.phone && company?.email ? " , " : ""}
                      {company?.email ? `Email: ${company.email}` : ""}
                    </p>
                    <p className="text-[11px] font-bold">
                      {company?.gstin ? `GSTIN: ${company.gstin}` : ""}
                      {company?.gstin && company?.pan ? " , " : ""}
                      {company?.pan ? `PAN: ${company.pan}` : ""}
                    </p>
                  </div>
                  <div className="text-right font-semibold text-sm text-slate-800">
                    {DOC_LABELS[viewDoc.doc_type]}
                  </div>
                </div>

                {/* Party & Doc Meta Box */}
                <div className="grid grid-cols-2 border-b border-slate-800">
                  <div className="border-r border-slate-800">
                    <div className="bg-[#60A5FA] text-black font-bold px-2.5 py-0.5 border-b border-slate-800">
                      {viewDoc.doc_type === "vendor_bill" ? "Vendor" : "Bill To"}
                    </div>
                    <div className="p-2.5 space-y-0.5 leading-snug">
                      <p className="font-bold text-xs">{viewDoc.party_name}</p>
                      {viewDoc.party_company && <p>{viewDoc.party_company}</p>}
                      {viewDoc.party_address && (
                        <p className="whitespace-pre-line">{viewDoc.party_address}</p>
                      )}
                      {viewDoc.party_phone && <p>Ph: {viewDoc.party_phone}</p>}
                      <p>
                        Place of Supply:{" "}
                        {INDIAN_STATES.find((s) => s.code === viewDoc.place_of_supply)
                          ?.name || "Gujarat"}{" "}
                        ({viewDoc.place_of_supply})
                      </p>
                      {viewDoc.party_gstin && (
                        <p className="font-bold">GSTIN: {viewDoc.party_gstin}</p>
                      )}
                      {viewDoc.site_name && (
                        <p className="pt-1">
                          <span className="font-semibold">Site:</span>{" "}
                          {viewDoc.site_name}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="p-2.5 space-y-1 text-xs">
                    <p>
                      <span className="font-bold">
                        {viewDoc.doc_type === "quotation"
                          ? "Quote No:"
                          : viewDoc.doc_type === "challan"
                          ? "Challan No:"
                          : viewDoc.doc_type === "vendor_bill"
                          ? "Bill No:"
                          : "Invoice No:"}
                      </span>{" "}
                      {viewDoc.doc_number}
                    </p>
                    <p>
                      <span className="font-bold">Date:</span> {viewDoc.doc_date}
                    </p>
                    <p>
                      <span className="font-bold">Payment Terms:</span> Due on
                      Receipt
                    </p>
                    <p>
                      <span className="font-bold">Due Date:</span>{" "}
                      {viewDoc.due_date}
                    </p>
                  </div>
                </div>

                {/* Line Items Table */}
                <table className="w-full border-collapse">
                  <thead>
                    <tr className="bg-[#60A5FA] text-black border-b border-slate-800">
                      <th
                        rowSpan={2}
                        className="border-r border-slate-800 p-1.5 text-left w-8"
                      >
                        Sr.
                      </th>
                      <th
                        rowSpan={2}
                        className="border-r border-slate-800 p-1.5 text-left"
                      >
                        Item &amp; Description
                      </th>
                      <th
                        rowSpan={2}
                        className="border-r border-slate-800 p-1.5 text-center w-20"
                      >
                        HSN / SAC
                      </th>
                      <th
                        rowSpan={2}
                        className="border-r border-slate-800 p-1.5 text-right w-24"
                      >
                        Qty
                      </th>
                      {Number(viewDoc.is_interstate) === 1 ? (
                        <th
                          colSpan={2}
                          className="border-r border-slate-800 p-1 text-center border-b"
                        >
                          IGST
                        </th>
                      ) : (
                        <>
                          <th
                            colSpan={2}
                            className="border-r border-slate-800 p-1 text-center border-b"
                          >
                            CGST
                          </th>
                          <th
                            colSpan={2}
                            className="border-r border-slate-800 p-1 text-center border-b"
                          >
                            SGST
                          </th>
                        </>
                      )}
                      <th rowSpan={2} className="p-1.5 text-right w-24">
                        Amount
                      </th>
                    </tr>
                    <tr className="bg-[#60A5FA] text-black border-b border-slate-800">
                      <th className="border-r border-slate-800 p-1 text-center w-10">
                        %
                      </th>
                      <th className="border-r border-slate-800 p-1 text-right w-16">
                        Amt
                      </th>
                      {Number(viewDoc.is_interstate) !== 1 && (
                        <>
                          <th className="border-r border-slate-800 p-1 text-center w-10">
                            %
                          </th>
                          <th className="border-r border-slate-800 p-1 text-right w-16">
                            Amt
                          </th>
                        </>
                      )}
                    </tr>
                  </thead>
                  <tbody>
                    {viewDoc.items.map((it, idx) => {
                      const base = Number(it.quantity) * Number(it.rate);
                      const taxable =
                        it.taxable_amount ??
                        base * (1 - Number(it.discount_percent || 0) / 100);
                      const tax = Number(it.tax_amount || 0);
                      const halfRate = Number(it.gst_rate || 0) / 2;
                      return (
                        <tr key={it.id} className="border-b border-slate-200">
                          <td className="border-r border-slate-800 p-2 align-top">
                            {idx + 1}
                          </td>
                          <td className="border-r border-slate-800 p-2 align-top font-medium">
                            {it.item_name}
                            {it.description && (
                              <div className="text-[10px] text-slate-600 font-normal">
                                {it.description}
                              </div>
                            )}
                          </td>
                          <td className="border-r border-slate-800 p-2 align-top text-center">
                            {it.hsn_code || ""}
                          </td>
                          <td className="border-r border-slate-800 p-2 align-top text-right whitespace-nowrap">
                            {Number(it.quantity).toFixed(2)}{" "}
                            <span className="text-[9px] uppercase">
                              {it.unit}
                            </span>
                          </td>
                          {Number(viewDoc.is_interstate) === 1 ? (
                            <>
                              <td className="border-r border-slate-800 p-2 align-top text-center">
                                {it.gst_rate}%
                              </td>
                              <td className="border-r border-slate-800 p-2 align-top text-right">
                                {tax.toFixed(2)}
                              </td>
                            </>
                          ) : (
                            <>
                              <td className="border-r border-slate-800 p-2 align-top text-center">
                                {halfRate}%
                              </td>
                              <td className="border-r border-slate-800 p-2 align-top text-right">
                                {(tax / 2).toFixed(2)}
                              </td>
                              <td className="border-r border-slate-800 p-2 align-top text-center">
                                {halfRate}%
                              </td>
                              <td className="border-r border-slate-800 p-2 align-top text-right">
                                {(tax / 2).toFixed(2)}
                              </td>
                            </>
                          )}
                          <td className="p-2 align-top text-right font-medium">
                            {Number(taxable).toFixed(2)}
                          </td>
                        </tr>
                      );
                    })}
                    {/* Minimum visual height spacer row */}
                    <tr className="h-32">
                      <td className="border-r border-slate-800" />
                      <td className="border-r border-slate-800" />
                      <td className="border-r border-slate-800" />
                      <td className="border-r border-slate-800" />
                      <td className="border-r border-slate-800" />
                      <td className="border-r border-slate-800" />
                      {Number(viewDoc.is_interstate) !== 1 && (
                        <>
                          <td className="border-r border-slate-800" />
                          <td className="border-r border-slate-800" />
                        </>
                      )}
                      <td />
                    </tr>
                  </tbody>
                  <tfoot>
                    <tr className="bg-[#60A5FA] text-black font-bold border-y border-slate-800">
                      <td
                        colSpan={3}
                        className="border-r border-slate-800 p-1.5"
                      >
                        Total
                      </td>
                      <td className="border-r border-slate-800 p-1.5 text-right">
                        {viewDoc.items
                          .reduce((s, i) => s + Number(i.quantity), 0)
                          .toFixed(2)}
                      </td>
                      {Number(viewDoc.is_interstate) === 1 ? (
                        <td
                          colSpan={2}
                          className="border-r border-slate-800 p-1.5 text-right"
                        >
                          {formatINR(viewDoc.igst_total)}
                        </td>
                      ) : (
                        <>
                          <td
                            colSpan={2}
                            className="border-r border-slate-800 p-1.5 text-right"
                          >
                            {formatINR(viewDoc.cgst_total)}
                          </td>
                          <td
                            colSpan={2}
                            className="border-r border-slate-800 p-1.5 text-right"
                          >
                            {formatINR(viewDoc.sgst_total)}
                          </td>
                        </>
                      )}
                      <td className="p-1.5 text-right">
                        {formatINR(viewDoc.taxable_total)}
                      </td>
                    </tr>
                  </tfoot>
                </table>

                {/* Bottom Totals, Bank, Notes & Signature */}
                <div className="grid grid-cols-12">
                  <div className="col-span-7 p-3 space-y-2.5 border-r border-slate-800">
                    <div>
                      <p className="font-bold">Total in words:</p>
                      <p>{inrWords(viewDoc.grand_total)}</p>
                    </div>
                    {company?.bank_name && (
                      <div>
                        <p className="font-bold">Bank Details:</p>
                        <p>Bank Name: {company.bank_name}</p>
                        <p>Account Number: {company.bank_account}</p>
                        <p>IFSC: {company.bank_ifsc}</p>
                      </div>
                    )}
                    <div>
                      <p className="font-bold">Notes:</p>
                      <p className="whitespace-pre-line">
                        {viewDoc.notes || "Thank you for your business."}
                      </p>
                    </div>
                    <div>
                      <p className="font-bold">Terms &amp; Conditions:</p>
                      <p className="whitespace-pre-line">
                        {company?.terms || "General Terms & Conditions apply."}
                      </p>
                    </div>
                  </div>
                  <div className="col-span-5 flex flex-col justify-between">
                    <div className="space-y-1 text-xs">
                      <div className="flex justify-between px-3 pt-2">
                        <span className="font-semibold">Subtotal:</span>
                        <span>{formatINR(viewDoc.taxable_total)}</span>
                      </div>
                      {Number(viewDoc.is_interstate) === 1 ? (
                        <div className="flex justify-between px-3">
                          <span className="font-semibold">IGST:</span>
                          <span>{formatINR(viewDoc.igst_total)}</span>
                        </div>
                      ) : (
                        <>
                          <div className="flex justify-between px-3">
                            <span className="font-semibold">CGST 9%:</span>
                            <span>{formatINR(viewDoc.cgst_total)}</span>
                          </div>
                          <div className="flex justify-between px-3">
                            <span className="font-semibold">SGST 9%:</span>
                            <span>{formatINR(viewDoc.sgst_total)}</span>
                          </div>
                        </>
                      )}
                      <div className="flex justify-between bg-[#60A5FA] text-black font-bold px-3 py-1.5 border-y border-slate-800 mt-1">
                        <span>Total :</span>
                        <span>{formatINR(viewDoc.grand_total)}</span>
                      </div>
                      {["invoice", "vendor_bill"].includes(viewDoc.doc_type) &&
                        Number(viewDoc.paid_amount) > 0 && (
                          <div className="flex justify-between px-3 pt-1 text-emerald-700 font-semibold">
                            <span>Paid:</span>
                            <span>{formatINR(viewDoc.paid_amount)}</span>
                          </div>
                        )}
                    </div>
                    <div className="p-4 text-center space-y-10">
                      <p className="font-semibold">
                        For, {company?.business_name || "MJ FABRICATION"}
                      </p>
                      <p className="font-bold">Authorized signature</p>
                    </div>
                  </div>
                </div>
              </div>
              <p className="text-[10px] text-slate-600 pl-1">
                *This is a computer generated receipt
              </p>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default BillingPage;
