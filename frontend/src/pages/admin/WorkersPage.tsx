import { useEffect, useState } from "react";
import {
  Plus,
  CalendarCheck,
  Wallet,
  Pencil,
  Trash2,
  Loader2,
  Save,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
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
      {/* Header Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5 bg-white border border-[#DDE5F0] rounded-xl p-1">
          <button
            type="button"
            onClick={() => setTab("directory")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              tab === "directory"
                ? "bg-[#1558B0] text-white"
                : "text-slate-600 hover:bg-[#EFF6FF] hover:text-[#1558B0] transition-colors"
            }`}
          >
            Directory &amp; Payroll
          </button>
          <button
            type="button"
            onClick={() => setTab("attendance")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1 transition-colors ${
              tab === "attendance"
                ? "bg-[#1558B0] text-white"
                : "text-slate-600 hover:bg-[#EFF6FF] hover:text-[#1558B0] transition-colors"
            }`}
          >
            <CalendarCheck className="w-3.5 h-3.5" /> Daily Attendance
          </button>
          <button
            type="button"
            onClick={() => setTab("transactions")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1 transition-colors ${
              tab === "transactions"
                ? "bg-[#1558B0] text-white"
                : "text-slate-600 hover:bg-[#EFF6FF] hover:text-[#1558B0] transition-colors"
            }`}
          >
            <Wallet className="w-3.5 h-3.5" /> Advances &amp; Payouts
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {tab === "directory" && (
            <Input
              type="month"
              aria-label="Select payroll month"
              value={month}
              onChange={(e) => setMonth(e.target.value)}
              className="w-[196px] h-9 rounded-xl bg-white border-[#DDE5F0] text-sm"
            />
          )}
          {tab === "attendance" && (
            <Input
              type="date"
              aria-label="Select attendance date"
              value={attDate}
              onChange={(e) => setAttDate(e.target.value)}
              className="w-[168px] h-9 rounded-xl bg-white border-[#DDE5F0] text-sm"
            />
          )}
          <Button
            size="sm"
            variant="outline"
            onClick={() => setTxOpen(true)}
            className="mj-press rounded-xl gap-1.5 border-[#DDE5F0] text-slate-700 hover:bg-emerald-50 hover:text-emerald-700 hover:border-emerald-300 h-9"
          >
            <Wallet className="w-4 h-4 text-emerald-600" /> Record Advance / Pay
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
            className="bg-[#1558B0] hover:bg-[#0F448B] rounded-xl gap-1.5 h-9"
          >
            <Plus className="w-4 h-4" /> Add Worker
          </Button>
        </div>
      </div>

      {/* Directory & Payroll Tab */}
      {tab === "directory" && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Card className="border-[#DDE5F0] rounded-2xl">
              <CardContent className="p-4">
                <p className="text-xs text-slate-500 font-semibold">
                  Active Workers
                </p>
                <p className="text-2xl font-extrabold text-[#0F172A] mt-1 tabular-nums">
                  {workers.filter((w) => w.status === "active").length}
                </p>
              </CardContent>
            </Card>
            <Card className="border-[#DDE5F0] rounded-2xl">
              <CardContent className="p-4">
                <p className="text-xs text-slate-500 font-semibold">
                  Advances (Upad) — {month}
                </p>
                <p className="text-2xl font-extrabold text-orange-600 mt-1 tabular-nums">
                  {formatINR(totalAdvances)}
                </p>
              </CardContent>
            </Card>
            <Card className="border-[#DDE5F0] rounded-2xl">
              <CardContent className="p-4">
                <p className="text-xs text-slate-500 font-semibold">
                  Net Wages Due — {month}
                </p>
                <p className="text-2xl font-extrabold text-[#1558B0] mt-1 tabular-nums">
                  {formatINR(totalNetDue)}
                </p>
              </CardContent>
            </Card>
          </div>

          <Card className="border-[#DDE5F0] rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-[#F8FAFC] border-b border-[#EDF2F7] text-xs text-slate-500">
                  <tr>
                    <th className="text-left py-3 px-4 font-semibold whitespace-nowrap">Worker</th>
                    <th className="text-left py-3 px-4 font-semibold whitespace-nowrap">Role</th>
                    <th className="text-right py-3 px-4 font-semibold whitespace-nowrap">Rate</th>
                    <th className="text-center py-3 px-4 font-semibold whitespace-nowrap">
                      Days / OT
                    </th>
                    <th className="text-right py-3 px-4 font-semibold whitespace-nowrap">Earned</th>
                    <th className="text-right py-3 px-4 font-semibold whitespace-nowrap">
                      Adv / Paid
                    </th>
                    <th className="text-right py-3 px-4 font-semibold whitespace-nowrap">
                      Net Due
                    </th>
                    <th className="text-right py-3 px-4 font-semibold whitespace-nowrap">Edit</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EDF2F7]">
                  {loading ? (
                    <tr>
                      <td colSpan={8} className="py-10 text-center text-slate-500">
                        <Loader2 className="w-5 h-5 animate-spin inline mr-2 text-[#1558B0]" />
                        Loading...
                      </td>
                    </tr>
                  ) : workers.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="py-10 text-center text-slate-400">
                        No workers added yet.
                      </td>
                    </tr>
                  ) : (
                    workers.map((w) => (
                      <tr key={w.id} className="hover:bg-[#F8FAFC]">
                        <td className="py-3 px-4">
                          <p className="font-semibold text-[#0F172A]">{w.name}</p>
                          <p className="text-xs text-slate-500">
                            {w.phone || "—"}
                          </p>
                        </td>
                        <td className="py-3 px-4 text-xs text-slate-600">
                          {w.role_skill}
                        </td>
                        <td className="py-3 px-4 text-right whitespace-nowrap text-xs">
                          {formatINR(w.wage_rate)} /{" "}
                          {w.wage_type === "monthly" ? "mo" : "day"}
                        </td>
                        <td className="py-3 px-4 text-center text-xs whitespace-nowrap">
                          {w.month_days_worked || 0}d
                          {Number(w.month_ot_hours) > 0
                            ? ` + ${w.month_ot_hours}h OT`
                            : ""}
                        </td>
                        <td className="py-3 px-4 text-right whitespace-nowrap font-medium">
                          {formatINR(w.month_earned)}
                        </td>
                        <td className="py-3 px-4 text-right whitespace-nowrap text-xs text-orange-600">
                          {formatINR(
                            Number(w.month_advances || 0) +
                              Number(w.month_payouts || 0)
                          )}
                        </td>
                        <td className="py-3 px-4 text-right whitespace-nowrap font-bold text-[#1558B0]">
                          {formatINR(w.month_net_due)}
                        </td>
                        <td className="py-3 px-4 text-right">
                          <Button
                            size="icon"
                            variant="ghost"
                            aria-label={`Edit ${w.name}`}
                            title={`Edit ${w.name}`}
                            className="h-8 w-8 rounded-lg text-slate-500 hover:bg-[#EFF6FF] hover:text-[#1558B0]"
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
                            className="h-8 w-8 rounded-lg text-slate-500 hover:bg-red-50 hover:text-[#DC2626]"
                            onClick={async () => {
                              if (!window.confirm(`Delete ${w.name}?`)) return;
                              await workersApi.remove(w.id);
                              loadDirectory(month);
                            }}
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
        <Card className="border-[#DDE5F0] rounded-2xl overflow-hidden">
          <div className="p-4 border-b border-[#EDF2F7] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="font-bold text-[#0F172A]">
                Attendance Sheet — {attDate}
              </h3>
              <p className="text-xs text-slate-500">
                Mark Present (P), Half-Day (H), Absent (A) and overtime hours.
              </p>
            </div>
            <Button
              size="sm"
              onClick={handleSaveAttendance}
              disabled={saving || attRows.length === 0}
              className="bg-[#1558B0] hover:bg-[#0F448B] rounded-xl gap-1.5"
            >
              <Save className="w-4 h-4" />
              {saving ? "Saving..." : "Save Attendance"}
            </Button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-[#F8FAFC] border-b border-[#EDF2F7] text-xs text-slate-500">
                <tr>
                  <th className="text-left py-2.5 px-4 font-semibold">Worker</th>
                  <th className="text-center py-2.5 px-4 font-semibold">Status</th>
                  <th className="text-center py-2.5 px-4 font-semibold">
                    OT Hours
                  </th>
                  <th className="text-left py-2.5 px-4 font-semibold">
                    Site Note
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EDF2F7]">
                {attRows.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-10 text-center text-slate-400">
                      No active workers found.
                    </td>
                  </tr>
                ) : (
                  attRows.map((row, idx) => (
                    <tr key={row.worker_id}>
                      <td className="py-2.5 px-4">
                        <p className="font-semibold text-[#0F172A]">{row.name}</p>
                        <p className="text-xs text-slate-500">
                          {row.role_skill}
                        </p>
                      </td>
                      <td className="py-2.5 px-4">
                        <div className="flex items-center justify-center gap-1">
                          {(
                            [
                              ["present", "P", "bg-emerald-600 text-white"],
                              ["half_day", "H", "bg-amber-500 text-white"],
                              ["absent", "A", "bg-red-600 text-white"],
                            ] as const
                          ).map(([val, short, activeCls]) => (
                            <button
                              key={val}
                              type="button"
                              onClick={() =>
                                setAttRows((prev) =>
                                  prev.map((x, i) =>
                                    i === idx ? { ...x, status: val } : x
                                  )
                                )
                              }
                              className={`w-9 h-8 rounded-lg text-xs font-bold border transition-colors ${
                                row.status === val
                                  ? `${activeCls} border-transparent`
                                  : "bg-white text-slate-600 border-[#DDE5F0] hover:bg-slate-50"
                              }`}
                            >
                              {short}
                            </button>
                          ))}
                        </div>
                      </td>
                      <td className="py-2.5 px-4 text-center">
                        <Input
                          type="number"
                          step="0.5"
                          min="0"
                          className="w-20 mx-auto h-8 text-center"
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
                      <td className="py-2.5 px-4">
                        <Input
                          placeholder="e.g. Naroda shed site"
                          className="h-8"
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
        <Card className="border-[#DDE5F0] rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-[#F8FAFC] border-b border-[#EDF2F7] text-xs text-slate-500">
                <tr>
                  <th className="text-left py-3 px-4 font-semibold">Date</th>
                  <th className="text-left py-3 px-4 font-semibold">Worker</th>
                  <th className="text-left py-3 px-4 font-semibold">Type</th>
                  <th className="text-left py-3 px-4 font-semibold">Mode</th>
                  <th className="text-left py-3 px-4 font-semibold">Notes</th>
                  <th className="text-right py-3 px-4 font-semibold">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EDF2F7]">
                {txRows.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-10 text-center text-slate-400">
                      No advances or payouts recorded yet.
                    </td>
                  </tr>
                ) : (
                  txRows.map((tx) => (
                    <tr key={tx.id}>
                      <td className="py-2.5 px-4 text-xs text-slate-500">
                        {tx.tx_date}
                      </td>
                      <td className="py-2.5 px-4 font-semibold text-[#0F172A]">
                        {tx.worker_name}
                      </td>
                      <td className="py-2.5 px-4 capitalize text-xs font-semibold">
                        {tx.tx_type}
                      </td>
                      <td className="py-2.5 px-4 uppercase text-xs text-slate-500">
                        {tx.payment_mode}
                      </td>
                      <td className="py-2.5 px-4 text-xs text-slate-600">
                        {tx.notes || "—"}
                      </td>
                      <td className="py-2.5 px-4 text-right font-bold">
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
            <div className="space-y-1">
              <Label>Name *</Label>
              <Input
                required
                value={form.name || ""}
                onChange={(e) =>
                  setForm((p) => ({ ...p, name: e.target.value }))
                }
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label>Phone</Label>
                <Input
                  value={form.phone || ""}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, phone: e.target.value }))
                  }
                />
              </div>
              <div className="space-y-1">
                <Label>Role / Skill</Label>
                <Input
                  value={form.role_skill || ""}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, role_skill: e.target.value }))
                  }
                />
              </div>
              <div className="space-y-1">
                <Label>Wage Type</Label>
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
              <div className="space-y-1">
                <Label>Rate (₹)</Label>
                <Input
                  type="number"
                  required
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
            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setEditOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={saving}
                className="bg-[#1558B0] hover:bg-[#0F448B]"
              >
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
            <div className="space-y-1">
              <Label>Worker *</Label>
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
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label>Type</Label>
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
              <div className="space-y-1">
                <Label>Amount (₹) *</Label>
                <Input
                  type="number"
                  step="0.01"
                  required
                  value={txForm.amount}
                  onChange={(e) =>
                    setTxForm((p) => ({ ...p, amount: e.target.value }))
                  }
                />
              </div>
              <div className="space-y-1">
                <Label>Date</Label>
                <Input
                  type="date"
                  value={txForm.tx_date}
                  onChange={(e) =>
                    setTxForm((p) => ({ ...p, tx_date: e.target.value }))
                  }
                />
              </div>
              <div className="space-y-1">
                <Label>Mode</Label>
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
            <div className="space-y-1">
              <Label>Notes</Label>
              <Input
                value={txForm.notes}
                onChange={(e) =>
                  setTxForm((p) => ({ ...p, notes: e.target.value }))
                }
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setTxOpen(false)}
              >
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
    </div>
  );
};

export default WorkersPage;
