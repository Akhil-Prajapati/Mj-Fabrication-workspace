import { useEffect, useState } from "react";
import {
  Plus,
  Search,
  BookOpen,
  IndianRupee,
  Pencil,
  Trash2,
  Printer,
  Users,
  Truck,
  ArrowDownLeft,
  ArrowUpRight,
  Receipt,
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  partiesApi,
  financeApi,
  reportsApi,
  formatINR,
  todayISO,
  currentMonthISO,
  currentFinancialYear,
  INDIAN_STATES,
  type PartyRecord,
  type LedgerEntry,
} from "@/api/phpClient";
import { toast } from "@/hooks/use-toast";
import { PaginationBar } from "@/components/admin/PaginationBar";
import { PageHeader } from "@/components/admin/PageHeader";
import { StatCard } from "@/components/admin/StatCard";
import { EmptyState } from "@/components/admin/EmptyState";
import { TableRowsSkeleton } from "@/components/admin/LoadingState";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { DatePickerField } from "@/components/admin/DatePickerField";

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

function partyInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

import { useUserStore } from "@/stores/user-store";
import { isOwnerRole } from "@/components/auth/AuthGuard";

const PartiesPage = ({ mode }: PartiesPageProps) => {
  const isClient = mode === "client";
  const user = useUserStore((s) => s.user);
  const canEdit = isOwnerRole(user?.role as string);
  const isAccountant = !canEdit;
  const [rows, setRows] = useState<PartyRecord[]>([]);
  const [acctTotals, setAcctTotals] = useState<{
    monthTotal: number;
    monthCount: number;
    fyTotal: number;
    fyCount: number;
    monthLabel: string;
    fyLabel: string;
  }>(() => {
    const m = currentMonthISO();
    const [yStr, moStr] = m.split("-");
    const monthLabel = new Date(Number(yStr), Number(moStr) - 1, 1).toLocaleDateString(
      "en-IN",
      { month: "long", year: "numeric" }
    );
    return {
      monthTotal: 0,
      monthCount: 0,
      fyTotal: 0,
      fyCount: 0,
      monthLabel,
      fyLabel: `FY ${currentFinancialYear()}`,
    };
  });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // Add / Edit dialog
  const [editOpen, setEditOpen] = useState(false);
  const [editTab, setEditTab] = useState<"other" | "address" | "bank">("other");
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

  // Delete confirm
  const [deleteTarget, setDeleteTarget] = useState<PartyRecord | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const m = currentMonthISO();
      const fy = currentFinancialYear();
      const [res, mGst, fyGst] = await Promise.all([
        partiesApi.list(mode),
        isAccountant
          ? reportsApi.gst({ period: "month", month: m, fy })
          : Promise.resolve(null),
        isAccountant
          ? reportsApi.gst({ period: "fy", month: m, fy })
          : Promise.resolve(null),
      ]);
      setRows(res.data || []);
      if (isAccountant && mGst && fyGst) {
        const [yStr, moStr] = m.split("-");
        const monthLabel = new Date(
          Number(yStr),
          Number(moStr) - 1,
          1
        ).toLocaleDateString("en-IN", { month: "long", year: "numeric" });
        const mBucket = isClient ? mGst.sales : mGst.purchases;
        const fyBucket = isClient ? fyGst.sales : fyGst.purchases;
        setAcctTotals({
          monthTotal: Number(mBucket?.total || 0),
          monthCount: Number(mBucket?.count || 0),
          fyTotal: Number(fyBucket?.total || 0),
          fyCount: Number(fyBucket?.count || 0),
          monthLabel,
          fyLabel: `FY ${fy}`,
        });
      }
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
    setPage(1);
    setSearch("");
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
        await partiesApi.update(form.id, {
          ...form,
          party_type: form.party_type || mode,
        });
        toast({ title: `${isClient ? "Client" : "Vendor"} updated` });
      } else {
        await partiesApi.create({
          ...form,
          party_type: form.party_type || mode,
        });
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

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await partiesApi.remove(deleteTarget.id);
      toast({ title: `${isClient ? "Client" : "Vendor"} deleted` });
      setDeleteTarget(null);
      await load();
    } catch (err) {
      toast({
        title: "Cannot delete",
        description: (err as Error).message,
        variant: "destructive",
      });
    } finally {
      setDeleting(false);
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
      <PageHeader
        title={isClient ? "Clients & Payments" : "Vendors & Payables"}
        description={
          isClient
            ? canEdit
              ? "Manage customer accounts, GSTIN details, payment receipts, and printable ledger statements."
              : "Read-only view of customer accounts, GSTIN details, and printable ledger statements."
            : canEdit
            ? "Manage steel suppliers and job-work vendors, bills, payouts, and running account balances."
            : "Read-only view of suppliers, GSTIN details, and running account balances."
        }
        actions={
          canEdit ? (
            <Button
              size="sm"
              onClick={() => {
                setForm(emptyParty(mode));
                setEditOpen(true);
              }}
            >
              <Plus className="w-4 h-4" />
              Add {isClient ? "Client" : "Vendor"}
            </Button>
          ) : (
            <span className="inline-flex items-center px-3 py-1.5 rounded-full bg-[#EAF2FD] border border-[#CFE0F7] text-[11.5px] font-semibold text-[#1558B0]">
              Read-only access
            </span>
          )
        }
      />

      {/* Summary Cards — Accountant sees ONLY Month Total & FY Total (GST invoices only, no lifetime totals) */}
      {isAccountant ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <StatCard
            label={
              isClient
                ? `Month GST Total (${acctTotals.monthLabel})`
                : `Month Purchases (${acctTotals.monthLabel})`
            }
            value={formatINR(acctTotals.monthTotal)}
            subtitle={`${acctTotals.monthCount} ${
              isClient ? "GST invoice(s)" : "vendor bill(s)"
            } this month`}
            icon={Receipt}
            accent="navy"
          />
          <StatCard
            label={
              isClient
                ? `Full Year GST Total (${acctTotals.fyLabel})`
                : `Full Year Purchases (${acctTotals.fyLabel})`
            }
            value={formatINR(acctTotals.fyTotal)}
            subtitle={`${acctTotals.fyCount} ${
              isClient ? "GST invoice(s)" : "vendor bill(s)"
            } in ${acctTotals.fyLabel}`}
            icon={IndianRupee}
            accent="emerald"
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <StatCard
            label={isClient ? "Total Invoiced" : "Total Vendor Bills"}
            value={formatINR(totalPrimary)}
            subtitle={`${rows.length} ${isClient ? "client" : "vendor"} account(s)`}
            icon={Receipt}
            accent="navy"
          />
          <StatCard
            label={isClient ? "Total Received" : "Total Paid Out"}
            value={formatINR(totalSettled)}
            subtitle={isClient ? "Collections recorded" : "Vendor settlements"}
            icon={isClient ? ArrowDownLeft : ArrowUpRight}
            accent="emerald"
            valueClassName="text-[#067647]"
          />
          <StatCard
            label={isClient ? "Net Receivable" : "Net Payable / Balance"}
            value={`${formatINR(Math.abs(totalBalance))}${
              totalBalance !== 0 ? (totalBalance > 0 ? " Dr" : " Cr") : ""
            }`}
            subtitle={
              totalBalance === 0
                ? "All accounts settled"
                : totalBalance > 0
                ? "To receive"
                : "To pay"
            }
            icon={IndianRupee}
            accent={
              totalBalance > 0
                ? "orange"
                : totalBalance < 0
                ? "red"
                : "slate"
            }
            valueClassName={
              totalBalance > 0
                ? "text-[#C2410C]"
                : totalBalance < 0
                ? "text-[#B42318]"
                : "text-[#0F172A]"
            }
          />
        </div>
      )}

      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative w-full sm:max-w-sm">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <Input
            placeholder={`Search ${isClient ? "clients" : "vendors"} by name, phone, GSTIN...`}
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="pl-9 h-9 bg-white text-sm"
          />
        </div>
        <span className="text-xs text-slate-500 tabular-nums">
          {filtered.length} matching {isClient ? "client" : "vendor"}(s)
        </span>
      </div>

      {/* Table */}
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-[13px]">
            <thead className="bg-[#F8F9FB] border-b border-[#EEF0F3] text-[11px] uppercase tracking-[0.04em] text-slate-500">
              <tr>
                <th className="text-left py-2.5 px-4 font-semibold whitespace-nowrap">
                  Party
                </th>
                <th className="text-left py-2.5 px-4 font-semibold whitespace-nowrap">
                  Contact / GSTIN
                </th>
                <th className="text-right py-2.5 px-4 font-semibold whitespace-nowrap">
                  {isClient ? "Invoiced" : "Billed"}
                </th>
                <th className="text-right py-2.5 px-4 font-semibold whitespace-nowrap">
                  {isClient ? "Received" : "Paid"}
                </th>
                <th className="text-right py-2.5 px-4 font-semibold whitespace-nowrap">
                  Balance
                </th>
                <th className="text-right py-2.5 px-4 font-semibold whitespace-nowrap">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF0F3]">
              {loading ? (
                <TableRowsSkeleton rows={5} cols={6} />
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={6}>
                    <EmptyState
                      icon={isClient ? Users : Truck}
                      title={`No ${isClient ? "clients" : "vendors"} found`}
                      description={
                        search
                          ? "Try a different name, phone number, or GSTIN."
                          : `Add your first ${
                              isClient ? "client" : "vendor"
                            } to start billing and tracking ledgers.`
                      }
                    />
                  </td>
                </tr>
              ) : (
                pagedRows.map((p) => {
                  const bal = Number(p.balance || 0);
                  return (
                    <tr
                      key={p.id}
                      className="transition-colors hover:bg-[#F8F9FB]"
                    >
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#F2F4F7] border border-[#E4E7EC] text-[10.5px] font-bold text-[#0F172A]">
                            {partyInitials(p.name)}
                          </div>
                          <div className="min-w-0">
                            <p className="font-semibold text-[#0F172A] truncate">
                              {p.name}
                            </p>
                            {p.company_name && (
                              <p className="text-xs text-slate-500 truncate">
                                {p.company_name}
                              </p>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-600">
                        <div className="tabular-nums">{p.phone || "—"}</div>
                        {p.gstin && (
                          <div className="font-mono text-[11px] text-slate-500">
                            {p.gstin}
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-4 text-right text-slate-700 whitespace-nowrap tabular-nums">
                        {formatINR(isClient ? p.total_invoiced : p.total_billed)}
                      </td>
                      <td className="py-3 px-4 text-right text-[#067647] font-medium whitespace-nowrap tabular-nums">
                        {formatINR(isClient ? p.total_received : p.total_paid)}
                      </td>
                      <td className="py-3 px-4 text-right font-semibold whitespace-nowrap tabular-nums">
                        <span
                          className={
                            bal > 0
                              ? "text-[#C2410C]"
                              : bal < 0
                              ? "text-[#B42318]"
                              : "text-[#067647]"
                          }
                        >
                          {formatINR(Math.abs(bal))}
                          {bal !== 0 && (
                            <span className="text-[10.5px] font-semibold ml-1 text-slate-500">
                              {bal > 0 ? "Dr" : "Cr"}
                            </span>
                          )}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            size="sm"
                            variant="outline"
                            className="h-8 px-2.5 text-xs gap-1"
                            onClick={() => openLedger(p)}
                          >
                            <BookOpen className="w-3.5 h-3.5 text-slate-500" />
                            Ledger
                          </Button>
                          {canEdit && (
                            <>
                              <Button
                                size="sm"
                                variant="outline"
                                className="h-8 px-2.5 text-xs gap-1 hover:border-[#ABEFC6] hover:bg-[#ECFDF3] hover:text-[#067647]"
                                onClick={() => setPayParty(p)}
                              >
                                <IndianRupee className="w-3.5 h-3.5 text-[#067647]" />
                                {isClient ? "Receive" : "Pay"}
                              </Button>
                              <Button
                                size="icon"
                                variant="ghost"
                                aria-label={`Edit ${p.name}`}
                                title={`Edit ${p.name}`}
                                className="h-8 w-8 text-slate-400 hover:bg-muted hover:text-[#0F172A]"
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
                                className="h-8 w-8 text-slate-400 hover:bg-[#FEF3F2] hover:text-[#B42318]"
                                onClick={() => setDeleteTarget(p)}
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

      {/* Exact Zybra Add / Edit Customer & Vendor Modal */}
      <Dialog
        open={editOpen}
        onOpenChange={(o) => {
          setEditOpen(o);
          if (o) setEditTab("other");
        }}
      >
        <DialogContent className="max-w-3xl max-h-[92vh] overflow-y-auto p-0 gap-0 bg-white">
          <DialogHeader className="px-6 py-4 border-b border-[#E5ECF5]">
            <DialogTitle className="text-base font-bold text-[#0F172A]">
              {form.id ? "Edit" : "Add"}{" "}
              {form.party_type === "vendor"
                ? "Vendor"
                : form.party_type === "both"
                ? "Party"
                : "Customer"}
            </DialogTitle>
          </DialogHeader>

          <form onSubmit={handleSaveParty}>
            <div className="px-6 py-5 space-y-3.5 text-sm">
              {/* Contact Type Radio */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                <Label className="sm:col-span-3 sm:text-right text-xs font-medium text-slate-600 pr-2">
                  Contact Type
                </Label>
                <div className="sm:col-span-9 flex flex-wrap items-center gap-5">
                  {(
                    [
                      { value: "client", label: "Customer" },
                      { value: "vendor", label: "Vendor" },
                      { value: "both", label: "Both" },
                    ] as const
                  ).map((opt) => (
                    <label
                      key={opt.value}
                      className="inline-flex items-center gap-2 text-xs font-medium text-[#0F172A] cursor-pointer"
                    >
                      <input
                        type="radio"
                        name="contact-type"
                        checked={(form.party_type || mode) === opt.value}
                        onChange={() =>
                          setForm((p) => ({ ...p, party_type: opt.value }))
                        }
                        className="accent-[#1558B0] w-3.5 h-3.5"
                      />
                      {opt.label}
                    </label>
                  ))}
                </div>
              </div>

              {/* Contact Name */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                <Label className="sm:col-span-3 sm:text-right text-xs font-medium text-slate-600 pr-2">
                  Contact Name
                </Label>
                <Input
                  className="sm:col-span-7 h-9 text-sm"
                  placeholder="Person name"
                  value={form.name || ""}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, name: e.target.value }))
                  }
                />
              </div>

              {/* Business Name */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                <Label className="sm:col-span-3 sm:text-right text-xs font-semibold text-[#DC2626] pr-2">
                  Business Name *
                </Label>
                <Input
                  required={!form.name}
                  className="sm:col-span-7 h-9 text-sm"
                  placeholder="Company / firm name"
                  value={form.company_name || ""}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      company_name: e.target.value,
                      name: p.name || e.target.value,
                    }))
                  }
                />
              </div>

              {/* GST Type */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                <Label className="sm:col-span-3 sm:text-right text-xs font-semibold text-[#DC2626] pr-2">
                  GST Type
                </Label>
                <div className="sm:col-span-7">
                  <Select
                    value={form.gst_type || "Regular"}
                    onValueChange={(v) =>
                      setForm((p) => ({ ...p, gst_type: v }))
                    }
                  >
                    <SelectTrigger className="h-9 text-sm bg-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Regular">Regular</SelectItem>
                      <SelectItem value="Composition">Composition</SelectItem>
                      <SelectItem value="Consumer">Consumer</SelectItem>
                      <SelectItem value="Unregistered Business">
                        Unregistered Business
                      </SelectItem>
                      <SelectItem value="Overseas">Overseas</SelectItem>
                      <SelectItem value="Special Economic Zone">
                        Special Economic Zone
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* GST Number (auto-extracts PAN & State code) */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                <Label className="sm:col-span-3 sm:text-right text-xs font-semibold text-[#DC2626] pr-2">
                  GST Number
                </Label>
                <div className="sm:col-span-7 flex items-center gap-2">
                  <Input
                    className="h-9 font-mono uppercase text-sm"
                    placeholder="24AAAAA0000A1Z5"
                    value={form.gstin || ""}
                    onChange={(e) => {
                      const val = e.target.value.toUpperCase().trim();
                      setForm((p) => ({
                        ...p,
                        gstin: val,
                        pan:
                          val.length === 15
                            ? val.slice(2, 12)
                            : p.pan || "",
                        state_code:
                          val.length >= 2 && /^\d{2}/.test(val)
                            ? val.slice(0, 2)
                            : p.state_code || "24",
                      }));
                    }}
                  />
                </div>
                <span className="sm:col-span-2 text-[11px] font-medium text-[#1558B0] hidden sm:inline">
                  Auto-fills PAN
                </span>
              </div>

              {/* PAN Number */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                <Label className="sm:col-span-3 sm:text-right text-xs font-medium text-slate-600 pr-2">
                  PAN Number
                </Label>
                <Input
                  className="sm:col-span-7 h-9 font-mono uppercase text-sm"
                  placeholder="AAAAA0000A"
                  value={form.pan || ""}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      pan: e.target.value.toUpperCase(),
                    }))
                  }
                />
              </div>

              {/* Contact Phone (Mobile + Work) */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                <Label className="sm:col-span-3 sm:text-right text-xs font-medium text-slate-600 pr-2">
                  Contact Phone
                </Label>
                <div className="sm:col-span-7 grid grid-cols-2 gap-2.5">
                  <Input
                    className="h-9 text-sm"
                    placeholder="Mobile"
                    value={form.phone || ""}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, phone: e.target.value }))
                    }
                  />
                  <Input
                    className="h-9 text-sm"
                    placeholder="Work"
                    value={form.phone_work || ""}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, phone_work: e.target.value }))
                    }
                  />
                </div>
              </div>

              {/* Contact Email */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                <Label className="sm:col-span-3 sm:text-right text-xs font-medium text-slate-600 pr-2">
                  Contact Email
                </Label>
                <Input
                  type="email"
                  className="sm:col-span-7 h-9 text-sm"
                  placeholder="name@company.com"
                  value={form.email || ""}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, email: e.target.value }))
                  }
                />
              </div>
            </div>

            {/* Zybra 3-Tab Sub-Navigation */}
            <div className="px-6 border-b border-[#E5ECF5] flex items-center gap-6">
              {(
                [
                  { id: "other", label: "Other Details" },
                  { id: "address", label: "Address" },
                  { id: "bank", label: "Bank Details" },
                ] as const
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setEditTab(t.id)}
                  className={`py-2.5 text-xs font-semibold border-b-2 transition-colors ${
                    editTab === t.id
                      ? "border-[#1558B0] text-[#0F172A]"
                      : "border-transparent text-slate-500 hover:text-[#0F172A]"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {/* Tab Content */}
            <div className="px-6 py-5 bg-[#FCFDFE] min-h-[210px]">
              {editTab === "other" && (
                <div className="space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                    <Label className="sm:col-span-3 sm:text-right text-xs font-medium text-slate-600 pr-2">
                      Payment Terms
                    </Label>
                    <div className="sm:col-span-7">
                      <Select
                        value={form.payment_terms || "Due on Receipt"}
                        onValueChange={(v) =>
                          setForm((p) => ({ ...p, payment_terms: v }))
                        }
                      >
                        <SelectTrigger className="h-9 text-sm bg-white">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Due on Receipt">
                            Due on Receipt
                          </SelectItem>
                          <SelectItem value="Net 7">Net 7</SelectItem>
                          <SelectItem value="Net 15">Net 15</SelectItem>
                          <SelectItem value="Net 30">Net 30</SelectItem>
                          <SelectItem value="Net 45">Net 45</SelectItem>
                          <SelectItem value="Net 60">Net 60</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                    <Label className="sm:col-span-3 sm:text-right text-xs font-medium text-slate-600 pr-2">
                      Opening Balance
                    </Label>
                    <Input
                      type="number"
                      step="0.01"
                      className="sm:col-span-7 h-9 bg-white text-sm tabular-nums"
                      value={form.opening_balance ?? 0}
                      onChange={(e) =>
                        setForm((p) => ({
                          ...p,
                          opening_balance: Number(e.target.value || 0),
                        }))
                      }
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                    <Label className="sm:col-span-3 sm:text-right text-xs font-medium text-slate-600 pr-2">
                      Discount (%)
                    </Label>
                    <Input
                      type="number"
                      step="0.01"
                      className="sm:col-span-7 h-9 bg-white text-sm tabular-nums"
                      value={form.discount_percent ?? ""}
                      onChange={(e) =>
                        setForm((p) => ({
                          ...p,
                          discount_percent: Number(e.target.value || 0),
                        }))
                      }
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                    <Label className="sm:col-span-3 sm:text-right text-xs font-medium text-slate-600 pr-2">
                      Credit Limit
                    </Label>
                    <Input
                      type="number"
                      step="0.01"
                      className="sm:col-span-7 h-9 bg-white text-sm tabular-nums"
                      value={form.credit_limit ?? ""}
                      onChange={(e) =>
                        setForm((p) => ({
                          ...p,
                          credit_limit: Number(e.target.value || 0),
                        }))
                      }
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                    <Label className="sm:col-span-3 sm:text-right text-xs font-medium text-slate-600 pr-2">
                      Tags
                    </Label>
                    <Input
                      className="sm:col-span-7 h-9 bg-white text-sm"
                      placeholder="e.g. GIDC, AMC, Export"
                      value={form.tags || ""}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, tags: e.target.value }))
                      }
                    />
                  </div>
                </div>
              )}

              {editTab === "address" && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Billing Column */}
                  <div className="space-y-2.5">
                    <h4 className="text-xs font-bold text-[#0F172A] mb-2">
                      Billing
                    </h4>
                    <div className="space-y-1">
                      <Label className="text-[11px] text-slate-600">
                        Attention
                      </Label>
                      <Input
                        className="h-8 bg-white text-xs"
                        value={form.billing_attention || ""}
                        onChange={(e) =>
                          setForm((p) => ({
                            ...p,
                            billing_attention: e.target.value,
                          }))
                        }
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-[11px] text-slate-600">
                        Address
                      </Label>
                      <Textarea
                        rows={3}
                        className="bg-white text-xs"
                        value={form.address || ""}
                        onChange={(e) =>
                          setForm((p) => ({ ...p, address: e.target.value }))
                        }
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div className="space-y-1">
                        <Label className="text-[11px] text-slate-600">
                          City
                        </Label>
                        <Input
                          className="h-8 bg-white text-xs"
                          value={form.billing_city || ""}
                          onChange={(e) =>
                            setForm((p) => ({
                              ...p,
                              billing_city: e.target.value,
                            }))
                          }
                        />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-[11px] text-slate-600">
                          Pincode
                        </Label>
                        <Input
                          className="h-8 bg-white text-xs"
                          value={form.billing_pincode || ""}
                          onChange={(e) =>
                            setForm((p) => ({
                              ...p,
                              billing_pincode: e.target.value,
                            }))
                          }
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div className="space-y-1">
                        <Label className="text-[11px] text-slate-600">
                          State
                        </Label>
                        <Select
                          value={form.state_code || "24"}
                          onValueChange={(v) =>
                            setForm((p) => ({ ...p, state_code: v }))
                          }
                        >
                          <SelectTrigger className="h-8 bg-white text-xs">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {INDIAN_STATES.map((s) => (
                              <SelectItem
                                key={s.code}
                                value={s.code}
                                className="text-xs"
                              >
                                {s.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-1">
                        <Label className="text-[11px] text-slate-600">
                          Country
                        </Label>
                        <Input
                          className="h-8 bg-white text-xs"
                          value={form.billing_country || "India"}
                          onChange={(e) =>
                            setForm((p) => ({
                              ...p,
                              billing_country: e.target.value,
                            }))
                          }
                        />
                      </div>
                    </div>
                  </div>

                  {/* Shipping Column */}
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="text-xs font-bold text-[#0F172A]">
                        Shipping
                      </h4>
                      <button
                        type="button"
                        onClick={() =>
                          setForm((p) => ({
                            ...p,
                            shipping_attention: p.billing_attention || "",
                            shipping_address: p.address || "",
                            shipping_city: p.billing_city || "",
                            shipping_pincode: p.billing_pincode || "",
                            shipping_state_code: p.state_code || "24",
                            shipping_gstin: p.gstin || "",
                            shipping_country: p.billing_country || "India",
                          }))
                        }
                        className="text-[11px] font-semibold text-[#1558B0] hover:underline"
                      >
                        Copy Billing Address
                      </button>
                    </div>
                    <div className="space-y-1">
                      <Label className="text-[11px] text-slate-600">
                        Attention
                      </Label>
                      <Input
                        className="h-8 bg-white text-xs"
                        value={form.shipping_attention || ""}
                        onChange={(e) =>
                          setForm((p) => ({
                            ...p,
                            shipping_attention: e.target.value,
                          }))
                        }
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-[11px] text-slate-600">
                        Address
                      </Label>
                      <Textarea
                        rows={3}
                        className="bg-white text-xs"
                        value={form.shipping_address || ""}
                        onChange={(e) =>
                          setForm((p) => ({
                            ...p,
                            shipping_address: e.target.value,
                          }))
                        }
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div className="space-y-1">
                        <Label className="text-[11px] text-slate-600">
                          City
                        </Label>
                        <Input
                          className="h-8 bg-white text-xs"
                          value={form.shipping_city || ""}
                          onChange={(e) =>
                            setForm((p) => ({
                              ...p,
                              shipping_city: e.target.value,
                            }))
                          }
                        />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-[11px] text-slate-600">
                          Pincode
                        </Label>
                        <Input
                          className="h-8 bg-white text-xs"
                          value={form.shipping_pincode || ""}
                          onChange={(e) =>
                            setForm((p) => ({
                              ...p,
                              shipping_pincode: e.target.value,
                            }))
                          }
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div className="space-y-1">
                        <Label className="text-[11px] text-slate-600">
                          State
                        </Label>
                        <Select
                          value={form.shipping_state_code || "24"}
                          onValueChange={(v) =>
                            setForm((p) => ({ ...p, shipping_state_code: v }))
                          }
                        >
                          <SelectTrigger className="h-8 bg-white text-xs">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {INDIAN_STATES.map((s) => (
                              <SelectItem
                                key={s.code}
                                value={s.code}
                                className="text-xs"
                              >
                                {s.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-1">
                        <Label className="text-[11px] text-slate-600">
                          GSTN
                        </Label>
                        <Input
                          className="h-8 bg-white text-xs font-mono uppercase"
                          value={form.shipping_gstin || ""}
                          onChange={(e) =>
                            setForm((p) => ({
                              ...p,
                              shipping_gstin: e.target.value.toUpperCase(),
                            }))
                          }
                        />
                      </div>
                    </div>
                    <div className="space-y-1">
                      <Label className="text-[11px] text-slate-600">
                        Country
                      </Label>
                      <Input
                        className="h-8 bg-white text-xs"
                        value={form.shipping_country || "India"}
                        onChange={(e) =>
                          setForm((p) => ({
                            ...p,
                            shipping_country: e.target.value,
                          }))
                        }
                      />
                    </div>
                  </div>
                </div>
              )}

              {editTab === "bank" && (
                <div className="space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                    <Label className="sm:col-span-3 sm:text-right text-xs font-medium text-slate-600 pr-2">
                      Bank Name
                    </Label>
                    <Input
                      className="sm:col-span-7 h-9 bg-white text-sm"
                      value={form.bank_name || ""}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, bank_name: e.target.value }))
                      }
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                    <Label className="sm:col-span-3 sm:text-right text-xs font-medium text-slate-600 pr-2">
                      Branch Name
                    </Label>
                    <Input
                      className="sm:col-span-7 h-9 bg-white text-sm"
                      value={form.bank_branch || ""}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, bank_branch: e.target.value }))
                      }
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                    <Label className="sm:col-span-3 sm:text-right text-xs font-medium text-slate-600 pr-2">
                      IFSC Code
                    </Label>
                    <Input
                      className="sm:col-span-7 h-9 bg-white font-mono uppercase text-sm"
                      value={form.bank_ifsc || ""}
                      onChange={(e) =>
                        setForm((p) => ({
                          ...p,
                          bank_ifsc: e.target.value.toUpperCase(),
                        }))
                      }
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                    <Label className="sm:col-span-3 sm:text-right text-xs font-medium text-slate-600 pr-2">
                      Account No
                    </Label>
                    <Input
                      className="sm:col-span-7 h-9 bg-white font-mono text-sm"
                      value={form.bank_account || ""}
                      onChange={(e) =>
                        setForm((p) => ({
                          ...p,
                          bank_account: e.target.value,
                        }))
                      }
                    />
                  </div>
                </div>
              )}
            </div>

            <div className="px-6 py-3.5 border-t border-[#E5ECF5] bg-[#F8FAFD] flex justify-end gap-2">
              <Button type="submit" size="sm" disabled={saving}>
                {saving ? "Saving..." : "Save"}
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => setEditOpen(false)}
              >
                Cancel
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
            <div className="grid grid-cols-2 gap-3.5">
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-slate-700">
                  Amount (₹) *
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
                  Date *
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
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-slate-700">
                Notes
              </Label>
              <Input
                value={payForm.notes}
                onChange={(e) =>
                  setPayForm((p) => ({ ...p, notes: e.target.value }))
                }
              />
            </div>
            <div className="flex justify-end gap-2 pt-2 border-t border-[#EEF0F3]">
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => setPayParty(null)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                size="sm"
                disabled={saving}
                className="bg-[#067647] text-white hover:bg-[#055B37]"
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
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pr-8">
              <div>
                <DialogTitle>
                  Account Ledger — {ledgerData?.party.name}
                </DialogTitle>
                <p className="text-xs text-slate-500 mt-1">
                  {ledgerData?.party.company_name}
                  {ledgerData?.party.gstin
                    ? ` · GSTIN: ${ledgerData.party.gstin}`
                    : ""}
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

          <div className="overflow-x-auto border border-border rounded-xl">
            <table className="w-full text-xs sm:text-[13px]">
              <thead className="bg-[#F8F9FB] border-b border-[#EEF0F3] text-[11px] uppercase tracking-[0.04em] text-slate-500">
                <tr>
                  <th className="text-left py-2.5 px-3 font-semibold">Date</th>
                  <th className="text-left py-2.5 px-3 font-semibold">
                    Particulars
                  </th>
                  <th className="text-left py-2.5 px-3 font-semibold">Ref</th>
                  <th className="text-right py-2.5 px-3 font-semibold">
                    Debit (₹)
                  </th>
                  <th className="text-right py-2.5 px-3 font-semibold">
                    Credit (₹)
                  </th>
                  <th className="text-right py-2.5 px-3 font-semibold">
                    Balance (₹)
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF0F3] tabular-nums">
                {(ledgerData?.entries || []).length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-10 text-center text-slate-400">
                      No transactions yet.
                    </td>
                  </tr>
                ) : (
                  ledgerData?.entries.map((e, idx) => (
                    <tr
                      key={`${e.reference}-${idx}`}
                      className="hover:bg-[#F8F9FB]"
                    >
                      <td className="py-2.5 px-3 whitespace-nowrap text-slate-600">
                        {e.tx_date}
                      </td>
                      <td className="py-2.5 px-3 font-medium text-[#0F172A]">
                        {e.label}
                      </td>
                      <td className="py-2.5 px-3 text-slate-500 whitespace-nowrap">
                        {e.reference}
                      </td>
                      <td className="py-2.5 px-3 text-right whitespace-nowrap">
                        {e.debit > 0 ? formatINR(e.debit) : "—"}
                      </td>
                      <td className="py-2.5 px-3 text-right text-[#067647] whitespace-nowrap">
                        {e.credit > 0 ? formatINR(e.credit) : "—"}
                      </td>
                      <td className="py-2.5 px-3 text-right font-semibold whitespace-nowrap">
                        {formatINR(Math.abs(e.balance))}{" "}
                        <span className="text-[10px] text-slate-500">
                          {e.balance > 0 ? "Dr" : e.balance < 0 ? "Cr" : ""}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
              <tfoot className="bg-[#F8F9FB] border-t border-border tabular-nums">
                <tr>
                  <td
                    colSpan={5}
                    className="py-3 px-3 text-right font-semibold text-[#0F172A]"
                  >
                    Closing Balance
                  </td>
                  <td className="py-3 px-3 text-right font-bold text-[#C2410C] whitespace-nowrap">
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

      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(o) => !o && setDeleteTarget(null)}
        title={`Delete ${deleteTarget?.name || "party"}?`}
        description="This account can only be deleted if it has no linked invoices or bills."
        confirmLabel={`Delete ${isClient ? "Client" : "Vendor"}`}
        loading={deleting}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
};

export default PartiesPage;
