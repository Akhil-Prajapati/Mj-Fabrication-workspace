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

  const applicableParties = parties.filter((p) => {
    if (docType === "vendor_bill") {
      return p.party_type === "vendor" || p.party_type === "both";
    }
    return p.party_type === "client" || p.party_type === "both";
  });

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
              onClick={() => setTab(key)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                tab === key
                  ? "bg-[#1558B0] text-white"
                  : "text-slate-600 hover:bg-[#F4F7FC]"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative w-full sm:w-56">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <Input
              placeholder="Search doc no., party..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 rounded-xl bg-white h-9"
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
                <th className="text-left py-3 px-4 font-semibold">Number</th>
                <th className="text-left py-3 px-4 font-semibold">Type</th>
                <th className="text-left py-3 px-4 font-semibold">Party</th>
                <th className="text-left py-3 px-4 font-semibold">Date</th>
                <th className="text-right py-3 px-4 font-semibold">Total</th>
                <th className="text-right py-3 px-4 font-semibold">Due</th>
                <th className="text-center py-3 px-4 font-semibold">Status</th>
                <th className="text-right py-3 px-4 font-semibold">Actions</th>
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
                filtered.map((doc) => {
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
                      <td className="py-3 px-4 text-right font-bold text-[#0F172A] whitespace-nowrap">
                        {formatINR(doc.grand_total)}
                      </td>
                      <td className="py-3 px-4 text-right text-xs font-semibold text-orange-600 whitespace-nowrap">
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
                            title="View / Print A4"
                            className="h-8 w-8"
                            onClick={() => handleViewPrint(doc.id)}
                          >
                            <Printer className="w-4 h-4 text-slate-600" />
                          </Button>
                          {doc.doc_type === "quotation" &&
                            doc.status !== "converted" && (
                              <Button
                                size="sm"
                                variant="outline"
                                className="h-7 text-[11px] px-2 rounded-lg gap-1 border-[#DDE5F0]"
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
                                className="h-7 text-[11px] px-2 rounded-lg gap-1 border-[#DDE5F0]"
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
                            className="h-8 w-8 hover:text-red-600"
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
      </Card>

      {/* Create Document Modal */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="max-w-4xl max-h-[92vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              Create {DOC_LABELS[docType]}
              {enquiryId ? ` (from Enquiry #${enquiryId})` : ""}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleCreate} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="space-y-1">
                <Label>Document Type</Label>
                <Select
                  value={docType}
                  onValueChange={(v) => {
                    setDocType(v as DocType);
                    setPartyId("");
                  }}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="quotation">Quotation</SelectItem>
                    <SelectItem value="invoice">Tax Invoice</SelectItem>
                    <SelectItem value="challan">Delivery Challan</SelectItem>
                    <SelectItem value="vendor_bill">Vendor Bill</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1 sm:col-span-2">
                <Label>
                  {docType === "vendor_bill" ? "Vendor *" : "Client *"}
                </Label>
                <Select
                  value={partyId}
                  onValueChange={(v) => {
                    setPartyId(v);
                    const p = parties.find((x) => String(x.id) === v);
                    if (p?.state_code) setPlaceOfSupply(p.state_code);
                  }}
                >
                  <SelectTrigger>
                    <SelectValue
                      placeholder={`Select ${
                        docType === "vendor_bill" ? "vendor" : "client"
                      }`}
                    />
                  </SelectTrigger>
                  <SelectContent>
                    {applicableParties.length === 0 ? (
                      <div className="px-3 py-2 text-xs text-slate-500">
                        Add a {docType === "vendor_bill" ? "vendor" : "client"} first
                      </div>
                    ) : (
                      applicableParties.map((p) => (
                        <SelectItem key={p.id} value={String(p.id)}>
                          {p.name}
                          {p.company_name ? ` (${p.company_name})` : ""}
                        </SelectItem>
                      ))
                    )}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1">
                <Label>Place of Supply</Label>
                <Select value={placeOfSupply} onValueChange={setPlaceOfSupply}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {INDIAN_STATES.map((s) => (
                      <SelectItem key={s.code} value={s.code}>
                        {s.code} — {s.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1">
                <Label>Date</Label>
                <Input
                  type="date"
                  value={docDate}
                  onChange={(e) => setDocDate(e.target.value)}
                />
              </div>
              <div className="space-y-1">
                <Label>Due Date</Label>
                <Input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                />
              </div>
              <div className="space-y-1 sm:col-span-2">
                <Label>Site / Project Name</Label>
                <Input
                  placeholder="e.g. Naroda Shed / Gandhinagar School"
                  value={siteName}
                  onChange={(e) => setSiteName(e.target.value)}
                />
              </div>
            </div>

            {/* Line Items */}
            <div className="border border-[#DDE5F0] rounded-xl overflow-hidden">
              <div className="bg-[#F8FAFC] px-3 py-2 flex items-center justify-between border-b border-[#EDF2F7]">
                <span className="text-xs font-bold text-slate-700">
                  Line Items ({isInterstate ? "IGST" : "CGST + SGST"})
                </span>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  className="h-7 text-xs gap-1"
                  onClick={() => setItems((p) => [...p, EMPTY_ITEM()])}
                >
                  <Plus className="w-3.5 h-3.5" /> Add Row
                </Button>
              </div>
              <div className="divide-y divide-[#EDF2F7]">
                {items.map((it, idx) => {
                  const base =
                    (Number(it.quantity) || 0) * (Number(it.rate) || 0);
                  const taxable =
                    base * (1 - (Number(it.discount_percent) || 0) / 100);
                  const lineTotal =
                    taxable * (1 + (Number(it.gst_rate) || 0) / 100);
                  return (
                    <div
                      key={idx}
                      className="p-3 grid grid-cols-12 gap-2 items-end"
                    >
                      <div className="col-span-12 sm:col-span-4 space-y-1">
                        <Label className="text-[11px]">Item / Material</Label>
                        <Input
                          placeholder="Fabrication work or material"
                          value={it.item_name}
                          onChange={(e) =>
                            updateItem(idx, { item_name: e.target.value })
                          }
                          required
                        />
                        {materials.length > 0 && (
                          <select
                            className="text-[11px] text-[#1558B0] bg-transparent outline-none cursor-pointer"
                            value=""
                            onChange={(e) => pickMaterial(idx, e.target.value)}
                          >
                            <option value="">+ Pick from materials...</option>
                            {materials.map((m) => (
                              <option key={m.id} value={m.id}>
                                {m.name} ({m.unit})
                              </option>
                            ))}
                          </select>
                        )}
                      </div>
                      <div className="col-span-4 sm:col-span-2 space-y-1">
                        <Label className="text-[11px]">HSN/SAC</Label>
                        <Input
                          value={it.hsn_code || ""}
                          onChange={(e) =>
                            updateItem(idx, { hsn_code: e.target.value })
                          }
                        />
                      </div>
                      <div className="col-span-4 sm:col-span-1 space-y-1">
                        <Label className="text-[11px]">Qty</Label>
                        <Input
                          type="number"
                          step="0.01"
                          value={it.quantity}
                          onChange={(e) =>
                            updateItem(idx, {
                              quantity: Number(e.target.value || 0),
                            })
                          }
                        />
                      </div>
                      <div className="col-span-4 sm:col-span-1 space-y-1">
                        <Label className="text-[11px]">Unit</Label>
                        <Input
                          value={it.unit}
                          onChange={(e) =>
                            updateItem(idx, { unit: e.target.value })
                          }
                        />
                      </div>
                      <div className="col-span-5 sm:col-span-2 space-y-1">
                        <Label className="text-[11px]">Rate (₹)</Label>
                        <Input
                          type="number"
                          step="0.01"
                          value={it.rate}
                          onChange={(e) =>
                            updateItem(idx, {
                              rate: Number(e.target.value || 0),
                            })
                          }
                        />
                      </div>
                      <div className="col-span-4 sm:col-span-1 space-y-1">
                        <Label className="text-[11px]">GST %</Label>
                        <Input
                          type="number"
                          step="0.5"
                          value={it.gst_rate}
                          onChange={(e) =>
                            updateItem(idx, {
                              gst_rate: Number(e.target.value || 0),
                            })
                          }
                        />
                      </div>
                      <div className="col-span-3 sm:col-span-1 flex items-center justify-end gap-1 pb-1">
                        <Button
                          type="button"
                          size="icon"
                          variant="ghost"
                          className="h-8 w-8 text-slate-400 hover:text-red-600"
                          onClick={() =>
                            setItems((p) =>
                              p.length > 1 ? p.filter((_, i) => i !== idx) : p
                            )
                          }
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      </div>
                      <div className="col-span-12 text-right text-[11px] text-slate-500">
                        Line Total:{" "}
                        <span className="font-semibold text-[#0F172A]">
                          {formatINR(lineTotal)}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-start">
              <div className="space-y-1">
                <Label>Notes / Remarks</Label>
                <Textarea
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Delivery timeline, paint spec, erection scope..."
                />
              </div>
              <Card className="bg-[#F8FAFC] border-[#DDE5F0] rounded-xl">
                <CardContent className="p-4 space-y-1.5 text-sm">
                  <div className="flex justify-between text-slate-600">
                    <span>Taxable Value</span>
                    <span>{formatINR(liveTotals.taxable)}</span>
                  </div>
                  {isInterstate ? (
                    <div className="flex justify-between text-slate-600">
                      <span>IGST</span>
                      <span>{formatINR(liveTotals.tax)}</span>
                    </div>
                  ) : (
                    <>
                      <div className="flex justify-between text-slate-600">
                        <span>CGST</span>
                        <span>{formatINR(liveTotals.tax / 2)}</span>
                      </div>
                      <div className="flex justify-between text-slate-600">
                        <span>SGST</span>
                        <span>{formatINR(liveTotals.tax / 2)}</span>
                      </div>
                    </>
                  )}
                  <div className="flex justify-between font-extrabold text-base text-[#0F172A] pt-2 border-t border-[#DDE5F0]">
                    <span>Grand Total (est.)</span>
                    <span>{formatINR(Math.round(liveTotals.grand))}</span>
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setCreateOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={saving}
                className="bg-[#1558B0] hover:bg-[#0F448B]"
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
              <div className="flex items-center justify-between print:hidden border-b pb-3">
                <span className="font-bold text-[#0F172A]">
                  {DOC_LABELS[viewDoc.doc_type]} — {viewDoc.doc_number}
                </span>
                <div className="flex gap-2">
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

              {/* A4 Printable Sheet */}
              <div className="bg-white border border-slate-200 rounded-lg p-6 text-xs text-slate-800 space-y-5">
                <div className="flex justify-between items-start border-b border-slate-300 pb-4">
                  <div>
                    <h2 className="text-xl font-extrabold text-[#1558B0]">
                      {company?.business_name || "MJ Fabrication"}
                    </h2>
                    {company?.address && (
                      <p className="text-slate-600 max-w-xs mt-0.5 whitespace-pre-line">
                        {company.address}
                      </p>
                    )}
                    <p className="text-slate-600 mt-1">
                      {company?.phone} {company?.email ? `· ${company.email}` : ""}
                    </p>
                    {company?.gstin && (
                      <p className="font-mono font-bold mt-1">
                        GSTIN: {company.gstin}
                      </p>
                    )}
                  </div>
                  <div className="text-right">
                    <div className="text-base font-extrabold uppercase tracking-wide text-[#0F172A]">
                      {DOC_LABELS[viewDoc.doc_type]}
                    </div>
                    <p className="font-mono font-bold mt-1">
                      {viewDoc.doc_number}
                    </p>
                    <p className="text-slate-600 mt-0.5">
                      Date: {viewDoc.doc_date}
                    </p>
                    <p className="text-slate-600">Due: {viewDoc.due_date}</p>
                    <p className="text-slate-600">
                      POS: {viewDoc.place_of_supply}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-[10px] font-bold uppercase text-slate-400">
                      {viewDoc.doc_type === "vendor_bill" ? "Vendor" : "Bill To"}
                    </p>
                    <p className="font-bold text-sm">{viewDoc.party_name}</p>
                    {viewDoc.party_company && <p>{viewDoc.party_company}</p>}
                    {viewDoc.party_address && (
                      <p className="text-slate-600 whitespace-pre-line">
                        {viewDoc.party_address}
                      </p>
                    )}
                    {viewDoc.party_phone && <p>Ph: {viewDoc.party_phone}</p>}
                    {viewDoc.party_gstin && (
                      <p className="font-mono font-semibold">
                        GSTIN: {viewDoc.party_gstin}
                      </p>
                    )}
                  </div>
                  {viewDoc.site_name && (
                    <div>
                      <p className="text-[10px] font-bold uppercase text-slate-400">
                        Site / Project
                      </p>
                      <p className="font-semibold">{viewDoc.site_name}</p>
                    </div>
                  )}
                </div>

                <table className="w-full border border-slate-300 border-collapse">
                  <thead className="bg-slate-100">
                    <tr>
                      <th className="border border-slate-300 p-2 text-left">#</th>
                      <th className="border border-slate-300 p-2 text-left">
                        Description
                      </th>
                      <th className="border border-slate-300 p-2 text-center">
                        HSN
                      </th>
                      <th className="border border-slate-300 p-2 text-right">
                        Qty
                      </th>
                      <th className="border border-slate-300 p-2 text-right">
                        Rate
                      </th>
                      <th className="border border-slate-300 p-2 text-right">
                        GST%
                      </th>
                      <th className="border border-slate-300 p-2 text-right">
                        Amount
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {viewDoc.items.map((it, idx) => (
                      <tr key={it.id}>
                        <td className="border border-slate-300 p-2">
                          {idx + 1}
                        </td>
                        <td className="border border-slate-300 p-2 font-medium">
                          {it.item_name}
                        </td>
                        <td className="border border-slate-300 p-2 text-center">
                          {it.hsn_code || "—"}
                        </td>
                        <td className="border border-slate-300 p-2 text-right">
                          {it.quantity} {it.unit}
                        </td>
                        <td className="border border-slate-300 p-2 text-right">
                          {formatINR(it.rate)}
                        </td>
                        <td className="border border-slate-300 p-2 text-right">
                          {it.gst_rate}%
                        </td>
                        <td className="border border-slate-300 p-2 text-right font-semibold">
                          {formatINR(it.total_amount)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                <div className="grid grid-cols-2 gap-4 pt-2">
                  <div className="space-y-2">
                    {company?.bank_name && (
                      <div className="bg-slate-50 border border-slate-200 rounded p-2.5">
                        <p className="font-bold text-[10px] uppercase text-slate-500">
                          Bank Details
                        </p>
                        <p>Bank: {company.bank_name}</p>
                        <p>A/C: {company.bank_account}</p>
                        <p>IFSC: {company.bank_ifsc}</p>
                      </div>
                    )}
                    {(viewDoc.notes || company?.terms) && (
                      <div className="text-[11px] text-slate-600 whitespace-pre-line">
                        {viewDoc.notes && (
                          <p className="mb-1">
                            <strong>Notes:</strong> {viewDoc.notes}
                          </p>
                        )}
                        {company?.terms && (
                          <p>
                            <strong>Terms:</strong> {company.terms}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                  <div className="space-y-1 text-right">
                    <div className="flex justify-between">
                      <span>Taxable Value:</span>
                      <span>{formatINR(viewDoc.taxable_total)}</span>
                    </div>
                    {Number(viewDoc.is_interstate) === 1 ? (
                      <div className="flex justify-between">
                        <span>IGST:</span>
                        <span>{formatINR(viewDoc.igst_total)}</span>
                      </div>
                    ) : (
                      <>
                        <div className="flex justify-between">
                          <span>CGST:</span>
                          <span>{formatINR(viewDoc.cgst_total)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>SGST:</span>
                          <span>{formatINR(viewDoc.sgst_total)}</span>
                        </div>
                      </>
                    )}
                    <div className="flex justify-between font-extrabold text-sm border-t border-slate-300 pt-1.5 mt-1">
                      <span>Grand Total:</span>
                      <span>{formatINR(viewDoc.grand_total)}</span>
                    </div>
                    {["invoice", "vendor_bill"].includes(viewDoc.doc_type) && (
                      <div className="flex justify-between text-emerald-700 font-semibold">
                        <span>Paid:</span>
                        <span>{formatINR(viewDoc.paid_amount)}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default BillingPage;
