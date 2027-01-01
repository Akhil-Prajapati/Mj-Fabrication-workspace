import { useEffect, useState } from "react";
import { Save, Lock, Building2, Landmark, Hash, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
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
  partiesApi,
  financeApi,
  enquiriesApi,
  workersApi,
  INDIAN_STATES,
  type CompanyProfileData,
} from "@/api/phpClient";
import { toast } from "@/hooks/use-toast";
import { PageHeader } from "@/components/admin/PageHeader";
import { FormSkeleton } from "@/components/admin/LoadingState";
import { UserManagementSection } from "@/components/admin/UserManagementSection";
import { PhoneInput } from "@/components/admin/PhoneInput";
import {
  sanitizeEmailInput,
  validateEmail,
  validatePhone,
} from "@/lib/contactValidation";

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
  const [exporting, setExporting] = useState(false);

  const handleExportBackup = async () => {
    setExporting(true);
    try {
      const [companyRes, partiesRes, financeRes, enquiriesRes, workersRes] =
        await Promise.all([
          companyApi.get().catch(() => null),
          partiesApi.list("all").catch(() => null),
          financeApi.list("all").catch(() => null),
          enquiriesApi.list("all").catch(() => null),
          workersApi.list().catch(() => null),
        ]);

      const snapshot = {
        exported_at: new Date().toISOString(),
        source: "MJ Fabrication Admin Panel",
        company: companyRes?.data ?? form,
        parties: partiesRes?.data ?? [],
        documents: financeRes?.data ?? [],
        enquiries: enquiriesRes?.data ?? [],
        workers: workersRes?.data ?? [],
      };

      const blob = new Blob([JSON.stringify(snapshot, null, 2)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `mj-fabrication-backup-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);

      toast({
        title: "Backup Downloaded",
        description: `Saved ${snapshot.parties.length} parties, ${snapshot.documents.length} documents, ${snapshot.enquiries.length} enquiries & ${snapshot.workers.length} workers.`,
      });
    } catch {
      toast({
        title: "Backup Failed",
        description: "Could not download backup snapshot. Please try again.",
        variant: "destructive",
      });
    } finally {
      setExporting(false);
    }
  };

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
    const phoneErr = validatePhone(form.phone, false);
    if (phoneErr) {
      toast({ title: "Invalid phone number", description: phoneErr, variant: "destructive" });
      return;
    }
    const mailErr = validateEmail(form.email, false);
    if (mailErr) {
      toast({ title: "Invalid email address", description: mailErr, variant: "destructive" });
      return;
    }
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
      toast({
        title: "New password must be at least 8 characters",
        variant: "destructive",
      });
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
    return <FormSkeleton />;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Company Profile & Settings"
        description="Configure your legal GST details, bank instructions printed on invoices, document numbering, and admin password."
      />

      <form onSubmit={handleSave} className="space-y-6">
        {/* Business & GST Section */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-4 space-y-1">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#0F172A]">
              <Building2 className="h-4 w-4 text-[#C2410C]" />
              Business &amp; GST Info
            </div>
            <p className="text-xs text-slate-500 leading-relaxed">
              Printed on every quotation, tax invoice, and delivery challan. The
              home state determines automatic CGST/SGST vs IGST calculation.
            </p>
          </div>
          <Card className="lg:col-span-8">
            <CardContent className="p-5 sm:p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-slate-700">
                    Business Name *
                  </Label>
                  <Input
                    required
                    value={form.business_name}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, business_name: e.target.value }))
                    }
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-slate-700">
                    Tagline
                  </Label>
                  <Input
                    value={form.tagline || ""}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, tagline: e.target.value }))
                    }
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-slate-700">
                    GSTIN
                  </Label>
                  <Input
                    className="font-mono uppercase"
                    value={form.gstin || ""}
                    onChange={(e) =>
                      setForm((p) => ({
                        ...p,
                        gstin: e.target.value.toUpperCase(),
                      }))
                    }
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-slate-700">
                    PAN Number
                  </Label>
                  <Input
                    className="font-mono uppercase"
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
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-slate-700">
                    Home State
                  </Label>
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
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-slate-700">
                    Phone
                  </Label>
                  <PhoneInput
                    value={form.phone || ""}
                    onChange={(val) =>
                      setForm((p) => ({ ...p, phone: val }))
                    }
                  />
                </div>
                <div className="space-y-1.5 sm:col-span-2">
                  <Label className="text-xs font-semibold text-slate-700">
                    Email
                  </Label>
                  <Input
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    placeholder="name@company.com"
                    value={form.email || ""}
                    onChange={(e) =>
                      setForm((p) => ({
                        ...p,
                        email: sanitizeEmailInput(e.target.value),
                      }))
                    }
                    className={
                      form.email && validateEmail(form.email, false)
                        ? "border-[#DC2626] focus-visible:ring-[#DC2626]/20"
                        : ""
                    }
                  />
                  {form.email && validateEmail(form.email, false) && (
                    <p className="text-[11px] text-[#DC2626]">
                      {validateEmail(form.email, false)}
                    </p>
                  )}
                </div>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-slate-700">
                  Registered Address
                </Label>
                <Textarea
                  rows={2}
                  value={form.address || ""}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, address: e.target.value }))
                  }
                />
              </div>
            </CardContent>
          </Card>
        </section>

        {/* Bank Details Section */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 pt-2 border-t border-[#E6E8EC]">
          <div className="lg:col-span-4 space-y-1 pt-2">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#0F172A]">
              <Landmark className="h-4 w-4 text-[#C2410C]" />
              Bank Details
            </div>
            <p className="text-xs text-slate-500 leading-relaxed">
              Displayed in the payment footer of printed GST invoices and
              quotations.
            </p>
          </div>
          <Card className="lg:col-span-8">
            <CardContent className="p-5 sm:p-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-slate-700">
                  Bank Name
                </Label>
                <Input
                  value={form.bank_name || ""}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, bank_name: e.target.value }))
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-slate-700">
                  Account Number
                </Label>
                <Input
                  className="font-mono"
                  value={form.bank_account || ""}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, bank_account: e.target.value }))
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-slate-700">
                  IFSC Code
                </Label>
                <Input
                  className="font-mono uppercase"
                  value={form.bank_ifsc || ""}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      bank_ifsc: e.target.value.toUpperCase(),
                    }))
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-slate-700">
                  Branch
                </Label>
                <Input
                  value={form.bank_branch || ""}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, bank_branch: e.target.value }))
                  }
                />
              </div>
            </CardContent>
          </Card>
        </section>

        {/* Document Prefixes & Terms Section */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 pt-2 border-t border-[#E6E8EC]">
          <div className="lg:col-span-4 space-y-1 pt-2">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#0F172A]">
              <Hash className="h-4 w-4 text-[#C2410C]" />
              Numbering &amp; Terms
            </div>
            <p className="text-xs text-slate-500 leading-relaxed">
              Standard prefixes used when generating sequential document numbers
              and default footer terms.
            </p>
          </div>
          <Card className="lg:col-span-8">
            <CardContent className="p-5 sm:p-6 space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-slate-700">
                    Quotation
                  </Label>
                  <Input
                    className="font-mono text-xs"
                    value={form.quote_prefix}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, quote_prefix: e.target.value }))
                    }
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-slate-700">
                    Invoice
                  </Label>
                  <Input
                    className="font-mono text-xs"
                    value={form.invoice_prefix}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, invoice_prefix: e.target.value }))
                    }
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-slate-700">
                    Challan
                  </Label>
                  <Input
                    className="font-mono text-xs"
                    value={form.challan_prefix}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, challan_prefix: e.target.value }))
                    }
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-slate-700">
                    Vendor Bill
                  </Label>
                  <Input
                    className="font-mono text-xs"
                    value={form.bill_prefix}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, bill_prefix: e.target.value }))
                    }
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-slate-700">
                  Default Terms &amp; Conditions
                </Label>
                <Textarea
                  rows={3}
                  value={form.terms || ""}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, terms: e.target.value }))
                  }
                />
              </div>
              <div className="flex justify-end pt-2 border-t border-[#EEF0F3]">
                <Button type="submit" size="sm" disabled={saving}>
                  <Save className="h-4 w-4" />
                  {saving ? "Saving..." : "Save Company Profile"}
                </Button>
              </div>
            </CardContent>
          </Card>
        </section>
      </form>

      {/* Team & Accountant User Management */}
      <UserManagementSection />

      {/* Security / Change Password */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 pt-2 border-t border-[#E6E8EC]">
        <div className="lg:col-span-4 space-y-1 pt-2">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#0F172A]">
            <Lock className="h-4 w-4 text-[#C2410C]" />
            Admin Password
          </div>
          <p className="text-xs text-slate-500 leading-relaxed">
            Use a strong password of at least 8 characters to protect your
            accounts and GST records.
          </p>
        </div>
        <Card className="lg:col-span-8">
          <CardContent className="p-5 sm:p-6">
            <form
              onSubmit={handlePasswordChange}
              className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end"
            >
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-slate-700">
                  Current Password
                </Label>
                <Input
                  type="password"
                  required
                  value={passwords.current}
                  onChange={(e) =>
                    setPasswords((p) => ({ ...p, current: e.target.value }))
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-slate-700">
                  New Password (min 8)
                </Label>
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
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-slate-700">
                  Confirm New Password
                </Label>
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
              <div className="sm:col-span-3 flex justify-end pt-2 border-t border-[#EEF0F3]">
                <Button
                  type="submit"
                  size="sm"
                  variant="outline"
                  disabled={pwSaving}
                >
                  {pwSaving ? "Updating..." : "Update Password"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </section>

      <section>
        <Card className="bg-white border border-[#DDE5F0] shadow-sm">
          <CardContent className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Download className="w-4 h-4 text-[#1558B0]" />
                <h2 className="font-display text-base font-bold text-[#0F172A]">
                  Data Backup &amp; Export
                </h2>
              </div>
              <p className="text-xs text-slate-500">
                Download a JSON snapshot of your company profile, customers &amp; vendors, invoices/documents, enquiries, and workers (excludes stock data).
              </p>
            </div>
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={exporting}
              onClick={handleExportBackup}
              className="gap-2 shrink-0 border-[#1558B0]/30 text-[#1558B0] hover:bg-[#EAF2FD] hover:text-[#1558B0]"
            >
              <Download className="w-3.5 h-3.5" />
              {exporting ? "Exporting..." : "Download JSON Backup"}
            </Button>
          </CardContent>
        </Card>
      </section>
    </div>
  );
};

export default CompanyProfile;
