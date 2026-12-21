import { useEffect, useState } from "react";
import { Download, Loader2 } from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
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

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <Input
            type="month"
            aria-label="Select report month"
            value={month}
            onChange={(e) => setMonth(e.target.value)}
            className="w-[196px] h-9 rounded-xl bg-white border-[#DDE5F0] text-sm"
          />
          <span className="text-xs text-slate-500">
            Monthly GST &amp; cash-flow summary
          </span>
        </div>
        <div className="flex flex-wrap gap-2">
          <a href={reportsApi.csvUrl("invoices", month)}>
            <Button
              size="sm"
              variant="outline"
              className="mj-press h-9 rounded-xl gap-1.5 border-[#DDE5F0] bg-white text-slate-700 hover:bg-[#EFF6FF] hover:text-[#1558B0] hover:border-[#1558B0]/35"
            >
              <Download className="w-4 h-4 text-[#1558B0]" /> Sales CSV
            </Button>
          </a>
          <a href={reportsApi.csvUrl("vendor_bills", month)}>
            <Button
              size="sm"
              variant="outline"
              className="mj-press h-9 rounded-xl gap-1.5 border-[#DDE5F0] bg-white text-slate-700 hover:bg-[#FFF3EB] hover:text-[#CF5810] hover:border-[#EA6A1A]/35"
            >
              <Download className="w-4 h-4 text-[#EA6A1A]" /> Vendor Bills CSV
            </Button>
          </a>
        </div>
      </div>

      {loading ? (
        <div className="py-16 text-center text-slate-500">
          <Loader2 className="w-5 h-5 animate-spin inline mr-2 text-[#1558B0]" />
          Loading report...
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Card className="border-[#DDE5F0] rounded-2xl">
              <CardContent className="p-5">
                <p className="text-xs font-semibold text-slate-500">
                  Output GST (Sales · {data?.sales.count || 0} bills)
                </p>
                <p className="text-2xl font-extrabold text-[#1558B0] mt-1 tabular-nums">
                  {formatINR(salesTax)}
                </p>
                <p className="text-xs text-slate-500 mt-1 tabular-nums">
                  Taxable: {formatINR(data?.sales.taxable)}
                </p>
              </CardContent>
            </Card>
            <Card className="border-[#DDE5F0] rounded-2xl">
              <CardContent className="p-5">
                <p className="text-xs font-semibold text-slate-500">
                  Input GST ITC (Vendors · {data?.purchases.count || 0} bills)
                </p>
                <p className="text-2xl font-extrabold text-emerald-700 mt-1 tabular-nums">
                  {formatINR(purchaseTax)}
                </p>
                <p className="text-xs text-slate-500 mt-1 tabular-nums">
                  Taxable: {formatINR(data?.purchases.taxable)}
                </p>
              </CardContent>
            </Card>
            <Card className="border-[#DDE5F0] rounded-2xl">
              <CardContent className="p-5">
                <p className="text-xs font-semibold text-slate-500">
                  Net GST Payable (est.)
                </p>
                <p
                  className={`text-2xl font-extrabold mt-1 tabular-nums ${
                    Number(data?.net_gst_payable || 0) > 0
                      ? "text-orange-600"
                      : "text-emerald-700"
                  }`}
                >
                  {formatINR(data?.net_gst_payable)}
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  Output GST minus Vendor ITC
                </p>
              </CardContent>
            </Card>
          </div>

          <Card className="border-[#DDE5F0] rounded-2xl">
            <CardHeader>
              <CardTitle className="text-base font-bold text-[#0F172A]">
                Last 6 Months — Sales vs Vendor Bills
              </CardTitle>
            </CardHeader>
            <CardContent className="h-[320px]">
              {(data?.trend || []).length === 0 ? (
                <div className="h-full flex items-center justify-center text-sm text-slate-400">
                  No invoice or vendor bill history yet.
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data?.trend || []}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                    <XAxis dataKey="ym" tick={{ fontSize: 12 }} />
                    <YAxis tick={{ fontSize: 12 }} />
                    <Tooltip
                      formatter={(val: number) => formatINR(val)}
                    />
                    <Legend />
                    <Bar
                      dataKey="sales"
                      name="Sales Invoices"
                      fill="#1558B0"
                      radius={[6, 6, 0, 0]}
                    />
                    <Bar
                      dataKey="vendor_bills"
                      name="Vendor Bills"
                      fill="#F97316"
                      radius={[6, 6, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
};

export default Reports;
