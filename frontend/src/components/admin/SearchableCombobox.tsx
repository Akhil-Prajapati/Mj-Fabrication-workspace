import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import { Check, ChevronDown, Plus, Search } from "lucide-react";

export interface ComboboxOption {
  value: string;
  label: string;
  sublabel?: string;
  keywords?: string;
}

interface SearchableComboboxProps {
  options: ComboboxOption[];
  value: string;
  onChange: (value: string, option?: ComboboxOption) => void;
  placeholder?: string;
  searchPlaceholder?: string;
  emptyText?: string;
  allowCustomText?: boolean;
  onActionClick?: () => void;
  actionLabel?: string;
  className?: string;
  buttonClassName?: string;
}

interface MenuPosition {
  top: number;
  left: number;
  width: number;
  maxHeight: number;
}

export const SearchableCombobox = ({
  options,
  value,
  onChange,
  placeholder = "Select...",
  searchPlaceholder = "Type to search...",
  emptyText = "No matches found.",
  allowCustomText = false,
  onActionClick,
  actionLabel,
  className = "",
  buttonClassName = "",
}: SearchableComboboxProps) => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const [pos, setPos] = useState<MenuPosition | null>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const selected = useMemo(
    () => options.find((o) => o.value === value),
    [options, value]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options.slice(0, 80);
    return options
      .filter((o) => {
        const hay = `${o.label} ${o.sublabel || ""} ${o.keywords || ""}`.toLowerCase();
        return hay.includes(q);
      })
      .slice(0, 80);
  }, [options, query]);

  const updatePosition = useCallback(() => {
    const btn = triggerRef.current;
    if (!btn) return;
    const rect = btn.getBoundingClientRect();
    const gap = 6;
    const viewportH = window.innerHeight;
    const viewportW = window.innerWidth;
    const preferredWidth = Math.max(rect.width, 280);
    const width = Math.min(preferredWidth, viewportW - 16);
    const left = Math.max(8, Math.min(rect.left, viewportW - width - 8));

    const spaceBelow = viewportH - rect.bottom - gap - 10;
    const spaceAbove = rect.top - gap - 10;
    const headerH = onActionClick && actionLabel ? 90 : 54;
    const estimatedMenuH = 310;

    let top = rect.bottom + gap;
    let maxHeight = Math.min(280, Math.max(150, spaceBelow - headerH));

    if (spaceBelow < 210 && spaceAbove > spaceBelow) {
      const clampedH = Math.min(estimatedMenuH, spaceAbove);
      top = Math.max(8, rect.top - gap - clampedH);
      maxHeight = Math.max(120, clampedH - headerH);
    }

    setPos({ top, left, width, maxHeight });
  }, [actionLabel, onActionClick]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query, open]);

  useLayoutEffect(() => {
    if (open) updatePosition();
  }, [open, updatePosition]);

  useEffect(() => {
    if (!open) return;
    setQuery("");
    const focusId = window.setTimeout(() => inputRef.current?.focus(), 15);
    const handleOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        triggerRef.current?.contains(target) ||
        menuRef.current?.contains(target)
      ) {
        return;
      }
      setOpen(false);
    };
    const handleScrollOrResize = () => updatePosition();

    document.addEventListener("mousedown", handleOutside);
    window.addEventListener("resize", handleScrollOrResize);
    window.addEventListener("scroll", handleScrollOrResize, true);
    return () => {
      window.clearTimeout(focusId);
      document.removeEventListener("mousedown", handleOutside);
      window.removeEventListener("resize", handleScrollOrResize);
      window.removeEventListener("scroll", handleScrollOrResize, true);
    };
  }, [open, updatePosition]);

  const displayLabel = selected ? selected.label : value || "";

  const menuNode =
    open && pos
      ? createPortal(
          <div
            ref={menuRef}
            style={{
              position: "fixed",
              top: pos.top,
              left: pos.left,
              width: pos.width,
              zIndex: 9999,
            }}
            className="bg-white border border-border rounded-xl shadow-[0_12px_32px_-4px_rgba(16,24,40,0.16),0_4px_8px_-2px_rgba(16,24,40,0.06)] overflow-hidden"
          >
            <div className="p-2 border-b border-[#EEF0F3] bg-[#F8F9FB] relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Escape") {
                    setOpen(false);
                    return;
                  }
                  if (e.key === "ArrowDown") {
                    e.preventDefault();
                    setActiveIndex((prev) =>
                      filtered.length > 0 ? (prev + 1) % filtered.length : 0
                    );
                    return;
                  }
                  if (e.key === "ArrowUp") {
                    e.preventDefault();
                    setActiveIndex((prev) =>
                      filtered.length > 0
                        ? (prev - 1 + filtered.length) % filtered.length
                        : 0
                    );
                    return;
                  }
                  if (e.key === "Enter") {
                    e.preventDefault();
                    const picked = filtered[activeIndex] || filtered[0];
                    if (picked) {
                      onChange(picked.value, picked);
                      setOpen(false);
                    } else if (allowCustomText && query.trim()) {
                      onChange(query.trim());
                      setOpen(false);
                    }
                  }
                }}
                placeholder={searchPlaceholder}
                className="w-full h-8 pl-7 pr-2 rounded-lg border border-input bg-white text-xs text-[#0F172A] placeholder:text-slate-400 focus:outline-none focus:border-ring focus:ring-2 focus:ring-ring/20"
              />
            </div>

            {onActionClick && actionLabel && (
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  onActionClick();
                }}
                className="w-full px-3 py-2 text-left text-xs font-semibold text-primary bg-accent/60 hover:bg-accent border-b border-[#EEF0F3] flex items-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" />
                {actionLabel}
              </button>
            )}

            <div
              style={{ maxHeight: pos.maxHeight }}
              className="overflow-y-auto p-1 overscroll-contain"
            >
              {allowCustomText &&
                query.trim() !== "" &&
                !options.some(
                  (o) => o.label.toLowerCase() === query.trim().toLowerCase()
                ) && (
                  <button
                    type="button"
                    onClick={() => {
                      onChange(query.trim());
                      setOpen(false);
                    }}
                    className="w-full px-2.5 py-2 mb-1 rounded-lg text-left text-xs hover:bg-accent text-primary font-medium flex items-center gap-1.5 border border-dashed border-[#FBD3B6]"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Use custom: &ldquo;{query.trim()}&rdquo;
                  </button>
                )}

              {filtered.length === 0 ? (
                <div className="px-3 py-5 text-center text-xs text-slate-400">
                  {emptyText}
                </div>
              ) : (
                filtered.map((opt, idx) => {
                  const isSel = opt.value === value;
                  const isActive = idx === activeIndex;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={() => {
                        onChange(opt.value, opt);
                        setOpen(false);
                      }}
                      className={`w-full px-2.5 py-2 rounded-lg text-left text-xs flex items-start justify-between gap-2 transition-colors duration-100 ${
                        isSel
                          ? "bg-accent text-accent-foreground"
                          : isActive
                          ? "bg-muted text-[#0F172A]"
                          : "text-slate-700 hover:bg-muted"
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="font-medium truncate">{opt.label}</div>
                        {opt.sublabel && (
                          <div
                            className={`text-[11px] truncate ${
                              isSel ? "text-accent-foreground/75" : "text-slate-400"
                            }`}
                          >
                            {opt.sublabel}
                          </div>
                        )}
                      </div>
                      {isSel && (
                        <Check className="w-3.5 h-3.5 shrink-0 mt-0.5 text-primary" />
                      )}
                    </button>
                  );
                })
              )}
            </div>
          </div>,
          document.body
        )
      : null;

  return (
    <div className={`relative ${className}`}>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen((o) => !o)}
        className={`w-full h-9 px-3 rounded-lg border border-input bg-white text-left text-sm flex items-center justify-between gap-2 shadow-[0_1px_2px_rgba(16,24,40,0.02)] transition-colors hover:border-[#C5CAD3] focus:outline-none focus:border-ring focus:ring-2 focus:ring-ring/20 ${
          open ? "border-ring ring-2 ring-ring/20" : ""
        } ${buttonClassName}`}
      >
        <span
          className={`truncate ${
            displayLabel ? "text-[#0F172A]" : "text-slate-400"
          }`}
        >
          {displayLabel || placeholder}
        </span>
        <ChevronDown
          className={`w-4 h-4 shrink-0 text-slate-400 transition-transform duration-150 ${
            open ? "rotate-180 text-primary" : ""
          }`}
        />
      </button>
      {menuNode}
    </div>
  );
};
