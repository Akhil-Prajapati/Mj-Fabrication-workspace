import { useEffect } from "react";
import { useLocation, Navigate } from "react-router-dom";
import { authApi } from "@/api/phpClient";
import { useUserStore } from "@/stores/user-store";

const isLocalDevHost = () =>
  import.meta.env.DEV &&
  typeof window !== "undefined" &&
  ["localhost", "127.0.0.1", "[::1]"].includes(window.location.hostname);

const LOCAL_DEV_USER = {
  id: 0,
  username: "local-dev",
  displayName: "Local Dev Owner",
  name: "Local Dev Owner",
  email: "",
  role: "owner",
};

const AuthGuard = ({ children }: { children: React.ReactNode }) => {
  const location = useLocation();
  const setUser = useUserStore((state) => state.setUser);
  const isAuthenticated = useUserStore((state) => state.isAuthenticated);
  const setIsAuthenticated = useUserStore((state) => state.setIsAuthenticated);
  const isLoading = useUserStore((state) => state.isLoading);
  const setIsLoading = useUserStore((state) => state.setIsLoading);

  useEffect(() => {
    let active = true;
    const allowLocalBypass = () => {
      if (!isLocalDevHost()) return false;
      try {
        return sessionStorage.getItem("mjf_local_dev_logged_out") !== "1";
      } catch {
        return true;
      }
    };

    authApi
      .restore()
      .then((res) => {
        if (!active) return;
        if (res.authenticated && res.user) {
          setUser({ ...res.user, name: res.user.displayName });
          setIsAuthenticated(true);
        } else if (allowLocalBypass()) {
          setUser(LOCAL_DEV_USER);
          setIsAuthenticated(true);
        } else {
          setUser(null);
          setIsAuthenticated(false);
        }
      })
      .catch(() => {
        if (!active) return;
        if (allowLocalBypass()) {
          setUser(LOCAL_DEV_USER);
          setIsAuthenticated(true);
        } else {
          setUser(null);
          setIsAuthenticated(false);
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
    // Verify once on mount so switching sidebar tabs never flashes or refetches auth
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F4F7FC]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 rounded-full border-2 border-[#1558B0]/25 border-t-[#1558B0] animate-spin" />
          <p className="text-sm text-slate-600 font-medium">
            Verifying session...
          </p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/admin" replace />;
  }

  return <>{children}</>;
};

export function getDefaultAdminRoute(role?: string | null): string {
  const r = (role || "").toLowerCase();
  if (r === "accountant") return "/admin/invoices";
  return "/admin/dashboard";
}

export function isOwnerRole(role?: string | null): boolean {
  return (role || "").toLowerCase() === "owner";
}

export const RoleGuard = ({
  allowedRoles,
  children,
}: {
  allowedRoles: string[];
  children: React.ReactNode;
}) => {
  const user = useUserStore((s) => s.user);
  const role = ((user?.role as string) || "").toLowerCase();
  const allowed = allowedRoles.map((r) => r.toLowerCase());
  if (!allowed.includes(role)) {
    return <Navigate to={getDefaultAdminRoute(role)} replace />;
  }
  return <>{children}</>;
};

export default AuthGuard;
