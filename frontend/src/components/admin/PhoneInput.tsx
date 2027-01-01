import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Check, ChevronDown } from "lucide-react";
import { CountryFlag } from "@/components/ui/CountryFlag";
import {
  COUNTRY_CODES,
  DEFAULT_COUNTRY,
  formatPhoneValue,
  parsePhoneValue,
  validatePhone,
  type CountryCodeOption,
} from "@/lib/contactValidation";

interface PhoneInputProps {
  id?: string;
  value?: string | null;
  onChange: (value: string) => void;
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  className?: string;
  inputClassName?: string;
  showError?: boolean;
}

interface MenuPos {
  top: number;
  left: number;
  width: number;
}

/**
 * Country-code phone input with crisp local SVG flag dropdown (`/flags/*.svg`, defaults to India +91).
 * Works identically on Windows (no missing emoji letters), macOS, Linux, and mobile.
 * Strips letters/symbols automatically and enforces exact digit length (10 digits for +91).
 */
export const PhoneInput = ({
  id,
  value,
  onChange,
  placeholder,
  required = false,
  disabled = false,
  className = "",
  inputClassName = "",
  showError = true,
}: PhoneInputProps) => {
  const parsed = parsePhoneValue(value);
  const [countryCode, setCountryCode] = useState<string>(parsed.country.code);
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState<MenuPos | null>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  // Sync country selector when parent loads a different record (e.g. Edit modal opens)
  useEffect(() => {
    const next = parsePhoneValue(value);
    if (next.digits && next.country.code !== countryCode) {
      setCountryCode(next.country.code);
    }
  }, [value, countryCode]);

  const activeCountry: CountryCodeOption =
    COUNTRY_CODES.find((c) => c.code === countryCode) || DEFAULT_COUNTRY;

  const digits = parsed.digits.slice(0, activeCountry.maxDigits);
  const err =
    showError && digits.length > 0
      ? validatePhone(formatPhoneValue(activeCountry, digits), required)
      : null;

  const updatePos = useCallback(() => {
    const btn = triggerRef.current;
    if (!btn) return;
    const rect = btn.getBoundingClientRect();
    const width = 228;
    const left = Math.max(8, Math.min(rect.left, window.innerWidth - width - 8));
    const estH = 290;
    const spaceBelow = window.innerHeight - rect.bottom - 8;
    const top =
      spaceBelow < estH && rect.top > spaceBelow
        ? Math.max(8, rect.top - estH - 4)
        : rect.bottom + 4;
    setPos({ top, left, width });
  }, []);

  useLayoutEffect(() => {
    if (open) updatePos();
  }, [open, updatePos]);

  useEffect(() => {
    if (!open) return;
    const onOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        triggerRef.current?.contains(target) ||
        menuRef.current?.contains(target)
      ) {
        return;
      }
      setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onOutside);
    document.addEventListener("keydown", onKey);
    window.addEventListener("resize", updatePos);
    window.addEventListener("scroll", updatePos, true);
    return () => {
      document.removeEventListener("mousedown", onOutside);
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", updatePos);
      window.removeEventListener("scroll", updatePos, true);
    };
  }, [open, updatePos]);

  const handleCountryChange = (nextCode: string) => {
    setCountryCode(nextCode);
    setOpen(false);
    const nextCountry =
      COUNTRY_CODES.find((c) => c.code === nextCode) || DEFAULT_COUNTRY;
    const clamped = digits.slice(0, nextCountry.maxDigits);
    onChange(formatPhoneValue(nextCountry, clamped));
  };

  const handleDigitsChange = (raw: string) => {
    const stripped = raw.trim();
    if (stripped.startsWith("+")) {
      const p = parsePhoneValue(stripped);
      setCountryCode(p.country.code);
      onChange(formatPhoneValue(p.country, p.digits));
      return;
    }
    let onlyDigits = raw.replace(/\D/g, "");
    if (
      activeCountry.code === "IN" &&
      onlyDigits.length === 12 &&
      onlyDigits.startsWith("91")
    ) {
      onlyDigits = onlyDigits.slice(2);
    }
    if (
      activeCountry.code === "IN" &&
      onlyDigits.length === 11 &&
      onlyDigits.startsWith("0")
    ) {
      onlyDigits = onlyDigits.slice(1);
    }
    const clamped = onlyDigits.slice(0, activeCountry.maxDigits);
    onChange(formatPhoneValue(activeCountry, clamped));
  };

  const menuNode =
    open && pos
      ? createPortal(
          <div
            ref={menuRef}
            role="listbox"
            aria-label="Select country code"
            style={{
              position: "fixed",
              top: pos.top,
              left: pos.left,
              width: pos.width,
              zIndex: 10050,
            }}
            className="bg-white border border-[#DDE5F0] rounded-xl shadow-[0_12px_32px_-4px_rgba(15,23,42,0.18)] p-1 max-h-[290px] overflow-y-auto"
          >
            {COUNTRY_CODES.map((c) => {
              const selected = c.code === activeCountry.code;
              return (
                <button
                  key={c.code}
                  type="button"
                  role="option"
                  aria-selected={selected}
                  onClick={() => handleCountryChange(c.code)}
                  className={`w-full px-2.5 py-2 rounded-lg text-left text-xs flex items-center justify-between gap-2 transition-colors ${
                    selected
                      ? "bg-[#EAF2FD] text-[#1558B0] font-semibold"
                      : "text-[#0F172A] hover:bg-[#F4F7FC]"
                  }`}
                >
                  <span className="inline-flex items-center gap-2 min-w-0">
                    <CountryFlag code={c.code} className="w-[20px] h-[13px]" />
                    <span className="truncate">{c.name}</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5 shrink-0 tabular-nums text-[#475569]">
                    <span>{c.dial}</span>
                    {selected && <Check className="w-3.5 h-3.5 text-[#1558B0]" />}
                  </span>
                </button>
              );
            })}
          </div>,
          document.body
        )
      : null;

  return (
    <div className={className}>
      <div
        className={`flex items-stretch h-9 rounded-lg border bg-white overflow-hidden transition-colors focus-within:ring-2 ${
          err
            ? "border-[#DC2626] focus-within:border-[#DC2626] focus-within:ring-[#DC2626]/20"
            : "border-input focus-within:border-ring focus-within:ring-ring/20"
        } ${disabled ? "opacity-60 cursor-not-allowed" : ""} ${inputClassName}`}
      >
        <button
          ref={triggerRef}
          type="button"
          disabled={disabled}
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-label={`Country code ${activeCountry.name} ${activeCountry.dial}`}
          onClick={() => setOpen((v) => !v)}
          className="inline-flex items-center gap-1.5 bg-[#F8FAFC] hover:bg-[#EEF2F7] border-r border-input px-2 text-xs font-semibold text-[#0F172A] focus:outline-none cursor-pointer shrink-0 transition-colors"
        >
          <CountryFlag code={activeCountry.code} className="w-[18px] h-[12px]" />
          <span className="tabular-nums">{activeCountry.dial}</span>
          <ChevronDown
            className={`w-3 h-3 text-slate-400 transition-transform ${
              open ? "rotate-180" : ""
            }`}
          />
        </button>
        <input
          id={id}
          type="tel"
          inputMode="numeric"
          autoComplete="tel-national"
          disabled={disabled}
          required={required}
          maxLength={activeCountry.maxDigits}
          value={digits}
          onChange={(e) => handleDigitsChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.ctrlKey || e.metaKey || e.altKey) return;
            const allowed = [
              "Backspace",
              "Delete",
              "Tab",
              "Escape",
              "Enter",
              "ArrowLeft",
              "ArrowRight",
              "Home",
              "End",
            ];
            if (!allowed.includes(e.key) && !/^\d$/.test(e.key)) {
              e.preventDefault();
            }
          }}
          placeholder={
            placeholder || `${activeCountry.maxDigits}-digit mobile`
          }
          className="flex-1 min-w-0 px-2.5 bg-transparent text-sm text-[#0F172A] tabular-nums placeholder:text-slate-400 focus:outline-none"
        />
      </div>
      {err && (
        <p className="text-[11px] text-[#DC2626] mt-1 leading-tight">{err}</p>
      )}
      {menuNode}
    </div>
  );
};
