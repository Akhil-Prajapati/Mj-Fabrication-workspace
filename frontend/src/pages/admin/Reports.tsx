import { useEffect, useMemo, useState } from "react";
import {
  BarChart3,
  Download,
  FileJson,
  FileSpreadsheet,
  Receipt,
  Scale,
  Wallet,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  reportsApi,
  formatINR,
  currentMonthISO,
  currentFinancialYear,
  type GstReportData,
} from "@/api/phpClient";
import { toast } from "@/hooks/use-toast";
import { PageHeader } from "@/components/admin/PageHeader";
import { StatCard } from "@/components/admin/StatCard";
import { SegmentedTabs } from "@/components/admin/SegmentedTabs";
import { EmptyState } from "@/components/admin/EmptyState";
import { KpiGridSkeleton } from "@/components/admin/LoadingState";
import { Skeleton } from "@/components/ui/skeleton";

const PERIOD_TABS = [
  { value: "month", label: "Month-wise" },
  { value: "fy", label: "Financial Year" },
] as const;

const FALLBACK_FYS = (() => {
  const curStart = Number(currentFinancialYear().slice(0, 4));
  return Array.from({ length: 6 }, (_, i) => {
    const y = curStart - i;
    return `${y}-${String(y + 1).slice(-2)}`;
  });
})();

function formatCompactINR(val: number): string {
  const num = Number(val) || 0;
  if (num >= 10000000) return `₹${(num / 10000000).toFixed(1)}Cr`;
  if (num >= 100000) return `₹${(num / 100000).toFixed(1)}L`;
  if (num >= 1000) return `₹${(num / 1000).toFixed(0)}k`;
  return `₹${num}`;
}

function formatMonthLabel(ym: string): string {
  const [y, m] = ym.split("-");
  const d = new Date(Number(y), Number(m) - 1, 1);
  if (Number.isNaN(d.getTime())) return ym;
  return d.toLocaleDateString("en-IN", { month: "short", year: "2-digit" });
}

const Reports = () => {
  const [period, setPeriod] = useState<"month" | "fy">("month");
  const [month, setMonth] = useState(currentMonthISO());
  const [fy, setFy] = useState(currentFinancialYear());
  const [data, setData] = useState<GstReportData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    reportsApi
      .gst({ period, month, fy })
      .then((res) => setData(res))
      .catch((err) => {
        toast({
          title: "Could not load GST report",
          description: (err as Error).message,
          variant: "destructive",
        });
      })
      .finally(() => setLoading(false));
  }, [period, month, fy]);

  const fyOptions = useMemo(() => {
    const fromApi = data?.available_fys || [];
    const merged = Array.from(new Set([...fromApi, ...FALLBACK_FYS]));
    return merged.sort((a, b) => b.localeCompare(a));
  }, [data?.available_fys]);

  const salesTax =
    Number(data?.sales.cgst || 0) +
    Number(data?.sales.sgst || 0) +
    Number(data?.sales.igst || 0);
  const purchaseTax =
    Number(data?.purchases.cgst || 0) +
    Number(data?.purchases.sgst || 0) +
    Number(data?.purchases.igst || 0);

  const chartData = useMemo(
    () =>
      (data?.trend || []).map((row) => ({
        ym: row.ym,
        sales: Number(row.sales) || 0,
        vendor_bills: Number(row.vendor_bills) || 0,
        label: formatMonthLabel(row.ym),
      })),
    [data]
  );

  const activePeriodLabel =
    period === "fy" ? `FY ${fy} (Apr–Mar)` : month;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reports & GST Returns"
        description="Month-wise & Financial Year-wise GSTR-1 (Sales) and GSTR-2 (Vendor ITC) Excel & JSON exports."
        actions={
          <div className="flex flex-wrap items-center gap-2.5">
            <SegmentedTabs
              items={PERIOD_TABS}
              value={period}
              onChange={(v) => setPeriod(v as "month" | "fy")}
            />
            {period === "month" ? (
              <Input
                type="month"
                aria-label="Select report month"
                value={month}
                onChange={(e) => setMonth(e.target.value)}
                className="w-[170px] h-9 bg-white text-sm"
              />
            ) : (
              <Select value={fy} onValueChange={setFy}>
                <SelectTrigger className="w-[155px] h-9 bg-white text-sm font-medium">
                  <SelectValue placeholder="Select FY" />
                </SelectTrigger>
                <SelectContent>
                  {fyOptions.map((item) => (
                    <SelectItem key={item} value={item} className="text-sm">
                      FY {item}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>
        }
      />

      {loading ? (
        <div className="space-y-5">
          <KpiGridSkeleton count={3} />
          <Card className="p-6">
            <Skeleton className="h-24 w-full rounded-lg" />
          </Card>
          <Card className="p-6">
            <Skeleton className="h-[300px] w-full rounded-lg" />
          </Card>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <StatCard
              label={`Output GST · Sales (${data?.sales.count || 0} bills)`}
              value={formatINR(salesTax)}
              subtitle={`Taxable: ${formatINR(data?.sales.taxable)} · B2B: ${data?.sales.b2b_count ?? 0} / B2C: ${data?.sales.b2c_count ?? 0}`}
              icon={Receipt}
              accent="navy"
            />
            <StatCard
              label={`Input GST ITC · Vendors (${data?.purchases.count || 0} bills)`}
              value={formatINR(purchaseTax)}
              subtitle={`Taxable: ${formatINR(data?.purchases.taxable)} · B2B: ${data?.purchases.b2b_count ?? 0} / Unreg: ${data?.purchases.b2c_count ?? 0}`}
              icon={Wallet}
              accent="emerald"
            />
            <StatCard
              label="Net GST Payable (est.)"
              value={formatINR(data?.net_gst_payable)}
              subtitle={`Period: ${activePeriodLabel}`}
              icon={Scale}
              accent={Number(data?.net_gst_payable || 0) > 0 ? "orange" : "emerald"}
              valueClassName={
                Number(data?.net_gst_payable || 0) > 0
                  ? "text-[#C2410C]"
                  : "text-[#067647]"
              }
            />
          </div>

          {/* Dedicated GSTR-1 & GSTR-2 Excel + JSON Export Bar */}
          <Card className="overflow-hidden border-[#DDE5F0]">
            <CardHeader className="py-3.5 px-5 border-b border-[#EEF0F3] bg-[#F8FAFD]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <CardTitle className="text-[15px]">
                    GSTR-1 &amp; GSTR-2 Exports — {activePeriodLabel}
                  </CardTitle>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Multi-sheet Excel workbooks (Summary, B2B, B2CS, HSN) and
                    GST Portal-ready JSON files for your CA.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Button asChild size="sm" variant="ghost" className="h-8 text-xs text-slate-600">
                    <a href={reportsApi.csvUrl("invoices", period, month, fy)}>
                      <Download className="h-3.5 w-3.5" />
                      Sales CSV
                    </a>
                  </Button>
                  <Button asChild size="sm" variant="ghost" className="h-8 text-xs text-slate-600">
                    <a href={reportsApi.csvUrl("vendor_bills", period, month, fy)}>
                      <Download className="h-3.5 w-3.5" />
                      Vendor CSV
                    </a>
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-5 grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* GSTR-1 Box */}
              <div className="rounded-xl border border-[#DDE5F0] bg-white p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-bold text-[#0F172A]">
                    GSTR-1 · Outward Sales
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {data?.sales.count || 0} invoices · B2B, B2CL, B2CS &amp; HSN
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <Button asChild size="sm" className="gap-1.5 bg-[#1558B0] hover:bg-[#10468E] text-white">
                    <a
                      href={reportsApi.gstrExportUrl({
                        returnType: "gstr1",
                        format: "excel",
                        period,
                        month,
                        fy,
                      })}
                    >
                      <FileSpreadsheet className="h-4 w-4" />
                      Excel
                    </a>
                  </Button>
                  <Button asChild size="sm" variant="outline" className="gap-1.5 border-[#1558B0]/30 text-[#1558B0] hover:bg-[#EAF2FD]">
                    <a
                      href={reportsApi.gstrExportUrl({
                        returnType: "gstr1",
                        format: "json",
                        period,
                        month,
                        fy,
                      })}
                    >
                      <FileJson className="h-4 w-4" />
                      JSON
                    </a>
                  </Button>
                </div>
              </div>

              {/* GSTR-2 Box */}
              <div className="rounded-xl border border-[#DDE5F0] bg-white p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-bold text-[#0F172A]">
                    GSTR-2 · Inward Vendor ITC
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {data?.purchases.count || 0} vendor bills · B2B ITC &amp; HSN
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <Button asChild size="sm" className="gap-1.5 bg-[#C2410C] hover:bg-[#9A3412] text-white">
                    <a
                      href={reportsApi.gstrExportUrl({
                        returnType: "gstr2",
                        format: "excel",
                        period,
                        month,
                        fy,
                      })}
                    >
                      <FileSpreadsheet className="h-4 w-4" />
                      Excel
                    </a>
                  </Button>
                  <Button asChild size="sm" variant="outline" className="gap-1.5 border-[#C2410C]/30 text-[#C2410C] hover:bg-[#FFF3EB]">
                    <a
                      href={reportsApi.gstrExportUrl({
                        returnType: "gstr2",
                        format: "json",
                        period,
                        month,
                        fy,
                      })}
                    >
                      <FileJson className="h-4 w-4" />
                      JSON
                    </a>
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
            <Card className="xl:col-span-8">
              <CardHeader className="pb-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <CardTitle>
                      {period === "fy"
                        ? `Financial Year ${fy} — Sales vs Vendor Bills`
                        : "Last 6 Months — Sales vs Vendor Bills"}
                    </CardTitle>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Monthly gross billed totals
                    </p>
                  </div>
                  <div className="flex items-center gap-4 text-xs text-slate-600">
                    <span className="inline-flex items-center gap-1.5 font-medium">
                      <span className="h-2.5 w-2.5 rounded-sm bg-[#1558B0]" />
                      Sales
                    </span>
                    <span className="inline-flex items-center gap-1.5 font-medium">
                      <span className="h-2.5 w-2.5 rounded-sm bg-[#EA6A1A]" />
                      Vendor Bills
                    </span>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="h-[310px] pt-2">
                {chartData.length === 0 ? (
                  <EmptyState
                    compact
                    icon={BarChart3}
                    title="No billing history yet"
                    description="Create invoices or vendor bills to view the billing trend."
                  />
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={chartData}
                      barGap={6}
                      margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
                    >
                      <CartesianGrid
                        vertical={false}
                        strokeDasharray="3 3"
                        stroke="#EEF0F3"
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
                        tick={{ fill: "#64748B", fontSize: 11.5 }}
                        tickFormatter={formatCompactINR}
                      />
                      <Tooltip
                        cursor={{ fill: "#F6F7F9" }}
                        formatter={(val: number, name: string) => [
                          formatINR(val),
                          name === "sales" ? "Sales Invoices" : "Vendor Bills",
                        ]}
                        contentStyle={{
                          backgroundColor: "#FFFFFF",
                          borderColor: "#E6E8EC",
                          borderRadius: "10px",
                          boxShadow: "0 10px 25px -5px rgba(15,23,42,0.12)",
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
                        radius={[5, 5, 0, 0]}
                        maxBarSize={36}
                      />
                      <Bar
                        dataKey="vendor_bills"
                        fill="#EA6A1A"
                        radius={[5, 5, 0, 0]}
                        maxBarSize={36}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </CardContent>
            </Card>

            {/* Real CGST / SGST / IGST Breakdown Card */}
            <Card className="xl:col-span-4 overflow-hidden">
              <CardHeader className="pb-3 border-b border-[#EEF0F3]">
                <CardTitle>Tax Component Breakdown</CardTitle>
                <p className="text-xs text-slate-500 mt-0.5">
                  Period: {activePeriodLabel}
                </p>
              </CardHeader>
              <CardContent className="p-0">
                <table className="w-full text-[13px]">
                  <thead className="bg-[#F8F9FB] border-b border-[#EEF0F3] text-[11px] uppercase tracking-[0.04em] text-slate-500">
                    <tr>
                      <th className="text-left py-2.5 px-4 font-semibold">Head</th>
                      <th className="text-right py-2.5 px-4 font-semibold">Sales</th>
                      <th className="text-right py-2.5 px-4 font-semibold">ITC</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EEF0F3] tabular-nums">
                    <tr>
                      <td className="py-2.5 px-4 font-medium text-slate-700">Taxable</td>
                      <td className="py-2.5 px-4 text-right text-[#0F172A]">
                        {formatINR(data?.sales.taxable)}
                      </td>
                      <td className="py-2.5 px-4 text-right text-[#067647]">
                        {formatINR(data?.purchases.taxable)}
                      </td>
                    </tr>
                    <tr>
                      <td className="py-2.5 px-4 font-medium text-slate-700">CGST</td>
                      <td className="py-2.5 px-4 text-right text-[#0F172A]">
                        {formatINR(data?.sales.cgst)}
                      </td>
                      <td className="py-2.5 px-4 text-right text-[#067647]">
                        {formatINR(data?.purchases.cgst)}
                      </td>
                    </tr>
                    <tr>
                      <td className="py-2.5 px-4 font-medium text-slate-700">SGST</td>
                      <td className="py-2.5 px-4 text-right text-[#0F172A]">
                        {formatINR(data?.sales.sgst)}
                      </td>
                      <td className="py-2.5 px-4 text-right text-[#067647]">
                        {formatINR(data?.purchases.sgst)}
                      </td>
                    </tr>
                    <tr>
                      <td className="py-2.5 px-4 font-medium text-slate-700">IGST</td>
                      <td className="py-2.5 px-4 text-right text-[#0F172A]">
                        {formatINR(data?.sales.igst)}
                      </td>
                      <td className="py-2.5 px-4 text-right text-[#067647]">
                        {formatINR(data?.purchases.igst)}
                      </td>
                    </tr>
                  </tbody>
                  <tfoot className="bg-[#F8F9FB] border-t border-border font-semibold tabular-nums">
                    <tr>
                      <td className="py-3 px-4 text-[#0F172A]">Total Tax</td>
                      <td className="py-3 px-4 text-right text-[#0F172A]">
                        {formatINR(salesTax)}
                      </td>
                      <td className="py-3 px-4 text-right text-[#067647]">
                        {formatINR(purchaseTax)}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </CardContent>
            </Card>
          </div>
        </>
      )}
    </div>
  );
};

export default Reports;
