import { useEffect, useState } from "react";
import {
  Eye,
  EyeOff,
  KeyRound,
  Pencil,
  Plus,
  ShieldCheck,
  Trash2,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { authApi, type AdminUserRecord } from "@/api/phpClient";
import { sanitizeEmailInput, validateEmail } from "@/lib/contactValidation";
import { useUserStore } from "@/stores/user-store";
import { toast } from "@/hooks/use-toast";

type RoleOption = "owner" | "accountant" | "staff";

const ROLE_META: Record<
  RoleOption,
  { label: string; badgeClass: string; desc: string }
> = {
  owner: {
    label: "Owner",
    badgeClass: "bg-[#EAF2FD] text-[#1558B0] border-[#CFE0F7]",
    desc: "Full access to billing, workshop, stock, blog, enquiries & settings",
  },
  accountant: {
    label: "Accountant (Read-Only)",
    badgeClass: "bg-[#ECFDF3] text-[#067647] border-[#ABEFC6]",
    desc: "View/print invoices, bulk ZIP, clients/vendors GSTIN & GST reports/CSV exports",
  },
  staff: {
    label: "Staff",
    badgeClass: "bg-slate-100 text-slate-700 border-slate-200",
    desc: "Reserved for future restricted staff permissions",
  },
};

const formatLastLogin = (raw?: string | null) => {
  if (!raw) return "Never";
  const d = new Date(raw.replace(" ", "T"));
  if (Number.isNaN(d.getTime())) return raw.slice(0, 16);
  return d.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

export const UserManagementSection = () => {
  const currentUser = useUserStore((s) => s.user);
  const [users, setUsers] = useState<AdminUserRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Create / Edit dialog
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<AdminUserRecord | null>(null);
  const [showPass, setShowPass] = useState(false);
  const [form, setForm] = useState({
    username: "",
    displayName: "",
    email: "",
    role: "accountant" as RoleOption,
    password: "",
  });

  // Reset password dialog
  const [resetTarget, setResetTarget] = useState<AdminUserRecord | null>(null);
  const [resetPass, setResetPass] = useState("");
  const [showResetPass, setShowResetPass] = useState(false);

  // Delete confirm
  const [deleteTarget, setDeleteTarget] = useState<AdminUserRecord | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadUsers = () => {
    setLoading(true);
    authApi
      .listUsers()
      .then((res) => setUsers(res.data || []))
      .catch((err) => {
        toast({
          title: "Could not load users",
          description: (err as Error).message,
          variant: "destructive",
        });
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const openCreate = () => {
    setEditing(null);
    setShowPass(false);
    setForm({
      username: "",
      displayName: "",
      email: "",
      role: "accountant",
      password: "",
    });
    setDialogOpen(true);
  };

  const openEdit = (u: AdminUserRecord) => {
    setEditing(u);
    setShowPass(false);
    setForm({
      username: u.username,
      displayName: u.displayName,
      email: u.email || "",
      role: (["owner", "accountant", "staff"].includes(u.role)
        ? u.role
        : "accountant") as RoleOption,
      password: "",
    });
    setDialogOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const mailErr = validateEmail(form.email, false);
    if (mailErr) {
      toast({
        title: "Invalid email address",
        description: mailErr,
        variant: "destructive",
      });
      return;
    }
    setSaving(true);
    try {
      if (editing) {
        await authApi.updateUser({
          id: editing.id,
          display_name: form.displayName.trim(),
          email: form.email.trim(),
          role: form.role,
        });
        toast({ title: "User updated" });
      } else {
        if (form.password.length < 8) {
          toast({
            title: "Password must be at least 8 characters",
            variant: "destructive",
          });
          setSaving(false);
          return;
        }
        await authApi.createUser({
          username: form.username.trim(),
          display_name: form.displayName.trim(),
          email: form.email.trim(),
          role: form.role,
          password: form.password,
        });
        toast({
          title: "User account created",
          description: `${form.displayName} can now sign in with username "${form.username.trim()}".`,
        });
      }
      setDialogOpen(false);
      loadUsers();
    } catch (err) {
      toast({
        title: editing ? "Update failed" : "Could not create user",
        description: (err as Error).message,
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetTarget) return;
    if (resetPass.length < 8) {
      toast({
        title: "Password must be at least 8 characters",
        variant: "destructive",
      });
      return;
    }
    setSaving(true);
    try {
      await authApi.resetUserPassword(resetTarget.id, resetPass);
      toast({
        title: "Password reset",
        description: `Updated password for ${resetTarget.displayName}.`,
      });
      setResetTarget(null);
      setResetPass("");
    } catch (err) {
      toast({
        title: "Reset failed",
        description: (err as Error).message,
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await authApi.deleteUser(deleteTarget.id);
      toast({
        title: "User removed",
        description: `${deleteTarget.displayName} no longer has access.`,
      });
      setDeleteTarget(null);
      loadUsers();
    } catch (err) {
      toast({
        title: "Delete failed",
        description: (err as Error).message,
        variant: "destructive",
      });
    } finally {
      setDeleting(false);
    }
  };

  return (
    <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 pt-2 border-t border-[#E6E8EC]">
      <div className="lg:col-span-4 space-y-2 pt-2">
        <div className="flex items-center gap-2 text-sm font-semibold text-[#0F172A]">
          <Users className="h-4 w-4 text-[#C2410C]" />
          Team &amp; Accountant Users
        </div>
        <p className="text-xs text-slate-500 leading-relaxed">
          Create read-only accounts for your CA or accountant to access GST
          reports, invoices, client/vendor GSTINs, PDFs, and CSV/ZIP exports
          without touching workshop, stock, or enquiries.
        </p>
        <div className="pt-1">
          <Button type="button" size="sm" onClick={openCreate} className="gap-1.5">
            <Plus className="h-3.5 w-3.5" />
            Add User
          </Button>
        </div>
      </div>

      <Card className="lg:col-span-8 overflow-hidden">
        <CardContent className="p-0">
          {loading ? (
            <div className="p-6 text-xs text-slate-500">Loading users...</div>
          ) : users.length === 0 ? (
            <div className="p-6 text-xs text-slate-500">
              No users found. Check your PHP session API connection.
            </div>
          ) : (
            <div className="divide-y divide-[#EEF0F3]">
              {users.map((u) => {
                const roleKey = (["owner", "accountant", "staff"].includes(u.role)
                  ? u.role
                  : "accountant") as RoleOption;
                const meta = ROLE_META[roleKey];
                const isSelf = Number(currentUser?.id) === Number(u.id);
                return (
                  <div
                    key={u.id}
                    className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-semibold text-[#0F172A]">
                          {u.displayName}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-[10.5px] font-semibold ${meta.badgeClass}`}
                        >
                          {roleKey === "owner" && (
                            <ShieldCheck className="w-3 h-3" />
                          )}
                          {meta.label}
                        </span>
                        {isSelf && (
                          <span className="text-[10.5px] font-medium text-slate-400">
                            (You)
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-slate-500 flex flex-wrap gap-x-3 gap-y-0.5">
                        <span className="font-mono">@{u.username}</span>
                        {u.email && <span>{u.email}</span>}
                        <span>Last login: {formatLastLogin(u.lastLogin)}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        className="h-8 text-xs gap-1"
                        onClick={() => {
                          setResetTarget(u);
                          setResetPass("");
                          setShowResetPass(false);
                        }}
                      >
                        <KeyRound className="w-3.5 h-3.5" />
                        Reset Pass
                      </Button>
                      <Button
                        type="button"
                        size="icon"
                        variant="ghost"
                        aria-label={`Edit ${u.displayName}`}
                        onClick={() => openEdit(u)}
                        className="h-8 w-8 text-slate-500 hover:bg-[#EAF2FD] hover:text-[#1558B0]"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </Button>
                      {!isSelf && (
                        <Button
                          type="button"
                          size="icon"
                          variant="ghost"
                          aria-label={`Delete ${u.displayName}`}
                          onClick={() => setDeleteTarget(u)}
                          className="h-8 w-8 text-slate-400 hover:bg-[#FEF3F2] hover:text-[#B42318]"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Add / Edit User Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>
              {editing ? `Edit User — ${editing.displayName}` : "Create New User"}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSave} className="space-y-4">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-slate-700">
                Full Name *
              </Label>
              <Input
                required
                placeholder="e.g. Lalit Prajapati"
                value={form.displayName}
                onChange={(e) =>
                  setForm((p) => ({ ...p, displayName: e.target.value }))
                }
              />
            </div>

            {!editing && (
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-slate-700">
                  Username *
                </Label>
                <Input
                  required
                  placeholder="e.g. lalit"
                  className="font-mono"
                  value={form.username}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, username: e.target.value }))
                  }
                />
              </div>
            )}

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-slate-700">
                Email
              </Label>
              <Input
                type="email"
                inputMode="email"
                autoComplete="email"
                placeholder="e.g. accountant@example.com"
                value={form.email}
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
                <p className="text-[11px] text-[#DC2626] mt-1">
                  {validateEmail(form.email, false)}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-slate-700">
                Access Role *
              </Label>
              <Select
                value={form.role}
                onValueChange={(v) =>
                  setForm((p) => ({ ...p, role: v as RoleOption }))
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="accountant">
                    Accountant (Read-Only GST &amp; Invoices)
                  </SelectItem>
                  <SelectItem value="owner">Owner (Full Access)</SelectItem>
                  <SelectItem value="staff">Staff</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-[11px] text-slate-500">
                {ROLE_META[form.role].desc}
              </p>
            </div>

            {!editing && (
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-slate-700">
                  Initial Password (min 8 chars) *
                </Label>
                <div className="relative">
                  <Input
                    required
                    minLength={8}
                    type={showPass ? "text" : "password"}
                    value={form.password}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, password: e.target.value }))
                    }
                    className="pr-9"
                  />
                  <button
                    type="button"
                    aria-label={showPass ? "Hide password" : "Show password"}
                    onClick={() => setShowPass((v) => !v)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                  >
                    {showPass ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>
            )}

            <div className="flex justify-end gap-2 pt-2 border-t border-[#EEF0F3]">
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => setDialogOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" size="sm" disabled={saving}>
                {saving
                  ? "Saving..."
                  : editing
                  ? "Save Changes"
                  : "Create Account"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Reset Password Dialog */}
      <Dialog
        open={!!resetTarget}
        onOpenChange={(o) => !o && setResetTarget(null)}
      >
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>
              Reset Password — {resetTarget?.displayName}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleResetPassword} className="space-y-4">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-slate-700">
                New Password (min 8 chars)
              </Label>
              <div className="relative">
                <Input
                  required
                  minLength={8}
                  type={showResetPass ? "text" : "password"}
                  value={resetPass}
                  onChange={(e) => setResetPass(e.target.value)}
                  className="pr-9"
                />
                <button
                  type="button"
                  aria-label={showResetPass ? "Hide password" : "Show password"}
                  onClick={() => setShowResetPass((v) => !v)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                >
                  {showResetPass ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => setResetTarget(null)}
              >
                Cancel
              </Button>
              <Button type="submit" size="sm" disabled={saving}>
                {saving ? "Updating..." : "Reset Password"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(o) => !o && setDeleteTarget(null)}
        title={`Remove ${deleteTarget?.displayName || "user"}?`}
        description={`Account @${deleteTarget?.username || ""} will immediately lose access to the admin portal.`}
        confirmLabel="Remove User"
        loading={deleting}
        onConfirm={handleConfirmDelete}
      />
    </section>
  );
};
