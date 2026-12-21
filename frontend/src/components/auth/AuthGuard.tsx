import { useEffect } from "react";
import { useLocation, Navigate } from "react-router-dom";
import { authApi } from "@/api/phpClient";
import { useUserStore } from "@/stores/user-store";

const AuthGuard = ({ children }: { children: React.ReactNode }) => {
  const location = useLocation();
  const setUser = useUserStore((state) => state.setUser);
  const isAuthenticated = useUserStore((state) => state.isAuthenticated);
  const setIsAuthenticated = useUserStore((state) => state.setIsAuthenticated);
  const isLoading = useUserStore((state) => state.isLoading);
  const setIsLoading = useUserStore((state) => state.setIsLoading);

  useEffect(() => {
    let active = true;
    authApi
      .restore()
      .then((res) => {
        if (!active) return;
        if (res.authenticated && res.user) {
          setUser({ ...res.user, name: res.user.displayName });
          setIsAuthenticated(true);
        } else {
          setUser(null);
          setIsAuthenticated(false);
        }
      })
      .catch(() => {
        if (!active) return;
        setUser(null);
        setIsAuthenticated(false);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [location.pathname, setIsAuthenticated, setIsLoading, setUser]);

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

export default AuthGuard;
