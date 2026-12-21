import { useEffect, useState } from "react";
import {
  Plus,
  Search,
  BookOpen,
  IndianRupee,
  Pencil,
  Trash2,
  Loader2,
  Printer,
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
  partiesApi,
  financeApi,
  formatINR,
  todayISO,
  INDIAN_STATES,
  type PartyRecord,
  type LedgerEntry,
} from "@/api/phpClient";
import { toast } from "@/hooks/use-toast";
import { PaginationBar } from "@/components/admin/PaginationBar";

interface PartiesPageProps {
  mode: "client" | "vendor";
}

const emptyParty = (mode: "client" | "vendor"): Partial<PartyRecord> => ({
  party_type: mode,
  name: "",
  company_name: "",
  phone: "",
  email: "",
  gstin: "",
  state_code: "24",
  address: "",
  opening_balance: 0,
  notes: "",
});

const PartiesPage = ({ mode }: PartiesPageProps) => {
  const isClient = mode === "client";
  const [rows, setRows] = useState<PartyRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // Add / Edit dialog
  const [editOpen, setEditOpen] = useState(false);
  const [form, setForm] = useState<Partial<PartyRecord>>(emptyParty(mode));
  const [saving, setSaving] = useState(false);

  // Payment dialog
  const [payParty, setPayParty] = useState<PartyRecord | null>(null);
  const [payForm, setPayForm] = useState({
    amount: "",
    payment_date: todayISO(),
    payment_mode: "bank" as "cash" | "upi" | "bank" | "cheque",
    reference_no: "",
    notes: "",
  });

  // Ledger dialog
  const [ledgerData, setLedgerData] = useState<{
    party: PartyRecord;
    entries: LedgerEntry[];
    closing_balance: number;
  } | null>(null);

  const load = async () => {
    setLoading(true);
    try {
      const res = await partiesApi.list(mode);
      setRows(res.data || []);
    } catch (err) {
      toast({
        title: `Failed to load ${isClient ? "clients" : "vendors"}`,
        description: (err as Error).message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode]);

  const filtered = rows.filter((r) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      r.name.toLowerCase().includes(q) ||
      (r.company_name || "").toLowerCase().includes(q) ||
      (r.phone || "").toLowerCase().includes(q) ||
      (r.gstin || "").toLowerCase().includes(q) ||
      (r.address || "").toLowerCase().includes(q) ||
      (r.notes || "").toLowerCase().includes(q)
    );
  });

  const pagedRows = filtered.slice((page - 1) * pageSize, page * pageSize);

  const totalPrimary = rows.reduce(
    (s, r) => s + Number(isClient ? r.total_invoiced || 0 : r.total_billed || 0),
    0
  );
  const totalSettled = rows.reduce(
    (s, r) => s + Number(isClient ? r.total_received || 0 : r.total_paid || 0),
    0
  );
  const totalBalance = rows.reduce((s, r) => s + Number(r.balance || 0), 0);

  const handleSaveParty = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name?.trim()) return;
    setSaving(true);
    try {
      if (form.id) {
        await partiesApi.update(form.id, { ...form, party_type: form.party_type || mode });
        toast({ title: `${isClient ? "Client" : "Vendor"} updated` });
      } else {
        await partiesApi.create({ ...form, party_type: form.party_type || mode });
        toast({ title: `${isClient ? "Client" : "Vendor"} added` });
      }
      setEditOpen(false);
      await load();
    } catch (err) {
      toast({
        title: "Save failed",
        description: (err as Error).message,
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (party: PartyRecord) => {
    if (!window.confirm(`Delete ${party.name}?`)) return;
    try {
      await partiesApi.remove(party.id);
      toast({ title: "Deleted" });
      await load();
    } catch (err) {
      toast({
        title: "Cannot delete",
        description: (err as Error).message,
        variant: "destructive",
      });
    }
  };

  const handleRecordPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!payParty) return;
    const amount = Number(payForm.amount);
    if (!amount || amount <= 0) {
      toast({ title: "Enter a valid amount", variant: "destructive" });
      return;
    }
    setSaving(true);
    try {
      await financeApi.recordPayment({
        party_id: payParty.id,
        direction: isClient ? "in" : "out",
        amount,
        payment_date: payForm.payment_date,
        payment_mode: payForm.payment_mode,
        reference_no: payForm.reference_no,
        notes: payForm.notes,
      });
      toast({
        title: isClient ? "Payment received recorded" : "Vendor payout recorded",
      });
      setPayParty(null);
      setPayForm({
        amount: "",
        payment_date: todayISO(),
        payment_mode: "bank",
        reference_no: "",
        notes: "",
      });
      await load();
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

  const openLedger = async (party: PartyRecord) => {
    try {
      const res = await partiesApi.ledger(party.id);
      setLedgerData({
        party: res.party,
        entries: res.entries,
        closing_balance: res.closing_balance,
      });
    } catch (err) {
      toast({
        title: "Could not load ledger",
        description: (err as Error).message,
        variant: "destructive",
      });
    }
  };

  return (
    <div className="space-y-5">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="border-[#DDE5F0] rounded-2xl">
          <CardContent className="p-5">
            <p className="text-xs text-slate-500 font-semibold">
              {isClient ? "Total Invoiced" : "Total Vendor Bills"}
            </p>
            <p className="text-2xl font-extrabold text-[#0F172A] mt-1 tabular-nums">
              {formatINR(totalPrimary)}
            </p>
          </CardContent>
        </Card>
        <Card className="border-[#DDE5F0] rounded-2xl">
          <CardContent className="p-5">
            <p className="text-xs text-slate-500 font-semibold">
              {isClient ? "Total Received" : "Total Paid Out"}
            </p>
            <p className="text-2xl font-extrabold text-emerald-700 mt-1 tabular-nums">
              {formatINR(totalSettled)}
            </p>
          </CardContent>
        </Card>
        <Card className="border-[#DDE5F0] rounded-2xl">
          <CardContent className="p-5">
            <p className="text-xs text-slate-500 font-semibold">
              {isClient ? "Net Receivable" : "Net Payable / Balance"}
            </p>
            <p
              className={`text-2xl font-extrabold mt-1 tabular-nums ${
                totalBalance > 0
                  ? "text-orange-600"
                  : totalBalance < 0
                  ? "text-red-600"
                  : "text-[#0F172A]"
              }`}
            >
              {formatINR(Math.abs(totalBalance))}
              {totalBalance !== 0 && (
                <span className="text-xs font-semibold ml-1.5 text-slate-500">
                  {totalBalance > 0 ? "Dr (To Receive)" : "Cr (To Pay)"}
                </span>
              )}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <Input
            placeholder={`Search ${isClient ? "clients" : "vendors"} by name, phone, GSTIN...`}
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="pl-9 h-9 rounded-xl bg-white border-[#DDE5F0] text-sm"
          />
        </div>
        <Button
          size="sm"
          onClick={() => {
            setForm(emptyParty(mode));
            setEditOpen(true);
          }}
          className="bg-[#1558B0] hover:bg-[#0F448B] h-9 rounded-xl gap-1.5"
        >
          <Plus className="w-4 h-4" />
          Add {isClient ? "Client" : "Vendor"}
        </Button>
      </div>

      {/* Table */}
      <Card className="border-[#DDE5F0] rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-[#F8FAFC] border-b border-[#EDF2F7] text-xs text-slate-500">
              <tr>
                <th className="text-left py-3 px-4 font-semibold whitespace-nowrap">Party</th>
                <th className="text-left py-3 px-4 font-semibold whitespace-nowrap">Contact / GSTIN</th>
                <th className="text-right py-3 px-4 font-semibold whitespace-nowrap">
                  {isClient ? "Invoiced" : "Billed"}
                </th>
                <th className="text-right py-3 px-4 font-semibold whitespace-nowrap">
                  {isClient ? "Received" : "Paid"}
                </th>
                <th className="text-right py-3 px-4 font-semibold whitespace-nowrap">Balance</th>
                <th className="text-right py-3 px-4 font-semibold whitespace-nowrap">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EDF2F7]">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-slate-500">
                    <Loader2 className="w-5 h-5 animate-spin inline mr-2 text-[#1558B0]" />
                    Loading...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-slate-400">
                    No {isClient ? "clients" : "vendors"} found.
                  </td>
                </tr>
              ) : (
                pagedRows.map((p) => {
                  const bal = Number(p.balance || 0);
                  return (
                    <tr key={p.id} className="hover:bg-[#F8FAFC]">
                      <td className="py-3 px-4">
                        <p className="font-semibold text-[#0F172A]">{p.name}</p>
                        {p.company_name && (
                          <p className="text-xs text-slate-500">{p.company_name}</p>
                        )}
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-600">
                        <div>{p.phone || "—"}</div>
                        {p.gstin && (
                          <div className="font-mono text-[11px] text-slate-500">
                            {p.gstin}
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-4 text-right text-slate-700 whitespace-nowrap tabular-nums">
                        {formatINR(isClient ? p.total_invoiced : p.total_billed)}
                      </td>
                      <td className="py-3 px-4 text-right text-emerald-700 font-medium whitespace-nowrap tabular-nums">
                        {formatINR(isClient ? p.total_received : p.total_paid)}
                      </td>
                      <td className="py-3 px-4 text-right font-bold whitespace-nowrap tabular-nums">
                        <span
                          className={
                            bal > 0
                              ? "text-orange-600"
                              : bal < 0
                              ? "text-red-600"
                              : "text-emerald-700"
                          }
                        >
                          {formatINR(Math.abs(bal))}{" "}
                          <span className="text-[10px] font-semibold">
                            {bal > 0 ? "Dr" : bal < 0 ? "Cr" : ""}
                          </span>
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            size="sm"
                            variant="outline"
                            className="h-8 px-2.5 text-xs rounded-lg gap-1 border-[#DDE5F0] text-slate-700 hover:bg-[#EFF6FF] hover:text-[#1558B0] hover:border-[#1558B0]/35"
                            onClick={() => openLedger(p)}
                          >
                            <BookOpen className="w-3.5 h-3.5 text-[#1558B0]" />
                            Ledger
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            className="h-8 px-2.5 text-xs rounded-lg gap-1 border-[#DDE5F0] text-slate-700 hover:bg-emerald-50 hover:text-emerald-700 hover:border-emerald-300"
                            onClick={() => setPayParty(p)}
                          >
                            <IndianRupee className="w-3.5 h-3.5 text-emerald-600" />
                            {isClient ? "Receive" : "Pay"}
                          </Button>
                          <Button
                            size="icon"
                            variant="ghost"
                            aria-label={`Edit ${p.name}`}
                            title={`Edit ${p.name}`}
                            className="h-8 w-8 rounded-lg text-slate-500 hover:bg-[#EFF6FF] hover:text-[#1558B0]"
                            onClick={() => {
                              setForm({ ...p });
                              setEditOpen(true);
                            }}
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </Button>
                          <Button
                            size="icon"
                            variant="ghost"
                            aria-label={`Delete ${p.name}`}
                            title={`Delete ${p.name}`}
                            className="h-8 w-8 rounded-lg text-slate-500 hover:bg-red-50 hover:text-[#DC2626]"
                            onClick={() => handleDelete(p)}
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

      {/* Add / Edit Party Modal */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {form.id ? "Edit" : "Add"} {isClient ? "Client" : "Vendor"}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSaveParty} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label>Contact / Party Name *</Label>
                <Input
                  required
                  value={form.name || ""}
                  onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                />
              </div>
              <div className="space-y-1">
                <Label>Company Name</Label>
                <Input
                  value={form.company_name || ""}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, company_name: e.target.value }))
                  }
                />
              </div>
              <div className="space-y-1">
                <Label>Phone</Label>
                <Input
                  value={form.phone || ""}
                  onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                />
              </div>
              <div className="space-y-1">
                <Label>Email</Label>
                <Input
                  type="email"
                  value={form.email || ""}
                  onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                />
              </div>
              <div className="space-y-1">
                <Label>GSTIN</Label>
                <Input
                  placeholder="24AAAAA0000A1Z5"
                  value={form.gstin || ""}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, gstin: e.target.value.toUpperCase() }))
                  }
                />
              </div>
              <div className="space-y-1">
                <Label>State</Label>
                <Select
                  value={form.state_code || "24"}
                  onValueChange={(v) => setForm((p) => ({ ...p, state_code: v }))}
                >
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
                <Label>Party Type</Label>
                <Select
                  value={form.party_type || mode}
                  onValueChange={(v) =>
                    setForm((p) => ({
                      ...p,
                      party_type: v as PartyRecord["party_type"],
                    }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="client">Client</SelectItem>
                    <SelectItem value="vendor">Vendor</SelectItem>
                    <SelectItem value="both">Both (Client &amp; Vendor)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label>Opening Balance (₹)</Label>
                <Input
                  type="number"
                  step="0.01"
                  value={form.opening_balance ?? 0}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      opening_balance: Number(e.target.value || 0),
                    }))
                  }
                />
                <p className="text-[11px] text-slate-500">
                  + To receive (Dr) · − To pay (Cr)
                </p>
              </div>
            </div>
            <div className="space-y-1">
              <Label>Address</Label>
              <Textarea
                rows={2}
                value={form.address || ""}
                onChange={(e) => setForm((p) => ({ ...p, address: e.target.value }))}
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setEditOpen(false)}>
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={saving}
                className="bg-[#1558B0] hover:bg-[#0F448B]"
              >
                {saving ? "Saving..." : "Save Party"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Record Payment Modal */}
      <Dialog open={!!payParty} onOpenChange={(o) => !o && setPayParty(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>
              {isClient ? "Receive Payment" : "Pay Vendor"} — {payParty?.name}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleRecordPayment} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label>Amount (₹) *</Label>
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
                <Label>Date *</Label>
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
            <div className="space-y-1">
              <Label>Notes</Label>
              <Input
                value={payForm.notes}
                onChange={(e) =>
                  setPayForm((p) => ({ ...p, notes: e.target.value }))
                }
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setPayParty(null)}>
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={saving}
                className="bg-emerald-600 hover:bg-emerald-700"
              >
                {saving ? "Saving..." : "Save Entry"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Ledger Statement Modal */}
      <Dialog open={!!ledgerData} onOpenChange={(o) => !o && setLedgerData(null)}>
        <DialogContent className="max-w-3xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pr-6">
              <div>
                <DialogTitle>Account Ledger — {ledgerData?.party.name}</DialogTitle>
                <p className="text-xs text-slate-500 mt-0.5">
                  {ledgerData?.party.company_name}{" "}
                  {ledgerData?.party.gstin ? `· GSTIN: ${ledgerData.party.gstin}` : ""}
                </p>
              </div>
              <Button
                size="sm"
                variant="outline"
                onClick={() => window.print()}
                className="gap-1.5 print:hidden"
              >
                <Printer className="w-4 h-4" /> Print
              </Button>
            </div>
          </DialogHeader>

          <div className="overflow-x-auto border border-[#EDF2F7] rounded-xl">
            <table className="w-full text-xs sm:text-sm">
              <thead className="bg-[#F8FAFC] border-b border-[#EDF2F7] text-slate-500">
                <tr>
                  <th className="text-left py-2.5 px-3 font-semibold">Date</th>
                  <th className="text-left py-2.5 px-3 font-semibold">Particulars</th>
                  <th className="text-left py-2.5 px-3 font-semibold">Ref</th>
                  <th className="text-right py-2.5 px-3 font-semibold">Debit (₹)</th>
                  <th className="text-right py-2.5 px-3 font-semibold">Credit (₹)</th>
                  <th className="text-right py-2.5 px-3 font-semibold">Balance (₹)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EDF2F7]">
                {(ledgerData?.entries || []).length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-slate-400">
                      No transactions yet.
                    </td>
                  </tr>
                ) : (
                  ledgerData?.entries.map((e, idx) => (
                    <tr key={`${e.reference}-${idx}`}>
                      <td className="py-2 px-3 whitespace-nowrap text-slate-600">
                        {e.tx_date}
                      </td>
                      <td className="py-2 px-3 font-medium text-[#0F172A]">
                        {e.label}
                      </td>
                      <td className="py-2 px-3 text-slate-500 whitespace-nowrap">
                        {e.reference}
                      </td>
                      <td className="py-2 px-3 text-right whitespace-nowrap">
                        {e.debit > 0 ? formatINR(e.debit) : "—"}
                      </td>
                      <td className="py-2 px-3 text-right text-emerald-700 whitespace-nowrap">
                        {e.credit > 0 ? formatINR(e.credit) : "—"}
                      </td>
                      <td className="py-2 px-3 text-right font-semibold whitespace-nowrap">
                        {formatINR(Math.abs(e.balance))}{" "}
                        <span className="text-[10px] text-slate-500">
                          {e.balance > 0 ? "Dr" : e.balance < 0 ? "Cr" : ""}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
              <tfoot className="bg-[#F8FAFC] border-t border-[#DDE5F0]">
                <tr>
                  <td colSpan={5} className="py-2.5 px-3 text-right font-bold text-[#0F172A]">
                    Closing Balance
                  </td>
                  <td className="py-2.5 px-3 text-right font-extrabold text-[#1558B0] whitespace-nowrap">
                    {formatINR(Math.abs(ledgerData?.closing_balance || 0))}{" "}
                    {(ledgerData?.closing_balance || 0) > 0
                      ? "Dr"
                      : (ledgerData?.closing_balance || 0) < 0
                      ? "Cr"
                      : ""}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default PartiesPage;
