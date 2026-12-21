import { useEffect, useState } from "react";
import {
  Plus,
  ArrowDownUp,
  Search,
  Pencil,
  Trash2,
  AlertTriangle,
  Loader2,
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
import {
  materialsApi,
  formatINR,
  todayISO,
  type MaterialRecord,
  type MaterialMovement,
} from "@/api/phpClient";
import { toast } from "@/hooks/use-toast";
import { PaginationBar } from "@/components/admin/PaginationBar";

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

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="border-[#DDE5F0] rounded-2xl">
          <CardContent className="p-4">
            <p className="text-xs text-slate-500 font-semibold">Total Items</p>
            <p className="text-2xl font-extrabold text-[#0F172A] mt-1 tabular-nums">
              {rows.length}
            </p>
          </CardContent>
        </Card>
        <Card className="border-[#DDE5F0] rounded-2xl">
          <CardContent className="p-4">
            <p className="text-xs text-slate-500 font-semibold">
              Stock Value (at buy rate)
            </p>
            <p className="text-2xl font-extrabold text-[#1558B0] mt-1 tabular-nums">
              {formatINR(totalValue)}
            </p>
          </CardContent>
        </Card>
        <Card className="border-[#DDE5F0] rounded-2xl">
          <CardContent className="p-4">
            <p className="text-xs text-slate-500 font-semibold">
              Low Stock Alerts
            </p>
            <p
              className={`text-2xl font-extrabold mt-1 tabular-nums ${
                lowCount > 0 ? "text-red-600" : "text-emerald-700"
              }`}
            >
              {lowCount}
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 bg-white border border-[#DDE5F0] rounded-xl p-1">
          <button
            type="button"
            onClick={() => setTab("stock")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              tab === "stock"
                ? "bg-[#1558B0] text-white"
                : "text-slate-600 hover:bg-[#EFF6FF] hover:text-[#1558B0]"
            }`}
          >
            Stock List
          </button>
          <button
            type="button"
            onClick={() => setTab("movements")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              tab === "movements"
                ? "bg-[#1558B0] text-white"
                : "text-slate-600 hover:bg-[#EFF6FF] hover:text-[#1558B0]"
            }`}
          >
            Movement Log
          </button>
        </div>

        <div className="flex items-center gap-2">
          <div className="relative flex-1 sm:w-60">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <Input
              placeholder="Search name, HSN, category..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
                setMovPage(1);
              }}
              className="pl-9 rounded-xl bg-white border-[#DDE5F0] h-9 text-sm"
            />
          </div>
          <Button
            size="sm"
            onClick={() => {
              setForm({ ...EMPTY_MAT });
              setEditOpen(true);
            }}
            className="bg-[#1558B0] hover:bg-[#0F448B] rounded-xl gap-1.5 h-9"
          >
            <Plus className="w-4 h-4" /> Add Material
          </Button>
        </div>
      </div>

      {tab === "stock" ? (
        <Card className="border-[#DDE5F0] rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-[#F8FAFC] border-b border-[#EDF2F7] text-xs text-slate-500">
                <tr>
                  <th className="text-left py-3 px-4 font-semibold whitespace-nowrap">Material</th>
                  <th className="text-left py-3 px-4 font-semibold whitespace-nowrap">Category</th>
                  <th className="text-right py-3 px-4 font-semibold whitespace-nowrap">
                    In Stock
                  </th>
                  <th className="text-right py-3 px-4 font-semibold whitespace-nowrap">
                    Buy Rate
                  </th>
                  <th className="text-right py-3 px-4 font-semibold whitespace-nowrap">Value</th>
                  <th className="text-right py-3 px-4 font-semibold whitespace-nowrap">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EDF2F7]">
                {loading ? (
                  <tr>
                    <td colSpan={6} className="py-10 text-center text-slate-500">
                      <Loader2 className="w-5 h-5 animate-spin inline mr-2 text-[#1558B0]" />
                      Loading...
                    </td>
                  </tr>
                ) : filtered.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-10 text-center text-slate-400">
                      No materials added yet.
                    </td>
                  </tr>
                ) : (
                  pagedRows.map((m) => (
                    <tr key={m.id} className="hover:bg-[#F8FAFC]">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-[#0F172A]">
                            {m.name}
                          </span>
                          {m.is_low && (
                            <span className="inline-flex items-center gap-0.5 text-[10px] font-bold px-2 py-0.5 rounded-full bg-red-50 text-red-700 border border-red-200">
                              <AlertTriangle className="w-3 h-3" /> Low
                            </span>
                          )}
                        </div>
                        {m.grade_spec && (
                          <p className="text-xs text-slate-500">
                            {m.grade_spec}
                          </p>
                        )}
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-600">
                        {m.category}
                      </td>
                      <td className="py-3 px-4 text-right font-bold whitespace-nowrap">
                        {m.stock_qty} {m.unit}
                      </td>
                      <td className="py-3 px-4 text-right text-xs text-slate-600 whitespace-nowrap">
                        {formatINR(m.buy_rate)} / {m.unit}
                      </td>
                      <td className="py-3 px-4 text-right font-semibold whitespace-nowrap">
                        {formatINR(m.stock_value)}
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            size="sm"
                            variant="outline"
                            className="h-7 text-xs px-2 rounded-lg gap-1 border-[#DDE5F0] text-slate-700 hover:bg-[#EFF6FF] hover:text-[#1558B0] hover:border-[#1558B0]/35"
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
                            <ArrowDownUp className="w-3.5 h-3.5 text-[#1558B0]" />
                            In / Out
                          </Button>
                          <Button
                            size="icon"
                            variant="ghost"
                            aria-label={`Edit ${m.name}`}
                            title={`Edit ${m.name}`}
                            className="h-8 w-8 rounded-lg text-slate-500 hover:bg-[#EFF6FF] hover:text-[#1558B0]"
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
                            className="h-8 w-8 rounded-lg text-slate-500 hover:bg-red-50 hover:text-[#DC2626]"
                            onClick={async () => {
                              if (!window.confirm(`Delete ${m.name}?`)) return;
                              await materialsApi.remove(m.id);
                              load();
                            }}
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
        <Card className="border-[#DDE5F0] rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-[#F8FAFC] border-b border-[#EDF2F7] text-xs text-slate-500">
                <tr>
                  <th className="text-left py-3 px-4 font-semibold">Date</th>
                  <th className="text-left py-3 px-4 font-semibold">Material</th>
                  <th className="text-center py-3 px-4 font-semibold">Type</th>
                  <th className="text-right py-3 px-4 font-semibold">Qty</th>
                  <th className="text-left py-3 px-4 font-semibold">Note</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EDF2F7]">
                {filteredMovements.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-10 text-center text-slate-400">
                      No stock movements yet.
                    </td>
                  </tr>
                ) : (
                  pagedMovements.map((mv) => (
                    <tr key={mv.id}>
                      <td className="py-2.5 px-4 text-xs text-slate-500">
                        {mv.movement_date}
                      </td>
                      <td className="py-2.5 px-4 font-semibold text-[#0F172A]">
                        {mv.material_name}
                      </td>
                      <td className="py-2.5 px-4 text-center">
                        <span
                          className={`text-[11px] font-bold uppercase px-2 py-0.5 rounded-full ${
                            mv.movement_type === "in"
                              ? "bg-emerald-50 text-emerald-700"
                              : mv.movement_type === "out"
                              ? "bg-orange-50 text-orange-700"
                              : "bg-slate-100 text-slate-700"
                          }`}
                        >
                          {mv.movement_type}
                        </span>
                      </td>
                      <td className="py-2.5 px-4 text-right font-semibold">
                        {mv.qty} {mv.unit}
                      </td>
                      <td className="py-2.5 px-4 text-xs text-slate-600">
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
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {form.id ? "Edit Material" : "Add Material"}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1 col-span-2">
                <Label>Material Name *</Label>
                <Input
                  required
                  placeholder="e.g. MS Square Pipe 50×50×3mm"
                  value={form.name || ""}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, name: e.target.value }))
                  }
                />
              </div>
              <div className="space-y-1">
                <Label>Category</Label>
                <Input
                  value={form.category || ""}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, category: e.target.value }))
                  }
                />
              </div>
              <div className="space-y-1">
                <Label>Unit</Label>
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
              <div className="space-y-1">
                <Label>Grade / Spec</Label>
                <Input
                  placeholder="IS 2062 / SS 304"
                  value={form.grade_spec || ""}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, grade_spec: e.target.value }))
                  }
                />
              </div>
              <div className="space-y-1">
                <Label>HSN Code</Label>
                <Input
                  value={form.hsn_code || ""}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, hsn_code: e.target.value }))
                  }
                />
              </div>
              {!form.id && (
                <div className="space-y-1">
                  <Label>Opening Qty</Label>
                  <Input
                    type="number"
                    step="0.01"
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
              <div className="space-y-1">
                <Label>Min Stock Alert</Label>
                <Input
                  type="number"
                  step="0.01"
                  value={form.min_stock_qty ?? 0}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      min_stock_qty: Number(e.target.value || 0),
                    }))
                  }
                />
              </div>
              <div className="space-y-1">
                <Label>Buy Rate (₹)</Label>
                <Input
                  type="number"
                  step="0.01"
                  value={form.buy_rate ?? 0}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      buy_rate: Number(e.target.value || 0),
                    }))
                  }
                />
              </div>
              <div className="space-y-1">
                <Label>Sell Rate (₹)</Label>
                <Input
                  type="number"
                  step="0.01"
                  value={form.sell_rate ?? 0}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      sell_rate: Number(e.target.value || 0),
                    }))
                  }
                />
              </div>
              <div className="space-y-1">
                <Label>GST %</Label>
                <Input
                  type="number"
                  step="0.5"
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
            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setEditOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={saving}
                className="bg-[#1558B0] hover:bg-[#0F448B]"
              >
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
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label>Action</Label>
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
              <div className="space-y-1">
                <Label>Qty ({moveMat?.unit}) *</Label>
                <Input
                  type="number"
                  step="0.01"
                  required
                  value={moveForm.qty}
                  onChange={(e) =>
                    setMoveForm((p) => ({ ...p, qty: e.target.value }))
                  }
                />
              </div>
              <div className="space-y-1">
                <Label>Rate (₹)</Label>
                <Input
                  type="number"
                  step="0.01"
                  value={moveForm.unit_rate}
                  onChange={(e) =>
                    setMoveForm((p) => ({ ...p, unit_rate: e.target.value }))
                  }
                />
              </div>
              <div className="space-y-1">
                <Label>Date</Label>
                <Input
                  type="date"
                  value={moveForm.movement_date}
                  onChange={(e) =>
                    setMoveForm((p) => ({
                      ...p,
                      movement_date: e.target.value,
                    }))
                  }
                />
              </div>
            </div>
            <div className="space-y-1">
              <Label>Note / Site</Label>
              <Input
                placeholder="e.g. Bought from Naroda steel trader"
                value={moveForm.note}
                onChange={(e) =>
                  setMoveForm((p) => ({ ...p, note: e.target.value }))
                }
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setMoveMat(null)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={saving}
                className="bg-[#1558B0] hover:bg-[#0F448B]"
              >
                {saving ? "Updating..." : "Update Stock"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default InventoryManagement;
