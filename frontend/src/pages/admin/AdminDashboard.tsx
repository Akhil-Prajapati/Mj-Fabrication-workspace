import { useEffect, useState } from "react";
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
  Truck,
  AlertTriangle,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  reportsApi,
  formatINR,
  type DashboardData,
  type DocType,
} from "@/api/phpClient";
import { toast } from "@/hooks/use-toast";

const DOC_LABEL: Record<DocType, string> = {
  quotation: "Quote",
  invoice: "Invoice",
  challan: "Challan",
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
  new: "bg-blue-50 text-blue-700 border-blue-200",
  contacted: "bg-amber-50 text-amber-700 border-amber-200",
  quoted: "bg-indigo-50 text-indigo-700 border-indigo-200",
  won: "bg-emerald-50 text-emerald-700 border-emerald-200",
  lost: "bg-slate-100 text-slate-500 border-slate-200",
};

const AdminDashboard = () => {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    reportsApi
      .dashboard()
      .then((res) => {
        if (active) setData(res);
      })
      .catch((err) => {
        if (active) {
          toast({
            title: "Could not load dashboard",
            description: err.message,
            variant: "destructive",
          });
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20 text-slate-500 gap-2">
        <Loader2 className="w-5 h-5 animate-spin text-[#1558B0]" />
        Loading overview...
      </div>
    );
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
      {/* Quick Action Bar */}
      <div className="bg-white border border-[#DDE5F0] rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-[#0F172A]">Quick Actions</h2>
          <p className="text-xs text-slate-500">
            Period: {data?.month || "Current Month"}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to="/admin/invoices?new=quotation">
            <Button size="sm" className="mj-press bg-[#1558B0] hover:bg-[#0F448B] text-white rounded-xl gap-1.5">
              <Plus className="w-4 h-4" /> New Quotation
            </Button>
          </Link>
          <Link to="/admin/invoices?new=invoice">
            <Button size="sm" variant="outline" className="mj-press rounded-xl gap-1.5 border-[#DDE5F0] text-slate-700 hover:bg-[#EFF6FF] hover:text-[#1558B0] hover:border-[#1558B0]/35">
              <FileText className="w-4 h-4 text-[#1558B0]" /> New Invoice
            </Button>
          </Link>
          <Link to="/admin/clients">
            <Button size="sm" variant="outline" className="mj-press rounded-xl gap-1.5 border-[#DDE5F0] text-slate-700 hover:bg-emerald-50 hover:text-emerald-700 hover:border-emerald-300">
              <Users className="w-4 h-4 text-emerald-600" /> Record Payment
            </Button>
          </Link>
          <Link to="/admin/workers">
            <Button size="sm" variant="outline" className="mj-press rounded-xl gap-1.5 border-[#DDE5F0] text-slate-700 hover:bg-[#FFF3EB] hover:text-[#CF5810] hover:border-[#EA6A1A]/35">
              <HardHat className="w-4 h-4 text-[#EA6A1A]" /> Mark Attendance
            </Button>
          </Link>
          <Link to="/admin/inventory">
            <Button size="sm" variant="outline" className="mj-press rounded-xl gap-1.5 border-[#DDE5F0] text-slate-700 hover:bg-[#EFF6FF] hover:text-[#1558B0] hover:border-[#1558B0]/35">
              <Package className="w-4 h-4 text-slate-500" /> Stock In / Out
            </Button>
          </Link>
        </div>
      </div>

      {/* Primary KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          title="Sales This Month"
          value={formatINR(k.month_sales)}
          subtitle={`Collected: ${formatINR(k.month_collected)}`}
          icon={IndianRupee}
          accent="blue"
        />
        <KpiCard
          title="Client Receivables"
          value={formatINR(k.total_receivable)}
          subtitle="Pending across invoices"
          icon={ArrowDownLeft}
          accent="emerald"
          href="/admin/clients"
        />
        <KpiCard
          title="Vendor Payables"
          value={formatINR(k.total_payable)}
          subtitle={`Month bills: ${formatINR(k.month_vendor_bills)}`}
          icon={ArrowUpRight}
          accent="orange"
          href="/admin/vendors"
        />
        <KpiCard
          title="Stock Value"
          value={formatINR(k.stock_value)}
          subtitle={
            k.low_stock > 0
              ? `${k.low_stock} item(s) low stock`
              : "All materials healthy"
          }
          icon={k.low_stock > 0 ? AlertTriangle : Package}
          accent={k.low_stock > 0 ? "red" : "slate"}
          href="/admin/inventory"
        />
      </div>

      {/* Secondary Snapshot Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <MiniStat
          label="Open Quotations"
          value={String(k.open_quotes)}
          icon={FileText}
          to="/admin/invoices?tab=quotation"
        />
        <MiniStat
          label="New Website Enquiries"
          value={String(k.new_enquiries)}
          icon={MessageSquare}
          to="/admin/inquiries"
        />
        <MiniStat
          label="Active Workers"
          value={String(k.active_workers)}
          icon={HardHat}
          to="/admin/workers"
        />
        <MiniStat
          label="Low Stock Alerts"
          value={String(k.low_stock)}
          icon={Truck}
          to="/admin/inventory"
        />
      </div>

      {/* Recent Tables */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2 border-[#DDE5F0] rounded-2xl shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <CardTitle className="text-base font-bold text-[#0F172A]">
              Recent Documents
            </CardTitle>
            <Link
              to="/admin/invoices"
              className="text-xs font-semibold text-[#1558B0] hover:underline"
            >
              View all
            </Link>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-[#F8FAFC] border-y border-[#EDF2F7] text-xs text-slate-500">
                  <tr>
                    <th className="text-left py-2.5 px-4 font-semibold whitespace-nowrap">Number</th>
                    <th className="text-left py-2.5 px-4 font-semibold whitespace-nowrap">Party</th>
                    <th className="text-left py-2.5 px-4 font-semibold whitespace-nowrap">Type</th>
                    <th className="text-right py-2.5 px-4 font-semibold whitespace-nowrap">Amount</th>
                    <th className="text-center py-2.5 px-4 font-semibold whitespace-nowrap">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EDF2F7]">
                  {(data?.recent_documents || []).length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-slate-400">
                        No documents yet. Create your first quotation.
                      </td>
                    </tr>
                  ) : (
                    data?.recent_documents.map((doc) => (
                      <tr key={doc.id} className="hover:bg-[#F8FAFC]">
                        <td className="py-2.5 px-4 font-semibold text-[#0F172A] whitespace-nowrap">
                          {doc.doc_number}
                        </td>
                        <td className="py-2.5 px-4 text-slate-700 truncate max-w-[180px]">
                          {doc.party_name}
                        </td>
                        <td className="py-2.5 px-4 text-xs text-slate-500 whitespace-nowrap">
                          {DOC_LABEL[doc.doc_type]}
                        </td>
                        <td className="py-2.5 px-4 text-right font-semibold text-[#0F172A] whitespace-nowrap tabular-nums">
                          {formatINR(doc.grand_total)}
                        </td>
                        <td className="py-2.5 px-4 text-center whitespace-nowrap">
                          <span
                            className={`inline-block text-[11px] font-semibold px-2.5 py-0.5 rounded-full border capitalize ${
                              STATUS_BADGE[doc.status] || STATUS_BADGE.draft
                            }`}
                          >
                            {doc.status.replace("_", " ")}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        <Card className="border-[#DDE5F0] rounded-2xl shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <CardTitle className="text-base font-bold text-[#0F172A]">
              Recent Enquiries
            </CardTitle>
            <Link
              to="/admin/inquiries"
              className="text-xs font-semibold text-[#1558B0] hover:underline"
            >
              Open inbox
            </Link>
          </CardHeader>
          <CardContent className="space-y-3">
            {(data?.recent_enquiries || []).length === 0 ? (
              <p className="py-6 text-center text-sm text-slate-400">
                No website enquiries yet.
              </p>
            ) : (
              data?.recent_enquiries.map((enq) => (
                <div
                  key={enq.id}
                  className="p-3 rounded-xl border border-[#EDF2F7] bg-[#F8FAFC] flex items-start justify-between gap-2"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#0F172A] truncate">
                      {enq.name}
                    </p>
                    <p className="text-xs text-slate-500">{enq.phone}</p>
                    {enq.project_type && (
                      <p className="text-[11px] text-slate-600 mt-0.5 truncate">
                        {enq.project_type.replace(/-/g, " ")}
                      </p>
                    )}
                  </div>
                  <span
                    className={`shrink-0 text-[10px] font-semibold px-2 py-0.5 rounded-full border capitalize ${
                      STATUS_BADGE[enq.status] || STATUS_BADGE.new
                    }`}
                  >
                    {enq.status}
                  </span>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

function KpiCard({
  title,
  value,
  subtitle,
  icon: Icon,
  accent,
  href,
}: {
  title: string;
  value: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
  accent: "blue" | "emerald" | "orange" | "red" | "slate";
  href?: string;
}) {
  const palette = {
    blue: "bg-blue-50 text-[#1558B0]",
    emerald: "bg-emerald-50 text-emerald-700",
    orange: "bg-orange-50 text-orange-700",
    red: "bg-red-50 text-red-700",
    slate: "bg-slate-100 text-slate-700",
  }[accent];

  const inner = (
    <Card className="border-[#DDE5F0] rounded-2xl shadow-sm hover:border-[#1558B0]/40 transition-colors h-full">
      <CardContent className="p-5 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold text-slate-500">{title}</p>
          <p className="text-2xl font-extrabold text-[#0F172A] mt-1 tracking-tight tabular-nums">
            {value}
          </p>
          <p className="text-xs text-slate-500 mt-1">{subtitle}</p>
        </div>
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${palette}`}>
          <Icon className="w-5 h-5" />
        </div>
      </CardContent>
    </Card>
  );

  return href ? <Link to={href}>{inner}</Link> : inner;
}

function MiniStat({
  label,
  value,
  icon: Icon,
  to,
}: {
  label: string;
  value: string;
  icon: React.ComponentType<{ className?: string }>;
  to: string;
}) {
  return (
    <Link
      to={to}
      className="group bg-white border border-[#DDE5F0] rounded-2xl px-4 py-3.5 flex items-center justify-between hover:border-[#1558B0]/40 hover:bg-[#F8FBFF] hover:shadow-sm transition-all duration-150 active:scale-[0.99]"
    >
      <div>
        <p className="text-xs text-slate-500 font-medium">{label}</p>
        <p className="text-xl font-bold text-[#0F172A] mt-0.5 tabular-nums">{value}</p>
      </div>
      <Icon className="w-5 h-5 text-slate-400 group-hover:text-[#1558B0] transition-colors duration-150" />
    </Link>
  );
}

export default AdminDashboard;
