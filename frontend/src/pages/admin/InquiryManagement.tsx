import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search,
  Trash2,
  FilePlus2,
  Phone,
  Mail,
  Loader2,
  Save,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  enquiriesApi,
  type EnquiryRecord,
  type EnquiryStatus,
} from "@/api/phpClient";
import { toast } from "@/hooks/use-toast";

const STATUS_STYLE: Record<EnquiryStatus, string> = {
  new: "bg-blue-50 text-blue-700 border-blue-200",
  contacted: "bg-amber-50 text-amber-700 border-amber-200",
  quoted: "bg-indigo-50 text-indigo-700 border-indigo-200",
  won: "bg-emerald-50 text-emerald-700 border-emerald-200",
  lost: "bg-slate-100 text-slate-500 border-slate-200",
};

const InquiryManagement = () => {
  const navigate = useNavigate();
  const [rows, setRows] = useState<EnquiryRecord[]>([]);
  const [filter, setFilter] = useState<string>("all");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [active, setActive] = useState<EnquiryRecord | null>(null);
  const [editStatus, setEditStatus] = useState<EnquiryStatus>("new");
  const [editNotes, setEditNotes] = useState("");
  const [saving, setSaving] = useState(false);

  const load = async (st = filter) => {
    setLoading(true);
    try {
      const res = await enquiriesApi.list(st);
      setRows(res.data || []);
    } catch (err) {
      toast({
        title: "Failed to load enquiries",
        description: (err as Error).message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load(filter);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filter]);

  const filtered = rows.filter((r) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      r.name.toLowerCase().includes(q) ||
      r.phone.toLowerCase().includes(q) ||
      (r.email || "").toLowerCase().includes(q) ||
      (r.project_type || "").toLowerCase().includes(q) ||
      (r.description || "").toLowerCase().includes(q)
    );
  });

  const openDetail = (r: EnquiryRecord) => {
    setActive(r);
    setEditStatus(r.status);
    setEditNotes(r.admin_notes || "");
  };

  const handleSave = async () => {
    if (!active) return;
    setSaving(true);
    try {
      await enquiriesApi.update(active.id, editStatus, editNotes);
      toast({ title: "Enquiry updated" });
      setActive(null);
      await load(filter);
    } catch (err) {
      toast({
        title: "Update failed",
        description: (err as Error).message,
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm("Delete this website enquiry?")) return;
    try {
      await enquiriesApi.remove(id);
      toast({ title: "Enquiry deleted" });
      await load(filter);
    } catch (err) {
      toast({
        title: "Delete failed",
        description: (err as Error).message,
        variant: "destructive",
      });
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5 bg-white border border-[#DDE5F0] rounded-xl p-1">
          {(["all", "new", "contacted", "quoted", "won", "lost"] as const).map(
            (st) => (
              <button
                key={st}
                type="button"
                onClick={() => setFilter(st)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition-colors ${
                  filter === st
                    ? "bg-[#1558B0] text-white"
                    : "text-slate-600 hover:bg-[#EFF6FF] hover:text-[#1558B0] transition-colors"
                }`}
              >
                {st}
              </button>
            )
          )}
        </div>
        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <Input
            placeholder="Search name, phone, work..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 h-9 rounded-xl bg-white border-[#DDE5F0] text-sm"
          />
        </div>
      </div>

      {loading ? (
        <div className="py-12 text-center text-slate-500">
          <Loader2 className="w-5 h-5 animate-spin inline mr-2 text-[#1558B0]" />
          Loading enquiries...
        </div>
      ) : filtered.length === 0 ? (
        <Card className="border-[#DDE5F0] rounded-2xl">
          <CardContent className="py-12 text-center text-slate-400">
            No website enquiries found.
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((enq) => (
            <Card
              key={enq.id}
              className="border-[#DDE5F0] rounded-2xl hover:border-[#1558B0]/40 transition-colors"
            >
              <CardContent className="p-5 space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="font-bold text-[#0F172A] truncate">
                      {enq.name}
                    </h3>
                    <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 mt-1">
                      <span className="inline-flex items-center gap-1">
                        <Phone className="w-3.5 h-3.5" /> {enq.phone}
                      </span>
                      {enq.email && (
                        <span className="inline-flex items-center gap-1 truncate">
                          <Mail className="w-3.5 h-3.5" /> {enq.email}
                        </span>
                      )}
                    </div>
                  </div>
                  <span
                    className={`shrink-0 text-[11px] font-semibold px-2.5 py-0.5 rounded-full border capitalize ${
                      STATUS_STYLE[enq.status]
                    }`}
                  >
                    {enq.status}
                  </span>
                </div>

                {enq.project_type && (
                  <div className="text-xs font-semibold text-[#1558B0] bg-[#EFF6FF] inline-block px-2.5 py-1 rounded-lg capitalize">
                    {enq.project_type.replace(/-/g, " ")}
                  </div>
                )}

                {enq.description && (
                  <p className="text-sm text-slate-600 line-clamp-3 whitespace-pre-line">
                    {enq.description}
                  </p>
                )}

                <div className="flex items-center justify-between pt-2 border-t border-[#EDF2F7] text-xs text-slate-400">
                  <span>{enq.created_at?.slice(0, 10)}</span>
                  <div className="flex items-center gap-1.5">
                    <Button
                      size="sm"
                      variant="outline"
                      className="h-8 text-xs rounded-lg gap-1 border-[#DDE5F0] text-slate-700 hover:bg-[#EFF6FF] hover:text-[#1558B0] hover:border-[#1558B0]/35"
                      onClick={() => openDetail(enq)}
                    >
                      Manage
                    </Button>
                    <Button
                      size="sm"
                      className="h-8 text-xs rounded-lg gap-1 bg-[#1558B0] hover:bg-[#0F448B] text-white"
                      onClick={() =>
                        navigate(`/admin/invoices?new=quotation&enquiry_id=${enq.id}`)
                      }
                    >
                      <FilePlus2 className="w-3.5 h-3.5" />
                      Quote
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      aria-label="Delete enquiry"
                      title="Delete enquiry"
                      className="h-8 w-8 rounded-lg text-slate-500 hover:bg-red-50 hover:text-[#DC2626]"
                      onClick={() => handleDelete(enq.id)}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={!!active} onOpenChange={(o) => !o && setActive(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Enquiry Details — {active?.name}</DialogTitle>
          </DialogHeader>
          {active && (
            <div className="space-y-4">
              <div className="text-sm bg-[#F8FAFC] border border-[#EDF2F7] rounded-xl p-3 space-y-1">
                <p>
                  <span className="font-semibold">Phone:</span> {active.phone}
                </p>
                {active.email && (
                  <p>
                    <span className="font-semibold">Email:</span> {active.email}
                  </p>
                )}
                {active.budget_range && (
                  <p>
                    <span className="font-semibold">Budget:</span>{" "}
                    {active.budget_range}
                  </p>
                )}
                {active.description && (
                  <p className="pt-1 text-slate-600 whitespace-pre-line">
                    {active.description}
                  </p>
                )}
              </div>

              <div className="space-y-1">
                <Label>Status</Label>
                <Select
                  value={editStatus}
                  onValueChange={(v) => setEditStatus(v as EnquiryStatus)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="new">New</SelectItem>
                    <SelectItem value="contacted">Contacted</SelectItem>
                    <SelectItem value="quoted">Quoted</SelectItem>
                    <SelectItem value="won">Won</SelectItem>
                    <SelectItem value="lost">Lost</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1">
                <Label>Follow-up Notes</Label>
                <Textarea
                  rows={3}
                  value={editNotes}
                  onChange={(e) => setEditNotes(e.target.value)}
                  placeholder="Site visit date, approximate measurement, follow-up notes..."
                />
              </div>

              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setActive(null)}>
                  Close
                </Button>
                <Button
                  onClick={handleSave}
                  disabled={saving}
                  className="bg-[#1558B0] hover:bg-[#0F448B] gap-1.5"
                >
                  <Save className="w-4 h-4" />
                  {saving ? "Saving..." : "Save Update"}
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default InquiryManagement;
