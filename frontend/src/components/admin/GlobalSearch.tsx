import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search,
  LayoutDashboard,
  MessageSquare,
  FileText,
  Users,
  Truck,
  HardHat,
  Package,
  BarChart3,
  Building2,
  Plus,
  ArrowRight,
  Loader2,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  financeApi,
  partiesApi,
  materialsApi,
  enquiriesApi,
  formatINR,
} from "@/api/phpClient";
import { useUserStore } from "@/stores/user-store";
import { isOwnerRole } from "@/components/auth/AuthGuard";

interface SearchItem {
  id: string;
  group: string;
  label: string;
  subtitle?: string;
  path: string;
  icon: React.ComponentType<{ className?: string }>;
  keywords?: string;
}

const STATIC_ITEMS: SearchItem[] = [
  { id: "nav-dashboard", group: "Pages", label: "Dashboard", subtitle: "Workshop overview & KPIs", path: "/admin/dashboard", icon: LayoutDashboard, keywords: "home overview stats" },
  { id: "nav-inquiries", group: "Pages", label: "Enquiries", subtitle: "Website leads & follow-ups", path: "/admin/inquiries", icon: MessageSquare, keywords: "leads inbox quotes contact" },
  { id: "nav-invoices", group: "Pages", label: "Quotes & Billing", subtitle: "Quotations, tax invoices & challans", path: "/admin/invoices", icon: FileText, keywords: "gst bill invoice quotation challan" },
  { id: "nav-clients", group: "Pages", label: "Clients & Payments", subtitle: "Customer ledgers & receipts", path: "/admin/clients", icon: Users, keywords: "customers receivables payment" },
  { id: "nav-vendors", group: "Pages", label: "Vendors", subtitle: "Supplier bills & payouts", path: "/admin/vendors", icon: Truck, keywords: "suppliers payables" },
  { id: "nav-workers", group: "Pages", label: "Workers", subtitle: "Attendance, advances & payroll", path: "/admin/workers", icon: HardHat, keywords: "staff payroll attendance upad" },
  { id: "nav-inventory", group: "Pages", label: "Materials & Stock", subtitle: "Raw steel stock & movements", path: "/admin/inventory", icon: Package, keywords: "inventory stock pipe sheet" },
  { id: "nav-reports", group: "Pages", label: "Reports & GST", subtitle: "Monthly tax summary & CSV exports", path: "/admin/reports", icon: BarChart3, keywords: "gst csv export analytics" },
  { id: "nav-profile", group: "Pages", label: "Company Profile", subtitle: "GSTIN, bank details & password", path: "/admin/profile", icon: Building2, keywords: "settings bank password prefix" },
  { id: "act-quote", group: "Quick Actions", label: "New Quotation", subtitle: "Create a client quotation", path: "/admin/invoices?new=quotation", icon: Plus, keywords: "create quote" },
  { id: "act-invoice", group: "Quick Actions", label: "New Tax Invoice", subtitle: "Create a GST sales invoice", path: "/admin/invoices?new=invoice", icon: Plus, keywords: "create bill gst invoice" },
  { id: "act-challan", group: "Quick Actions", label: "New Delivery Challan", subtitle: "Dispatch material challan", path: "/admin/invoices?new=challan", icon: Plus, keywords: "create dispatch" },
  { id: "act-vendor-bill", group: "Quick Actions", label: "Record Vendor Bill", subtitle: "Enter supplier purchase bill", path: "/admin/invoices?new=vendor_bill", icon: Plus, keywords: "purchase bill" },
];

export const GlobalSearch = () => {
  const navigate = useNavigate();
  const user = useUserStore((s) => s.user);
  const isOwner = isOwnerRole(user?.role as string);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [liveItems, setLiveItems] = useState<SearchItem[]>([]);
  const [loadingLive, setLoadingLive] = useState(false);
  const [liveLoaded, setLiveLoaded] = useState(false);

  // Cmd/Ctrl + K keyboard shortcut
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // Reset search on close
  useEffect(() => {
    if (!open) {
      setQuery("");
    }
  }, [open]);

  // Lazily fetch real records once when the user starts searching in the palette
  useEffect(() => {
    if (!open || liveLoaded || query.trim().length < 2) return;
    let active = true;
    setLoadingLive(true);
    Promise.allSettled([
      financeApi.list(isOwner ? "all" : "invoice"),
      partiesApi.list("all"),
      ...(isOwner ? [materialsApi.list(), enquiriesApi.list("all")] : []),
    ])
      .then((results) => {
        const [docsRes, partiesRes, matsRes, enqRes] = results;
        if (!active) return;
        const items: SearchItem[] = [];
        if (docsRes?.status === "fulfilled") {
          (docsRes.value.data || []).slice(0, 80).forEach((d) => {
            items.push({
              id: `doc-${d.id}`,
              group: "Documents",
              label: `${d.doc_number} — ${d.party_name}`,
              subtitle: `${d.doc_type.replace("_", " ")} · ${formatINR(d.grand_total)}`,
              path: `/admin/invoices?tab=${d.doc_type}`,
              icon: FileText,
              keywords: `${d.doc_number} ${d.party_name} ${d.site_name || ""}`,
            });
          });
        }
        if (partiesRes?.status === "fulfilled") {
          (partiesRes.value.data || []).slice(0, 80).forEach((p) => {
            const isVendor = p.party_type === "vendor";
            items.push({
              id: `party-${p.id}`,
              group: isVendor ? "Vendors" : "Clients",
              label: p.name,
              subtitle: [p.company_name, p.phone, p.gstin].filter(Boolean).join(" · ") || undefined,
              path: isVendor ? "/admin/vendors" : "/admin/clients",
              icon: isVendor ? Truck : Users,
              keywords: `${p.name} ${p.company_name || ""} ${p.phone || ""} ${p.gstin || ""}`,
            });
          });
        }
        if (isOwner && matsRes?.status === "fulfilled") {
          (matsRes.value.data as Array<{ id: number; name: string; stock_qty: number; unit: string; category?: string; hsn_code?: string; grade_spec?: string }> || []).slice(0, 120).forEach((m) => {
            items.push({
              id: `mat-${m.id}`,
              group: "Materials",
              label: m.name,
              subtitle: `${m.stock_qty} ${m.unit}${m.category ? ` · ${m.category}` : ""}`,
              path: "/admin/inventory",
              icon: Package,
              keywords: `${m.name} ${m.category || ""} ${m.hsn_code || ""} ${m.grade_spec || ""}`,
            });
          });
        }
        if (isOwner && enqRes?.status === "fulfilled") {
          (enqRes.value.data as Array<{ id: number; name: string; phone: string; email?: string; project_type?: string }> || []).slice(0, 50).forEach((enq) => {
            items.push({
              id: `enq-${enq.id}`,
              group: "Enquiries",
              label: enq.name,
              subtitle: `${enq.phone}${enq.project_type ? ` · ${enq.project_type.replace(/-/g, " ")}` : ""}`,
              path: "/admin/inquiries",
              icon: MessageSquare,
              keywords: `${enq.name} ${enq.phone} ${enq.email || ""} ${enq.project_type || ""}`,
            });
          });
        }
        setLiveItems(items);
        setLiveLoaded(true);
      })
      .finally(() => {
        if (active) setLoadingLive(false);
      });
    return () => {
      active = false;
    };
  }, [open, query, liveLoaded, isOwner]);

  const roleStaticItems = useMemo(() => {
    if (isOwner) return STATIC_ITEMS;
    const allowedPaths = new Set([
      "/admin/invoices",
      "/admin/clients",
      "/admin/vendors",
      "/admin/reports",
    ]);
    return STATIC_ITEMS.filter((item) => allowedPaths.has(item.path));
  }, [isOwner]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const pool =
      q.length >= 2 ? [...roleStaticItems, ...liveItems] : roleStaticItems;
    if (!q) return roleStaticItems;
    return pool
      .filter((item) =>
        `${item.label} ${item.subtitle || ""} ${item.keywords || ""}`
          .toLowerCase()
          .includes(q)
      )
      .slice(0, 20);
  }, [query, liveItems, roleStaticItems]);

  const grouped = useMemo(() => {
    const map = new Map<string, SearchItem[]>();
    filtered.forEach((item) => {
      const list = map.get(item.group) || [];
      list.push(item);
      map.set(item.group, list);
    });
    return Array.from(map.entries());
  }, [filtered]);

  const handleSelect = (path: string) => {
    setOpen(false);
    navigate(path);
  };

  return (
    <>
      {/* Desktop search trigger */}
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="hidden sm:flex items-center gap-2.5 h-9 w-56 md:w-72 lg:w-80 rounded-lg border border-border bg-[#F8F9FB] px-3 text-left text-[13px] text-slate-400 transition-colors hover:border-[#C5CAD3] hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/30"
      >
        <Search className="h-4 w-4 shrink-0 text-slate-400" />
        <span className="flex-1 truncate">Search pages, bills, parties...</span>
        <kbd className="hidden md:inline-flex items-center rounded-md border border-[#E2E5EA] bg-white px-1.5 py-0.5 font-sans text-[10px] font-semibold text-slate-500">
          Ctrl K
        </kbd>
      </button>

      {/* Mobile icon trigger */}
      <button
        type="button"
        aria-label="Open global search"
        onClick={() => setOpen(true)}
        className="inline-flex sm:hidden h-9 w-9 items-center justify-center rounded-lg border border-border bg-[#F8F9FB] text-slate-600 hover:bg-muted"
      >
        <Search className="h-4 w-4" />
      </button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-xl p-0 gap-0 overflow-hidden rounded-2xl [&>button]:hidden">
          <DialogTitle className="sr-only">Global Search</DialogTitle>
          <div className="flex items-center gap-2.5 border-b border-border px-4 py-3">
            <Search className="h-4 w-4 shrink-0 text-slate-400" />
            <input
              autoFocus
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Jump to a page, action, invoice, party, or material..."
              className="flex-1 bg-transparent text-sm text-[#0F172A] placeholder:text-slate-400 focus:outline-none"
            />
            {loadingLive && (
              <Loader2 className="h-4 w-4 shrink-0 animate-spin text-[#C2410C]" />
            )}
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-md border border-border bg-[#F8F9FB] px-1.5 py-0.5 text-[10px] font-semibold text-slate-500 hover:text-[#0F172A]"
            >
              Esc
            </button>
          </div>

          <div className="max-h-[60vh] overflow-y-auto p-2">
            {grouped.length === 0 ? (
              <div className="py-10 text-center text-sm text-slate-400">
                No matches for &ldquo;{query}&rdquo;.
              </div>
            ) : (
              grouped.map(([groupName, items]) => (
                <div key={groupName} className="mb-2 last:mb-0">
                  <p className="px-2.5 py-1.5 text-[10.5px] font-semibold uppercase tracking-[0.06em] text-slate-400">
                    {groupName}
                  </p>
                  <div className="space-y-0.5">
                    {items.map((item) => {
                      const Icon = item.icon;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => handleSelect(item.path)}
                          className="group flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-left transition-colors hover:bg-[#F6F7F9] focus-visible:outline-none focus-visible:bg-[#FFF4EC]"
                        >
                          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-border bg-white text-slate-500 group-hover:border-[#FBD3B6] group-hover:bg-[#FFF4EC] group-hover:text-[#C2410C]">
                            <Icon className="h-4 w-4" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="text-[13px] font-medium text-[#0F172A] truncate">
                              {item.label}
                            </p>
                            {item.subtitle && (
                              <p className="text-[11.5px] text-slate-500 truncate capitalize">
                                {item.subtitle}
                              </p>
                            )}
                          </div>
                          <ArrowRight className="h-3.5 w-3.5 shrink-0 text-slate-300 transition-transform group-hover:translate-x-0.5 group-hover:text-[#C2410C]" />
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};
