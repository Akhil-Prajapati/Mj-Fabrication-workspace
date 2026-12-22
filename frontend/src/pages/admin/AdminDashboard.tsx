import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  FileText,
  IndianRupee,
  ArrowDownLeft,
  ArrowUpRight,
  MessageSquare,
  Package,
  HardHat,
  Plus,
  Users,
  AlertTriangle,
  ChevronRight,
  BarChart3,
  Phone,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  reportsApi,
  formatINR,
  type DashboardData,
  type GstReportData,
  type DocType,
} from "@/api/phpClient";
import { useUserStore } from "@/stores/user-store";
import { toast } from "@/hooks/use-toast";
import { PageHeader } from "@/components/admin/PageHeader";
import { StatCard } from "@/components/admin/StatCard";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { EmptyState } from "@/components/admin/EmptyState";
import { DashboardSkeleton } from "@/components/admin/LoadingState";

const DOC_LABEL: Record<DocType, string> = {
  quotation: "Quote",
  invoice: "Invoice",
  challan: "Challan",
  vendor_bill: "Vendor Bill",
};

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

function formatCompactINR(val: number): string {
  const num = Number(val) || 0;
  if (num >= 10000000) return `₹${(num / 10000000).toFixed(1)}Cr`;
  if (num >= 100000) return `₹${(num / 100000).toFixed(1)}L`;
  if (num >= 1000) return `₹${(num / 1000).toFixed(0)}k`;
  return `₹${num}`;
}

function formatMonthLabel(ym: string): string {
  if (/^\d{4}-\d{2}$/.test(ym) && !ym.endsWith("-00")) {
    const [y, m] = ym.split("-");
    const mo = Number(m);
    if (mo >= 1 && mo <= 12 && Number(y) >= 2000) {
      const date = new Date(Number(y), mo - 1, 1);
      return date.toLocaleDateString("en-IN", { month: "short", year: "2-digit" });
    }
  }
  return `FY ${ym}`;
}

type ChartRange = "6m" | "fy-cur" | "fy-prev" | "all";

const AdminDashboard = () => {
  const user = useUserStore((s) => s.user);
  const [data, setData] = useState<DashboardData | null>(null);
  const [gstData, setGstData] = useState<GstReportData | null>(null);
  const [chartRange, setChartRange] = useState<ChartRange>("6m");
  const [chartLoading, setChartLoading] = useState(false);
  const [loading, setLoading] = useState(true);

  const now = new Date();
  const curFyStart = now.getMonth() + 1 >= 4 ? now.getFullYear() : now.getFullYear() - 1;
  const curFy = `${curFyStart}-${String(curFyStart + 1).slice(-2)}`;
  const prevFy = `${curFyStart - 1}-${String(curFyStart).slice(-2)}`;

  useEffect(() => {
    let active = true;
    Promise.allSettled([reportsApi.dashboard(), reportsApi.gst()])
      .then(([dashRes, gstRes]) => {
        if (!active) return;
        if (dashRes.status === "fulfilled") {
          setData(dashRes.value);
        } else {
          toast({
            title: "Could not load dashboard",
            description: dashRes.reason?.message || "Please try again.",
            variant: "destructive",
          });
        }
        if (gstRes.status === "fulfilled") {
          setGstData(gstRes.value);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleRangeChange = (next: ChartRange) => {
    setChartRange(next);
    setChartLoading(true);
    const req =
      next === "6m"
        ? reportsApi.gst({ period: "month" })
        : next === "fy-cur"
        ? reportsApi.gst({ period: "fy", fy: curFy })
        : next === "fy-prev"
        ? reportsApi.gst({ period: "fy", fy: prevFy })
        : reportsApi.gst({ period: "all" as "fy" });
    req
      .then((res) => setGstData(res))
      .catch(() => {})
      .finally(() => setChartLoading(false));
  };

  const firstName = useMemo(() => {
    const raw = (user?.displayName as string) || (user?.name as string) || "";
    return raw.trim().split(/\s+/)[0] || "Admin";
  }, [user]);

  const chartData = useMemo(
    () =>
      (gstData?.trend || []).map((row) => ({
        ym: row.ym,
        sales: Number(row.sales) || 0,
        vendor_bills: Number(row.vendor_bills) || 0,
        label: formatMonthLabel(row.ym),
      })),
    [gstData]
  );

  if (loading) {
    return <DashboardSkeleton />;
  }

  const k = data?.kpis ?? {
    month_sales: 0,
    month_collected: 0,
    month_vendor_bills: 0,
    total_receivable: 0,
    total_payable: 0,
    open_quotes: 0,
    new_enquiries: 0,
    low_stock: 0,
    active_workers: 0,
    stock_value: 0,
  };

  return (
    <div className="space-y-6">
      {/* Greeting Header */}
      <PageHeader
        title={`${getGreeting()}, ${firstName}`}
        description={`Here is your live workshop and accounts summary for ${
          data?.month || "the current month"
        }.`}
        actions={
          <>
            <Button asChild size="sm" variant="outline">
              <Link to="/admin/invoices?new=quotation">
                <FileText className="h-4 w-4 text-[#1558B0]" />
                New Quotation
              </Link>
            </Button>
            <Button asChild size="sm">
              <Link to="/admin/invoices?new=invoice">
                <Plus className="h-4 w-4" />
                New Invoice
              </Link>
            </Button>
          </>
        }
      />

      {/* Primary KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          label="Sales This Month"
          value={formatINR(k.month_sales)}
          subtitle={`Collected: ${formatINR(k.month_collected)}`}
          icon={IndianRupee}
          accent="orange"
          href="/admin/invoices?tab=invoice"
        />
        <StatCard
          label="Client Receivables"
          value={formatINR(k.total_receivable)}
          subtitle="Pending across invoices"
          icon={ArrowDownLeft}
          accent="emerald"
          href="/admin/clients"
        />
        <StatCard
          label="Vendor Payables"
          value={formatINR(k.total_payable)}
          subtitle={`Month bills: ${formatINR(k.month_vendor_bills)}`}
          icon={ArrowUpRight}
          accent="navy"
          href="/admin/vendors"
        />
        <StatCard
          label="Stock Value"
          value={formatINR(k.stock_value)}
          subtitle={
            k.low_stock > 0
              ? `${k.low_stock} item(s) below minimum`
              : "All materials healthy"
          }
          icon={k.low_stock > 0 ? AlertTriangle : Package}
          accent={k.low_stock > 0 ? "red" : "slate"}
          href="/admin/inventory"
        />
      </div>

      {/* Main Split Grid (Chart + Recent Docs left | Operational Panel right) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* Left Primary Column */}
        <div className="xl:col-span-8 space-y-5 min-w-0">
          {/* Revenue vs Vendor Bills Chart */}
          <Card>
            <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3">
              <div>
                <CardTitle>Sales vs Vendor Bills</CardTitle>
                <p className="text-xs text-slate-500 mt-0.5">
                  {chartRange === "6m"
                    ? "Last 6 months billing activity"
                    : chartRange === "fy-cur"
                    ? `Financial Year ${curFy} (Apr–Mar)`
                    : chartRange === "fy-prev"
                    ? `Financial Year ${prevFy} (Apr–Mar)`
                    : "All Financial Years summary"}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <div className="inline-flex items-center rounded-lg border border-[#DDE5F0] bg-[#F8FAFD] p-0.5 text-[11px] font-semibold">
                  {(
                    [
                      { id: "6m", label: "6M" },
                      { id: "fy-cur", label: `FY ${curFy}` },
                      { id: "fy-prev", label: `FY ${prevFy}` },
                      { id: "all", label: "All Years" },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => handleRangeChange(opt.id)}
                      className={`px-2.5 py-1 rounded-md transition-colors whitespace-nowrap ${
                        chartRange === opt.id
                          ? "bg-[#1558B0] text-white shadow-sm"
                          : "text-slate-600 hover:text-[#1558B0]"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
                <Link
                  to="/admin/reports"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline whitespace-nowrap"
                >
                  GST Report
                  <ChevronRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </CardHeader>
            <CardContent className="pt-2">
              {chartData.length === 0 ? (
                <EmptyState
                  compact
                  icon={BarChart3}
                  title="No billing trend yet"
                  description="Create invoices or record vendor bills to populate your billing chart."
                />
              ) : (
                <div className={chartLoading ? "opacity-50 transition-opacity" : ""}>
                  <div className="flex items-center gap-5 mb-3 text-xs text-slate-600">
                    <span className="inline-flex items-center gap-1.5 font-medium">
                      <span className="h-2.5 w-2.5 rounded-sm bg-[#1558B0]" />
                      Sales Invoices
                    </span>
                    <span className="inline-flex items-center gap-1.5 font-medium">
                      <span className="h-2.5 w-2.5 rounded-sm bg-[#EA6A1A]" />
                      Vendor Bills
                    </span>
                  </div>
                  <div className="h-[260px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={chartData}
                        barGap={6}
                        margin={{ top: 8, right: 8, left: 4, bottom: 0 }}
                      >
                        <CartesianGrid
                          vertical={false}
                          stroke="#EEF0F3"
                          strokeDasharray="3 3"
                        />
                        <XAxis
                          dataKey="label"
                          axisLine={false}
                          tickLine={false}
                          tick={{ fill: "#64748B", fontSize: 12 }}
                          dy={6}
                        />
                        <YAxis
                          axisLine={false}
                          tickLine={false}
                          width={64}
                          domain={[0, "auto"]}
                          tick={{ fill: "#64748B", fontSize: 11.5 }}
                          tickFormatter={formatCompactINR}
                        />
                        <Tooltip
                          cursor={{ fill: "#F1F6FE" }}
                          formatter={(val: number, name: string) => [
                            formatINR(val),
                            name === "sales" ? "Sales Invoices" : "Vendor Bills",
                          ]}
                          contentStyle={{
                            backgroundColor: "#FFFFFF",
                            borderColor: "#E6E8EC",
                            borderRadius: "10px",
                            boxShadow:
                              "0 10px 25px -5px rgba(15,23,42,0.12)",
                            fontSize: "12px",
                          }}
                          labelStyle={{
                            color: "#0F172A",
                            fontWeight: 600,
                            marginBottom: 4,
                          }}
                        />
                        <Bar
                          dataKey="sales"
                          fill="#1558B0"
                          radius={[6, 6, 0, 0]}
                          maxBarSize={38}
                        />
                        <Bar
                          dataKey="vendor_bills"
                          fill="#EA6A1A"
                          radius={[6, 6, 0, 0]}
                          maxBarSize={38}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Recent Documents Table */}
          <Card className="overflow-hidden">
            <CardHeader className="flex flex-row items-center justify-between gap-3 pb-3 border-b border-[#EEF0F3]">
              <div>
                <CardTitle>Recent Documents</CardTitle>
                <p className="text-xs text-slate-500 mt-0.5">
                  Latest quotations, invoices, challans, and bills
                </p>
              </div>
              <Link
                to="/admin/invoices"
                className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline whitespace-nowrap"
              >
                View all
                <ChevronRight className="h-3.5 w-3.5" />
              </Link>
            </CardHeader>
            <CardContent className="p-0">
              {(data?.recent_documents || []).length === 0 ? (
                <EmptyState
                  compact
                  icon={FileText}
                  title="No documents yet"
                  description="Create your first quotation or GST tax invoice to get started."
                  action={
                    <Button asChild size="sm">
                      <Link to="/admin/invoices?new=quotation">
                        <Plus className="h-4 w-4" />
                        Create Quotation
                      </Link>
                    </Button>
                  }
                />
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-[13px]">
                    <thead className="bg-[#F8F9FB] border-b border-[#EEF0F3] text-[11px] uppercase tracking-[0.04em] text-slate-500">
                      <tr>
                        <th className="text-left py-2.5 px-4 font-semibold whitespace-nowrap">
                          Number
                        </th>
                        <th className="text-left py-2.5 px-4 font-semibold whitespace-nowrap">
                          Party
                        </th>
                        <th className="text-left py-2.5 px-4 font-semibold whitespace-nowrap">
                          Type
                        </th>
                        <th className="text-right py-2.5 px-4 font-semibold whitespace-nowrap">
                          Amount
                        </th>
                        <th className="text-center py-2.5 px-4 font-semibold whitespace-nowrap">
                          Status
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EEF0F3]">
                      {data?.recent_documents.map((doc) => (
                        <tr
                          key={doc.id}
                          className="transition-colors hover:bg-[#F8F9FB]"
                        >
                          <td className="py-3 px-4 font-semibold text-[#0F172A] whitespace-nowrap tabular-nums">
                            {doc.doc_number}
                          </td>
                          <td className="py-3 px-4 text-slate-700 truncate max-w-[200px]">
                            {doc.party_name}
                          </td>
                          <td className="py-3 px-4 text-xs text-slate-500 whitespace-nowrap">
                            {DOC_LABEL[doc.doc_type]}
                          </td>
                          <td className="py-3 px-4 text-right font-semibold text-[#0F172A] whitespace-nowrap tabular-nums">
                            {formatINR(doc.grand_total)}
                          </td>
                          <td className="py-3 px-4 text-center whitespace-nowrap">
                            <StatusBadge status={doc.status} />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right-Side Operational Panel */}
        <div className="xl:col-span-4 space-y-5 min-w-0">
          {/* Workshop Snapshot */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle>Workshop Snapshot</CardTitle>
              <p className="text-xs text-slate-500 mt-0.5">
                Live operational counters
              </p>
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-2.5">
              <SnapshotTile
                label="Open Quotes"
                value={k.open_quotes}
                icon={FileText}
                to="/admin/invoices?tab=quotation"
              />
              <SnapshotTile
                label="New Enquiries"
                value={k.new_enquiries}
                icon={MessageSquare}
                to="/admin/inquiries"
                highlight={k.new_enquiries > 0}
              />
              <SnapshotTile
                label="Active Workers"
                value={k.active_workers}
                icon={HardHat}
                to="/admin/workers"
              />
              <SnapshotTile
                label="Low Stock"
                value={k.low_stock}
                icon={AlertTriangle}
                to="/admin/inventory"
                danger={k.low_stock > 0}
              />
            </CardContent>
          </Card>

          {/* Recent Enquiries Feed */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-2 pb-3 border-b border-[#EEF0F3]">
              <CardTitle>Recent Enquiries</CardTitle>
              <Link
                to="/admin/inquiries"
                className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline whitespace-nowrap"
              >
                Open inbox
                <ChevronRight className="h-3.5 w-3.5" />
              </Link>
            </CardHeader>
            <CardContent className="pt-3 space-y-2.5">
              {(data?.recent_enquiries || []).length === 0 ? (
                <EmptyState
                  compact
                  icon={MessageSquare}
                  title="No enquiries yet"
                  description="Website contact requests will appear here automatically."
                />
              ) : (
                data?.recent_enquiries.map((enq) => (
                  <Link
                    key={enq.id}
                    to="/admin/inquiries"
                    className="group block rounded-lg border border-[#EEF0F3] bg-[#F8F9FB] p-3 transition-colors hover:border-[#D5D9E0] hover:bg-white"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-[13px] font-semibold text-[#0F172A] truncate group-hover:text-primary transition-colors">
                          {enq.name}
                        </p>
                        <p className="mt-0.5 inline-flex items-center gap-1 text-xs text-slate-500 tabular-nums">
                          <Phone className="h-3 w-3 shrink-0" />
                          {enq.phone}
                        </p>
                      </div>
                      <StatusBadge status={enq.status} showDot={false} />
                    </div>
                    {enq.project_type && (
                      <p className="mt-1.5 text-[11.5px] text-slate-600 capitalize truncate">
                        {enq.project_type.replace(/-/g, " ")}
                      </p>
                    )}
                  </Link>
                ))
              )}
            </CardContent>
          </Card>

          {/* Quick Actions List */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle>Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-1">
              {[
                {
                  label: "Record Client Payment",
                  sub: "Log bank, UPI, or cash receipt",
                  icon: Users,
                  to: "/admin/clients",
                },
                {
                  label: "Mark Daily Attendance",
                  sub: "Present, half-day & overtime",
                  icon: HardHat,
                  to: "/admin/workers",
                },
                {
                  label: "Stock In / Out",
                  sub: "Track raw steel consumption",
                  icon: Package,
                  to: "/admin/inventory",
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.label}
                    to={item.to}
                    className="group flex items-center gap-3 rounded-lg px-2.5 py-2 transition-colors hover:bg-[#F6F7F9]"
                  >
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-border bg-white text-slate-500 group-hover:border-[#FBD3B6] group-hover:bg-[#FFF4EC] group-hover:text-[#C2410C] transition-colors">
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-[13px] font-medium text-[#0F172A] truncate">
                        {item.label}
                      </p>
                      <p className="text-[11px] text-slate-500 truncate">
                        {item.sub}
                      </p>
                    </div>
                    <ChevronRight className="h-4 w-4 shrink-0 text-slate-300 group-hover:text-slate-600 transition-colors" />
                  </Link>
                );
              })}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

function SnapshotTile({
  label,
  value,
  icon: Icon,
  to,
  highlight = false,
  danger = false,
}: {
  label: string;
  value: number;
  icon: React.ComponentType<{ className?: string }>;
  to: string;
  highlight?: boolean;
  danger?: boolean;
}) {
  return (
    <Link
      to={to}
      className="group rounded-lg border border-[#EEF0F3] bg-[#F8F9FB] p-3 transition-colors hover:border-[#D5D9E0] hover:bg-white"
    >
      <div className="flex items-center justify-between gap-2">
        <Icon
          className={`h-4 w-4 shrink-0 ${
            danger
              ? "text-[#B42318]"
              : highlight
              ? "text-[#C2410C]"
              : "text-slate-400 group-hover:text-[#0F172A]"
          }`}
        />
        <span
          className={`font-display text-xl font-bold tabular-nums leading-none ${
            danger
              ? "text-[#B42318]"
              : highlight
              ? "text-[#C2410C]"
              : "text-[#0F172A]"
          }`}
        >
          {value}
        </span>
      </div>
      <p className="mt-2 text-[11.5px] font-medium text-slate-600 truncate">
        {label}
      </p>
    </Link>
  );
}

export default AdminDashboard;
