import { useEffect, useState } from "react";
import {
  Plus,
  ArrowDownUp,
  Search,
  Pencil,
  Trash2,
  AlertTriangle,
  Package,
  IndianRupee,
  Boxes,
  ArrowLeftRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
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
import {
  materialsApi,
  formatINR,
  todayISO,
  type MaterialRecord,
  type MaterialMovement,
} from "@/api/phpClient";
import { toast } from "@/hooks/use-toast";
import { PaginationBar } from "@/components/admin/PaginationBar";
import { PageHeader } from "@/components/admin/PageHeader";
import { StatCard } from "@/components/admin/StatCard";
import { SegmentedTabs } from "@/components/admin/SegmentedTabs";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { EmptyState } from "@/components/admin/EmptyState";
import { TableRowsSkeleton } from "@/components/admin/LoadingState";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { DatePickerField } from "@/components/admin/DatePickerField";

const EMPTY_MAT: Partial<MaterialRecord> = {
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

const InventoryManagement = () => {
  const [tab, setTab] = useState<"stock" | "movements">("stock");
  const [rows, setRows] = useState<MaterialRecord[]>([]);
  const [movements, setMovements] = useState<MaterialMovement[]>([]);
  const [search, setSearch] = useState("");
  const [lowOnly, setLowOnly] = useState(false);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [movPage, setMovPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [editOpen, setEditOpen] = useState(false);
  const [form, setForm] = useState<Partial<MaterialRecord>>(EMPTY_MAT);

  const [moveMat, setMoveMat] = useState<MaterialRecord | null>(null);
  const [moveForm, setMoveForm] = useState({
    movement_type: "in" as "in" | "out" | "adjust",
    qty: "",
    unit_rate: "",
    movement_date: todayISO(),
    note: "",
  });

  const [deleteTarget, setDeleteTarget] = useState<MaterialRecord | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const [mRes, mvRes] = await Promise.all([
        materialsApi.list(),
        materialsApi.movements(),
      ]);
      setRows(mRes.data || []);
      setMovements(mvRes.data || []);
    } catch (err) {
      toast({
        title: "Failed to load materials",
        description: (err as Error).message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const filtered = rows.filter((r) => {
    if (lowOnly && !r.is_low) return false;
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      r.name.toLowerCase().includes(q) ||
      (r.category || "").toLowerCase().includes(q) ||
      (r.grade_spec || "").toLowerCase().includes(q) ||
      (r.hsn_code || "").toLowerCase().includes(q) ||
      (r.sku || "").toLowerCase().includes(q)
    );
  });

  const pagedRows = filtered.slice((page - 1) * pageSize, page * pageSize);
  const filteredMovements = movements.filter((mv) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      (mv.material_name || "").toLowerCase().includes(q) ||
      (mv.note || "").toLowerCase().includes(q)
    );
  });
  const pagedMovements = filteredMovements.slice(
    (movPage - 1) * pageSize,
    movPage * pageSize
  );

  const totalValue = rows.reduce((s, r) => s + Number(r.stock_value || 0), 0);
  const lowCount = rows.filter((r) => r.is_low).length;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name?.trim()) return;
    setSaving(true);
    try {
      if (form.id) {
        await materialsApi.update(form.id, form);
        toast({ title: "Material updated" });
      } else {
        await materialsApi.create(form);
        toast({ title: "Material added" });
      }
      setEditOpen(false);
      await load();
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

  const handleMove = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!moveMat || !Number(moveForm.qty)) return;
    setSaving(true);
    try {
      await materialsApi.move({
        material_id: moveMat.id,
        movement_type: moveForm.movement_type,
        qty: Number(moveForm.qty),
        unit_rate: Number(moveForm.unit_rate || 0),
        movement_date: moveForm.movement_date,
        note: moveForm.note,
      });
      toast({ title: "Stock updated" });
      setMoveMat(null);
      setMoveForm({
        movement_type: "in",
        qty: "",
        unit_rate: "",
        movement_date: todayISO(),
        note: "",
      });
      await load();
    } catch (err) {
      toast({
        title: "Stock update failed",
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
      await materialsApi.remove(deleteTarget.id);
      toast({ title: "Material deleted" });
      setDeleteTarget(null);
      await load();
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
    <div className="space-y-5">
      <PageHeader
        title="Materials & Stock"
        description="Track raw steel pipes, sheets, plates, buy/sell rates, low-stock alerts, and job-site usage."
        actions={
          <Button
            size="sm"
            onClick={() => {
              setForm({ ...EMPTY_MAT });
              setEditOpen(true);
            }}
          >
            <Plus className="w-4 h-4" /> Add Material
          </Button>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          label="Total Items"
          value={String(rows.length)}
          subtitle="Active SKUs in workshop"
          icon={Boxes}
          accent="navy"
        />
        <StatCard
          label="Stock Value (at buy rate)"
          value={formatINR(totalValue)}
          subtitle="Estimated inventory cost"
          icon={IndianRupee}
          accent="orange"
        />
        <StatCard
          label="Low Stock Alerts"
          value={String(lowCount)}
          subtitle={
            lowCount > 0 ? "Items at or below minimum" : "All materials healthy"
          }
          icon={AlertTriangle}
          accent={lowCount > 0 ? "red" : "emerald"}
          valueClassName={lowCount > 0 ? "text-[#B42318]" : "text-[#067647]"}
        />
      </div>

      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <SegmentedTabs
            items={[
              { value: "stock", label: "Stock List", icon: Package, count: rows.length },
              {
                value: "movements",
                label: "Movement Log",
                icon: ArrowLeftRight,
                count: movements.length,
              },
            ]}
            value={tab}
            onChange={(val) => setTab(val)}
          />
          {tab === "stock" && (
            <button
              type="button"
              onClick={() => {
                setLowOnly((v) => !v);
                setPage(1);
              }}
              className={`h-9 inline-flex items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition-colors ${
                lowOnly
                  ? "border-[#FECDCA] bg-[#FEF3F2] text-[#B42318]"
                  : "border-border bg-white text-slate-600 hover:bg-muted hover:text-[#0F172A]"
              }`}
            >
              <AlertTriangle className="h-3.5 w-3.5" />
              Low stock only
              {lowCount > 0 && (
                <span className="tabular-nums">({lowCount})</span>
              )}
            </button>
          )}
        </div>

        <div className="relative w-full lg:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <Input
            placeholder="Search name, HSN, category..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
              setMovPage(1);
            }}
            className="pl-9 h-9 bg-white text-sm"
          />
        </div>
      </div>

      {tab === "stock" ? (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-[13px]">
              <thead className="bg-[#F8F9FB] border-b border-[#EEF0F3] text-[11px] uppercase tracking-[0.04em] text-slate-500">
                <tr>
                  <th className="text-left py-2.5 px-4 font-semibold whitespace-nowrap">
                    Material
                  </th>
                  <th className="text-left py-2.5 px-4 font-semibold whitespace-nowrap">
                    Category
                  </th>
                  <th className="text-right py-2.5 px-4 font-semibold whitespace-nowrap">
                    In Stock
                  </th>
                  <th className="text-right py-2.5 px-4 font-semibold whitespace-nowrap">
                    Buy Rate
                  </th>
                  <th className="text-right py-2.5 px-4 font-semibold whitespace-nowrap">
                    Value
                  </th>
                  <th className="text-center py-2.5 px-4 font-semibold whitespace-nowrap">
                    Status
                  </th>
                  <th className="text-right py-2.5 px-4 font-semibold whitespace-nowrap">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF0F3]">
                {loading ? (
                  <TableRowsSkeleton rows={5} cols={7} />
                ) : filtered.length === 0 ? (
                  <tr>
                    <td colSpan={7}>
                      <EmptyState
                        icon={Package}
                        title={
                          lowOnly
                            ? "No low-stock items"
                            : "No materials found"
                        }
                        description={
                          lowOnly
                            ? "Every material is currently above its minimum threshold."
                            : "Add raw steel materials or clear your search filter."
                        }
                      />
                    </td>
                  </tr>
                ) : (
                  pagedRows.map((m) => (
                    <tr
                      key={m.id}
                      className="transition-colors hover:bg-[#F8F9FB]"
                    >
                      <td className="py-3 px-4">
                        <p className="font-semibold text-[#0F172A]">{m.name}</p>
                        {(m.grade_spec || m.hsn_code) && (
                          <p className="text-xs text-slate-500">
                            {[m.grade_spec, m.hsn_code ? `HSN: ${m.hsn_code}` : ""]
                              .filter(Boolean)
                              .join(" · ")}
                          </p>
                        )}
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-600 whitespace-nowrap">
                        {m.category}
                      </td>
                      <td className="py-3 px-4 text-right font-semibold text-[#0F172A] whitespace-nowrap tabular-nums">
                        {m.stock_qty}{" "}
                        <span className="text-xs font-normal text-slate-500">
                          {m.unit}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right text-xs text-slate-600 whitespace-nowrap tabular-nums">
                        {formatINR(m.buy_rate)} / {m.unit}
                      </td>
                      <td className="py-3 px-4 text-right font-semibold text-[#0F172A] whitespace-nowrap tabular-nums">
                        {formatINR(m.stock_value)}
                      </td>
                      <td className="py-3 px-4 text-center whitespace-nowrap">
                        <StatusBadge
                          status={m.is_low ? "low_stock" : "healthy"}
                          label={m.is_low ? "Low stock" : "In stock"}
                        />
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            size="sm"
                            variant="outline"
                            className="h-8 text-xs px-2.5 gap-1"
                            onClick={() => {
                              setMoveMat(m);
                              setMoveForm({
                                movement_type: "in",
                                qty: "",
                                unit_rate: String(m.buy_rate || ""),
                                movement_date: todayISO(),
                                note: "",
                              });
                            }}
                          >
                            <ArrowDownUp className="w-3.5 h-3.5 text-[#C2410C]" />
                            In / Out
                          </Button>
                          <Button
                            size="icon"
                            variant="ghost"
                            aria-label={`Edit ${m.name}`}
                            title={`Edit ${m.name}`}
                            className="h-8 w-8 text-slate-400 hover:bg-muted hover:text-[#0F172A]"
                            onClick={() => {
                              setForm({ ...m });
                              setEditOpen(true);
                            }}
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </Button>
                          <Button
                            size="icon"
                            variant="ghost"
                            aria-label={`Delete ${m.name}`}
                            title={`Delete ${m.name}`}
                            className="h-8 w-8 text-slate-400 hover:bg-[#FEF3F2] hover:text-[#B42318]"
                            onClick={() => setDeleteTarget(m)}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          <PaginationBar
            page={page}
            pageSize={pageSize}
            totalItems={filtered.length}
            onPageChange={setPage}
            onPageSizeChange={setPageSize}
          />
        </Card>
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-[13px]">
              <thead className="bg-[#F8F9FB] border-b border-[#EEF0F3] text-[11px] uppercase tracking-[0.04em] text-slate-500">
                <tr>
                  <th className="text-left py-2.5 px-4 font-semibold whitespace-nowrap">
                    Date
                  </th>
                  <th className="text-left py-2.5 px-4 font-semibold whitespace-nowrap">
                    Material
                  </th>
                  <th className="text-center py-2.5 px-4 font-semibold whitespace-nowrap">
                    Type
                  </th>
                  <th className="text-right py-2.5 px-4 font-semibold whitespace-nowrap">
                    Qty
                  </th>
                  <th className="text-left py-2.5 px-4 font-semibold whitespace-nowrap">
                    Note
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF0F3]">
                {loading ? (
                  <TableRowsSkeleton rows={5} cols={5} />
                ) : filteredMovements.length === 0 ? (
                  <tr>
                    <td colSpan={5}>
                      <EmptyState
                        icon={ArrowLeftRight}
                        title="No stock movements yet"
                        description="Use In / Out on any material to record purchases or job consumption."
                      />
                    </td>
                  </tr>
                ) : (
                  pagedMovements.map((mv) => (
                    <tr
                      key={mv.id}
                      className="transition-colors hover:bg-[#F8F9FB]"
                    >
                      <td className="py-3 px-4 text-xs text-slate-500 whitespace-nowrap tabular-nums">
                        {mv.movement_date}
                      </td>
                      <td className="py-3 px-4 font-semibold text-[#0F172A]">
                        {mv.material_name}
                      </td>
                      <td className="py-3 px-4 text-center whitespace-nowrap">
                        <StatusBadge status={mv.movement_type} />
                      </td>
                      <td className="py-3 px-4 text-right font-semibold text-[#0F172A] whitespace-nowrap tabular-nums">
                        {mv.qty}{" "}
                        <span className="text-xs font-normal text-slate-500">
                          {mv.unit}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-600">
                        {mv.note || "—"}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          <PaginationBar
            page={movPage}
            pageSize={pageSize}
            totalItems={filteredMovements.length}
            onPageChange={setMovPage}
            onPageSizeChange={setPageSize}
          />
        </Card>
      )}

      {/* Add / Edit Material Modal */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {form.id ? "Edit Material" : "Add Material"}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSave} className="space-y-4">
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
                    {["kg", "ton", "ft", "mtr", "sheet", "pipe", "nos", "ltr"].map(
                      (u) => (
                        <SelectItem key={u} value={u}>
                          {u}
                        </SelectItem>
                      )
                    )}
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
                onClick={() => setEditOpen(false)}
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

      {/* Stock In / Out Modal */}
      <Dialog open={!!moveMat} onOpenChange={(o) => !o && setMoveMat(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Update Stock — {moveMat?.name}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleMove} className="space-y-4">
            <div className="grid grid-cols-2 gap-3.5">
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-slate-700">
                  Action
                </Label>
                <Select
                  value={moveForm.movement_type}
                  onValueChange={(v) =>
                    setMoveForm((p) => ({
                      ...p,
                      movement_type: v as "in" | "out" | "adjust",
                    }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="in">Stock In (Purchase)</SelectItem>
                    <SelectItem value="out">Stock Out (Used on Job)</SelectItem>
                    <SelectItem value="adjust">Set Exact Stock</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-slate-700">
                  Qty ({moveMat?.unit}) *
                </Label>
                <Input
                  type="number"
                  step="0.01"
                  required
                  className="tabular-nums"
                  value={moveForm.qty}
                  onChange={(e) =>
                    setMoveForm((p) => ({ ...p, qty: e.target.value }))
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-slate-700">
                  Rate (₹)
                </Label>
                <Input
                  type="number"
                  step="0.01"
                  className="tabular-nums"
                  value={moveForm.unit_rate}
                  onChange={(e) =>
                    setMoveForm((p) => ({ ...p, unit_rate: e.target.value }))
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-slate-700">
                  Date
                </Label>
                <DatePickerField
                  aria-label="Movement date"
                  value={moveForm.movement_date}
                  onChange={(iso) =>
                    setMoveForm((p) => ({ ...p, movement_date: iso }))
                  }
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-slate-700">
                Note / Site
              </Label>
              <Input
                placeholder="e.g. Bought from Naroda steel trader"
                value={moveForm.note}
                onChange={(e) =>
                  setMoveForm((p) => ({ ...p, note: e.target.value }))
                }
              />
            </div>
            <div className="flex justify-end gap-2 pt-2 border-t border-[#EEF0F3]">
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => setMoveMat(null)}
              >
                Cancel
              </Button>
              <Button type="submit" size="sm" disabled={saving}>
                {saving ? "Updating..." : "Update Stock"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(o) => !o && setDeleteTarget(null)}
        title={`Delete ${deleteTarget?.name || "material"}?`}
        description="This material record will be removed from your inventory list."
        confirmLabel="Delete Material"
        loading={deleting}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
};

export default InventoryManagement;
