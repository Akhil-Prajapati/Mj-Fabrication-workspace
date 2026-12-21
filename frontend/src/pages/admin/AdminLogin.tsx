import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "@/hooks/use-toast";
import { ArrowLeft, Loader2, ShieldCheck } from "lucide-react";
import { authApi, ApiError } from "@/api/phpClient";
import { useUserStore } from "@/stores/user-store";
import SEO from "@/components/SEO";

const AdminLogin = () => {
  const [credentials, setCredentials] = useState({
    username: "",
    password: "",
  });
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
    <div className="min-h-screen bg-[#F4F7FC] flex items-center justify-center p-4">
      <SEO
        title="Admin Login | MJ Fabrication"
        description="Restricted internal portal."
        canonicalUrl="https://mjfabrication.in/admin"
        noIndex
      />
      <Card className="w-full max-w-md border-[#DDE5F0] shadow-lg rounded-2xl">
        <CardHeader className="text-center pb-4">
          <div className="flex items-center justify-between mb-3">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate("/")}
              className="flex items-center gap-1.5 text-slate-600 hover:bg-[#EFF6FF] hover:text-[#1558B0] rounded-lg"
              disabled={isLoading}
            >
              <ArrowLeft className="h-4 w-4" />
              Website
            </Button>
            <div />
          </div>
          <div className="w-14 h-14 bg-[#1558B0] rounded-xl flex items-center justify-center mx-auto mb-3 shadow-sm">
            <ShieldCheck className="h-7 w-7 text-white" />
          </div>
          <CardTitle className="text-2xl font-bold text-[#0F172A]">
            MJ Fabrication Admin
          </CardTitle>
          <p className="text-sm text-slate-500 mt-1">
            Billing, Parties, Workers, Stock &amp; Website Enquiries
          </p>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="username">Username</Label>
              <Input
                id="username"
                type="text"
                autoComplete="username"
                required
                value={credentials.username}
                onChange={(e) =>
                  setCredentials((p) => ({ ...p, username: e.target.value }))
                }
                disabled={isLoading}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                autoComplete="current-password"
                required
                value={credentials.password}
                onChange={(e) =>
                  setCredentials((p) => ({ ...p, password: e.target.value }))
                }
                disabled={isLoading}
              />
            </div>
            <Button
              type="submit"
              className="w-full bg-[#1558B0] hover:bg-[#0F448B] h-11 rounded-xl font-semibold"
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
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminLogin;
