import { useEffect, useMemo, useRef, useState } from "react";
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
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const selected = useMemo(
    () => options.find((o) => o.value === value),
    [options, value]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options.slice(0, 60);
    return options
      .filter((o) => {
        const hay = `${o.label} ${o.sublabel || ""} ${o.keywords || ""}`.toLowerCase();
        return hay.includes(q);
      })
      .slice(0, 60);
  }, [options, query]);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  useEffect(() => {
    if (open) {
      setQuery("");
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [open]);

  const displayLabel = selected ? selected.label : value || "";

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className={`w-full h-9 px-3 rounded-md border border-[#DDE5F0] bg-white text-left text-sm flex items-center justify-between gap-2 hover:border-[#1558B0]/60 focus:outline-none focus:ring-2 focus:ring-[#1558B0]/25 ${buttonClassName}`}
      >
        <span
          className={`truncate ${
            displayLabel ? "text-[#0F172A]" : "text-slate-400"
          }`}
        >
          {displayLabel || placeholder}
        </span>
        <ChevronDown
          className={`w-4 h-4 shrink-0 text-slate-400 transition-transform ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {open && (
        <div className="absolute z-[120] left-0 right-0 mt-1 min-w-[240px] bg-white border border-[#CBD5E1] rounded-lg shadow-xl overflow-hidden">
          <div className="p-2 border-b border-[#EDF2F7] bg-[#F8FAFC] relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Escape") setOpen(false);
                if (e.key === "Enter") {
                  e.preventDefault();
                  if (filtered.length > 0) {
                    const first = filtered[0];
                    onChange(first.value, first);
                    setOpen(false);
                  } else if (allowCustomText && query.trim()) {
                    onChange(query.trim());
                    setOpen(false);
                  }
                }
              }}
              placeholder={searchPlaceholder}
              className="w-full h-8 pl-7 pr-2 rounded-md border border-[#DDE5F0] bg-white text-xs text-[#0F172A] focus:outline-none focus:border-[#1558B0]"
            />
          </div>

          {onActionClick && actionLabel && (
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                onActionClick();
              }}
              className="w-full px-3 py-2 text-left text-xs font-semibold text-[#1558B0] bg-[#EFF6FF]/60 hover:bg-[#EFF6FF] border-b border-[#EDF2F7] flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              {actionLabel}
            </button>
          )}

          <div className="max-h-60 overflow-y-auto py-1">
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
                  className="w-full px-3 py-2 text-left text-xs hover:bg-[#EFF6FF] text-[#1558B0] font-medium flex items-center gap-1.5 border-b border-[#F1F5F9]"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Use custom: &ldquo;{query.trim()}&rdquo;
                </button>
              )}

            {filtered.length === 0 ? (
              <div className="px-3 py-4 text-center text-xs text-slate-400">
                {emptyText}
              </div>
            ) : (
              filtered.map((opt) => {
                const isSel = opt.value === value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => {
                      onChange(opt.value, opt);
                      setOpen(false);
                    }}
                    className={`w-full px-3 py-2 text-left text-xs flex items-start justify-between gap-2 transition-colors duration-150 ${
                      isSel
                        ? "bg-[#EFF6FF] text-[#1558B0]"
                        : "text-slate-700 hover:bg-[#F1F5F9] hover:text-[#0F172A]"
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="font-medium truncate">{opt.label}</div>
                      {opt.sublabel && (
                        <div className={`text-[11px] truncate ${isSel ? "text-[#1558B0]/70" : "text-slate-400"}`}>
                          {opt.sublabel}
                        </div>
                      )}
                    </div>
                    {isSel && <Check className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#1558B0]" />}
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
};
