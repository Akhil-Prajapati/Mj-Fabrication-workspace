import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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
import { INDIAN_STATES, type PartyRecord } from "@/api/phpClient";
import { PhoneInput } from "@/components/admin/PhoneInput";
import {
  sanitizeEmailInput,
  validateEmail,
  validatePhone,
} from "@/lib/contactValidation";
import { toast } from "@/hooks/use-toast";

export const emptyParty = (mode: "client" | "vendor"): Partial<PartyRecord> => ({
  party_type: mode,
  name: "",
  company_name: "",
  phone: "",
  email: "",
  gstin: "",
  state_code: "24",
  address: "",
  opening_balance: 0,
  notes: "",
});

interface PartyFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  defaultMode: "client" | "vendor";
  form: Partial<PartyRecord>;
  setForm: React.Dispatch<React.SetStateAction<Partial<PartyRecord>>>;
  saving: boolean;
  onSubmit: (e: React.FormEvent) => void;
}

/**
 * Exact original Add / Edit Customer & Vendor modal (shared across PartiesPage & BillingPage).
 */
export const PartyFormDialog = ({
  open,
  onOpenChange,
  defaultMode,
  form,
  setForm,
  saving,
  onSubmit,
}: PartyFormDialogProps) => {
  const [editTab, setEditTab] = useState<"other" | "address" | "bank">("other");

  useEffect(() => {
    if (open) setEditTab("other");
  }, [open]);

  const emailError = form.email ? validateEmail(form.email, false) : null;

  const handleValidatedSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const mobileErr = validatePhone(form.phone, false);
    if (mobileErr) {
      toast({ title: "Invalid mobile number", description: mobileErr, variant: "destructive" });
      return;
    }
    const workErr = validatePhone(form.phone_work, false);
    if (workErr) {
      toast({ title: "Invalid work phone", description: workErr, variant: "destructive" });
      return;
    }
    const mailErr = validateEmail(form.email, false);
    if (mailErr) {
      toast({ title: "Invalid email address", description: mailErr, variant: "destructive" });
      return;
    }
    onSubmit(e);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[92vh] overflow-y-auto p-0 gap-0 bg-white">
        <DialogHeader className="px-6 py-4 border-b border-[#E5ECF5]">
          <DialogTitle className="text-base font-bold text-[#0F172A]">
            {form.id ? "Edit" : "Add"}{" "}
            {form.party_type === "vendor"
              ? "Vendor"
              : form.party_type === "both"
              ? "Party"
              : "Customer"}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleValidatedSubmit}>
          <div className="px-6 py-5 space-y-3.5 text-sm">
            {/* Contact Type Radio */}
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
              <Label className="sm:col-span-3 sm:text-right text-xs font-medium text-slate-600 pr-2">
                Contact Type
              </Label>
              <div className="sm:col-span-9 flex flex-wrap items-center gap-5">
                {(
                  [
                    { value: "client", label: "Customer" },
                    { value: "vendor", label: "Vendor" },
                    { value: "both", label: "Both" },
                  ] as const
                ).map((opt) => (
                  <label
                    key={opt.value}
                    className="inline-flex items-center gap-2 text-xs font-medium text-[#0F172A] cursor-pointer"
                  >
                    <input
                      type="radio"
                      name="contact-type"
                      checked={(form.party_type || defaultMode) === opt.value}
                      onChange={() =>
                        setForm((p) => ({ ...p, party_type: opt.value }))
                      }
                      className="accent-[#1558B0] w-3.5 h-3.5"
                    />
                    {opt.label}
                  </label>
                ))}
              </div>
            </div>

            {/* Contact Name */}
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
              <Label className="sm:col-span-3 sm:text-right text-xs font-medium text-slate-600 pr-2">
                Contact Name
              </Label>
              <Input
                className="sm:col-span-7 h-9 text-sm"
                placeholder="Person name"
                value={form.name || ""}
                onChange={(e) =>
                  setForm((p) => ({ ...p, name: e.target.value }))
                }
              />
            </div>

            {/* Business Name */}
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
              <Label className="sm:col-span-3 sm:text-right text-xs font-semibold text-[#DC2626] pr-2">
                Business Name *
              </Label>
              <Input
                required={!form.name}
                className="sm:col-span-7 h-9 text-sm"
                placeholder="Company / firm name"
                value={form.company_name || ""}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    company_name: e.target.value,
                    name: p.name || e.target.value,
                  }))
                }
              />
            </div>

            {/* GST Type */}
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
              <Label className="sm:col-span-3 sm:text-right text-xs font-semibold text-[#DC2626] pr-2">
                GST Type
              </Label>
              <div className="sm:col-span-7">
                <Select
                  value={form.gst_type || "Regular"}
                  onValueChange={(v) =>
                    setForm((p) => ({ ...p, gst_type: v }))
                  }
                >
                  <SelectTrigger className="h-9 text-sm bg-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Regular">Regular</SelectItem>
                    <SelectItem value="Composition">Composition</SelectItem>
                    <SelectItem value="Consumer">Consumer</SelectItem>
                    <SelectItem value="Unregistered Business">
                      Unregistered Business
                    </SelectItem>
                    <SelectItem value="Overseas">Overseas</SelectItem>
                    <SelectItem value="Special Economic Zone">
                      Special Economic Zone
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* GST Number (auto-extracts PAN & State code) */}
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
              <Label className="sm:col-span-3 sm:text-right text-xs font-semibold text-[#DC2626] pr-2">
                GST Number
              </Label>
              <div className="sm:col-span-7 flex items-center gap-2">
                <Input
                  className="h-9 font-mono uppercase text-sm"
                  placeholder="24AAAAA0000A1Z5"
                  value={form.gstin || ""}
                  onChange={(e) => {
                    const val = e.target.value.toUpperCase().trim();
                    setForm((p) => ({
                      ...p,
                      gstin: val,
                      pan:
                        val.length === 15 ? val.slice(2, 12) : p.pan || "",
                      state_code:
                        val.length >= 2 && /^\d{2}/.test(val)
                          ? val.slice(0, 2)
                          : p.state_code || "24",
                    }));
                  }}
                />
              </div>
              <span className="sm:col-span-2 text-[11px] font-medium text-[#1558B0] hidden sm:inline">
                Auto-fills PAN
              </span>
            </div>

            {/* PAN Number */}
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
              <Label className="sm:col-span-3 sm:text-right text-xs font-medium text-slate-600 pr-2">
                PAN Number
              </Label>
              <Input
                className="sm:col-span-7 h-9 font-mono uppercase text-sm"
                placeholder="AAAAA0000A"
                value={form.pan || ""}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    pan: e.target.value.toUpperCase(),
                  }))
                }
              />
            </div>

            {/* Contact Phone (Mobile + Work with flag & +91 selector, 10 digits) */}
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-start">
              <Label className="sm:col-span-3 sm:text-right text-xs font-medium text-slate-600 pr-2 sm:pt-2">
                Contact Phone
              </Label>
              <div className="sm:col-span-9 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <PhoneInput
                  placeholder="Mobile (10 digits)"
                  value={form.phone || ""}
                  onChange={(val) => setForm((p) => ({ ...p, phone: val }))}
                />
                <PhoneInput
                  placeholder="Work (10 digits)"
                  value={form.phone_work || ""}
                  onChange={(val) => setForm((p) => ({ ...p, phone_work: val }))}
                />
              </div>
            </div>

            {/* Contact Email */}
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-start">
              <Label className="sm:col-span-3 sm:text-right text-xs font-medium text-slate-600 pr-2 sm:pt-2">
                Contact Email
              </Label>
              <div className="sm:col-span-7">
                <Input
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  className={`h-9 text-sm ${
                    emailError
                      ? "border-[#DC2626] focus-visible:ring-[#DC2626]/20"
                      : ""
                  }`}
                  placeholder="name@company.com"
                  value={form.email || ""}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      email: sanitizeEmailInput(e.target.value),
                    }))
                  }
                />
                {emailError && (
                  <p className="text-[11px] text-[#DC2626] mt-1 leading-tight">
                    {emailError}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* 3-Tab Sub-Navigation */}
          <div className="px-6 border-b border-[#E5ECF5] flex items-center gap-6">
            {(
              [
                { id: "other", label: "Other Details" },
                { id: "address", label: "Address" },
                { id: "bank", label: "Bank Details" },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setEditTab(t.id)}
                className={`py-2.5 text-xs font-semibold border-b-2 transition-colors ${
                  editTab === t.id
                    ? "border-[#1558B0] text-[#0F172A]"
                    : "border-transparent text-slate-500 hover:text-[#0F172A]"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {/* Tab Content */}
          <div className="px-6 py-5 bg-[#FCFDFE] min-h-[210px]">
            {editTab === "other" && (
              <div className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                  <Label className="sm:col-span-3 sm:text-right text-xs font-medium text-slate-600 pr-2">
                    Payment Terms
                  </Label>
                  <div className="sm:col-span-7">
                    <Select
                      value={form.payment_terms || "Due on Receipt"}
                      onValueChange={(v) =>
                        setForm((p) => ({ ...p, payment_terms: v }))
                      }
                    >
                      <SelectTrigger className="h-9 text-sm bg-white">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Due on Receipt">
                          Due on Receipt
                        </SelectItem>
                        <SelectItem value="Net 7">Net 7</SelectItem>
                        <SelectItem value="Net 15">Net 15</SelectItem>
                        <SelectItem value="Net 30">Net 30</SelectItem>
                        <SelectItem value="Net 45">Net 45</SelectItem>
                        <SelectItem value="Net 60">Net 60</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                  <Label className="sm:col-span-3 sm:text-right text-xs font-medium text-slate-600 pr-2">
                    Opening Balance
                  </Label>
                  <Input
                    type="number"
                    step="0.01"
                    className="sm:col-span-7 h-9 bg-white text-sm tabular-nums"
                    value={form.opening_balance ?? 0}
                    onChange={(e) =>
                      setForm((p) => ({
                        ...p,
                        opening_balance: Number(e.target.value || 0),
                      }))
                    }
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                  <Label className="sm:col-span-3 sm:text-right text-xs font-medium text-slate-600 pr-2">
                    Discount (%)
                  </Label>
                  <Input
                    type="number"
                    step="0.01"
                    className="sm:col-span-7 h-9 bg-white text-sm tabular-nums"
                    value={form.discount_percent ?? ""}
                    onChange={(e) =>
                      setForm((p) => ({
                        ...p,
                        discount_percent: Number(e.target.value || 0),
                      }))
                    }
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                  <Label className="sm:col-span-3 sm:text-right text-xs font-medium text-slate-600 pr-2">
                    Credit Limit
                  </Label>
                  <Input
                    type="number"
                    step="0.01"
                    className="sm:col-span-7 h-9 bg-white text-sm tabular-nums"
                    value={form.credit_limit ?? ""}
                    onChange={(e) =>
                      setForm((p) => ({
                        ...p,
                        credit_limit: Number(e.target.value || 0),
                      }))
                    }
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                  <Label className="sm:col-span-3 sm:text-right text-xs font-medium text-slate-600 pr-2">
                    Tags
                  </Label>
                  <Input
                    className="sm:col-span-7 h-9 bg-white text-sm"
                    placeholder="e.g. GIDC, AMC, Export"
                    value={form.tags || ""}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, tags: e.target.value }))
                    }
                  />
                </div>
              </div>
            )}

            {editTab === "address" && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Billing Column */}
                <div className="space-y-2.5">
                  <h4 className="text-xs font-bold text-[#0F172A] mb-2">
                    Billing
                  </h4>
                  <div className="space-y-1">
                    <Label className="text-[11px] text-slate-600">
                      Attention
                    </Label>
                    <Input
                      className="h-8 bg-white text-xs"
                      value={form.billing_attention || ""}
                      onChange={(e) =>
                        setForm((p) => ({
                          ...p,
                          billing_attention: e.target.value,
                        }))
                      }
                    />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-[11px] text-slate-600">
                      Address
                    </Label>
                    <Textarea
                      rows={3}
                      className="bg-white text-xs"
                      value={form.address || ""}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, address: e.target.value }))
                      }
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1">
                      <Label className="text-[11px] text-slate-600">
                        City
                      </Label>
                      <Input
                        className="h-8 bg-white text-xs"
                        value={form.billing_city || ""}
                        onChange={(e) =>
                          setForm((p) => ({
                            ...p,
                            billing_city: e.target.value,
                          }))
                        }
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-[11px] text-slate-600">
                        Pincode
                      </Label>
                      <Input
                        className="h-8 bg-white text-xs"
                        value={form.billing_pincode || ""}
                        onChange={(e) =>
                          setForm((p) => ({
                            ...p,
                            billing_pincode: e.target.value,
                          }))
                        }
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1">
                      <Label className="text-[11px] text-slate-600">
                        State
                      </Label>
                      <Select
                        value={form.state_code || "24"}
                        onValueChange={(v) =>
                          setForm((p) => ({ ...p, state_code: v }))
                        }
                      >
                        <SelectTrigger className="h-8 bg-white text-xs">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {INDIAN_STATES.map((s) => (
                            <SelectItem
                              key={s.code}
                              value={s.code}
                              className="text-xs"
                            >
                              {s.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-1">
                      <Label className="text-[11px] text-slate-600">
                        Country
                      </Label>
                      <Input
                        className="h-8 bg-white text-xs"
                        value={form.billing_country || "India"}
                        onChange={(e) =>
                          setForm((p) => ({
                            ...p,
                            billing_country: e.target.value,
                          }))
                        }
                      />
                    </div>
                  </div>
                </div>

                {/* Shipping Column */}
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="text-xs font-bold text-[#0F172A]">
                      Shipping
                    </h4>
                    <button
                      type="button"
                      onClick={() =>
                        setForm((p) => ({
                          ...p,
                          shipping_attention: p.billing_attention || "",
                          shipping_address: p.address || "",
                          shipping_city: p.billing_city || "",
                          shipping_pincode: p.billing_pincode || "",
                          shipping_state_code: p.state_code || "24",
                          shipping_gstin: p.gstin || "",
                          shipping_country: p.billing_country || "India",
                        }))
                      }
                      className="text-[11px] font-semibold text-[#1558B0] hover:underline"
                    >
                      Copy Billing Address
                    </button>
                  </div>
                  <div className="space-y-1">
                    <Label className="text-[11px] text-slate-600">
                      Attention
                    </Label>
                    <Input
                      className="h-8 bg-white text-xs"
                      value={form.shipping_attention || ""}
                      onChange={(e) =>
                        setForm((p) => ({
                          ...p,
                          shipping_attention: e.target.value,
                        }))
                      }
                    />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-[11px] text-slate-600">
                      Address
                    </Label>
                    <Textarea
                      rows={3}
                      className="bg-white text-xs"
                      value={form.shipping_address || ""}
                      onChange={(e) =>
                        setForm((p) => ({
                          ...p,
                          shipping_address: e.target.value,
                        }))
                      }
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1">
                      <Label className="text-[11px] text-slate-600">
                        City
                      </Label>
                      <Input
                        className="h-8 bg-white text-xs"
                        value={form.shipping_city || ""}
                        onChange={(e) =>
                          setForm((p) => ({
                            ...p,
                            shipping_city: e.target.value,
                          }))
                        }
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-[11px] text-slate-600">
                        Pincode
                      </Label>
                      <Input
                        className="h-8 bg-white text-xs"
                        value={form.shipping_pincode || ""}
                        onChange={(e) =>
                          setForm((p) => ({
                            ...p,
                            shipping_pincode: e.target.value,
                          }))
                        }
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1">
                      <Label className="text-[11px] text-slate-600">
                        State
                      </Label>
                      <Select
                        value={form.shipping_state_code || "24"}
                        onValueChange={(v) =>
                          setForm((p) => ({ ...p, shipping_state_code: v }))
                        }
                      >
                        <SelectTrigger className="h-8 bg-white text-xs">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {INDIAN_STATES.map((s) => (
                            <SelectItem
                              key={s.code}
                              value={s.code}
                              className="text-xs"
                            >
                              {s.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-1">
                      <Label className="text-[11px] text-slate-600">
                        GSTN
                      </Label>
                      <Input
                        className="h-8 bg-white text-xs font-mono uppercase"
                        value={form.shipping_gstin || ""}
                        onChange={(e) =>
                          setForm((p) => ({
                            ...p,
                            shipping_gstin: e.target.value.toUpperCase(),
                          }))
                        }
                      />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <Label className="text-[11px] text-slate-600">
                      Country
                    </Label>
                    <Input
                      className="h-8 bg-white text-xs"
                      value={form.shipping_country || "India"}
                      onChange={(e) =>
                        setForm((p) => ({
                          ...p,
                          shipping_country: e.target.value,
                        }))
                      }
                    />
                  </div>
                </div>
              </div>
            )}

            {editTab === "bank" && (
              <div className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                  <Label className="sm:col-span-3 sm:text-right text-xs font-medium text-slate-600 pr-2">
                    Bank Name
                  </Label>
                  <Input
                    className="sm:col-span-7 h-9 bg-white text-sm"
                    value={form.bank_name || ""}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, bank_name: e.target.value }))
                    }
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                  <Label className="sm:col-span-3 sm:text-right text-xs font-medium text-slate-600 pr-2">
                    Branch Name
                  </Label>
                  <Input
                    className="sm:col-span-7 h-9 bg-white text-sm"
                    value={form.bank_branch || ""}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, bank_branch: e.target.value }))
                    }
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                  <Label className="sm:col-span-3 sm:text-right text-xs font-medium text-slate-600 pr-2">
                    IFSC Code
                  </Label>
                  <Input
                    className="sm:col-span-7 h-9 bg-white font-mono uppercase text-sm"
                    value={form.bank_ifsc || ""}
                    onChange={(e) =>
                      setForm((p) => ({
                        ...p,
                        bank_ifsc: e.target.value.toUpperCase(),
                      }))
                    }
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                  <Label className="sm:col-span-3 sm:text-right text-xs font-medium text-slate-600 pr-2">
                    Account No
                  </Label>
                  <Input
                    className="sm:col-span-7 h-9 bg-white font-mono text-sm"
                    value={form.bank_account || ""}
                    onChange={(e) =>
                      setForm((p) => ({
                        ...p,
                        bank_account: e.target.value,
                      }))
                    }
                  />
                </div>
              </div>
            )}
          </div>

          <div className="px-6 py-3.5 border-t border-[#E5ECF5] bg-[#F8FAFD] flex justify-end gap-2">
            <Button type="submit" size="sm" disabled={saving}>
              {saving ? "Saving..." : "Save"}
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};
