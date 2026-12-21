import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search,
  Trash2,
  FilePlus2,
  Phone,
  Mail,
  Save,
  MessageSquare,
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
import { PageHeader } from "@/components/admin/PageHeader";
import { SegmentedTabs } from "@/components/admin/SegmentedTabs";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { EmptyState } from "@/components/admin/EmptyState";
import { CardGridSkeleton } from "@/components/admin/LoadingState";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";

const FILTER_TABS = [
  { value: "all", label: "All" },
  { value: "new", label: "New" },
  { value: "contacted", label: "Contacted" },
  { value: "quoted", label: "Quoted" },
  { value: "won", label: "Won" },
  { value: "lost", label: "Lost" },
] as const;

type FilterValue = (typeof FILTER_TABS)[number]["value"];

function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

const InquiryManagement = () => {
  const navigate = useNavigate();
  const [rows, setRows] = useState<EnquiryRecord[]>([]);
  const [filter, setFilter] = useState<FilterValue>("all");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [active, setActive] = useState<EnquiryRecord | null>(null);
  const [editStatus, setEditStatus] = useState<EnquiryStatus>("new");
  const [editNotes, setEditNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<EnquiryRecord | null>(null);
  const [deleting, setDeleting] = useState(false);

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

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await enquiriesApi.remove(deleteTarget.id);
      toast({ title: "Enquiry deleted" });
      setDeleteTarget(null);
      await load(filter);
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
        title="Website Enquiries"
        description="Track inbound quote requests, log follow-up notes, and convert leads straight into quotations."
        badge={
          <span className="inline-flex items-center rounded-full border border-border bg-white px-2.5 py-0.5 text-xs font-medium text-slate-600 tabular-nums">
            {filtered.length} shown
          </span>
        }
      />

      {/* Filter & Search Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <SegmentedTabs
          items={FILTER_TABS}
          value={filter}
          onChange={(v) => setFilter(v as FilterValue)}
        />
        <div className="relative w-full lg:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <Input
            placeholder="Search name, phone, work..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 h-9 bg-white text-sm"
          />
        </div>
      </div>

      {loading ? (
        <CardGridSkeleton count={4} />
      ) : filtered.length === 0 ? (
        <Card>
          <EmptyState
            icon={MessageSquare}
            title="No website enquiries found"
            description={
              search
                ? "Try clearing your search query or switching the status tab."
                : "New quote submissions from your public website will appear here."
            }
          />
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((enq) => (
            <Card
              key={enq.id}
              className="flex flex-col transition-[border-color,box-shadow] duration-150 hover:border-[#CBD5E1] hover:shadow-[0_4px_12px_-2px_rgba(16,24,40,0.06)]"
            >
              <CardContent className="p-5 flex-1 flex flex-col gap-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#F2F4F7] border border-[#E4E7EC] text-[11px] font-bold text-[#0F172A]">
                      {initials(enq.name)}
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-[14.5px] font-semibold text-[#0F172A] truncate">
                        {enq.name}
                      </h3>
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-slate-500 mt-0.5">
                        <span className="inline-flex items-center gap-1 tabular-nums">
                          <Phone className="w-3 h-3 shrink-0" /> {enq.phone}
                        </span>
                        {enq.email && (
                          <span className="inline-flex items-center gap-1 truncate max-w-[200px]">
                            <Mail className="w-3 h-3 shrink-0" /> {enq.email}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  <StatusBadge status={enq.status} />
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {enq.project_type && (
                    <span className="inline-flex items-center rounded-md border border-[#E6E8EC] bg-[#F8F9FB] px-2 py-0.5 text-[11.5px] font-medium text-slate-700 capitalize">
                      {enq.project_type.replace(/-/g, " ")}
                    </span>
                  )}
                  {enq.budget_range && (
                    <span className="inline-flex items-center rounded-md border border-[#FBD3B6]/70 bg-[#FFF4EC] px-2 py-0.5 text-[11.5px] font-medium text-[#C2410C]">
                      {enq.budget_range}
                    </span>
                  )}
                </div>

                {enq.description && (
                  <p className="text-[13px] text-slate-600 leading-relaxed line-clamp-3 whitespace-pre-line flex-1">
                    {enq.description}
                  </p>
                )}

                <div className="mt-auto flex items-center justify-between gap-2 pt-3 border-t border-[#EEF0F3] text-xs text-slate-400">
                  <span className="tabular-nums">
                    {enq.created_at?.slice(0, 10)}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <Button
                      size="sm"
                      variant="outline"
                      className="h-8 px-2.5 text-xs"
                      onClick={() => openDetail(enq)}
                    >
                      Manage
                    </Button>
                    <Button
                      size="sm"
                      className="h-8 px-2.5 text-xs"
                      onClick={() =>
                        navigate(
                          `/admin/invoices?new=quotation&enquiry_id=${enq.id}`
                        )
                      }
                    >
                      <FilePlus2 className="w-3.5 h-3.5" />
                      Quote
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      aria-label={`Delete enquiry from ${enq.name}`}
                      title="Delete enquiry"
                      className="h-8 w-8 text-slate-400 hover:bg-[#FEF3F2] hover:text-[#B42318]"
                      onClick={() => setDeleteTarget(enq)}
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

      {/* Detail / Follow-up Modal */}
      <Dialog open={!!active} onOpenChange={(o) => !o && setActive(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Enquiry Details — {active?.name}</DialogTitle>
          </DialogHeader>
          {active && (
            <div className="space-y-4">
              <div className="text-[13px] bg-[#F8F9FB] border border-[#EEF0F3] rounded-xl p-4 space-y-1.5">
                <p>
                  <span className="font-semibold text-[#0F172A]">Phone:</span>{" "}
                  <span className="tabular-nums text-slate-700">{active.phone}</span>
                </p>
                {active.email && (
                  <p>
                    <span className="font-semibold text-[#0F172A]">Email:</span>{" "}
                    <span className="text-slate-700">{active.email}</span>
                  </p>
                )}
                {active.budget_range && (
                  <p>
                    <span className="font-semibold text-[#0F172A]">Budget:</span>{" "}
                    <span className="text-slate-700">{active.budget_range}</span>
                  </p>
                )}
                {active.description && (
                  <p className="pt-2 border-t border-[#E6E8EC] text-slate-600 leading-relaxed whitespace-pre-line">
                    {active.description}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-slate-700">
                  Status
                </Label>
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

              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-slate-700">
                  Follow-up Notes
                </Label>
                <Textarea
                  rows={3}
                  value={editNotes}
                  onChange={(e) => setEditNotes(e.target.value)}
                  placeholder="Site visit date, approximate measurement, follow-up notes..."
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-[#EEF0F3]">
                <Button variant="outline" size="sm" onClick={() => setActive(null)}>
                  Close
                </Button>
                <Button size="sm" onClick={handleSave} disabled={saving}>
                  <Save className="w-4 h-4" />
                  {saving ? "Saving..." : "Save Update"}
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(o) => !o && setDeleteTarget(null)}
        title={`Delete enquiry from ${deleteTarget?.name || ""}?`}
        description="This enquiry will be permanently removed from your inbox."
        confirmLabel="Delete Enquiry"
        loading={deleting}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
};

export default InquiryManagement;
