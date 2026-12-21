import { useEffect, useState } from "react";
import { Loader2, Save, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  companyApi,
  authApi,
  INDIAN_STATES,
  type CompanyProfileData,
} from "@/api/phpClient";
import { toast } from "@/hooks/use-toast";

const EMPTY: CompanyProfileData = {
  business_name: "MJ FABRICATION",
  tagline: "",
  gstin: "",
  pan: "",
  state_code: "24",
  state_name: "Gujarat",
  address: "",
  phone: "",
  email: "",
  bank_name: "",
  bank_account: "",
  bank_ifsc: "",
  bank_branch: "",
  quote_prefix: "MJF/QT",
  invoice_prefix: "MJF/INV",
  challan_prefix: "MJF/CH",
  bill_prefix: "MJF/BILL",
  terms: "",
};

const CompanyProfile = () => {
  const [form, setForm] = useState<CompanyProfileData>(EMPTY);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [passwords, setPasswords] = useState({
    current: "",
    next: "",
    confirm: "",
  });
  const [pwSaving, setPwSaving] = useState(false);

  useEffect(() => {
    companyApi
      .get()
      .then((res) => {
        if (res.data && res.data.business_name) {
          setForm({ ...EMPTY, ...res.data });
        }
      })
      .catch((err) => {
        toast({
          title: "Could not load company profile",
          description: err.message,
          variant: "destructive",
        });
      })
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await companyApi.save(form);
      if (res.data) setForm({ ...EMPTY, ...res.data });
      toast({ title: "Company profile saved" });
    } catch (err) {
      toast({
        title: "Save failed",
        description: (err as Error).message,
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (passwords.next.length < 8) {
      toast({ title: "New password must be at least 8 characters", variant: "destructive" });
      return;
    }
    if (passwords.next !== passwords.confirm) {
      toast({ title: "Passwords do not match", variant: "destructive" });
      return;
    }
    setPwSaving(true);
    try {
      await authApi.changePassword(passwords.current, passwords.next);
      toast({ title: "Password updated successfully" });
      setPasswords({ current: "", next: "", confirm: "" });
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

  if (loading) {
    return (
      <div className="py-16 text-center text-slate-500">
        <Loader2 className="w-5 h-5 animate-spin inline mr-2 text-[#1558B0]" />
        Loading profile...
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <Card className="border-[#DDE5F0] rounded-2xl">
        <CardHeader>
          <CardTitle className="text-lg">Business &amp; GST Settings</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSave} className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <Label>Business Name *</Label>
                <Input
                  required
                  value={form.business_name}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, business_name: e.target.value }))
                  }
                />
              </div>
              <div className="space-y-1">
                <Label>Tagline</Label>
                <Input
                  value={form.tagline || ""}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, tagline: e.target.value }))
                  }
                />
              </div>
              <div className="space-y-1">
                <Label>GSTIN</Label>
                <Input
                  value={form.gstin || ""}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      gstin: e.target.value.toUpperCase(),
                    }))
                  }
                />
              </div>
              <div className="space-y-1">
                <Label>PAN Number</Label>
                <Input
                  placeholder="AFZPP4386C"
                  value={form.pan || ""}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      pan: e.target.value.toUpperCase(),
                    }))
                  }
                />
              </div>
              <div className="space-y-1">
                <Label>Home State (for CGST/SGST vs IGST)</Label>
                <Select
                  value={form.state_code || "24"}
                  onValueChange={(v) => {
                    const st = INDIAN_STATES.find((s) => s.code === v);
                    setForm((p) => ({
                      ...p,
                      state_code: v,
                      state_name: st?.name || p.state_name,
                    }));
                  }}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {INDIAN_STATES.map((s) => (
                      <SelectItem key={s.code} value={s.code}>
                        {s.code} — {s.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label>Phone</Label>
                <Input
                  value={form.phone || ""}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, phone: e.target.value }))
                  }
                />
              </div>
              <div className="space-y-1">
                <Label>Email</Label>
                <Input
                  type="email"
                  value={form.email || ""}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, email: e.target.value }))
                  }
                />
              </div>
            </div>

            <div className="space-y-1">
              <Label>Registered Address</Label>
              <Textarea
                rows={2}
                value={form.address || ""}
                onChange={(e) =>
                  setForm((p) => ({ ...p, address: e.target.value }))
                }
              />
            </div>

            <div className="pt-3 border-t border-[#EDF2F7]">
              <h3 className="text-sm font-bold text-[#0F172A] mb-3">
                Bank Details (Printed on Invoices)
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <Label>Bank Name</Label>
                  <Input
                    value={form.bank_name || ""}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, bank_name: e.target.value }))
                    }
                  />
                </div>
                <div className="space-y-1">
                  <Label>Account Number</Label>
                  <Input
                    value={form.bank_account || ""}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, bank_account: e.target.value }))
                    }
                  />
                </div>
                <div className="space-y-1">
                  <Label>IFSC Code</Label>
                  <Input
                    value={form.bank_ifsc || ""}
                    onChange={(e) =>
                      setForm((p) => ({
                        ...p,
                        bank_ifsc: e.target.value.toUpperCase(),
                      }))
                    }
                  />
                </div>
                <div className="space-y-1">
                  <Label>Branch</Label>
                  <Input
                    value={form.bank_branch || ""}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, bank_branch: e.target.value }))
                    }
                  />
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-[#EDF2F7]">
              <h3 className="text-sm font-bold text-[#0F172A] mb-3">
                Document Number Prefixes
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="space-y-1">
                  <Label className="text-xs">Quotation</Label>
                  <Input
                    value={form.quote_prefix}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, quote_prefix: e.target.value }))
                    }
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">Invoice</Label>
                  <Input
                    value={form.invoice_prefix}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, invoice_prefix: e.target.value }))
                    }
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">Challan</Label>
                  <Input
                    value={form.challan_prefix}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, challan_prefix: e.target.value }))
                    }
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">Vendor Bill</Label>
                  <Input
                    value={form.bill_prefix}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, bill_prefix: e.target.value }))
                    }
                  />
                </div>
              </div>
            </div>

            <div className="space-y-1">
              <Label>Default Terms &amp; Conditions</Label>
              <Textarea
                rows={3}
                value={form.terms || ""}
                onChange={(e) => setForm((p) => ({ ...p, terms: e.target.value }))}
              />
            </div>

            <div className="flex justify-end">
              <Button
                type="submit"
                disabled={saving}
                className="bg-[#1558B0] hover:bg-[#0F448B] rounded-xl gap-1.5"
              >
                <Save className="w-4 h-4" />
                {saving ? "Saving..." : "Save Profile"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Security / Change Password */}
      <Card className="border-[#DDE5F0] rounded-2xl">
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Lock className="w-4 h-4 text-[#1558B0]" />
            Change Admin Password
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handlePasswordChange} className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
            <div className="space-y-1">
              <Label>Current Password</Label>
              <Input
                type="password"
                required
                value={passwords.current}
                onChange={(e) =>
                  setPasswords((p) => ({ ...p, current: e.target.value }))
                }
              />
            </div>
            <div className="space-y-1">
              <Label>New Password (min 8)</Label>
              <Input
                type="password"
                required
                minLength={8}
                value={passwords.next}
                onChange={(e) =>
                  setPasswords((p) => ({ ...p, next: e.target.value }))
                }
              />
            </div>
            <div className="space-y-1">
              <Label>Confirm New Password</Label>
              <Input
                type="password"
                required
                minLength={8}
                value={passwords.confirm}
                onChange={(e) =>
                  setPasswords((p) => ({ ...p, confirm: e.target.value }))
                }
              />
            </div>
            <div className="sm:col-span-3 flex justify-end">
              <Button
                type="submit"
                variant="outline"
                disabled={pwSaving}
                className="mj-press rounded-xl border-[#DDE5F0] text-slate-700 hover:bg-[#EFF6FF] hover:text-[#1558B0] hover:border-[#1558B0]/35"
              >
                {pwSaving ? "Updating..." : "Update Password"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default CompanyProfile;
