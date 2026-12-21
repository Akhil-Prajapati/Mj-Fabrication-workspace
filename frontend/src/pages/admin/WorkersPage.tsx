import { useEffect, useState } from "react";
import {
  Plus,
  CalendarCheck,
  Wallet,
  Pencil,
  Trash2,
  Save,
  HardHat,
  IndianRupee,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
  workersApi,
  formatINR,
  currentMonthISO,
  todayISO,
  type WorkerRecord,
  type AttendanceRow,
  type WorkerTransaction,
} from "@/api/phpClient";
import { toast } from "@/hooks/use-toast";
import { PageHeader } from "@/components/admin/PageHeader";
import { StatCard } from "@/components/admin/StatCard";
import { SegmentedTabs } from "@/components/admin/SegmentedTabs";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { EmptyState } from "@/components/admin/EmptyState";
import { TableRowsSkeleton } from "@/components/admin/LoadingState";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { DatePickerField } from "@/components/admin/DatePickerField";

const WorkersPage = () => {
  const [tab, setTab] = useState<"directory" | "attendance" | "transactions">(
    "directory"
  );
  const [month, setMonth] = useState(currentMonthISO());
  const [attDate, setAttDate] = useState(todayISO());
  const [workers, setWorkers] = useState<WorkerRecord[]>([]);
  const [attRows, setAttRows] = useState<AttendanceRow[]>([]);
  const [txRows, setTxRows] = useState<WorkerTransaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Worker add/edit modal
  const [editOpen, setEditOpen] = useState(false);
  const [form, setForm] = useState<Partial<WorkerRecord>>({
    name: "",
    phone: "",
    role_skill: "Welder",
    wage_type: "daily",
    wage_rate: 700,
    status: "active",
    notes: "",
  });

  // Advance / payout modal
  const [txOpen, setTxOpen] = useState(false);
  const [txForm, setTxForm] = useState({
    worker_id: "",
    tx_type: "advance" as "advance" | "payout" | "bonus" | "deduction",
    amount: "",
    tx_date: todayISO(),
    payment_mode: "cash" as "cash" | "upi" | "bank",
    notes: "",
  });

  const [deleteTarget, setDeleteTarget] = useState<WorkerRecord | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadDirectory = async (m = month) => {
    setLoading(true);
    try {
      const res = await workersApi.list(m);
      setWorkers(res.data || []);
    } catch (err) {
      toast({
        title: "Failed to load workers",
        description: (err as Error).message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const loadAttendance = async (d = attDate) => {
    setLoading(true);
    try {
      const res = await workersApi.attendance(d);
      setAttRows(
        (res.data || []).map((r) => ({
          ...r,
          status: r.status || "present",
          overtime_hours: Number(r.overtime_hours || 0),
          site_note: r.site_note || "",
        }))
      );
    } catch (err) {
      toast({
        title: "Failed to load attendance",
        description: (err as Error).message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const loadTransactions = async () => {
    setLoading(true);
    try {
      const res = await workersApi.transactions();
      setTxRows(res.data || []);
    } catch (err) {
      toast({
        title: "Failed to load ledger",
        description: (err as Error).message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (tab === "directory") loadDirectory(month);
    if (tab === "attendance") loadAttendance(attDate);
    if (tab === "transactions") loadTransactions();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab, month, attDate]);

  const totalNetDue = workers.reduce(
    (s, w) => s + Number(w.month_net_due || 0),
    0
  );
  const totalAdvances = workers.reduce(
    (s, w) => s + Number(w.month_advances || 0),
    0
  );
  const activeCount = workers.filter((w) => w.status === "active").length;

  const presentCount = attRows.filter((r) => r.status === "present").length;
  const halfCount = attRows.filter((r) => r.status === "half_day").length;
  const absentCount = attRows.filter((r) => r.status === "absent").length;

  const handleSaveWorker = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name?.trim()) return;
    setSaving(true);
    try {
      if (form.id) {
        await workersApi.update(form.id, form);
        toast({ title: "Worker updated" });
      } else {
        await workersApi.create(form);
        toast({ title: "Worker added" });
      }
      setEditOpen(false);
      await loadDirectory(month);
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
      await workersApi.remove(deleteTarget.id);
      toast({ title: "Worker deleted" });
      setDeleteTarget(null);
      await loadDirectory(month);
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

  const handleSaveAttendance = async () => {
    setSaving(true);
    try {
      await workersApi.saveAttendance(
        attDate,
        attRows.map((r) => ({
          worker_id: r.worker_id,
          status: r.status || "present",
          overtime_hours: Number(r.overtime_hours || 0),
          site_note: r.site_note || "",
        }))
      );
      toast({ title: `Attendance saved for ${attDate}` });
    } catch (err) {
      toast({
        title: "Failed to save attendance",
        description: (err as Error).message,
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleAddTx = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!txForm.worker_id || !Number(txForm.amount)) return;
    setSaving(true);
    try {
      await workersApi.addTransaction({
        worker_id: Number(txForm.worker_id),
        tx_type: txForm.tx_type,
        amount: Number(txForm.amount),
        tx_date: txForm.tx_date,
        payment_mode: txForm.payment_mode,
        notes: txForm.notes,
      });
      toast({ title: "Entry recorded" });
      setTxOpen(false);
      setTxForm({
        worker_id: "",
        tx_type: "advance",
        amount: "",
        tx_date: todayISO(),
        payment_mode: "cash",
        notes: "",
      });
      if (tab === "directory") loadDirectory(month);
      if (tab === "transactions") loadTransactions();
    } catch (err) {
      toast({
        title: "Failed to save entry",
        description: (err as Error).message,
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Workers & Payroll"
        description="Manage welders, fabricators, daily attendance, overtime hours, advances (upad), and monthly wage payouts."
        actions={
          <>
            <Button
              size="sm"
              variant="outline"
              onClick={() => setTxOpen(true)}
            >
              <Wallet className="w-4 h-4 text-[#067647]" />
              Record Advance / Pay
            </Button>
            <Button
              size="sm"
              onClick={() => {
                setForm({
                  name: "",
                  phone: "",
                  role_skill: "Welder",
                  wage_type: "daily",
                  wage_rate: 700,
                  status: "active",
                  notes: "",
                });
                setEditOpen(true);
              }}
            >
              <Plus className="w-4 h-4" /> Add Worker
            </Button>
          </>
        }
      />

      {/* Tabs & Period Picker */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <SegmentedTabs
          items={[
            { value: "directory", label: "Directory & Payroll", icon: Users },
            {
              value: "attendance",
              label: "Daily Attendance",
              icon: CalendarCheck,
            },
            {
              value: "transactions",
              label: "Advances & Payouts",
              icon: Wallet,
            },
          ]}
          value={tab}
          onChange={(v) => setTab(v)}
        />

        <div className="flex flex-wrap items-center gap-2">
          {tab === "directory" && (
            <Input
              type="month"
              aria-label="Select payroll month"
              value={month}
              onChange={(e) => setMonth(e.target.value)}
              className="w-[178px] h-9 bg-white text-sm"
            />
          )}
          {tab === "attendance" && (
            <div className="w-[176px]">
              <DatePickerField
                aria-label="Select attendance date"
                value={attDate}
                onChange={setAttDate}
                className="h-9 text-sm"
              />
            </div>
          )}
        </div>
      </div>

      {/* Directory & Payroll Tab */}
      {tab === "directory" && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <StatCard
              label="Active Workers"
              value={String(activeCount)}
              subtitle={`${workers.length} total registered`}
              icon={HardHat}
              accent="navy"
            />
            <StatCard
              label={`Advances (Upad) · ${month}`}
              value={formatINR(totalAdvances)}
              subtitle="Mid-month withdrawals"
              icon={Wallet}
              accent="orange"
              valueClassName="text-[#C2410C]"
            />
            <StatCard
              label={`Net Wages Due · ${month}`}
              value={formatINR(totalNetDue)}
              subtitle="Earned minus advances & payouts"
              icon={IndianRupee}
              accent="emerald"
            />
          </div>

          <Card className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-[13px]">
                <thead className="bg-[#F8F9FB] border-b border-[#EEF0F3] text-[11px] uppercase tracking-[0.04em] text-slate-500">
                  <tr>
                    <th className="text-left py-2.5 px-4 font-semibold whitespace-nowrap">
                      Worker
                    </th>
                    <th className="text-left py-2.5 px-4 font-semibold whitespace-nowrap">
                      Role
                    </th>
                    <th className="text-right py-2.5 px-4 font-semibold whitespace-nowrap">
                      Rate
                    </th>
                    <th className="text-center py-2.5 px-4 font-semibold whitespace-nowrap">
                      Days / OT
                    </th>
                    <th className="text-right py-2.5 px-4 font-semibold whitespace-nowrap">
                      Earned
                    </th>
                    <th className="text-right py-2.5 px-4 font-semibold whitespace-nowrap">
                      Adv / Paid
                    </th>
                    <th className="text-right py-2.5 px-4 font-semibold whitespace-nowrap">
                      Net Due
                    </th>
                    <th className="text-right py-2.5 px-4 font-semibold whitespace-nowrap">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EEF0F3]">
                  {loading ? (
                    <TableRowsSkeleton rows={5} cols={8} />
                  ) : workers.length === 0 ? (
                    <tr>
                      <td colSpan={8}>
                        <EmptyState
                          icon={HardHat}
                          title="No workers added yet"
                          description="Add workshop welders, fitters, or helpers to track daily attendance and wages."
                        />
                      </td>
                    </tr>
                  ) : (
                    workers.map((w) => (
                      <tr
                        key={w.id}
                        className="transition-colors hover:bg-[#F8F9FB]"
                      >
                        <td className="py-3 px-4">
                          <p className="font-semibold text-[#0F172A]">
                            {w.name}
                          </p>
                          <p className="text-xs text-slate-500 tabular-nums">
                            {w.phone || "—"}
                          </p>
                        </td>
                        <td className="py-3 px-4 text-xs text-slate-600 whitespace-nowrap">
                          {w.role_skill}
                        </td>
                        <td className="py-3 px-4 text-right whitespace-nowrap text-xs text-slate-700 tabular-nums">
                          {formatINR(w.wage_rate)} /{" "}
                          {w.wage_type === "monthly" ? "mo" : "day"}
                        </td>
                        <td className="py-3 px-4 text-center text-xs whitespace-nowrap tabular-nums text-slate-700">
                          {w.month_days_worked || 0}d
                          {Number(w.month_ot_hours) > 0
                            ? ` + ${w.month_ot_hours}h OT`
                            : ""}
                        </td>
                        <td className="py-3 px-4 text-right whitespace-nowrap font-medium text-[#0F172A] tabular-nums">
                          {formatINR(w.month_earned)}
                        </td>
                        <td className="py-3 px-4 text-right whitespace-nowrap text-xs font-medium text-[#C2410C] tabular-nums">
                          {formatINR(
                            Number(w.month_advances || 0) +
                              Number(w.month_payouts || 0)
                          )}
                        </td>
                        <td className="py-3 px-4 text-right whitespace-nowrap font-semibold text-[#0F172A] tabular-nums">
                          {formatINR(w.month_net_due)}
                        </td>
                        <td className="py-3 px-4 text-right whitespace-nowrap">
                          <Button
                            size="icon"
                            variant="ghost"
                            aria-label={`Edit ${w.name}`}
                            title={`Edit ${w.name}`}
                            className="h-8 w-8 text-slate-400 hover:bg-muted hover:text-[#0F172A]"
                            onClick={() => {
                              setForm({ ...w });
                              setEditOpen(true);
                            }}
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </Button>
                          <Button
                            size="icon"
                            variant="ghost"
                            aria-label={`Delete ${w.name}`}
                            title={`Delete ${w.name}`}
                            className="h-8 w-8 text-slate-400 hover:bg-[#FEF3F2] hover:text-[#B42318]"
                            onClick={() => setDeleteTarget(w)}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </Card>
        </>
      )}

      {/* Daily Attendance Tab */}
      {tab === "attendance" && (
        <Card className="overflow-hidden">
          <div className="p-4 sm:px-5 border-b border-[#EEF0F3] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-[15px] font-semibold text-[#0F172A]">
                Attendance Sheet — <span className="tabular-nums">{attDate}</span>
              </h3>
              <div className="mt-1.5 flex flex-wrap items-center gap-2">
                <StatusBadge
                  status="present"
                  label={`Present: ${presentCount}`}
                />
                <StatusBadge
                  status="half_day"
                  label={`Half-Day: ${halfCount}`}
                />
                <StatusBadge status="absent" label={`Absent: ${absentCount}`} />
              </div>
            </div>
            <Button
              size="sm"
              onClick={handleSaveAttendance}
              disabled={saving || attRows.length === 0}
            >
              <Save className="w-4 h-4" />
              {saving ? "Saving..." : "Save Attendance"}
            </Button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-[13px]">
              <thead className="bg-[#F8F9FB] border-b border-[#EEF0F3] text-[11px] uppercase tracking-[0.04em] text-slate-500">
                <tr>
                  <th className="text-left py-2.5 px-4 font-semibold">
                    Worker
                  </th>
                  <th className="text-center py-2.5 px-4 font-semibold">
                    Status (P / H / A)
                  </th>
                  <th className="text-center py-2.5 px-4 font-semibold">
                    OT Hours
                  </th>
                  <th className="text-left py-2.5 px-4 font-semibold">
                    Site Note
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF0F3]">
                {loading ? (
                  <TableRowsSkeleton rows={5} cols={4} />
                ) : attRows.length === 0 ? (
                  <tr>
                    <td colSpan={4}>
                      <EmptyState
                        icon={CalendarCheck}
                        title="No active workers found"
                        description="Add active workers in the Directory tab to record daily attendance."
                      />
                    </td>
                  </tr>
                ) : (
                  attRows.map((row, idx) => (
                    <tr
                      key={row.worker_id}
                      className="transition-colors hover:bg-[#F8F9FB]"
                    >
                      <td className="py-3 px-4">
                        <p className="font-semibold text-[#0F172A]">
                          {row.name}
                        </p>
                        <p className="text-xs text-slate-500">
                          {row.role_skill}
                        </p>
                      </td>
                      <td className="py-3 px-4 text-center">
                        <div className="inline-flex items-center justify-center gap-1 rounded-lg border border-border bg-[#F2F4F7] p-0.5">
                          {(
                            [
                              [
                                "present",
                                "P",
                                "bg-[#067647] text-white shadow-sm",
                              ],
                              [
                                "half_day",
                                "H",
                                "bg-[#B54708] text-white shadow-sm",
                              ],
                              [
                                "absent",
                                "A",
                                "bg-[#B42318] text-white shadow-sm",
                              ],
                            ] as const
                          ).map(([val, short, activeCls]) => (
                            <button
                              key={val}
                              type="button"
                              aria-pressed={row.status === val}
                              onClick={() =>
                                setAttRows((prev) =>
                                  prev.map((x, i) =>
                                    i === idx ? { ...x, status: val } : x
                                  )
                                )
                              }
                              className={`w-8 h-7 rounded-md text-xs font-bold transition-all ${
                                row.status === val
                                  ? activeCls
                                  : "text-slate-600 hover:bg-white hover:text-[#0F172A]"
                              }`}
                            >
                              {short}
                            </button>
                          ))}
                        </div>
                      </td>
                      <td className="py-3 px-4 text-center">
                        <Input
                          type="number"
                          step="0.5"
                          min="0"
                          aria-label={`Overtime hours for ${row.name}`}
                          className="w-20 mx-auto h-8 text-center text-xs tabular-nums"
                          value={row.overtime_hours ?? 0}
                          onChange={(e) =>
                            setAttRows((prev) =>
                              prev.map((x, i) =>
                                i === idx
                                  ? {
                                      ...x,
                                      overtime_hours: Number(
                                        e.target.value || 0
                                      ),
                                    }
                                  : x
                              )
                            )
                          }
                        />
                      </td>
                      <td className="py-3 px-4">
                        <Input
                          placeholder="e.g. Naroda shed site"
                          aria-label={`Site note for ${row.name}`}
                          className="h-8 text-xs min-w-[160px]"
                          value={row.site_note || ""}
                          onChange={(e) =>
                            setAttRows((prev) =>
                              prev.map((x, i) =>
                                i === idx
                                  ? { ...x, site_note: e.target.value }
                                  : x
                              )
                            )
                          }
                        />
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Transactions Tab */}
      {tab === "transactions" && (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-[13px]">
              <thead className="bg-[#F8F9FB] border-b border-[#EEF0F3] text-[11px] uppercase tracking-[0.04em] text-slate-500">
                <tr>
                  <th className="text-left py-2.5 px-4 font-semibold whitespace-nowrap">
                    Date
                  </th>
                  <th className="text-left py-2.5 px-4 font-semibold whitespace-nowrap">
                    Worker
                  </th>
                  <th className="text-left py-2.5 px-4 font-semibold whitespace-nowrap">
                    Type
                  </th>
                  <th className="text-left py-2.5 px-4 font-semibold whitespace-nowrap">
                    Mode
                  </th>
                  <th className="text-left py-2.5 px-4 font-semibold whitespace-nowrap">
                    Notes
                  </th>
                  <th className="text-right py-2.5 px-4 font-semibold whitespace-nowrap">
                    Amount
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF0F3]">
                {loading ? (
                  <TableRowsSkeleton rows={5} cols={6} />
                ) : txRows.length === 0 ? (
                  <tr>
                    <td colSpan={6}>
                      <EmptyState
                        icon={Wallet}
                        title="No advances or payouts yet"
                        description="Record an advance, bonus, deduction, or salary payout to populate this ledger."
                      />
                    </td>
                  </tr>
                ) : (
                  txRows.map((tx) => (
                    <tr
                      key={tx.id}
                      className="transition-colors hover:bg-[#F8F9FB]"
                    >
                      <td className="py-3 px-4 text-xs text-slate-500 whitespace-nowrap tabular-nums">
                        {tx.tx_date}
                      </td>
                      <td className="py-3 px-4 font-semibold text-[#0F172A]">
                        {tx.worker_name}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <StatusBadge status={tx.tx_type} />
                      </td>
                      <td className="py-3 px-4 uppercase text-xs font-medium text-slate-500 whitespace-nowrap">
                        {tx.payment_mode}
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-600">
                        {tx.notes || "—"}
                      </td>
                      <td className="py-3 px-4 text-right font-semibold text-[#0F172A] whitespace-nowrap tabular-nums">
                        {formatINR(tx.amount)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Add / Edit Worker Modal */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{form.id ? "Edit Worker" : "Add Worker"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSaveWorker} className="space-y-4">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-slate-700">
                Name *
              </Label>
              <Input
                required
                value={form.name || ""}
                onChange={(e) =>
                  setForm((p) => ({ ...p, name: e.target.value }))
                }
              />
            </div>
            <div className="grid grid-cols-2 gap-3.5">
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-slate-700">
                  Phone
                </Label>
                <Input
                  value={form.phone || ""}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, phone: e.target.value }))
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-slate-700">
                  Role / Skill
                </Label>
                <Input
                  value={form.role_skill || ""}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, role_skill: e.target.value }))
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-slate-700">
                  Wage Type
                </Label>
                <Select
                  value={form.wage_type || "daily"}
                  onValueChange={(v) =>
                    setForm((p) => ({
                      ...p,
                      wage_type: v as "daily" | "monthly",
                    }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="daily">Daily Wage</SelectItem>
                    <SelectItem value="monthly">Monthly Salary</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-slate-700">
                  Rate (₹)
                </Label>
                <Input
                  type="number"
                  required
                  className="tabular-nums"
                  value={form.wage_rate ?? 0}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      wage_rate: Number(e.target.value || 0),
                    }))
                  }
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2 border-t border-[#EEF0F3]">
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => setEditOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" size="sm" disabled={saving}>
                {saving ? "Saving..." : "Save Worker"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Advance / Payout Modal */}
      <Dialog open={txOpen} onOpenChange={setTxOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Record Advance / Payout / Bonus</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleAddTx} className="space-y-4">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-slate-700">
                Worker *
              </Label>
              <Select
                value={txForm.worker_id}
                onValueChange={(v) =>
                  setTxForm((p) => ({ ...p, worker_id: v }))
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select worker" />
                </SelectTrigger>
                <SelectContent>
                  {workers.map((w) => (
                    <SelectItem key={w.id} value={String(w.id)}>
                      {w.name} ({w.role_skill})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-3.5">
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-slate-700">
                  Type
                </Label>
                <Select
                  value={txForm.tx_type}
                  onValueChange={(v) =>
                    setTxForm((p) => ({
                      ...p,
                      tx_type: v as typeof p.tx_type,
                    }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="advance">Advance (Upad)</SelectItem>
                    <SelectItem value="payout">Salary / Wage Payout</SelectItem>
                    <SelectItem value="bonus">Bonus</SelectItem>
                    <SelectItem value="deduction">Deduction</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-slate-700">
                  Amount (₹) *
                </Label>
                <Input
                  type="number"
                  step="0.01"
                  required
                  className="tabular-nums"
                  value={txForm.amount}
                  onChange={(e) =>
                    setTxForm((p) => ({ ...p, amount: e.target.value }))
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-slate-700">
                  Date
                </Label>
                <DatePickerField
                  aria-label="Transaction date"
                  value={txForm.tx_date}
                  onChange={(iso) =>
                    setTxForm((p) => ({ ...p, tx_date: iso }))
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-slate-700">
                  Mode
                </Label>
                <Select
                  value={txForm.payment_mode}
                  onValueChange={(v) =>
                    setTxForm((p) => ({
                      ...p,
                      payment_mode: v as typeof p.payment_mode,
                    }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="cash">Cash</SelectItem>
                    <SelectItem value="upi">UPI</SelectItem>
                    <SelectItem value="bank">Bank</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-slate-700">
                Notes
              </Label>
              <Input
                value={txForm.notes}
                onChange={(e) =>
                  setTxForm((p) => ({ ...p, notes: e.target.value }))
                }
              />
            </div>
            <div className="flex justify-end gap-2 pt-2 border-t border-[#EEF0F3]">
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => setTxOpen(false)}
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

      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(o) => !o && setDeleteTarget(null)}
        title={`Delete ${deleteTarget?.name || "worker"}?`}
        description="This worker will be removed from the directory."
        confirmLabel="Delete Worker"
        loading={deleting}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
};

export default WorkersPage;
