import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import gsap from "gsap";
import {
  ArrowLeft,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  HardHat,
  IndianRupee,
  Loader2,
  Pencil,
  Phone,
  Plus,
  Save,
  Trash2,
  UsersRound,
  Wallet,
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
  currentMonthISO,
  formatINR,
  todayISO,
  workersApi,
  type AttendanceCalendarDay,
  type AttendanceRow,
  type TeamJobRecord,
  type TeamPaymentRecord,
  type TeamPricingMode,
  type TeamRecord,
  type WorkerRecord,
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
import { PaginationBar } from "@/components/admin/PaginationBar";
import { PhoneInput } from "@/components/admin/PhoneInput";
import { validatePhone } from "@/lib/contactValidation";

const TAB_ITEMS = [
  { value: "directory", label: "Workers & Payroll" },
  { value: "attendance", label: "Attendance Calendar" },
  { value: "transactions", label: "Advances & Payouts" },
  { value: "teams", label: "Hired Teams" },
] as const;

type WorkerTab = (typeof TAB_ITEMS)[number]["value"];

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const PRICING_LABELS: Record<TeamPricingMode, string> = {
  fixed: "Fixed Contract",
  per_sqft: "Per Sq.Ft",
  per_kg: "Per Kg",
  per_day: "Per Day",
  members_x_days: "Members × Days",
};

function shiftMonth(ym: string, delta: number): string {
  const [y, m] = ym.split("-").map(Number);
  const d = new Date(y, m - 1 + delta, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

function buildCalendarCells(ym: string): Array<string | null> {
  const [y, m] = ym.split("-").map(Number);
  const first = new Date(y, m - 1, 1);
  const daysInMonth = new Date(y, m, 0).getDate();
  // Convert JS Sun=0..Sat=6 to Mon=0..Sun=6
  const leadBlanks = (first.getDay() + 6) % 7;
  const cells: Array<string | null> = [];
  for (let i = 0; i < leadBlanks; i++) cells.push(null);
  for (let day = 1; day <= daysInMonth; day++) {
    cells.push(`${ym}-${String(day).padStart(2, "0")}`);
  }
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
}

function formatMonthLong(ym: string): string {
  const [y, m] = ym.split("-").map(Number);
  const d = new Date(y, m - 1, 1);
  if (Number.isNaN(d.getTime())) return ym;
  return d.toLocaleDateString("en-IN", { month: "long", year: "numeric" });
}

function formatReadableDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  const date = new Date(y, m - 1, d);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

const WorkersPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = (searchParams.get("tab") as WorkerTab) || "directory";
  const [tab, setTab] = useState<WorkerTab>(
    TAB_ITEMS.some((t) => t.value === initialTab) ? initialTab : "directory"
  );

  const [month, setMonth] = useState(currentMonthISO());
  const [attDate, setAttDate] = useState(todayISO());
  const [workers, setWorkers] = useState<WorkerRecord[]>([]);
  const [attRows, setAttRows] = useState<AttendanceRow[]>([]);
  const [calData, setCalData] = useState<Record<string, AttendanceCalendarDay>>({});
  const [txRows, setTxRows] = useState<WorkerTransaction[]>([]);
  const [txPage, setTxPage] = useState(1);
  const [txPageSize, setTxPageSize] = useState(10);

  // Hired Teams state
  const [teams, setTeams] = useState<TeamRecord[]>([]);
  const [activeTeam, setActiveTeam] = useState<{
    team: TeamRecord;
    jobs: TeamJobRecord[];
    payments: TeamPaymentRecord[];
  } | null>(null);
  const [teamModalOpen, setTeamModalOpen] = useState(false);
  const [teamForm, setTeamForm] = useState<Partial<TeamRecord>>({
    team_name: "",
    leader_name: "",
    phone: "",
    work_specialty: "Shed Erection",
    default_rate: 0,
    rate_unit: "fixed",
    status: "active",
    notes: "",
  });
  const [jobModalOpen, setJobModalOpen] = useState(false);
  const [jobForm, setJobForm] = useState({
    site_name: "",
    work_date: todayISO(),
    pricing_mode: "fixed" as TeamPricingMode,
    qty: "1",
    members: "4",
    rate: "",
    status: "active" as "active" | "completed",
    notes: "",
  });
  const [teamPayModalOpen, setTeamPayModalOpen] = useState(false);
  const [teamPayForm, setTeamPayForm] = useState({
    tx_type: "advance" as "advance" | "payout",
    amount: "",
    payment_date: todayISO(),
    payment_mode: "bank" as "cash" | "upi" | "bank",
    notes: "",
  });

  const [loading, setLoading] = useState(true);
  const [attLoading, setAttLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  // Worker add/edit modal (default MONTHLY pay)
  const [editOpen, setEditOpen] = useState(false);
  const [form, setForm] = useState<Partial<WorkerRecord>>({
    name: "",
    phone: "",
    role_skill: "Welder",
    wage_type: "monthly",
    wage_rate: 18000,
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

  const [deleteWorkerTarget, setDeleteWorkerTarget] =
    useState<WorkerRecord | null>(null);
  const [deleteTeamTarget, setDeleteTeamTarget] = useState<TeamRecord | null>(
    null
  );
  const [editingTxId, setEditingTxId] = useState<number | null>(null);
  const [deleteTxTarget, setDeleteTxTarget] =
    useState<WorkerTransaction | null>(null);
  const [editingJobId, setEditingJobId] = useState<number | null>(null);
  const [deleteJobTarget, setDeleteJobTarget] =
    useState<TeamJobRecord | null>(null);
  const [editingTeamPayId, setEditingTeamPayId] = useState<number | null>(null);
  const [deleteTeamPayTarget, setDeleteTeamPayTarget] =
    useState<TeamPaymentRecord | null>(null);
  const [deleting, setDeleting] = useState(false);

  const tabBodyRef = useRef<HTMLDivElement>(null);
  const dayPanelRef = useRef<HTMLDivElement>(null);

  // Keep tab synced with sidebar dropdown URL (?tab=...)
  useEffect(() => {
    const param = (searchParams.get("tab") as WorkerTab) || "directory";
    if (TAB_ITEMS.some((t) => t.value === param) && param !== tab) {
      setTab(param);
      if (param !== "teams") setActiveTeam(null);
    }
  }, [searchParams, tab]);

  // GSAP tab transition
  useEffect(() => {
    const el = tabBodyRef.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        { opacity: 0, y: 10 },
        { opacity: 1, y: 0, duration: 0.25, ease: "power2.out", clearProps: "transform" }
      );
    }, el);
    return () => ctx.revert();
  }, [tab, activeTeam?.team.id]);

  // GSAP date sheet transition on calendar click
  useEffect(() => {
    const el = dayPanelRef.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        { opacity: 0.35, y: 6 },
        { opacity: 1, y: 0, duration: 0.2, ease: "power2.out", clearProps: "transform" }
      );
    }, el);
    return () => ctx.revert();
  }, [attDate]);

  const selectTab = (next: WorkerTab) => {
    setTab(next);
    if (next !== "teams") setActiveTeam(null);
    const sp = new URLSearchParams(searchParams);
    if (next === "directory") sp.delete("tab");
    else sp.set("tab", next);
    setSearchParams(sp, { replace: true });
  };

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

  const loadCalendarMonth = async (m = month) => {
    try {
      const res = await workersApi.attendanceMonth(m);
      const map: Record<string, AttendanceCalendarDay> = {};
      for (const row of res.data || []) {
        map[row.work_date] = row;
      }
      setCalData(map);
    } catch {
      // Calendar dots stay empty if API unavailable
    }
  };

  const loadAttendanceForDate = async (d = attDate) => {
    setAttLoading(true);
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
      setAttLoading(false);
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
        title: "Failed to load advances & payouts",
        description: (err as Error).message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const loadTeams = async () => {
    setLoading(true);
    try {
      const res = await workersApi.teams();
      setTeams(res.data || []);
    } catch (err) {
      toast({
        title: "Failed to load hired teams",
        description: (err as Error).message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const openTeamDetail = async (id: number) => {
    setLoading(true);
    try {
      const res = await workersApi.teamDetail(id);
      setActiveTeam({
        team: res.team,
        jobs: res.jobs || [],
        payments: res.payments || [],
      });
    } catch (err) {
      toast({
        title: "Could not load team details",
        description: (err as Error).message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (tab === "directory") loadDirectory(month);
    if (tab === "attendance") {
      loadCalendarMonth(month);
      loadAttendanceForDate(attDate);
    }
    if (tab === "transactions") {
      loadTransactions();
      if (workers.length === 0) workersApi.list(month).then((r) => setWorkers(r.data || [])).catch(() => {});
    }
    if (tab === "teams") loadTeams();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab, month]);

  useEffect(() => {
    if (tab === "attendance") {
      loadAttendanceForDate(attDate);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [attDate]);

  // Derived Payroll KPIs
  const activeMonthlyCount = workers.filter(
    (w) => w.status === "active" && w.wage_type === "monthly"
  ).length;
  const activeDailyCount = workers.filter(
    (w) => w.status === "active" && w.wage_type === "daily"
  ).length;
  const totalEarned = workers.reduce(
    (s, w) => s + Number(w.month_earned || 0),
    0
  );
  const totalAdvances = workers.reduce(
    (s, w) => s + Number(w.month_advances || 0),
    0
  );
  const totalNetDue = workers.reduce(
    (s, w) => s + Number(w.month_net_due || 0),
    0
  );

  // Derived Teams KPIs
  const totalTeamsWork = teams.reduce(
    (s, t) => s + Number(t.total_work || 0),
    0
  );
  const totalTeamsPaid = teams.reduce(
    (s, t) => s + Number(t.total_paid || 0),
    0
  );
  const totalTeamsDue = teams.reduce(
    (s, t) => s + Number(t.balance_due || 0),
    0
  );

  const calendarCells = useMemo(() => buildCalendarCells(month), [month]);
  const pagedTx = txRows.slice(
    (txPage - 1) * txPageSize,
    txPage * txPageSize
  );

  const previewJobTotal = useMemo(() => {
    const qty = Math.max(0, Number(jobForm.qty) || 0);
    const members = Math.max(1, Number(jobForm.members) || 1);
    const rate = Math.max(0, Number(jobForm.rate) || 0);
    if (jobForm.pricing_mode === "fixed") return rate;
    if (jobForm.pricing_mode === "members_x_days") return qty * members * rate;
    return qty * rate;
  }, [jobForm]);

  const handleSaveWorker = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name?.trim()) return;
    const phoneErr = validatePhone(form.phone, false);
    if (phoneErr) {
      toast({
        title: "Invalid phone number",
        description: phoneErr,
        variant: "destructive",
      });
      return;
    }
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
      toast({ title: `Attendance saved for ${formatReadableDate(attDate)}` });
      await loadCalendarMonth(month);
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
      const payload = {
        worker_id: Number(txForm.worker_id),
        tx_type: txForm.tx_type,
        amount: Number(txForm.amount),
        tx_date: txForm.tx_date,
        payment_mode: txForm.payment_mode,
        notes: txForm.notes,
      };
      if (editingTxId) {
        await workersApi.updateTransaction(editingTxId, payload);
        toast({ title: "Entry updated — salary totals refreshed" });
      } else {
        await workersApi.addTransaction(payload);
        toast({
          title:
            txForm.tx_type === "advance"
              ? "Advance recorded — auto-deducted from salary"
              : "Entry recorded",
        });
      }
      setTxOpen(false);
      setEditingTxId(null);
      setTxForm({
        worker_id: "",
        tx_type: "advance",
        amount: "",
        tx_date: todayISO(),
        payment_mode: "cash",
        notes: "",
      });
      await Promise.all([
        tab === "directory" ? loadDirectory(month) : Promise.resolve(),
        tab === "transactions" ? loadTransactions() : Promise.resolve(),
      ]);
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

  const handleSaveTeam = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!teamForm.team_name?.trim()) return;
    const phoneErr = validatePhone(teamForm.phone, false);
    if (phoneErr) {
      toast({
        title: "Invalid phone number",
        description: phoneErr,
        variant: "destructive",
      });
      return;
    }
    setSaving(true);
    try {
      await workersApi.saveTeam(teamForm, teamForm.id);
      toast({ title: teamForm.id ? "Team updated" : "Hired team added" });
      setTeamModalOpen(false);
      await loadTeams();
    } catch (err) {
      toast({
        title: "Could not save team",
        description: (err as Error).message,
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleAddTeamJob = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeTeam || !jobForm.site_name.trim()) return;
    setSaving(true);
    try {
      const payload = {
        site_name: jobForm.site_name.trim(),
        work_date: jobForm.work_date,
        pricing_mode: jobForm.pricing_mode,
        qty: Number(jobForm.qty) || 1,
        members: Number(jobForm.members) || 1,
        rate: Number(jobForm.rate) || 0,
        status: jobForm.status,
        notes: jobForm.notes.trim(),
      };
      if (editingJobId) {
        const res = await workersApi.updateTeamJob(editingJobId, payload);
        toast({
          title: "Work order updated",
          description: `Total agreed: ${formatINR(res.total_amount)}`,
        });
      } else {
        const res = await workersApi.addTeamJob({
          team_id: activeTeam.team.id,
          ...payload,
        });
        toast({
          title: "Work assigned",
          description: `Total agreed: ${formatINR(res.total_amount)}`,
        });
      }
      setJobModalOpen(false);
      setEditingJobId(null);
      setJobForm({
        site_name: "",
        work_date: todayISO(),
        pricing_mode: "fixed",
        qty: "1",
        members: "4",
        rate: "",
        status: "active",
        notes: "",
      });
      await openTeamDetail(activeTeam.team.id);
    } catch (err) {
      toast({
        title: "Could not save work order",
        description: (err as Error).message,
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleAddTeamPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeTeam || !Number(teamPayForm.amount)) return;
    setSaving(true);
    try {
      const payload = {
        tx_type: teamPayForm.tx_type,
        amount: Number(teamPayForm.amount),
        payment_date: teamPayForm.payment_date,
        payment_mode: teamPayForm.payment_mode,
        notes: teamPayForm.notes.trim(),
      };
      if (editingTeamPayId) {
        await workersApi.updateTeamPayment(editingTeamPayId, payload);
        toast({ title: "Team payment updated" });
      } else {
        await workersApi.addTeamPayment({
          team_id: activeTeam.team.id,
          ...payload,
        });
        toast({
          title:
            teamPayForm.tx_type === "advance"
              ? "Team advance recorded"
              : "Team payment recorded",
        });
      }
      setTeamPayModalOpen(false);
      setEditingTeamPayId(null);
      setTeamPayForm({
        tx_type: "advance",
        amount: "",
        payment_date: todayISO(),
        payment_mode: "bank",
        notes: "",
      });
      await openTeamDetail(activeTeam.team.id);
    } catch (err) {
      toast({
        title: "Could not record payment",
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
        title="Workshop & Workforce"
        description="Manage monthly & daily workers, auto-deduct advances from salary, track attendance on a calendar, and manage hired contractor teams."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            {tab === "teams" ? (
              <Button
                size="sm"
                onClick={() => {
                  setTeamForm({
                    team_name: "",
                    leader_name: "",
                    phone: "",
                    work_specialty: "Shed Erection",
                    default_rate: 0,
                    rate_unit: "fixed",
                    status: "active",
                    notes: "",
                  });
                  setTeamModalOpen(true);
                }}
              >
                <Plus className="w-4 h-4" /> Add Hired Team
              </Button>
            ) : (
              <>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setTxForm({
                      worker_id: "",
                      tx_type: "advance",
                      amount: "",
                      tx_date: todayISO(),
                      payment_mode: "cash",
                      notes: "",
                    });
                    setTxOpen(true);
                  }}
                >
                  <Wallet className="w-4 h-4 text-[#1558B0]" /> Give Advance / Pay
                </Button>
                <Button
                  size="sm"
                  onClick={() => {
                    setForm({
                      name: "",
                      phone: "",
                      role_skill: "Welder",
                      wage_type: "monthly",
                      wage_rate: 18000,
                      status: "active",
                      notes: "",
                    });
                    setEditOpen(true);
                  }}
                >
                  <Plus className="w-4 h-4" /> Add Worker
                </Button>
              </>
            )}
          </div>
        }
      />

      {/* Tabs & Month Switcher */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <SegmentedTabs
          items={TAB_ITEMS}
          value={tab}
          onChange={(v) => selectTab(v as WorkerTab)}
        />

        {(tab === "directory" || tab === "attendance") && (
          <div className="inline-flex items-center gap-1.5 bg-white border border-[#DDE5F0] rounded-xl px-1.5 py-1 self-start lg:self-auto">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Previous month"
              className="h-7 w-7 rounded-lg"
              onClick={() => {
                const next = shiftMonth(month, -1);
                setMonth(next);
                if (tab === "attendance") setAttDate(`${next}-01`);
              }}
            >
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <Input
              type="month"
              value={month}
              onChange={(e) => {
                const v = e.target.value;
                if (!v) return;
                setMonth(v);
                if (tab === "attendance") setAttDate(`${v}-01`);
              }}
              className="w-[152px] h-7 border-0 shadow-none text-xs font-semibold text-center px-1 focus-visible:ring-0"
            />
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Next month"
              className="h-7 w-7 rounded-lg"
              onClick={() => {
                const next = shiftMonth(month, 1);
                setMonth(next);
                if (tab === "attendance") setAttDate(`${next}-01`);
              }}
            >
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        )}
      </div>

      {/* Animated Tab Content */}
      <div ref={tabBodyRef} className="space-y-5">
        {/* ================= TAB 1: WORKERS & PAYROLL ================= */}
        {tab === "directory" && (
          <>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <StatCard
                label="Active Workers"
                value={String(activeMonthlyCount + activeDailyCount)}
                subtitle={`${activeMonthlyCount} Monthly · ${activeDailyCount} Daily`}
                icon={HardHat}
                accent="navy"
              />
              <StatCard
                label={`Gross Earned (${month})`}
                value={formatINR(totalEarned)}
                subtitle="Includes attendance + OT + bonus"
                icon={CalendarDays}
                accent="slate"
              />
              <StatCard
                label="Advances (Upad) Cut"
                value={formatINR(totalAdvances)}
                subtitle="Auto-deducted from salary"
                icon={Wallet}
                accent="orange"
                valueClassName="text-[#C2410C]"
              />
              <StatCard
                label="Net Salary Payable"
                value={formatINR(totalNetDue)}
                subtitle="After advance & payouts"
                icon={IndianRupee}
                accent="emerald"
                valueClassName="text-[#1558B0]"
              />
            </div>

            <Card className="overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-[13px]">
                  <thead className="bg-[#F4F7FC] border-b border-[#DDE5F0] text-[11px] uppercase tracking-[0.04em] text-slate-500">
                    <tr>
                      <th className="text-left py-2.5 px-4 font-semibold">Worker</th>
                      <th className="text-left py-2.5 px-4 font-semibold">Pay Type</th>
                      <th className="text-right py-2.5 px-4 font-semibold">Rate</th>
                      <th className="text-center py-2.5 px-4 font-semibold">Days / OT</th>
                      <th className="text-right py-2.5 px-4 font-semibold">Earned</th>
                      <th className="text-right py-2.5 px-4 font-semibold">Advance Cut</th>
                      <th className="text-right py-2.5 px-4 font-semibold">Paid</th>
                      <th className="text-right py-2.5 px-4 font-semibold">Net Payable</th>
                      <th className="text-right py-2.5 px-4 font-semibold">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EEF2F7]">
                    {loading ? (
                      <TableRowsSkeleton rows={5} cols={9} />
                    ) : workers.length === 0 ? (
                      <tr>
                        <td colSpan={9}>
                          <EmptyState
                            icon={HardHat}
                            title="No workers added yet"
                            description="Add monthly salaried staff or daily wage workers to track attendance, advances, and net salary."
                            action={
                              <Button
                                size="sm"
                                onClick={() => {
                                  setForm({
                                    name: "",
                                    phone: "",
                                    role_skill: "Welder",
                                    wage_type: "monthly",
                                    wage_rate: 18000,
                                    status: "active",
                                    notes: "",
                                  });
                                  setEditOpen(true);
                                }}
                              >
                                <Plus className="w-4 h-4" /> Add Worker
                              </Button>
                            }
                          />
                        </td>
                      </tr>
                    ) : (
                      workers.map((w) => {
                        const netDue = Number(w.month_net_due || 0);
                        return (
                          <tr
                            key={w.id}
                            className="hover:bg-[#F8FAFD] transition-colors"
                          >
                            <td className="py-3 px-4">
                              <p className="font-semibold text-[#0F172A]">
                                {w.name}
                              </p>
                              <p className="text-[11px] text-slate-500">
                                {w.role_skill}
                                {w.phone ? ` · ${w.phone}` : ""}
                              </p>
                            </td>
                            <td className="py-3 px-4 whitespace-nowrap">
                              <span
                                className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold border ${
                                  w.wage_type === "monthly"
                                    ? "bg-[#EAF2FD] text-[#1558B0] border-[#BFDBFE]"
                                    : "bg-amber-50 text-amber-800 border-amber-200"
                                }`}
                              >
                                {w.wage_type === "monthly" ? "Monthly" : "Daily"}
                              </span>
                            </td>
                            <td className="py-3 px-4 text-right whitespace-nowrap text-xs tabular-nums text-slate-600">
                              {formatINR(w.wage_rate)}/
                              {w.wage_type === "monthly" ? "mo" : "day"}
                            </td>
                            <td className="py-3 px-4 text-center text-xs whitespace-nowrap tabular-nums">
                              {w.month_days_worked || 0}d
                              {Number(w.month_ot_hours) > 0
                                ? ` + ${w.month_ot_hours}h`
                                : ""}
                            </td>
                            <td className="py-3 px-4 text-right whitespace-nowrap font-medium tabular-nums">
                              {formatINR(w.month_earned)}
                            </td>
                            <td className="py-3 px-4 text-right whitespace-nowrap text-xs font-semibold text-[#C2410C] tabular-nums">
                              {Number(w.month_advances || 0) > 0
                                ? `-${formatINR(w.month_advances)}`
                                : "—"}
                            </td>
                            <td className="py-3 px-4 text-right whitespace-nowrap text-xs text-emerald-700 tabular-nums">
                              {Number(w.month_payouts || 0) > 0
                                ? formatINR(w.month_payouts)
                                : "—"}
                            </td>
                            <td className="py-3 px-4 text-right whitespace-nowrap font-bold text-[#1558B0] tabular-nums">
                              {formatINR(netDue)}
                            </td>
                            <td className="py-3 px-4">
                              <div className="flex items-center justify-end gap-1">
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="h-7 text-[11px] px-2 rounded-lg"
                                  onClick={() => {
                                    setTxForm({
                                      worker_id: String(w.id),
                                      tx_type: "advance",
                                      amount: "",
                                      tx_date: todayISO(),
                                      payment_mode: "cash",
                                      notes: "Monthly advance (upad)",
                                    });
                                    setTxOpen(true);
                                  }}
                                >
                                  + Advance
                                </Button>
                                {netDue > 0 && (
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    className="h-7 text-[11px] px-2 rounded-lg hover:bg-emerald-50 hover:text-emerald-700 hover:border-emerald-300"
                                    onClick={() => {
                                      setTxForm({
                                        worker_id: String(w.id),
                                        tx_type: "payout",
                                        amount: netDue.toFixed(2),
                                        tx_date: todayISO(),
                                        payment_mode: "cash",
                                        notes: `Salary settlement (${month})`,
                                      });
                                      setTxOpen(true);
                                    }}
                                  >
                                    Settle
                                  </Button>
                                )}
                                <Button
                                  size="icon"
                                  variant="ghost"
                                  aria-label={`Edit ${w.name}`}
                                  title="Edit"
                                  className="h-7 w-7 rounded-lg text-slate-500"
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
                                  title="Delete"
                                  className="h-7 w-7 rounded-lg text-slate-400 hover:bg-red-50 hover:text-[#DC2626]"
                                  onClick={() => setDeleteWorkerTarget(w)}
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
          </>
        )}

        {/* ================= TAB 2: INTERACTIVE CALENDAR ATTENDANCE ================= */}
        {tab === "attendance" && (
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
            {/* Monthly Calendar Grid */}
            <Card className="xl:col-span-5 p-4 sm:p-5">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="font-display text-base font-bold text-[#0F172A]">
                    {formatMonthLong(month)}
                  </h3>
                  <p className="text-xs text-slate-500">
                    Click any date to view or mark attendance
                  </p>
                </div>
                <div className="flex items-center gap-2 text-[10px] font-semibold">
                  <span className="inline-flex items-center gap-1 text-emerald-700">
                    <span className="w-2 h-2 rounded-full bg-emerald-500" /> P
                  </span>
                  <span className="inline-flex items-center gap-1 text-amber-700">
                    <span className="w-2 h-2 rounded-full bg-amber-400" /> H
                  </span>
                  <span className="inline-flex items-center gap-1 text-red-600">
                    <span className="w-2 h-2 rounded-full bg-red-500" /> A
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-7 gap-1 mb-1">
                {WEEKDAYS.map((day) => (
                  <div
                    key={day}
                    className="text-center text-[10.5px] font-bold uppercase tracking-wide text-slate-400 py-1.5"
                  >
                    {day}
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-7 gap-1.5">
                {calendarCells.map((iso, i) => {
                  if (!iso) {
                    return <div key={`blank-${i}`} className="h-[58px]" />;
                  }
                  const info = calData[iso];
                  const isSelected = iso === attDate;
                  const isToday = iso === todayISO();
                  const dayNum = Number(iso.slice(8, 10));
                  return (
                    <button
                      key={iso}
                      type="button"
                      onClick={() => setAttDate(iso)}
                      className={`h-[58px] rounded-xl border p-1.5 flex flex-col justify-between items-start transition-all duration-150 ${
                        isSelected
                          ? "bg-[#1558B0] border-[#1558B0] text-white shadow-sm ring-2 ring-[#1558B0]/25"
                          : isToday
                          ? "bg-[#EAF2FD] border-[#93C5FD] text-[#1558B0] hover:border-[#1558B0]"
                          : "bg-white border-[#E5ECF5] text-[#0F172A] hover:bg-[#F4F7FC] hover:border-[#CBD5E1]"
                      }`}
                    >
                      <span className="text-xs font-bold leading-none tabular-nums">
                        {dayNum}
                      </span>
                      {info && Number(info.total_marked) > 0 ? (
                        <div className="flex flex-wrap gap-0.5 leading-none">
                          {Number(info.present_count) > 0 && (
                            <span
                              className={`text-[9px] font-bold px-1 py-0.5 rounded ${
                                isSelected
                                  ? "bg-white/25 text-white"
                                  : "bg-emerald-50 text-emerald-700"
                              }`}
                            >
                              {info.present_count}P
                            </span>
                          )}
                          {Number(info.half_day_count) > 0 && (
                            <span
                              className={`text-[9px] font-bold px-1 py-0.5 rounded ${
                                isSelected
                                  ? "bg-white/25 text-white"
                                  : "bg-amber-50 text-amber-700"
                              }`}
                            >
                              {info.half_day_count}H
                            </span>
                          )}
                          {Number(info.absent_count) > 0 && (
                            <span
                              className={`text-[9px] font-bold px-1 py-0.5 rounded ${
                                isSelected
                                  ? "bg-white/25 text-white"
                                  : "bg-red-50 text-red-700"
                              }`}
                            >
                              {info.absent_count}A
                            </span>
                          )}
                        </div>
                      ) : (
                        <span
                          className={`text-[9px] ${
                            isSelected ? "text-white/70" : "text-slate-300"
                          }`}
                        >
                          —
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </Card>

            {/* Selected Date Attendance Sheet */}
            <Card ref={dayPanelRef} className="xl:col-span-7 overflow-hidden">
              <div className="p-4 border-b border-[#E5ECF5] flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="font-display text-base font-bold text-[#0F172A]">
                    {formatReadableDate(attDate)}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {calData[attDate]
                      ? `${calData[attDate].present_count} Present · ${calData[attDate].half_day_count} Half · ${calData[attDate].absent_count} Absent`
                      : "Not saved yet — defaults to Present until saved"}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      setAttRows((prev) =>
                        prev.map((x) => ({ ...x, status: "present" }))
                      )
                    }
                  >
                    Mark All P
                  </Button>
                  <Button
                    size="sm"
                    onClick={handleSaveAttendance}
                    disabled={saving || attRows.length === 0}
                  >
                    {saving ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Save className="w-4 h-4" />
                    )}
                    {saving ? "Saving..." : "Save Day"}
                  </Button>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-[13px]">
                  <thead className="bg-[#F4F7FC] border-b border-[#DDE5F0] text-[11px] uppercase tracking-[0.04em] text-slate-500">
                    <tr>
                      <th className="text-left py-2.5 px-4 font-semibold">Worker</th>
                      <th className="text-center py-2.5 px-3 font-semibold">Status</th>
                      <th className="text-center py-2.5 px-3 font-semibold">OT Hrs</th>
                      <th className="text-left py-2.5 px-4 font-semibold">Site Note</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EEF2F7]">
                    {attLoading ? (
                      <TableRowsSkeleton rows={4} cols={4} />
                    ) : attRows.length === 0 ? (
                      <tr>
                        <td colSpan={4}>
                          <EmptyState
                            icon={HardHat}
                            title="No active workers"
                            description="Add monthly or daily workers to mark attendance."
                          />
                        </td>
                      </tr>
                    ) : (
                      attRows.map((row, idx) => (
                        <tr key={row.worker_id}>
                          <td className="py-2.5 px-4">
                            <p className="font-semibold text-[#0F172A]">
                              {row.name}
                            </p>
                            <p className="text-[11px] text-slate-500">
                              {row.role_skill} ·{" "}
                              {row.wage_type === "monthly" ? "Monthly" : "Daily"}
                            </p>
                          </td>
                          <td className="py-2.5 px-3">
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
                                  className={`w-8 h-8 rounded-lg text-xs font-bold border transition-all ${
                                    row.status === val
                                      ? `${activeCls} border-transparent shadow-sm`
                                      : "bg-white text-slate-600 border-[#DDE5F0] hover:bg-[#F4F7FC]"
                                  }`}
                                >
                                  {short}
                                </button>
                              ))}
                            </div>
                          </td>
                          <td className="py-2.5 px-3 text-center">
                            <Input
                              type="number"
                              step="0.5"
                              min="0"
                              className="w-16 mx-auto h-8 text-center text-xs tabular-nums"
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
                              placeholder="Site / work note"
                              className="h-8 text-xs"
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
          </div>
        )}

        {/* ================= TAB 3: ADVANCES & PAYOUTS LEDGER ================= */}
        {tab === "transactions" && (
          <Card className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-[13px]">
                <thead className="bg-[#F4F7FC] border-b border-[#DDE5F0] text-[11px] uppercase tracking-[0.04em] text-slate-500">
                  <tr>
                    <th className="text-left py-3 px-4 font-semibold">Date</th>
                    <th className="text-left py-3 px-4 font-semibold">Worker</th>
                    <th className="text-left py-3 px-4 font-semibold">Type</th>
                    <th className="text-left py-3 px-4 font-semibold">Mode</th>
                    <th className="text-left py-3 px-4 font-semibold">Notes</th>
                    <th className="text-right py-3 px-4 font-semibold">Amount</th>
                    <th className="text-right py-3 px-4 font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EEF2F7]">
                  {loading ? (
                    <TableRowsSkeleton rows={5} cols={7} />
                  ) : txRows.length === 0 ? (
                    <tr>
                      <td colSpan={7}>
                        <EmptyState
                          icon={Wallet}
                          title="No advances or payouts recorded"
                          description="Record worker advances (upad), salary payouts, bonuses, or deductions here."
                        />
                      </td>
                    </tr>
                  ) : (
                    pagedTx.map((tx) => (
                      <tr key={tx.id} className="hover:bg-[#F8FAFD]">
                        <td className="py-2.5 px-4 text-xs text-slate-500 tabular-nums whitespace-nowrap">
                          {tx.tx_date}
                        </td>
                        <td className="py-2.5 px-4 font-semibold text-[#0F172A]">
                          {tx.worker_name}
                        </td>
                        <td className="py-2.5 px-4">
                          <StatusBadge status={tx.tx_type} />
                        </td>
                        <td className="py-2.5 px-4 uppercase text-xs text-slate-500">
                          {tx.payment_mode}
                        </td>
                        <td className="py-2.5 px-4 text-xs text-slate-600">
                          {tx.notes || "—"}
                        </td>
                        <td className="py-2.5 px-4 text-right font-bold tabular-nums">
                          {formatINR(tx.amount)}
                        </td>
                        <td className="py-2.5 px-4 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1">
                            <Button
                              size="icon"
                              variant="ghost"
                              title="Edit entry"
                              aria-label={`Edit ${tx.tx_type} for ${tx.worker_name}`}
                              className="h-7 w-7 text-slate-500 hover:bg-[#EAF2FD] hover:text-[#1558B0]"
                              onClick={() => {
                                setEditingTxId(tx.id);
                                setTxForm({
                                  worker_id: String(tx.worker_id),
                                  tx_type: tx.tx_type,
                                  amount: String(tx.amount),
                                  tx_date: tx.tx_date,
                                  payment_mode: tx.payment_mode,
                                  notes: tx.notes || "",
                                });
                                setTxOpen(true);
                              }}
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </Button>
                            <Button
                              size="icon"
                              variant="ghost"
                              title="Delete entry"
                              aria-label={`Delete ${tx.tx_type} for ${tx.worker_name}`}
                              className="h-7 w-7 text-slate-400 hover:bg-red-50 hover:text-[#DC2626]"
                              onClick={() => setDeleteTxTarget(tx)}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
            <PaginationBar
              page={txPage}
              pageSize={txPageSize}
              totalItems={txRows.length}
              onPageChange={setTxPage}
              onPageSizeChange={setTxPageSize}
            />
          </Card>
        )}

        {/* ================= TAB 4: HIRED TEAMS & CONTRACTORS ================= */}
        {tab === "teams" && !activeTeam && (
          <>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <StatCard
                label="Hired Teams"
                value={String(teams.length)}
                subtitle="External erection & labour gangs"
                icon={UsersRound}
                accent="navy"
              />
              <StatCard
                label="Total Work Agreed"
                value={formatINR(totalTeamsWork)}
                subtitle="Across all assigned jobs"
                icon={HardHat}
                accent="slate"
              />
              <StatCard
                label="Total Paid"
                value={formatINR(totalTeamsPaid)}
                subtitle="Advances & settlements"
                icon={IndianRupee}
                accent="emerald"
              />
              <StatCard
                label="Balance Due"
                value={formatINR(totalTeamsDue)}
                subtitle="Remaining payable to teams"
                icon={Wallet}
                accent={totalTeamsDue > 0 ? "orange" : "emerald"}
                valueClassName={
                  totalTeamsDue > 0 ? "text-[#C2410C]" : "text-emerald-700"
                }
              />
            </div>

            <Card className="overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-[13px]">
                  <thead className="bg-[#F4F7FC] border-b border-[#DDE5F0] text-[11px] uppercase tracking-[0.04em] text-slate-500">
                    <tr>
                      <th className="text-left py-3 px-4 font-semibold">Team / Contractor</th>
                      <th className="text-left py-3 px-4 font-semibold">Specialty</th>
                      <th className="text-right py-3 px-4 font-semibold">Work Agreed</th>
                      <th className="text-right py-3 px-4 font-semibold">Paid</th>
                      <th className="text-right py-3 px-4 font-semibold">Balance Due</th>
                      <th className="text-right py-3 px-4 font-semibold">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EEF2F7]">
                    {loading ? (
                      <TableRowsSkeleton rows={4} cols={6} />
                    ) : teams.length === 0 ? (
                      <tr>
                        <td colSpan={6}>
                          <EmptyState
                            icon={UsersRound}
                            title="No hired teams yet"
                            description="Add external erection, roofing, welding, or painting teams and track per-job agreed amounts and payments."
                            action={
                              <Button
                                size="sm"
                                onClick={() => setTeamModalOpen(true)}
                              >
                                <Plus className="w-4 h-4" /> Add Hired Team
                              </Button>
                            }
                          />
                        </td>
                      </tr>
                    ) : (
                      teams.map((t) => (
                        <tr key={t.id} className="hover:bg-[#F8FAFD]">
                          <td className="py-3 px-4">
                            <p className="font-semibold text-[#0F172A]">
                              {t.team_name}
                            </p>
                            <p className="text-xs text-slate-500 flex items-center gap-2">
                              {t.leader_name || "—"}
                              {t.phone && (
                                <span className="inline-flex items-center gap-0.5">
                                  <Phone className="w-3 h-3" /> {t.phone}
                                </span>
                              )}
                            </p>
                          </td>
                          <td className="py-3 px-4 text-xs text-slate-600">
                            {t.work_specialty}
                            <div className="text-[11px] text-slate-400">
                              {t.jobs_count || 0} job(s)
                            </div>
                          </td>
                          <td className="py-3 px-4 text-right font-medium tabular-nums">
                            {formatINR(t.total_work)}
                          </td>
                          <td className="py-3 px-4 text-right text-emerald-700 font-medium tabular-nums">
                            {formatINR(t.total_paid)}
                          </td>
                          <td className="py-3 px-4 text-right font-bold tabular-nums text-[#C2410C]">
                            {formatINR(t.balance_due)}
                          </td>
                          <td className="py-3 px-4">
                            <div className="flex items-center justify-end gap-1">
                              <Button
                                size="sm"
                                variant="outline"
                                className="h-8 text-xs rounded-lg"
                                onClick={() => openTeamDetail(t.id)}
                              >
                                Work &amp; Pay
                              </Button>
                              <Button
                                size="icon"
                                variant="ghost"
                                aria-label={`Edit ${t.team_name}`}
                                className="h-8 w-8 rounded-lg"
                                onClick={() => {
                                  setTeamForm({ ...t });
                                  setTeamModalOpen(true);
                                }}
                              >
                                <Pencil className="w-3.5 h-3.5" />
                              </Button>
                              <Button
                                size="icon"
                                variant="ghost"
                                aria-label={`Delete ${t.team_name}`}
                                className="h-8 w-8 rounded-lg text-slate-400 hover:bg-red-50 hover:text-[#DC2626]"
                                onClick={() => setDeleteTeamTarget(t)}
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </Button>
                            </div>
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

        {/* ================= HIRED TEAM DETAIL VIEW ================= */}
        {tab === "teams" && activeTeam && (() => {
          const tWork = activeTeam.jobs.reduce(
            (s, j) => s + Number(j.total_amount || 0),
            0
          );
          const tPaid = activeTeam.payments.reduce(
            (s, p) => s + Number(p.amount || 0),
            0
          );
          const tDue = tWork - tPaid;
          return (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setActiveTeam(null);
                      loadTeams();
                    }}
                  >
                    <ArrowLeft className="w-4 h-4" /> All Teams
                  </Button>
                  <div>
                    <h3 className="font-display text-lg font-bold text-[#0F172A]">
                      {activeTeam.team.team_name}
                    </h3>
                    <p className="text-xs text-slate-500">
                      {activeTeam.team.work_specialty}
                      {activeTeam.team.leader_name
                        ? ` · Lead: ${activeTeam.team.leader_name}`
                        : ""}
                      {activeTeam.team.phone ? ` · ${activeTeam.team.phone}` : ""}
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setTeamPayForm({
                        tx_type: "advance",
                        amount: "",
                        payment_date: todayISO(),
                        payment_mode: "bank",
                        notes: "",
                      });
                      setTeamPayModalOpen(true);
                    }}
                  >
                    <Wallet className="w-4 h-4 text-[#1558B0]" /> Record Advance / Pay
                  </Button>
                  <Button size="sm" onClick={() => setJobModalOpen(true)}>
                    <Plus className="w-4 h-4" /> Assign Work
                  </Button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <StatCard
                  label="Total Work Agreed"
                  value={formatINR(tWork)}
                  accent="navy"
                />
                <StatCard
                  label="Total Paid"
                  value={formatINR(tPaid)}
                  accent="emerald"
                  valueClassName="text-emerald-700"
                />
                <StatCard
                  label="Balance Remaining"
                  value={formatINR(tDue)}
                  accent={tDue > 0 ? "orange" : "emerald"}
                  valueClassName={tDue > 0 ? "text-[#C2410C]" : "text-emerald-700"}
                />
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                {/* Assigned Work Orders */}
                <Card className="overflow-hidden">
                  <div className="p-4 border-b border-[#E5ECF5] font-bold text-sm text-[#0F172A]">
                    Assigned Jobs ({activeTeam.jobs.length})
                  </div>
                  <div className="divide-y divide-[#EEF2F7]">
                    {activeTeam.jobs.length === 0 ? (
                      <p className="p-6 text-center text-xs text-slate-400">
                        No work orders assigned yet.
                      </p>
                    ) : (
                      activeTeam.jobs.map((j) => (
                        <div
                          key={j.id}
                          className="p-4 flex items-start justify-between gap-3"
                        >
                          <div className="min-w-0">
                            <p className="font-semibold text-sm text-[#0F172A]">
                              {j.site_name}
                            </p>
                            <p className="text-xs text-slate-500 mt-0.5">
                              {j.work_date} · {PRICING_LABELS[j.pricing_mode]}
                              {j.pricing_mode === "members_x_days"
                                ? ` (${j.members} × ${j.qty}d × ${formatINR(j.rate)})`
                                : j.pricing_mode !== "fixed"
                                ? ` (${j.qty} × ${formatINR(j.rate)})`
                                : ""}
                            </p>
                            {j.notes && (
                              <p className="text-xs text-slate-400 mt-0.5">
                                {j.notes}
                              </p>
                            )}
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <span className="font-bold text-sm tabular-nums text-[#0F172A] mr-1">
                              {formatINR(j.total_amount)}
                            </span>
                            <Button
                              size="icon"
                              variant="ghost"
                              title="Edit job"
                              aria-label={`Edit job ${j.site_name}`}
                              className="h-7 w-7 text-slate-500 hover:bg-[#EAF2FD] hover:text-[#1558B0]"
                              onClick={() => {
                                setEditingJobId(j.id);
                                setJobForm({
                                  site_name: j.site_name,
                                  work_date: j.work_date,
                                  pricing_mode: j.pricing_mode,
                                  qty: String(j.qty ?? 1),
                                  members: String(j.members ?? 1),
                                  rate: String(j.rate ?? 0),
                                  status: j.status,
                                  notes: j.notes || "",
                                });
                                setJobModalOpen(true);
                              }}
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </Button>
                            <Button
                              size="icon"
                              variant="ghost"
                              title="Delete job"
                              aria-label={`Delete job ${j.site_name}`}
                              className="h-7 w-7 text-slate-400 hover:bg-red-50 hover:text-[#DC2626]"
                              onClick={() => setDeleteJobTarget(j)}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </Button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </Card>

                {/* Payments & Advances */}
                <Card className="overflow-hidden">
                  <div className="p-4 border-b border-[#E5ECF5] font-bold text-sm text-[#0F172A]">
                    Payments &amp; Advances ({activeTeam.payments.length})
                  </div>
                  <div className="divide-y divide-[#EEF2F7]">
                    {activeTeam.payments.length === 0 ? (
                      <p className="p-6 text-center text-xs text-slate-400">
                        No payments recorded yet.
                      </p>
                    ) : (
                      activeTeam.payments.map((p) => (
                        <div
                          key={p.id}
                          className="p-4 flex items-start justify-between gap-3"
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <StatusBadge status={p.tx_type} />
                              <span className="text-xs text-slate-500 uppercase">
                                {p.payment_mode}
                              </span>
                            </div>
                            <p className="text-xs text-slate-500 mt-1">
                              {p.payment_date}
                              {p.notes ? ` · ${p.notes}` : ""}
                            </p>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <span className="font-bold text-sm tabular-nums text-emerald-700 mr-1">
                              {formatINR(p.amount)}
                            </span>
                            <Button
                              size="icon"
                              variant="ghost"
                              title="Edit payment"
                              aria-label="Edit team payment"
                              className="h-7 w-7 text-slate-500 hover:bg-[#EAF2FD] hover:text-[#1558B0]"
                              onClick={() => {
                                setEditingTeamPayId(p.id);
                                setTeamPayForm({
                                  tx_type: p.tx_type,
                                  amount: String(p.amount),
                                  payment_date: p.payment_date,
                                  payment_mode: p.payment_mode,
                                  notes: p.notes || "",
                                });
                                setTeamPayModalOpen(true);
                              }}
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </Button>
                            <Button
                              size="icon"
                              variant="ghost"
                              title="Delete payment"
                              aria-label="Delete team payment"
                              className="h-7 w-7 text-slate-400 hover:bg-red-50 hover:text-[#DC2626]"
                              onClick={() => setDeleteTeamPayTarget(p)}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </Button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </Card>
              </div>
            </div>
          );
        })()}
      </div>

      {/* Add / Edit Worker Modal (Monthly Default) */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{form.id ? "Edit Worker" : "Add Worker"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSaveWorker} className="space-y-4">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">Name *</Label>
              <Input
                required
                value={form.name || ""}
                onChange={(e) =>
                  setForm((p) => ({ ...p, name: e.target.value }))
                }
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold">Phone</Label>
                <PhoneInput
                  value={form.phone || ""}
                  onChange={(val) =>
                    setForm((p) => ({ ...p, phone: val }))
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold">Role / Skill</Label>
                <Input
                  value={form.role_skill || ""}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, role_skill: e.target.value }))
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold">Pay Type</Label>
                <Select
                  value={form.wage_type || "monthly"}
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
                    <SelectItem value="monthly">Monthly Salary</SelectItem>
                    <SelectItem value="daily">Daily Wage</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold">
                  {form.wage_type === "daily" ? "Daily Rate (₹)" : "Monthly Salary (₹)"}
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
            <div className="flex justify-end gap-2 pt-2 border-t border-[#E5ECF5]">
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
      <Dialog
        open={txOpen}
        onOpenChange={(o) => {
          setTxOpen(o);
          if (!o) setEditingTxId(null);
        }}
      >
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>
              {editingTxId
                ? "Edit Advance / Salary Entry"
                : "Record Advance / Salary Payout"}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleAddTx} className="space-y-4">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">Worker *</Label>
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
                      {w.name} ({w.wage_type === "monthly" ? "Monthly" : "Daily"})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-3.5">
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold">Type</Label>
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
                    <SelectItem value="advance">Advance (Cut from Salary)</SelectItem>
                    <SelectItem value="payout">Salary / Wage Payout</SelectItem>
                    <SelectItem value="bonus">Bonus</SelectItem>
                    <SelectItem value="deduction">Deduction</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold">Amount (₹) *</Label>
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
                <Label className="text-xs font-semibold">Date</Label>
                <DatePickerField
                  aria-label="Transaction date"
                  value={txForm.tx_date}
                  onChange={(iso) =>
                    setTxForm((p) => ({ ...p, tx_date: iso }))
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold">Mode</Label>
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
              <Label className="text-xs font-semibold">Notes</Label>
              <Input
                value={txForm.notes}
                onChange={(e) =>
                  setTxForm((p) => ({ ...p, notes: e.target.value }))
                }
              />
            </div>
            <div className="flex justify-end gap-2 pt-2 border-t border-[#E5ECF5]">
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => setTxOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" size="sm" disabled={saving}>
                {saving ? "Saving..." : "Save Entry"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Add / Edit Hired Team Modal */}
      <Dialog open={teamModalOpen} onOpenChange={setTeamModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>
              {teamForm.id ? "Edit Hired Team" : "Add Hired Team / Contractor"}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSaveTeam} className="space-y-4">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">Team Name *</Label>
              <Input
                required
                placeholder="e.g. Patel Shed Erection Team"
                value={teamForm.team_name || ""}
                onChange={(e) =>
                  setTeamForm((p) => ({ ...p, team_name: e.target.value }))
                }
              />
            </div>
            <div className="grid grid-cols-2 gap-3.5">
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold">Leader / Contact</Label>
                <Input
                  value={teamForm.leader_name || ""}
                  onChange={(e) =>
                    setTeamForm((p) => ({ ...p, leader_name: e.target.value }))
                  }
                />
              </div>
              <div className="space-y-1.5 col-span-2 sm:col-span-1">
                <Label className="text-xs font-semibold">Phone</Label>
                <PhoneInput
                  value={teamForm.phone || ""}
                  onChange={(val) =>
                    setTeamForm((p) => ({ ...p, phone: val }))
                  }
                />
              </div>
              <div className="space-y-1.5 col-span-2">
                <Label className="text-xs font-semibold">Work Specialty</Label>
                <Input
                  placeholder="Shed Erection / Roofing / Welding / Painting"
                  value={teamForm.work_specialty || ""}
                  onChange={(e) =>
                    setTeamForm((p) => ({
                      ...p,
                      work_specialty: e.target.value,
                    }))
                  }
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2 border-t border-[#E5ECF5]">
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => setTeamModalOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" size="sm" disabled={saving}>
                {saving ? "Saving..." : "Save Team"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Assign / Edit Work Order to Hired Team Modal */}
      <Dialog
        open={jobModalOpen}
        onOpenChange={(o) => {
          setJobModalOpen(o);
          if (!o) setEditingJobId(null);
        }}
      >
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>
              {editingJobId ? "Edit Work Order" : "Assign Work"} —{" "}
              {activeTeam?.team.team_name}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleAddTeamJob} className="space-y-4">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">Site / Work Name *</Label>
              <Input
                required
                placeholder="e.g. Naroda Factory Shed Truss"
                value={jobForm.site_name}
                onChange={(e) =>
                  setJobForm((p) => ({ ...p, site_name: e.target.value }))
                }
              />
            </div>
            <div className="grid grid-cols-2 gap-3.5">
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold">Date</Label>
                <DatePickerField
                  aria-label="Job date"
                  value={jobForm.work_date}
                  onChange={(iso) =>
                    setJobForm((p) => ({ ...p, work_date: iso }))
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold">Pricing Type</Label>
                <Select
                  value={jobForm.pricing_mode}
                  onValueChange={(v) =>
                    setJobForm((p) => ({
                      ...p,
                      pricing_mode: v as TeamPricingMode,
                    }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(PRICING_LABELS).map(([k, lbl]) => (
                      <SelectItem key={k} value={k}>
                        {lbl}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              {jobForm.pricing_mode !== "fixed" && (
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold">
                    {jobForm.pricing_mode === "per_sqft"
                      ? "Sq.Ft"
                      : jobForm.pricing_mode === "per_kg"
                      ? "Kg"
                      : "Days"}
                  </Label>
                  <Input
                    type="number"
                    step="0.01"
                    className="tabular-nums"
                    value={jobForm.qty}
                    onChange={(e) =>
                      setJobForm((p) => ({ ...p, qty: e.target.value }))
                    }
                  />
                </div>
              )}
              {jobForm.pricing_mode === "members_x_days" && (
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold">Team Members</Label>
                  <Input
                    type="number"
                    min="1"
                    className="tabular-nums"
                    value={jobForm.members}
                    onChange={(e) =>
                      setJobForm((p) => ({ ...p, members: e.target.value }))
                    }
                  />
                </div>
              )}
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold">
                  {jobForm.pricing_mode === "fixed"
                    ? "Total Agreed (₹) *"
                    : "Rate (₹) *"}
                </Label>
                <Input
                  type="number"
                  step="0.01"
                  required
                  className="tabular-nums"
                  value={jobForm.rate}
                  onChange={(e) =>
                    setJobForm((p) => ({ ...p, rate: e.target.value }))
                  }
                />
              </div>
            </div>
            <div className="rounded-xl bg-[#F4F7FC] border border-[#DDE5F0] px-3.5 py-2.5 flex justify-between items-center text-sm">
              <span className="font-medium text-slate-600">
                Calculated Total
              </span>
              <span className="font-bold text-[#1558B0] tabular-nums">
                {formatINR(previewJobTotal)}
              </span>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">Notes</Label>
              <Input
                value={jobForm.notes}
                onChange={(e) =>
                  setJobForm((p) => ({ ...p, notes: e.target.value }))
                }
              />
            </div>
            <div className="flex justify-end gap-2 pt-2 border-t border-[#E5ECF5]">
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => setJobModalOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" size="sm" disabled={saving}>
                {saving ? "Saving..." : "Save Work"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Record / Edit Team Payment / Advance Modal */}
      <Dialog
        open={teamPayModalOpen}
        onOpenChange={(o) => {
          setTeamPayModalOpen(o);
          if (!o) setEditingTeamPayId(null);
        }}
      >
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>
              {editingTeamPayId ? "Edit Payment" : "Record Payment"} —{" "}
              {activeTeam?.team.team_name}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleAddTeamPayment} className="space-y-4">
            <div className="grid grid-cols-2 gap-3.5">
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold">Type</Label>
                <Select
                  value={teamPayForm.tx_type}
                  onValueChange={(v) =>
                    setTeamPayForm((p) => ({
                      ...p,
                      tx_type: v as "advance" | "payout",
                    }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="advance">Advance</SelectItem>
                    <SelectItem value="payout">Payment / Settlement</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold">Amount (₹) *</Label>
                <Input
                  type="number"
                  step="0.01"
                  required
                  className="tabular-nums"
                  value={teamPayForm.amount}
                  onChange={(e) =>
                    setTeamPayForm((p) => ({ ...p, amount: e.target.value }))
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold">Date</Label>
                <DatePickerField
                  aria-label="Payment date"
                  value={teamPayForm.payment_date}
                  onChange={(iso) =>
                    setTeamPayForm((p) => ({ ...p, payment_date: iso }))
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold">Mode</Label>
                <Select
                  value={teamPayForm.payment_mode}
                  onValueChange={(v) =>
                    setTeamPayForm((p) => ({
                      ...p,
                      payment_mode: v as "cash" | "upi" | "bank",
                    }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="bank">Bank</SelectItem>
                    <SelectItem value="upi">UPI</SelectItem>
                    <SelectItem value="cash">Cash</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">Notes</Label>
              <Input
                value={teamPayForm.notes}
                onChange={(e) =>
                  setTeamPayForm((p) => ({ ...p, notes: e.target.value }))
                }
              />
            </div>
            <div className="flex justify-end gap-2 pt-2 border-t border-[#E5ECF5]">
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => setTeamPayModalOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" size="sm" disabled={saving}>
                {saving ? "Saving..." : "Save Payment"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={!!deleteWorkerTarget}
        onOpenChange={(o) => !o && setDeleteWorkerTarget(null)}
        title={`Remove ${deleteWorkerTarget?.name || "worker"}?`}
        description="Attendance and advance records for this worker will also be deleted."
        confirmLabel="Remove Worker"
        loading={deleting}
        onConfirm={async () => {
          if (!deleteWorkerTarget) return;
          setDeleting(true);
          try {
            await workersApi.remove(deleteWorkerTarget.id);
            toast({ title: "Worker removed" });
            setDeleteWorkerTarget(null);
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
        }}
      />

      <ConfirmDialog
        open={!!deleteTeamTarget}
        onOpenChange={(o) => !o && setDeleteTeamTarget(null)}
        title={`Remove ${deleteTeamTarget?.team_name || "team"}?`}
        description="All assigned jobs and payment records for this team will also be removed."
        confirmLabel="Remove Team"
        loading={deleting}
        onConfirm={async () => {
          if (!deleteTeamTarget) return;
          setDeleting(true);
          try {
            await workersApi.deleteTeam(deleteTeamTarget.id);
            toast({ title: "Team removed" });
            setDeleteTeamTarget(null);
            await loadTeams();
          } catch (err) {
            toast({
              title: "Delete failed",
              description: (err as Error).message,
              variant: "destructive",
            });
          } finally {
            setDeleting(false);
          }
        }}
      />

      <ConfirmDialog
        open={!!deleteTxTarget}
        onOpenChange={(o) => !o && setDeleteTxTarget(null)}
        title={`Delete ${deleteTxTarget?.tx_type || "entry"} (${deleteTxTarget ? formatINR(deleteTxTarget.amount) : ""})?`}
        description={`This removes the ${deleteTxTarget?.tx_type || "entry"} for ${deleteTxTarget?.worker_name || "worker"} on ${deleteTxTarget?.tx_date || ""} and recalculates salary totals automatically.`}
        confirmLabel="Delete Entry"
        loading={deleting}
        onConfirm={async () => {
          if (!deleteTxTarget) return;
          setDeleting(true);
          try {
            await workersApi.deleteTransaction(deleteTxTarget.id);
            toast({ title: "Entry deleted — salary totals refreshed" });
            setDeleteTxTarget(null);
            await Promise.all([
              loadTransactions(),
              loadDirectory(month),
            ]);
          } catch (err) {
            toast({
              title: "Delete failed",
              description: (err as Error).message,
              variant: "destructive",
            });
          } finally {
            setDeleting(false);
          }
        }}
      />

      <ConfirmDialog
        open={!!deleteJobTarget}
        onOpenChange={(o) => !o && setDeleteJobTarget(null)}
        title={`Delete job "${deleteJobTarget?.site_name || ""}"?`}
        description="This work order and its agreed amount will be removed from this team."
        confirmLabel="Delete Job"
        loading={deleting}
        onConfirm={async () => {
          if (!deleteJobTarget || !activeTeam) return;
          setDeleting(true);
          try {
            await workersApi.deleteTeamJob(deleteJobTarget.id);
            toast({ title: "Work order deleted" });
            setDeleteJobTarget(null);
            await openTeamDetail(activeTeam.team.id);
          } catch (err) {
            toast({
              title: "Delete failed",
              description: (err as Error).message,
              variant: "destructive",
            });
          } finally {
            setDeleting(false);
          }
        }}
      />

      <ConfirmDialog
        open={!!deleteTeamPayTarget}
        onOpenChange={(o) => !o && setDeleteTeamPayTarget(null)}
        title={`Delete team ${deleteTeamPayTarget?.tx_type || "payment"} (${deleteTeamPayTarget ? formatINR(deleteTeamPayTarget.amount) : ""})?`}
        description="The team's balance due will be updated immediately."
        confirmLabel="Delete Payment"
        loading={deleting}
        onConfirm={async () => {
          if (!deleteTeamPayTarget || !activeTeam) return;
          setDeleting(true);
          try {
            await workersApi.deleteTeamPayment(deleteTeamPayTarget.id);
            toast({ title: "Team payment deleted" });
            setDeleteTeamPayTarget(null);
            await openTeamDetail(activeTeam.team.id);
          } catch (err) {
            toast({
              title: "Delete failed",
              description: (err as Error).message,
              variant: "destructive",
            });
          } finally {
            setDeleting(false);
          }
        }}
      />
    </div>
  );
};

export default WorkersPage;
