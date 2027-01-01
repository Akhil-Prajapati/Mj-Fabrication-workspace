import { Button } from "@/components/ui/button";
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
import type { MaterialRecord } from "@/api/phpClient";

export const EMPTY_MAT: Partial<MaterialRecord> = {
  name: "",
  category: "Raw Steel",
  sku: "",
  hsn_code: "",
  unit: "kg",
  grade_spec: "",
  stock_qty: 0,
  min_stock_qty: 0,
  buy_rate: 0,
  sell_rate: 0,
  gst_rate: 18,
  notes: "",
};

const BASE_UNITS = ["kg", "ton", "ft", "mtr", "sheet", "pipe", "nos", "ltr"];

interface MaterialFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  form: Partial<MaterialRecord>;
  setForm: React.Dispatch<React.SetStateAction<Partial<MaterialRecord>>>;
  saving: boolean;
  onSubmit: (e: React.FormEvent) => void;
}

/**
 * Exact original Add / Edit Material modal (shared across InventoryManagement & BillingPage).
 */
export const MaterialFormDialog = ({
  open,
  onOpenChange,
  form,
  setForm,
  saving,
  onSubmit,
}: MaterialFormDialogProps) => {
  const unitOptions =
    form.unit && !BASE_UNITS.includes(form.unit)
      ? [form.unit, ...BASE_UNITS]
      : BASE_UNITS;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {form.id ? "Edit Material" : "Add Material"}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={onSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="space-y-1.5 sm:col-span-2">
              <Label className="text-xs font-semibold text-slate-700">
                Material Name *
              </Label>
              <Input
                required
                placeholder="e.g. MS Square Pipe 50×50×3mm"
                value={form.name || ""}
                onChange={(e) =>
                  setForm((p) => ({ ...p, name: e.target.value }))
                }
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-slate-700">
                Category
              </Label>
              <Input
                value={form.category || ""}
                onChange={(e) =>
                  setForm((p) => ({ ...p, category: e.target.value }))
                }
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-slate-700">
                Unit
              </Label>
              <Select
                value={form.unit || "kg"}
                onValueChange={(v) => setForm((p) => ({ ...p, unit: v }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {unitOptions.map((u) => (
                    <SelectItem key={u} value={u}>
                      {u}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-slate-700">
                Grade / Spec
              </Label>
              <Input
                placeholder="IS 2062 / SS 304"
                value={form.grade_spec || ""}
                onChange={(e) =>
                  setForm((p) => ({ ...p, grade_spec: e.target.value }))
                }
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-slate-700">
                HSN Code
              </Label>
              <Input
                className="font-mono"
                value={form.hsn_code || ""}
                onChange={(e) =>
                  setForm((p) => ({ ...p, hsn_code: e.target.value }))
                }
              />
            </div>
            {!form.id && (
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-slate-700">
                  Opening Qty
                </Label>
                <Input
                  type="number"
                  step="0.01"
                  className="tabular-nums"
                  value={form.stock_qty ?? 0}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      stock_qty: Number(e.target.value || 0),
                    }))
                  }
                />
              </div>
            )}
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-slate-700">
                Min Stock Alert
              </Label>
              <Input
                type="number"
                step="0.01"
                className="tabular-nums"
                value={form.min_stock_qty ?? 0}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    min_stock_qty: Number(e.target.value || 0),
                  }))
                }
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-slate-700">
                Buy Rate (₹)
              </Label>
              <Input
                type="number"
                step="0.01"
                className="tabular-nums"
                value={form.buy_rate ?? 0}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    buy_rate: Number(e.target.value || 0),
                  }))
                }
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-slate-700">
                Sell Rate (₹)
              </Label>
              <Input
                type="number"
                step="0.01"
                className="tabular-nums"
                value={form.sell_rate ?? 0}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    sell_rate: Number(e.target.value || 0),
                  }))
                }
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-slate-700">
                GST %
              </Label>
              <Input
                type="number"
                step="0.5"
                className="tabular-nums"
                value={form.gst_rate ?? 18}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    gst_rate: Number(e.target.value || 0),
                  }))
                }
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2 border-t border-[#EEF0F3]">
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" size="sm" disabled={saving}>
              {saving ? "Saving..." : "Save Material"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};
