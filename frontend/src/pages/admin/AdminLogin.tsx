import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "@/hooks/use-toast";
import { ArrowLeft, Eye, EyeOff, Loader2, Lock } from "lucide-react";
import { authApi, ApiError } from "@/api/phpClient";
import { useUserStore } from "@/stores/user-store";
import SEO from "@/components/SEO";

const AdminLogin = () => {
  const [credentials, setCredentials] = useState({
    username: "",
    password: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const setUser = useUserStore((s) => s.setUser);
  const setIsAuthenticated = useUserStore((s) => s.setIsAuthenticated);

  // If already logged in via HttpOnly cookie, go straight to dashboard
  useEffect(() => {
    let active = true;
    authApi
      .restore()
      .then((res) => {
        if (active && res.authenticated && res.user) {
          setUser({ ...res.user, name: res.user.displayName });
          setIsAuthenticated(true);
          navigate("/admin/dashboard", { replace: true });
        }
      })
      .catch(() => {
        // Stay on login screen
      });
    return () => {
      active = false;
    };
  }, [navigate, setIsAuthenticated, setUser]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const res = await authApi.login(
        credentials.username.trim(),
        credentials.password
      );
      if (res.authenticated && res.user) {
        setUser({ ...res.user, name: res.user.displayName });
        setIsAuthenticated(true);
        toast({
          title: "Welcome back",
          description: `Signed in as ${res.user.displayName}`,
        });
        navigate("/admin/dashboard");
      }
    } catch (err) {
      const message =
        err instanceof ApiError
          ? err.message
          : "Unable to connect to PHP API (/api/session.php).";
      toast({
        title: "Sign-In Failed",
        description: message,
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F6F7F9] grid lg:grid-cols-12">
      <SEO
        title="Admin Login | MJ Fabrication"
        description="Restricted internal portal."
        canonicalUrl="https://mjfabrication.in/admin"
        noIndex
      />

      {/* Left Deep Navy Brand Panel (Desktop) */}
      <div className="hidden lg:flex lg:col-span-5 xl:col-span-5 relative flex-col justify-between bg-[#0B172A] text-white p-10 xl:p-12 overflow-hidden">
        {/* Subtle blueprint grid texture */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.06]"
          style={{
            backgroundImage:
              "linear-gradient(to right, #94A3B8 1px, transparent 1px), linear-gradient(to bottom, #94A3B8 1px, transparent 1px)",
            backgroundSize: "36px 36px",
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-[#EA6A1A]/15 blur-3xl"
        />

        <div className="relative flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-[#EA6A1A] to-[#C2410C] flex items-center justify-center shadow-[0_4px_14px_rgba(234,106,26,0.4)]">
            <span className="font-display font-extrabold text-sm text-white">
              MJ
            </span>
          </div>
          <div>
            <p className="font-display text-base font-bold leading-tight">
              MJ Fabrication
            </p>
            <p className="text-xs text-slate-400">
              Internal Operations Portal
            </p>
          </div>
        </div>

        <div className="relative space-y-5 max-w-md">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#1C2E47] bg-[#112036] px-3 py-1 text-[11px] font-medium text-[#F59150]">
            <Lock className="h-3 w-3" />
            Authorized Personnel Only
          </div>
          <h1 className="font-display text-3xl xl:text-[34px] font-bold tracking-[-0.025em] leading-[1.15] text-white">
            Accounts, Billing &amp; Workshop Control
          </h1>
          <p className="text-sm text-slate-400 leading-relaxed">
            Manage GST quotations, tax invoices, client and vendor ledgers,
            worker attendance, raw steel stock, and website enquiries from one
            workspace.
          </p>
        </div>

        <div className="relative border-t border-[#1C2E47] pt-5 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
          <span>Nava Naroda, Ahmedabad · Est. 2003</span>
          <span className="font-mono text-[11px] text-slate-300">
            GSTIN: 24AFZPP4386C1ZY
          </span>
        </div>
      </div>

      {/* Right Sign-In Surface */}
      <div className="lg:col-span-7 xl:col-span-7 flex flex-col items-center justify-center p-5 sm:p-8">
        <div className="w-full max-w-[420px] space-y-6">
          <div className="flex items-center justify-between">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate("/")}
              className="gap-1.5 -ml-2 text-slate-600 hover:text-[#0F172A]"
              disabled={isLoading}
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Website
            </Button>

            <div className="flex lg:hidden items-center gap-2">
              <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-[#EA6A1A] to-[#C2410C] flex items-center justify-center">
                <span className="font-display text-white font-extrabold text-xs">
                  MJ
                </span>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-white p-6 sm:p-8 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
            <div className="space-y-1.5 mb-6">
              <h2 className="font-display text-2xl font-bold tracking-[-0.02em] text-[#0F172A]">
                Sign in
              </h2>
              <p className="text-[13.5px] text-slate-500">
                Enter your MJ Fabrication admin credentials to continue.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="username" className="text-xs font-semibold text-slate-700">
                  Username
                </Label>
                <Input
                  id="username"
                  type="text"
                  autoComplete="username"
                  placeholder="Enter username"
                  required
                  value={credentials.username}
                  onChange={(e) =>
                    setCredentials((p) => ({ ...p, username: e.target.value }))
                  }
                  disabled={isLoading}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="password" className="text-xs font-semibold text-slate-700">
                  Password
                </Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    placeholder="Enter password"
                    required
                    value={credentials.password}
                    onChange={(e) =>
                      setCredentials((p) => ({ ...p, password: e.target.value }))
                    }
                    disabled={isLoading}
                    className="pr-10"
                  />
                  <button
                    type="button"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 inline-flex h-7 w-7 items-center justify-center rounded-md text-slate-400 hover:bg-muted hover:text-[#0F172A]"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              <Button
                type="submit"
                className="w-full h-10 mt-2 rounded-lg font-semibold"
                disabled={isLoading}
              >
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Signing in...
                  </>
                ) : (
                  "Sign In to Portal"
                )}
              </Button>
            </form>
          </div>

          <p className="text-center text-xs text-slate-400">
            Session protected via secure HttpOnly cookie authentication.
          </p>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;
