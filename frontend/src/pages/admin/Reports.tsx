import { useEffect, useMemo, useState } from "react";
import { Download, BarChart3, Receipt, Wallet, Scale } from "lucide-react";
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
  reportsApi,
  formatINR,
  currentMonthISO,
  type GstReportData,
} from "@/api/phpClient";
import { toast } from "@/hooks/use-toast";
import { PageHeader } from "@/components/admin/PageHeader";
import { StatCard } from "@/components/admin/StatCard";
import { EmptyState } from "@/components/admin/EmptyState";
import { KpiGridSkeleton } from "@/components/admin/LoadingState";
import { Skeleton } from "@/components/ui/skeleton";

function formatCompactINR(val: number): string {
  const num = Number(val) || 0;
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
  const [month, setMonth] = useState(currentMonthISO());
  const [data, setData] = useState<GstReportData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    reportsApi
      .gst(month)
      .then((res) => setData(res))
      .catch((err) => {
        toast({
          title: "Could not load GST report",
          description: (err as Error).message,
          variant: "destructive",
        });
      })
      .finally(() => setLoading(false));
  }, [month]);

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
        ...row,
        label: formatMonthLabel(row.ym),
      })),
    [data]
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reports & GST Summary"
        description="Monthly output GST, vendor input tax credit (ITC), cash-flow trend, and accountant CSV exports."
        actions={
          <>
            <Input
              type="month"
              aria-label="Select report month"
              value={month}
              onChange={(e) => setMonth(e.target.value)}
              className="w-[178px] h-9 bg-white text-sm"
            />
            <Button asChild size="sm" variant="outline">
              <a href={reportsApi.csvUrl("invoices", month)}>
                <Download className="h-4 w-4 text-slate-500" />
                Sales CSV
              </a>
            </Button>
            <Button asChild size="sm" variant="outline">
              <a href={reportsApi.csvUrl("vendor_bills", month)}>
                <Download className="h-4 w-4 text-[#C2410C]" />
                Vendor Bills CSV
              </a>
            </Button>
          </>
        }
      />

      {loading ? (
        <div className="space-y-5">
          <KpiGridSkeleton count={3} />
          <Card className="p-6">
            <Skeleton className="h-5 w-52 mb-4" />
            <Skeleton className="h-[300px] w-full rounded-lg" />
          </Card>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <StatCard
              label={`Output GST · Sales (${data?.sales.count || 0} bills)`}
              value={formatINR(salesTax)}
              subtitle={`Taxable value: ${formatINR(data?.sales.taxable)}`}
              icon={Receipt}
              accent="navy"
            />
            <StatCard
              label={`Input GST ITC · Vendors (${data?.purchases.count || 0} bills)`}
              value={formatINR(purchaseTax)}
              subtitle={`Taxable value: ${formatINR(data?.purchases.taxable)}`}
              icon={Wallet}
              accent="emerald"
            />
            <StatCard
              label="Net GST Payable (est.)"
              value={formatINR(data?.net_gst_payable)}
              subtitle="Output GST minus vendor ITC"
              icon={Scale}
              accent={Number(data?.net_gst_payable || 0) > 0 ? "orange" : "emerald"}
              valueClassName={
                Number(data?.net_gst_payable || 0) > 0
                  ? "text-[#C2410C]"
                  : "text-[#067647]"
              }
            />
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
            <Card className="xl:col-span-8">
              <CardHeader className="pb-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <CardTitle>Last 6 Months — Sales vs Vendor Bills</CardTitle>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Monthly gross billed totals
                    </p>
                  </div>
                  <div className="flex items-center gap-4 text-xs text-slate-600">
                    <span className="inline-flex items-center gap-1.5 font-medium">
                      <span className="h-2.5 w-2.5 rounded-sm bg-[#0F172A]" />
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
                    description="Create invoices or vendor bills to view the 6-month trend."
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
                        width={60}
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
                        fill="#0F172A"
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
                  Period: {data?.month || month}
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
