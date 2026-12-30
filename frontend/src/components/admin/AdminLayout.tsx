import { Suspense, useEffect, useRef, useState } from "react";
import { Link, useNavigate, useLocation, Outlet } from "react-router-dom";
import gsap from "gsap";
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
  BookOpen,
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
  CalendarDays,
  Wallet,
  UsersRound,
  Wrench,
  KeyRound,
} from "lucide-react";
import { authApi } from "@/api/phpClient";
import { useUserStore } from "@/stores/user-store";
import { getDefaultAdminRoute, isOwnerRole } from "@/components/auth/AuthGuard";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "@/hooks/use-toast";
import { GlobalSearch } from "@/components/admin/GlobalSearch";
import { cn } from "@/lib/utils";

interface NavItemDef {
  name: string;
  path: string;
  icon: typeof LayoutDashboard;
  ownerOnly?: boolean;
  children?: Array<{
    name: string;
    path: string;
    icon: typeof LayoutDashboard;
  }>;
}

const NAV_GROUPS: Array<{ label: string; items: NavItemDef[] }> = [
  {
    label: "Overview",
    items: [
      { name: "Dashboard", path: "/admin/dashboard", icon: LayoutDashboard, ownerOnly: true },
      { name: "Enquiries", path: "/admin/inquiries", icon: MessageSquare, ownerOnly: true },
      { name: "Blog & Updates", path: "/admin/blog", icon: BookOpen, ownerOnly: true },
    ],
  },
  {
    label: "Accounts & Billing",
    items: [
      { name: "Invoices & Quotes", path: "/admin/invoices", icon: FileText },
      { name: "Clients & Payments", path: "/admin/clients", icon: Users },
      { name: "Vendors", path: "/admin/vendors", icon: Truck },
      { name: "Materials & Stock", path: "/admin/inventory", icon: Package, ownerOnly: true },
    ],
  },
  {
    label: "Workshop",
    items: [
      {
        name: "Workshop Mgmt",
        path: "/admin/workers",
        icon: Wrench,
        ownerOnly: true,
        children: [
          { name: "Workers & Payroll", path: "/admin/workers", icon: HardHat },
          {
            name: "Attendance Calendar",
            path: "/admin/workers?tab=attendance",
            icon: CalendarDays,
          },
          {
            name: "Advances & Payouts",
            path: "/admin/workers?tab=transactions",
            icon: Wallet,
          },
          {
            name: "Hired Teams",
            path: "/admin/workers?tab=teams",
            icon: UsersRound,
          },
        ],
      },
    ],
  },
  {
    label: "Settings",
    items: [
      { name: "Reports & GST", path: "/admin/reports", icon: BarChart3 },
      { name: "Company Profile", path: "/admin/profile", icon: Building2, ownerOnly: true },
    ],
  },
];

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "MJ";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

const AdminTabLoader = () => (
  <div className="min-h-[55vh] flex flex-col items-center justify-center gap-3">
    <div className="h-8 w-8 rounded-full border-2 border-[#1558B0]/20 border-t-[#1558B0] animate-spin" />
    <p className="text-xs font-medium text-slate-500">Loading module...</p>
  </div>
);

const AdminLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [pwOpen, setPwOpen] = useState(false);
  const [pwForm, setPwForm] = useState({ current: "", next: "", confirm: "" });
  const [pwSaving, setPwSaving] = useState(false);
  const [collapsed, setCollapsed] = useState(() => {
    try {
      return localStorage.getItem("mj_admin_sidebar_collapsed") === "1";
    } catch {
      return false;
    }
  });
  const outletRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const location = useLocation();
  const user = useUserStore((s) => s.user);
  const setUser = useUserStore((s) => s.setUser);
  const setIsAuthenticated = useUserStore((s) => s.setIsAuthenticated);

  // Smooth GSAP content reveal on tab switch (sidebar stays pinned and untouched)
  useEffect(() => {
    const el = outletRef.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        { opacity: 0, y: 10 },
        { opacity: 1, y: 0, duration: 0.28, ease: "power2.out", clearProps: "transform" }
      );
    }, el);
    return () => ctx.revert();
  }, [location.pathname]);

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
    if (import.meta.env.DEV) {
      try {
        sessionStorage.setItem("mjf_local_dev_logged_out", "1");
      } catch {
        // ignore storage restrictions
      }
    }
    try {
      await authApi.logout();
    } catch {
      // ignore
    }
    setUser(null);
    setIsAuthenticated(false);
    navigate("/admin");
  };

  const isActive = (path: string) => {
    const [basePath, qs] = path.split("?");
    if (qs) {
      return (
        location.pathname === basePath && location.search === `?${qs}`
      );
    }
    if (basePath === "/admin/workers") {
      return (
        location.pathname === "/admin/workers" &&
        (!location.search || location.search === "?tab=directory")
      );
    }
    return (
      location.pathname === basePath ||
      (basePath === "/admin/clients" &&
        location.pathname === "/admin/customers") ||
      (basePath === "/admin/profile" && location.pathname === "/admin/company")
    );
  };

  const isWorkshopRoute =
    location.pathname.startsWith("/admin/workers") ||
    location.pathname.startsWith("/admin/inventory");

  const [workshopOpen, setWorkshopOpen] = useState(isWorkshopRoute);

  useEffect(() => {
    if (isWorkshopRoute) setWorkshopOpen(true);
  }, [isWorkshopRoute]);

  const activeItem = NAV_GROUPS.flatMap((g) =>
    g.items.flatMap((i) => (i.children ? i.children : [i]))
  ).find((i) => isActive(i.path));
  const activeTitle =
    !isOwner && activeItem?.path === "/admin/invoices"
      ? "Tax Invoices"
      : activeItem?.name || "Admin Portal";

  const displayName =
    (user?.displayName as string) || (user?.name as string) || "Admin";
  const userRole = (user?.role as string) || "owner";
  const isOwner = isOwnerRole(userRole);
  const defaultRoute = getDefaultAdminRoute(userRole);
  const initials = getInitials(displayName);

  const visibleNavGroups = NAV_GROUPS.map((g) => ({
    ...g,
    items: g.items.filter((i) => !i.ownerOnly || isOwner),
  })).filter((g) => g.items.length > 0);

  const handleChangeOwnPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pwForm.next.length < 8) {
      toast({
        title: "Password must be at least 8 characters",
        variant: "destructive",
      });
      return;
    }
    if (pwForm.next !== pwForm.confirm) {
      toast({ title: "Passwords do not match", variant: "destructive" });
      return;
    }
    setPwSaving(true);
    try {
      await authApi.changePassword(pwForm.current, pwForm.next);
      toast({ title: "Password updated successfully" });
      setPwForm({ current: "", next: "", confirm: "" });
      setPwOpen(false);
    } catch (err) {
      toast({
        title: "Password change failed",
        description: (err as Error).message,
        variant: "destructive",
      });
    } finally {
      setPwSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F4F7FC] flex print:bg-white">
      {/* Website-Matched Clean White Sidebar */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex flex-col bg-white border-r border-[#DDE5F0] text-slate-700 transition-[width,transform] duration-200 ease-out lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 print:hidden",
          sidebarOpen ? "translate-x-0 w-[256px]" : "-translate-x-full w-[256px]",
          collapsed ? "lg:w-[76px]" : "lg:w-[256px]"
        )}
      >
        {/* Original MJ Fabrication Logo Area */}
        <div
          className={cn(
            "flex h-16 shrink-0 items-center border-b border-[#E5ECF5]",
            collapsed
              ? "lg:justify-center lg:px-2 px-4 justify-between"
              : "justify-between px-4"
          )}
        >
          <Link
            to={defaultRoute}
            title="MJ Fabrication Admin"
            className="flex items-center gap-3 min-w-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1558B0] rounded-lg"
          >
            <img
              src="/images/mj-logo-clean.webp"
              alt="MJ Fabrication Logo"
              width={381}
              height={131}
              className={cn(
                "w-auto shrink-0 object-contain transition-all duration-200",
                collapsed ? "h-6 lg:h-[18px]" : "h-6"
              )}
            />
            <div
              className={cn(
                "min-w-0 border-l border-[#DDE5F0] pl-2.5",
                collapsed && "lg:hidden"
              )}
            >
              <h2 className="font-display text-[13.5px] font-extrabold text-[#0F172A] leading-tight truncate">
                MJ Fabrication
              </h2>
              <p className="text-[10.5px] text-slate-500 font-medium truncate">
                Billing &amp; Workshop
              </p>
            </div>
          </Link>

          <Button
            variant="ghost"
            size="icon"
            aria-label="Close sidebar"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden h-8 w-8 rounded-lg text-slate-500 hover:bg-[#EAF2FD] hover:text-[#1558B0]"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>

        {/* Navigation Groups */}
        <nav
          className={cn(
            "flex-1 overflow-y-auto px-3 py-5",
            collapsed ? "lg:px-2.5 space-y-6 lg:space-y-4" : "space-y-6"
          )}
        >
          {visibleNavGroups.map((group, gIdx) => (
            <div key={group.label}>
              {gIdx > 0 && collapsed && (
                <div className="hidden lg:block h-px bg-[#E5ECF5] mx-2 mb-3.5" />
              )}
              <p
                className={cn(
                  "px-3 mb-2 text-[10.5px] font-bold uppercase tracking-[0.06em] text-slate-400",
                  collapsed && "lg:hidden"
                )}
              >
                {group.label}
              </p>
              <div className="space-y-1.5">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  if (item.children && item.children.length > 0) {
                    const anyChildActive = item.children.some((c) =>
                      isActive(c.path)
                    );
                    if (collapsed) {
                      return (
                        <DropdownMenu key={item.name}>
                          <DropdownMenuTrigger asChild>
                            <button
                              type="button"
                              title={item.name}
                              aria-label={item.name}
                              className={cn(
                                "group relative flex items-center rounded-xl text-[13.5px] font-medium transition-colors lg:h-11 lg:w-11 lg:mx-auto lg:justify-center",
                                anyChildActive
                                  ? "bg-[#1558B0] text-white shadow-[0_2px_8px_rgba(21,88,176,0.28)]"
                                  : "text-slate-700 hover:bg-[#EAF2FD] hover:text-[#1558B0]"
                              )}
                            >
                              <Icon strokeWidth={1.85} className="h-[18px] w-[18px]" />
                            </button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent side="right" align="start" className="w-52">
                            <DropdownMenuLabel className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                              {item.name}
                            </DropdownMenuLabel>
                            {item.children.map((sub) => {
                              const SubIcon = sub.icon;
                              return (
                                <DropdownMenuItem
                                  key={sub.path}
                                  onClick={() => navigate(sub.path)}
                                  className={cn(
                                    isActive(sub.path) &&
                                      "bg-[#EAF2FD] text-[#1558B0] font-semibold"
                                  )}
                                >
                                  <SubIcon className="mr-2 h-4 w-4" />
                                  {sub.name}
                                </DropdownMenuItem>
                              );
                            })}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      );
                    }

                    return (
                      <div key={item.name} className="space-y-1">
                        <button
                          type="button"
                          onClick={() => setWorkshopOpen((o) => !o)}
                          aria-expanded={workshopOpen}
                          className={cn(
                            "group w-full flex items-center justify-between rounded-xl px-3.5 py-2.5 text-[13.5px] font-medium transition-colors",
                            anyChildActive && !workshopOpen
                              ? "bg-[#1558B0] text-white shadow-[0_2px_8px_rgba(21,88,176,0.28)]"
                              : anyChildActive
                              ? "bg-[#EAF2FD] text-[#1558B0]"
                              : "text-slate-700 hover:bg-[#EAF2FD] hover:text-[#1558B0]"
                          )}
                        >
                          <span className="flex items-center gap-3 min-w-0">
                            <Icon
                              strokeWidth={1.85}
                              className={cn(
                                "h-[18px] w-[18px] shrink-0",
                                anyChildActive && !workshopOpen
                                  ? "text-white"
                                  : anyChildActive
                                  ? "text-[#1558B0]"
                                  : "text-slate-400 group-hover:text-[#1558B0]"
                              )}
                            />
                            <span className="truncate">{item.name}</span>
                          </span>
                          <ChevronDown
                            className={cn(
                              "h-4 w-4 shrink-0 transition-transform duration-200",
                              workshopOpen && "rotate-180"
                            )}
                          />
                        </button>

                        {workshopOpen && (
                          <div className="ml-5 pl-3 border-l border-[#DDE5F0] space-y-1 pt-0.5">
                            {item.children.map((sub) => {
                              const SubIcon = sub.icon;
                              const subActive = isActive(sub.path);
                              return (
                                <Link
                                  key={sub.path}
                                  to={sub.path}
                                  onClick={() => setSidebarOpen(false)}
                                  className={cn(
                                    "group flex items-center gap-2.5 rounded-lg px-3 py-2 text-[12.5px] font-medium transition-colors",
                                    subActive
                                      ? "bg-[#1558B0] text-white shadow-sm"
                                      : "text-slate-600 hover:bg-[#EAF2FD] hover:text-[#1558B0]"
                                  )}
                                >
                                  <SubIcon
                                    className={cn(
                                      "h-3.5 w-3.5 shrink-0",
                                      subActive
                                        ? "text-white"
                                        : "text-slate-400 group-hover:text-[#1558B0]"
                                    )}
                                  />
                                  <span className="truncate">{sub.name}</span>
                                </Link>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    );
                  }

                  const active = isActive(item.path);
                  const linkNode = (
                    <Link
                      key={item.path}
                      to={item.path}
                      onClick={() => setSidebarOpen(false)}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "group relative flex items-center rounded-xl text-[13.5px] font-medium transition-[background-color,color,box-shadow,transform] duration-150 active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1558B0]/40",
                        collapsed
                          ? "lg:h-11 lg:w-11 lg:mx-auto lg:justify-center lg:px-0 gap-3 px-3.5 py-2.5"
                          : "gap-3 px-3.5 py-2.5",
                        active
                          ? "bg-[#1558B0] text-white shadow-[0_2px_8px_rgba(21,88,176,0.28)]"
                          : "text-slate-700 hover:bg-[#EAF2FD] hover:text-[#1558B0]"
                      )}
                    >
                      <Icon
                        strokeWidth={1.85}
                        className={cn(
                          "h-[18px] w-[18px] shrink-0 transition-colors duration-150",
                          active
                            ? "text-white"
                            : "text-slate-400 group-hover:text-[#1558B0]"
                        )}
                      />
                      <span className={cn("truncate", collapsed && "lg:hidden")}>
                        {!isOwner && item.path === "/admin/invoices"
                          ? "Tax Invoices"
                          : item.name}
                      </span>
                    </Link>
                  );

                  return collapsed ? (
                    <Tooltip key={item.path} delayDuration={150}>
                      <TooltipTrigger asChild>{linkNode}</TooltipTrigger>
                      <TooltipContent
                        side="right"
                        className="hidden lg:block bg-[#0F172A] text-white border-[#1E293B] text-xs font-medium"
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
        <div className="shrink-0 border-t border-[#E5ECF5] p-3 space-y-2">
          <button
            type="button"
            onClick={toggleCollapsed}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className={cn(
              "hidden lg:flex w-full items-center rounded-xl py-2 text-xs font-medium text-slate-500 transition-colors hover:bg-[#EAF2FD] hover:text-[#1558B0]",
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
              "flex items-center rounded-xl bg-[#F4F7FC] border border-[#DDE5F0] p-2",
              collapsed ? "lg:justify-center gap-2.5 lg:gap-0" : "gap-2.5"
            )}
          >
            <div className="h-8 w-8 shrink-0 rounded-full bg-[#1558B0] flex items-center justify-center text-[11px] font-bold text-white">
              {initials}
            </div>
            <div className={cn("min-w-0 flex-1", collapsed && "lg:hidden")}>
              <p className="text-xs font-semibold text-[#0F172A] truncate">
                {displayName}
              </p>
              <p className="text-[11px] text-slate-500 capitalize truncate">
                {userRole}
              </p>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              title="Logout"
              aria-label="Logout"
              className={cn(
                "h-7 w-7 shrink-0 inline-flex items-center justify-center rounded-md text-slate-400 transition-colors hover:bg-red-50 hover:text-[#DC2626]",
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
        <header className="sticky top-0 z-30 h-16 bg-white/95 backdrop-blur-sm border-b border-[#DDE5F0] px-4 sm:px-6 lg:px-7 flex items-center justify-between gap-3 print:hidden">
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
              <h1 className="font-display text-[15px] sm:text-base font-bold text-[#0F172A] truncate">
                {activeTitle}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <GlobalSearch />

            {/* Quick Create Menu — Owner only */}
            {isOwner && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  size="sm"
                  className="h-9 gap-1.5 rounded-lg bg-[#1558B0] text-white hover:bg-[#0F448B] px-3 shadow-sm"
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
                <DropdownMenuItem
                  onClick={() => navigate("/admin/invoices?new=invoice")}
                >
                  <Receipt className="mr-2 h-4 w-4 text-[#1558B0]" />
                  New Tax Invoice
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => navigate("/admin/invoices?new=quotation")}
                >
                  <FilePlus2 className="mr-2 h-4 w-4 text-slate-500" />
                  New Quotation
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => navigate("/admin/invoices?new=challan")}
                >
                  <ClipboardList className="mr-2 h-4 w-4 text-slate-500" />
                  Delivery Challan
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => navigate("/admin/invoices?new=vendor_bill")}
                >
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
            )}

            <Link
              to="/"
              target="_blank"
              rel="noopener noreferrer"
              title="Open public website"
              className="hidden md:inline-flex items-center gap-1.5 h-9 rounded-lg border border-[#DDE5F0] bg-white px-3 text-xs font-semibold text-slate-700 transition-colors hover:bg-[#EAF2FD] hover:text-[#1558B0] hover:border-[#1558B0]/30 whitespace-nowrap"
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
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#1558B0] text-[11px] font-bold text-white transition-all hover:bg-[#0F448B] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1558B0]/40"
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
                {isOwner && (
                  <DropdownMenuItem onClick={() => navigate("/admin/profile")}>
                    <Building2 className="mr-2 h-4 w-4 text-slate-500" />
                    Company Profile
                  </DropdownMenuItem>
                )}
                <DropdownMenuItem onClick={() => navigate("/admin/reports")}>
                  <BarChart3 className="mr-2 h-4 w-4 text-slate-500" />
                  Reports &amp; GST
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setPwOpen(true)}>
                  <KeyRound className="mr-2 h-4 w-4 text-slate-500" />
                  Change Password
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
                  className="text-[#DC2626] focus:bg-red-50 focus:text-[#DC2626]"
                >
                  <LogOut className="mr-2 h-4 w-4" />
                  Sign out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-7 max-w-[1440px] w-full mx-auto print:p-0 print:max-w-none">
          <div ref={outletRef}>
            <Suspense fallback={<AdminTabLoader />}>
              <Outlet />
            </Suspense>
          </div>
        </main>
      </div>

      {/* Mobile drawer scrim */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-slate-950/40 backdrop-blur-[1px] z-40 lg:hidden print:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Self-service Change Password dialog (available for Owner & Accountant) */}
      <Dialog open={pwOpen} onOpenChange={setPwOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Change Your Password</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleChangeOwnPassword} className="space-y-3.5">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-slate-700">
                Current Password
              </Label>
              <Input
                type="password"
                required
                value={pwForm.current}
                onChange={(e) =>
                  setPwForm((p) => ({ ...p, current: e.target.value }))
                }
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-slate-700">
                New Password (min 8 chars)
              </Label>
              <Input
                type="password"
                required
                minLength={8}
                value={pwForm.next}
                onChange={(e) =>
                  setPwForm((p) => ({ ...p, next: e.target.value }))
                }
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-slate-700">
                Confirm New Password
              </Label>
              <Input
                type="password"
                required
                minLength={8}
                value={pwForm.confirm}
                onChange={(e) =>
                  setPwForm((p) => ({ ...p, confirm: e.target.value }))
                }
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => setPwOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" size="sm" disabled={pwSaving}>
                {pwSaving ? "Updating..." : "Update Password"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminLayout;
