import React, { useRef, useState } from "react";
import { Reorder, motion, AnimatePresence, useDragControls } from "framer-motion";
import {
  GripVertical,
  Plus,
  X,
  MessageCircle,
  ArrowRight,
  ChevronUp,
  ChevronDown,
} from "lucide-react";
import { Link } from "react-router-dom";
import {
  COMPANY,
  PROJECT_PICKER_ITEMS,
  type PickerItem,
} from "@/data/companyData";
import { trackEvent } from "@/lib/analytics";
import {
  MagneticButton,
  SMOOTH_SPRING,
  TACTILE_SPRING,
  UndoToast,
} from "../motion/IndustrialMotion";

interface ScopeRowProps {
  item: PickerItem;
  index: number;
  total: number;
  onMove: (index: number, delta: -1 | 1) => void;
  onRemove: (id: string) => void;
}

const ScopeRow: React.FC<ScopeRowProps> = ({
  item,
  index,
  total,
  onMove,
  onRemove,
}) => {
  const dragControls = useDragControls();
  return (
    <Reorder.Item
      value={item}
      dragListener={false}
      dragControls={dragControls}
      layout
      initial={{ opacity: 0, x: -12 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20, scale: 0.95 }}
      transition={SMOOTH_SPRING}
      className="flex items-center justify-between gap-2.5 p-3 bg-white border border-[#DDE5F0] rounded-xl shadow-sm"
    >
      <div className="flex items-center gap-2.5 min-w-0">
        <button
          type="button"
          onPointerDown={(e) => dragControls.start(e)}
          aria-label={`Drag to reorder ${item.label}`}
          className="w-8 h-8 flex items-center justify-center text-[#64748B] hover:text-[#1558B0] cursor-grab active:cursor-grabbing touch-none shrink-0 rounded-lg"
        >
          <GripVertical className="w-4 h-4" />
        </button>
        <span className="w-6 h-6 rounded-full bg-[#1558B0] text-white text-xs font-bold flex items-center justify-center shrink-0 tabular-nums">
          {index + 1}
        </span>
        <img
          src={item.image}
          alt=""
          className="w-10 h-10 rounded-lg object-cover shrink-0 hidden sm:block"
        />
        <span className="text-sm font-bold text-[#0F172A] truncate">
          {item.label}
        </span>
      </div>

      <div className="flex items-center gap-0.5 shrink-0">
        <button
          type="button"
          disabled={index === 0}
          onClick={() => onMove(index, -1)}
          aria-label={`Move ${item.label} up`}
          className="w-8 h-8 rounded-full flex items-center justify-center text-[#475569] hover:bg-[#EAF2FD] hover:text-[#1558B0] disabled:opacity-30"
        >
          <ChevronUp className="w-4 h-4" />
        </button>
        <button
          type="button"
          disabled={index === total - 1}
          onClick={() => onMove(index, 1)}
          aria-label={`Move ${item.label} down`}
          className="w-8 h-8 rounded-full flex items-center justify-center text-[#475569] hover:bg-[#EAF2FD] hover:text-[#1558B0] disabled:opacity-30"
        >
          <ChevronDown className="w-4 h-4" />
        </button>
        <motion.button
          type="button"
          whileTap={{ scale: 0.88 }}
          transition={TACTILE_SPRING}
          onClick={() => onRemove(item.id)}
          aria-label={`Remove ${item.label}`}
          className="w-10 h-10 rounded-full hover:bg-[#FEE2E2] text-[#475569] hover:text-[#DC2626] flex items-center justify-center transition-colors"
        >
          <X className="w-4 h-4" />
        </motion.button>
      </div>
    </Reorder.Item>
  );
};

export const RFQScopeBuilder: React.FC = () => {
  const [selected, setSelected] = useState<PickerItem[]>([
    PROJECT_PICKER_ITEMS[0],
    PROJECT_PICKER_ITEMS[2],
  ]);
  const [over, setOver] = useState(false);
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState("");
  const toastSeq = useRef(0);
  const [undoData, setUndoData] = useState<{
    id: number;
    message: string;
    items: PickerItem[];
  } | null>(null);

  const available = PROJECT_PICKER_ITEMS.filter(
    (item) => !selected.some((s) => s.id === item.id)
  );

  const addItem = (item: PickerItem) => {
    setSelected((prev) =>
      prev.some((s) => s.id === item.id) ? prev : [...prev, item]
    );
    setAnnouncement(`Added ${item.label} to your project list.`);
  };

  const removeItem = (id: string) => {
    const item = selected.find((i) => i.id === id);
    if (!item) return;
    const snapshot = [...selected];
    toastSeq.current += 1;
    setSelected((prev) => prev.filter((i) => i.id !== id));
    setAnnouncement(`Removed ${item.label}. Press Undo to restore.`);
    setUndoData({
      id: toastSeq.current,
      message: `Removed "${item.label}"`,
      items: snapshot,
    });
  };

  const moveItem = (index: number, delta: -1 | 1) => {
    const nextIdx = index + delta;
    if (nextIdx < 0 || nextIdx >= selected.length) return;
    setSelected((prev) => {
      const copy = [...prev];
      const [moved] = copy.splice(index, 1);
      copy.splice(nextIdx, 0, moved);
      return copy;
    });
  };

  const msg =
    `Hello MJ Fabrication, I would like a quote for:\n` +
    selected.map((s, i) => `${i + 1}. ${s.label}`).join("\n") +
    `\n\nPlease call or reply with approximate rates.`;

  return (
    <section
      id="quick-quote"
      className="py-20 lg:py-28 bg-white border-t border-[#DDE5F0] scroll-mt-24"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mx-auto text-center mb-14 space-y-3">
          <span className="inline-block px-3.5 py-1 rounded-full bg-[#FFF3EB] text-[#C2410C] text-xs font-bold">
            Easy Quote Helper
          </span>
          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#0F172A] tracking-tight">
            Tell Us What You Need
          </h2>
          <p className="text-base text-[#475569] leading-relaxed">
            Tap or drag the work items you want, arrange your list, and send it straight to us on WhatsApp.
          </p>
        </div>

        <span role="status" aria-live="polite" className="sr-only">
          {announcement}
        </span>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Keyboard-Accessible Photo Chip Buttons */}
          <div className="lg:col-span-6 space-y-4">
            <div className="text-sm font-bold text-[#0F172A]">
              Tap or drag to add
            </div>

            {available.length === 0 ? (
              <div className="p-8 rounded-2xl bg-[#F4F7FC] border border-dashed border-[#CBD5E1] text-center text-sm text-[#475569]">
                You added every item to your list.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <AnimatePresence mode="popLayout">
                  {available.map((item) => (
                    <motion.div
                      key={item.id}
                      layout
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.94 }}
                      transition={SMOOTH_SPRING}
                    >
                      <button
                        type="button"
                        draggable
                        onDragStart={(e) => {
                          setDraggedId(item.id);
                          e.dataTransfer.setData("text/plain", item.id);
                          e.dataTransfer.effectAllowed = "move";
                        }}
                        onDragEnd={() => {
                          setDraggedId(null);
                          setOver(false);
                        }}
                        onClick={() => addItem(item)}
                        className="w-full text-left group flex items-center gap-3.5 p-3 bg-[#F4F7FC] hover:bg-[#EAF2FD] border border-[#DDE5F0] hover:border-[#1558B0] rounded-2xl cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1558B0]"
                      >
                        <img
                          src={item.image}
                          alt=""
                          className="w-14 h-14 rounded-xl object-cover shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <div className="text-sm font-bold text-[#0F172A] leading-snug">
                            {item.label}
                          </div>
                          <div className="text-xs text-[#475569] mt-0.5">
                            {item.tag}
                          </div>
                        </div>
                        <span className="w-9 h-9 rounded-full bg-white group-hover:bg-[#1558B0] text-[#1558B0] group-hover:text-white flex items-center justify-center shrink-0 transition-colors shadow-sm">
                          <Plus className="w-4 h-4" />
                        </span>
                      </button>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            )}
          </div>

          {/* Right: Your Selected Project List */}
          <div
            onDragOver={(e) => {
              if (draggedId) {
                e.preventDefault();
                setOver(true);
              }
            }}
            onDragLeave={() => setOver(false)}
            onDrop={(e) => {
              e.preventDefault();
              setOver(false);
              const id = e.dataTransfer.getData("text/plain") || draggedId;
              const match = PROJECT_PICKER_ITEMS.find((p) => p.id === id);
              if (match) addItem(match);
              setDraggedId(null);
            }}
            className={`lg:col-span-6 bg-[#F4F7FC] border-2 rounded-2xl p-6 sm:p-8 transition-colors ${
              over ? "border-[#1558B0] bg-[#EAF2FD]" : "border-[#DDE5F0]"
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 mb-6">
              <div className="text-base font-bold text-[#0F172A]">
                Your Project List ({selected.length})
              </div>
              <span className="text-xs text-[#475569]">
                Drag handle or arrows to reorder
              </span>
            </div>

            {selected.length === 0 ? (
              <div className="py-12 rounded-xl border border-dashed border-[#CBD5E1] text-center text-sm text-[#475569]">
                Tap or drop items here to build your quote request.
              </div>
            ) : (
              <Reorder.Group
                axis="y"
                values={selected}
                onReorder={setSelected}
                className="space-y-3"
              >
                <AnimatePresence initial={false}>
                  {selected.map((item, idx) => (
                    <ScopeRow
                      key={item.id}
                      item={item}
                      index={idx}
                      total={selected.length}
                      onMove={moveItem}
                      onRemove={removeItem}
                    />
                  ))}
                </AnimatePresence>
              </Reorder.Group>
            )}

            <div className="mt-8 pt-6 border-t border-[#DDE5F0] flex flex-wrap items-center gap-4">
              <MagneticButton>
                <a
                  href={COMPANY.buildWhatsAppUrl(msg)}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() =>
                    trackEvent("rfq_list_send", { item_count: selected.length })
                  }
                  className={`inline-flex items-center gap-2 px-6 py-3.5 rounded-full font-bold text-sm shadow-sm transition-colors ${
                    selected.length === 0
                      ? "bg-[#15803D]/40 text-white pointer-events-none"
                      : "bg-[#15803D] hover:bg-[#116932] text-white"
                  }`}
                >
                  <MessageCircle className="w-4 h-4" />
                  Send List on WhatsApp
                </a>
              </MagneticButton>

              <Link
                to={`/contact?scope=${encodeURIComponent(
                  selected.map((s) => s.label).join(", ")
                )}`}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1558B0] hover:text-[#0F448B]"
              >
                Use Contact Form <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </div>

      <UndoToast
        visible={!!undoData}
        toastId={undoData?.id ?? 0}
        message={undoData?.message || ""}
        onUndo={() => {
          if (undoData) {
            setSelected(undoData.items);
            setAnnouncement("Item restored to your project list.");
          }
          setUndoData(null);
        }}
        onDismiss={() => setUndoData(null)}
      />
    </section>
  );
};
