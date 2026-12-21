import { useState } from "react";
import { Link, useNavigate, useLocation, Outlet } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  Menu,
  X,
  LayoutDashboard,
  FileText,
  Users,
  Truck,
  HardHat,
  Package,
  MessageSquare,
  BarChart3,
  Building2,
  LogOut,
  ExternalLink,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  ChevronDown,
  FilePlus2,
  Receipt,
  ClipboardList,
} from "lucide-react";
import { authApi } from "@/api/phpClient";
import { useUserStore } from "@/stores/user-store";
import { GlobalSearch } from "@/components/admin/GlobalSearch";
import { cn } from "@/lib/utils";

const NAV_GROUPS = [
  {
    label: "Overview",
    items: [
      { name: "Dashboard", path: "/admin/dashboard", icon: LayoutDashboard },
      { name: "Enquiries", path: "/admin/inquiries", icon: MessageSquare },
    ],
  },
  {
    label: "Accounts & Billing",
    items: [
      { name: "Quotes & Billing", path: "/admin/invoices", icon: FileText },
      { name: "Clients & Payments", path: "/admin/clients", icon: Users },
      { name: "Vendors", path: "/admin/vendors", icon: Truck },
    ],
  },
  {
    label: "Workshop",
    items: [
      { name: "Workers", path: "/admin/workers", icon: HardHat },
      { name: "Materials & Stock", path: "/admin/inventory", icon: Package },
    ],
  },
  {
    label: "Settings",
    items: [
      { name: "Reports & GST", path: "/admin/reports", icon: BarChart3 },
      { name: "Company Profile", path: "/admin/profile", icon: Building2 },
    ],
  },
];

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "MJ";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

const AdminLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(() => {
    try {
      return localStorage.getItem("mj_admin_sidebar_collapsed") === "1";
    } catch {
      return false;
    }
  });
  const navigate = useNavigate();
  const location = useLocation();
  const user = useUserStore((s) => s.user);
  const setUser = useUserStore((s) => s.setUser);
  const setIsAuthenticated = useUserStore((s) => s.setIsAuthenticated);

  const toggleCollapsed = () => {
    setCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem("mj_admin_sidebar_collapsed", next ? "1" : "0");
      } catch {
        // ignore storage restrictions
      }
      return next;
    });
  };

  const handleLogout = async () => {
    try {
      await authApi.logout();
    } catch {
      // ignore
    }
    setUser(null);
    setIsAuthenticated(false);
    navigate("/admin");
  };

  const isActive = (path: string) =>
    location.pathname === path ||
    (path === "/admin/clients" && location.pathname === "/admin/customers") ||
    (path === "/admin/profile" && location.pathname === "/admin/company");

  const activeItem = NAV_GROUPS.flatMap((g) => g.items).find((i) =>
    isActive(i.path)
  );
  const activeTitle = activeItem?.name || "Admin Portal";

  const displayName =
    (user?.displayName as string) || (user?.name as string) || "Admin";
  const userRole = (user?.role as string) || "owner";
  const initials = getInitials(displayName);

  return (
    <div className="min-h-screen bg-[#F6F7F9] flex print:bg-white">
      {/* Deep Navy Sidebar */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex flex-col bg-[#0B172A] border-r border-[#1C2E47] text-slate-200 transition-[width,transform] duration-200 ease-out lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 print:hidden",
          sidebarOpen ? "translate-x-0 w-[252px]" : "-translate-x-full w-[252px]",
          collapsed ? "lg:w-[72px]" : "lg:w-[252px]"
        )}
      >
        {/* Brand Area */}
        <div
          className={cn(
            "flex h-16 shrink-0 items-center border-b border-[#1C2E47]",
            collapsed ? "lg:justify-center lg:px-2 px-4 justify-between" : "justify-between px-4"
          )}
        >
          <Link
            to="/admin/dashboard"
            className="flex items-center gap-3 min-w-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#EA6A1A] rounded-lg"
          >
            <div className="h-9 w-9 shrink-0 rounded-lg bg-gradient-to-br from-[#EA6A1A] to-[#C2410C] flex items-center justify-center shadow-[0_2px_8px_rgba(234,106,26,0.35)]">
              <span className="font-display text-white font-extrabold text-sm tracking-tight">
                MJ
              </span>
            </div>
            <div className={cn("min-w-0", collapsed && "lg:hidden")}>
              <h2 className="font-display text-[14px] font-bold text-white leading-tight truncate">
                MJ Fabrication
              </h2>
              <p className="text-[11px] text-slate-400 font-medium truncate">
                Accounts &amp; Workshop
              </p>
            </div>
          </Link>

          <Button
            variant="ghost"
            size="icon"
            aria-label="Close sidebar"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden h-8 w-8 rounded-lg text-slate-400 hover:bg-[#16263E] hover:text-white"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>

        {/* Navigation Groups */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
          {NAV_GROUPS.map((group) => (
            <div key={group.label}>
              <p
                className={cn(
                  "px-2.5 mb-1.5 text-[10.5px] font-semibold uppercase tracking-[0.06em] text-slate-500",
                  collapsed && "lg:hidden"
                )}
              >
                {group.label}
              </p>
              <div className="space-y-0.5">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active = isActive(item.path);
                  const linkNode = (
                    <Link
                      key={item.path}
                      to={item.path}
                      onClick={() => setSidebarOpen(false)}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "group relative flex items-center rounded-lg text-[13.5px] font-medium transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#EA6A1A]",
                        collapsed
                          ? "lg:h-10 lg:w-10 lg:mx-auto lg:justify-center lg:px-0 gap-3 px-3 py-2"
                          : "gap-3 px-3 py-2",
                        active
                          ? "bg-[#16263E] text-white"
                          : "text-slate-300/80 hover:bg-[#132238] hover:text-white"
                      )}
                    >
                      {active && (
                        <span
                          aria-hidden="true"
                          className="absolute left-0 top-1/2 -translate-y-1/2 h-5 w-[3px] rounded-r-full bg-[#EA6A1A]"
                        />
                      )}
                      <Icon
                        strokeWidth={1.75}
                        className={cn(
                          "h-4 w-4 shrink-0 transition-colors",
                          active
                            ? "text-[#F59150]"
                            : "text-slate-400 group-hover:text-slate-200"
                        )}
                      />
                      <span className={cn("truncate", collapsed && "lg:hidden")}>
                        {item.name}
                      </span>
                    </Link>
                  );

                  return collapsed ? (
                    <Tooltip key={item.path} delayDuration={150}>
                      <TooltipTrigger asChild>{linkNode}</TooltipTrigger>
                      <TooltipContent
                        side="right"
                        className="hidden lg:block bg-[#0F172A] text-white border-[#1C2E47] text-xs font-medium"
                      >
                        {item.name}
                      </TooltipContent>
                    </Tooltip>
                  ) : (
                    linkNode
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Sidebar Footer */}
        <div className="shrink-0 border-t border-[#1C2E47] p-3 space-y-2">
          <button
            type="button"
            onClick={toggleCollapsed}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className={cn(
              "hidden lg:flex w-full items-center rounded-lg py-2 text-xs font-medium text-slate-400 transition-colors hover:bg-[#132238] hover:text-slate-100",
              collapsed ? "justify-center px-0" : "gap-2.5 px-3"
            )}
          >
            {collapsed ? (
              <PanelLeftOpen className="h-4 w-4 shrink-0" />
            ) : (
              <>
                <PanelLeftClose className="h-4 w-4 shrink-0" />
                <span>Collapse sidebar</span>
              </>
            )}
          </button>

          <div
            className={cn(
              "flex items-center rounded-lg bg-[#112036] border border-[#1C2E47] p-2",
              collapsed ? "lg:justify-center gap-2.5 lg:gap-0" : "gap-2.5"
            )}
          >
            <div className="h-8 w-8 shrink-0 rounded-full bg-[#1C2E47] border border-[#EA6A1A]/40 flex items-center justify-center text-[11px] font-bold text-[#F59150]">
              {initials}
            </div>
            <div className={cn("min-w-0 flex-1", collapsed && "lg:hidden")}>
              <p className="text-xs font-semibold text-white truncate">
                {displayName}
              </p>
              <p className="text-[11px] text-slate-400 capitalize truncate">
                {userRole}
              </p>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              title="Logout"
              aria-label="Logout"
              className={cn(
                "h-7 w-7 shrink-0 inline-flex items-center justify-center rounded-md text-slate-400 transition-colors hover:bg-red-500/15 hover:text-red-300",
                collapsed && "lg:hidden"
              )}
            >
              <LogOut className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0 overflow-x-clip">
        {/* Sticky Clean Header */}
        <header className="sticky top-0 z-30 h-16 bg-white/95 backdrop-blur-sm border-b border-border px-4 sm:px-6 lg:px-7 flex items-center justify-between gap-3 print:hidden">
          <div className="flex items-center gap-3 min-w-0">
            <Button
              variant="ghost"
              size="icon"
              aria-label="Open navigation menu"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden h-9 w-9 shrink-0 rounded-lg"
            >
              <Menu className="h-5 w-5" />
            </Button>
            <div className="min-w-0 flex items-center gap-2">
              <span className="hidden xl:inline text-xs font-medium text-slate-400 whitespace-nowrap">
                MJ Fabrication
              </span>
              <span className="hidden xl:inline text-slate-300">/</span>
              <h1 className="font-display text-[15px] sm:text-base font-semibold text-[#0F172A] truncate">
                {activeTitle}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <GlobalSearch />

            {/* Quick Create Menu */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  size="sm"
                  className="h-9 gap-1.5 rounded-lg bg-primary text-primary-foreground hover:bg-[hsl(var(--primary-hover))] px-3"
                >
                  <Plus className="h-4 w-4" />
                  <span className="hidden sm:inline">New</span>
                  <ChevronDown className="hidden sm:inline h-3.5 w-3.5 opacity-80" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-52">
                <DropdownMenuLabel className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Quick Create
                </DropdownMenuLabel>
                <DropdownMenuItem onClick={() => navigate("/admin/invoices?new=quotation")}>
                  <FilePlus2 className="mr-2 h-4 w-4 text-[#C2410C]" />
                  New Quotation
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => navigate("/admin/invoices?new=invoice")}>
                  <Receipt className="mr-2 h-4 w-4 text-slate-500" />
                  New Tax Invoice
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => navigate("/admin/invoices?new=challan")}>
                  <ClipboardList className="mr-2 h-4 w-4 text-slate-500" />
                  Delivery Challan
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => navigate("/admin/invoices?new=vendor_bill")}>
                  <Truck className="mr-2 h-4 w-4 text-slate-500" />
                  Vendor Bill
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => navigate("/admin/workers")}>
                  <HardHat className="mr-2 h-4 w-4 text-slate-500" />
                  Mark Attendance
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => navigate("/admin/inventory")}>
                  <Package className="mr-2 h-4 w-4 text-slate-500" />
                  Update Stock
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            <Link
              to="/"
              target="_blank"
              rel="noopener noreferrer"
              title="Open public website"
              className="hidden md:inline-flex items-center gap-1.5 h-9 rounded-lg border border-border bg-white px-3 text-xs font-medium text-slate-700 transition-colors hover:bg-muted hover:text-[#0F172A] whitespace-nowrap"
            >
              Website
              <ExternalLink className="h-3.5 w-3.5 text-slate-400" />
            </Link>

            {/* User Account Menu */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  aria-label="Account menu"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border bg-[#0B172A] text-[11px] font-bold text-white transition-colors hover:border-[#EA6A1A] focus:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
                >
                  {initials}
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-52">
                <DropdownMenuLabel className="font-normal">
                  <div className="flex flex-col space-y-0.5">
                    <p className="text-sm font-semibold text-[#0F172A] truncate">
                      {displayName}
                    </p>
                    <p className="text-xs text-slate-500 capitalize">
                      {userRole}
                    </p>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => navigate("/admin/profile")}>
                  <Building2 className="mr-2 h-4 w-4 text-slate-500" />
                  Company Profile
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => navigate("/admin/reports")}>
                  <BarChart3 className="mr-2 h-4 w-4 text-slate-500" />
                  Reports &amp; GST
                </DropdownMenuItem>
                <DropdownMenuItem asChild className="md:hidden">
                  <a href="/" target="_blank" rel="noopener noreferrer">
                    <ExternalLink className="mr-2 h-4 w-4 text-slate-500" />
                    View Website
                  </a>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={handleLogout}
                  className="text-[#B42318] focus:bg-[#FEF3F2] focus:text-[#B42318]"
                >
                  <LogOut className="mr-2 h-4 w-4" />
                  Sign out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-7 max-w-[1440px] w-full mx-auto print:p-0 print:max-w-none">
          <Outlet />
        </main>
      </div>

      {/* Mobile drawer scrim */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-slate-950/50 backdrop-blur-[1px] z-40 lg:hidden print:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}
    </div>
  );
};

export default AdminLayout;
