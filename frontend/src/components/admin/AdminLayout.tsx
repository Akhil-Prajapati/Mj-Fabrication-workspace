import { useState } from "react";
import { Link, useNavigate, useLocation, Outlet } from "react-router-dom";
import { Button } from "@/components/ui/button";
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
} from "lucide-react";
import { authApi } from "@/api/phpClient";
import { useUserStore } from "@/stores/user-store";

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

const AdminLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const user = useUserStore((s) => s.user);
  const setUser = useUserStore((s) => s.setUser);
  const setIsAuthenticated = useUserStore((s) => s.setIsAuthenticated);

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

  const activeTitle =
    NAV_GROUPS.flatMap((g) => g.items).find((i) => isActive(i.path))?.name ||
    "Admin Portal";

  return (
    <div className="min-h-screen bg-[#F4F7FC] flex print:bg-white">
      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-white border-r border-[#DDE5F0] flex flex-col transform ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        } transition-transform duration-200 ease-in-out lg:translate-x-0 lg:static print:hidden`}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#EDF2F7]">
          <Link to="/admin/dashboard" className="flex items-center gap-3">
            <div className="w-9 h-9 bg-[#1558B0] rounded-xl flex items-center justify-center shadow-sm">
              <span className="text-white font-extrabold text-sm">MJ</span>
            </div>
            <div>
              <h2 className="text-sm font-bold text-[#0F172A] leading-tight">
                MJ Fabrication
              </h2>
              <p className="text-[11px] text-slate-500 font-medium">
                Accounts &amp; Workshop
              </p>
            </div>
          </Link>
          <Button
            variant="ghost"
            size="icon"
            aria-label="Close sidebar"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden h-9 w-9 rounded-xl"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
          {NAV_GROUPS.map((group) => (
            <div key={group.label}>
              <p className="px-3 mb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                {group.label}
              </p>
              <div className="space-y-0.5">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active = isActive(item.path);
                  return (
                    <Link
                      key={item.path}
                      to={item.path}
                      onClick={() => setSidebarOpen(false)}
                      className={`group flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium transition-[background-color,color,box-shadow,transform] duration-150 active:scale-[0.98] ${
                        active
                          ? "bg-[#1558B0] text-white shadow-sm"
                          : "text-slate-700 hover:bg-[#EFF6FF] hover:text-[#1558B0]"
                      }`}
                    >
                      <Icon
                        className={`w-4 h-4 shrink-0 transition-colors duration-150 ${
                          active
                            ? "text-white"
                            : "text-slate-400 group-hover:text-[#1558B0]"
                        }`}
                      />
                      <span>{item.name}</span>
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="p-3 border-t border-[#EDF2F7] space-y-2">
          <div className="px-3 py-1.5">
            <p className="text-xs font-semibold text-[#0F172A] truncate">
              {(user?.displayName as string) || (user?.name as string) || "Admin"}
            </p>
            <p className="text-[11px] text-slate-500 capitalize">
              {(user?.role as string) || "owner"}
            </p>
          </div>
          <Button
            onClick={handleLogout}
            variant="outline"
            size="sm"
            className="w-full justify-center gap-2 rounded-xl border-[#DDE5F0] text-slate-700 hover:text-[#DC2626] hover:border-red-200 hover:bg-red-50 active:bg-red-100"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-x-hidden">
        <header className="bg-white border-b border-[#DDE5F0] px-4 py-3 lg:px-6 sticky top-0 z-30 print:hidden">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <Button
                variant="ghost"
                size="icon"
                aria-label="Open navigation menu"
                onClick={() => setSidebarOpen(true)}
                className="lg:hidden h-9 w-9 shrink-0 rounded-xl"
              >
                <Menu className="h-5 w-5" />
              </Button>
              <h1 className="text-base sm:text-lg font-bold text-[#0F172A] truncate">
                {activeTitle}
              </h1>
            </div>
            <Link
              to="/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1558B0] hover:text-[#0F448B] bg-[#EFF6FF] hover:bg-[#DBEAFE] transition-colors px-3 py-1.5 rounded-full whitespace-nowrap shrink-0"
            >
              View Website
              <ExternalLink className="w-3.5 h-3.5 shrink-0" />
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 lg:p-6 max-w-[1440px] w-full mx-auto print:p-0">
          <Outlet />
        </main>
      </div>

      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-40 lg:hidden print:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </div>
  );
};

export default AdminLayout;
