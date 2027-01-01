import React from "react";

const SUPPORTED_FLAGS = new Set(["IN", "US", "CA", "GB", "AE", "AU", "SG", "DE"]);

interface CountryFlagProps {
  code: string;
  alt?: string;
  className?: string;
}

/**
 * Renders local SVG country flags (`/flags/*.svg`) so flags display crisply
 * on Windows Chrome/Edge/Firefox (where Unicode flag emojis show as "IN"/"US" letters).
 */
export const CountryFlag = ({
  code,
  alt,
  className = "w-[18px] h-[12px]",
}: CountryFlagProps) => {
  const iso = code.toUpperCase();
  if (!SUPPORTED_FLAGS.has(iso)) {
    return (
      <span className="inline-flex items-center justify-center rounded-[2px] bg-slate-200 px-1 text-[9px] font-bold text-slate-700 leading-none">
        {iso}
      </span>
    );
  }
  return (
    <img
      src={`/flags/${iso.toLowerCase()}.svg`}
      alt={alt ?? `${iso} flag`}
      width={18}
      height={12}
      loading="eager"
      decoding="async"
      className={`inline-block rounded-[2px] object-cover ring-1 ring-black/10 shrink-0 align-middle ${className}`}
    />
  );
};

const EMOJI_TO_ISO: Record<string, string> = {
  "🇮🇳": "IN",
  "🇺🇸": "US",
  "🇨🇦": "CA",
  "🇬🇧": "GB",
  "🇦🇪": "AE",
  "🇦🇺": "AU",
  "🇸🇬": "SG",
  "🇩🇪": "DE",
};

const FLAG_EMOJI_RE = /(🇮🇳|🇺🇸|🇨🇦|🇬🇧|🇦🇪|🇦🇺|🇸🇬|🇩🇪)/g;

/**
 * Replaces any Unicode flag emoji inside a string with crisp local SVG `<CountryFlag />`
 * elements so Windows browsers never display raw "IN" / "US" letters.
 */
export const renderWithSvgFlags = (text: string): React.ReactNode => {
  if (!text) return text;
  const parts = text.split(FLAG_EMOJI_RE);
  if (parts.length === 1) return text;
  return parts.map((part, idx) => {
    const iso = EMOJI_TO_ISO[part];
    if (iso) {
      return (
        <CountryFlag
          key={`flag-${idx}-${iso}`}
          code={iso}
          className="w-[16px] h-[11px] mx-[1px] -mt-[1px]"
        />
      );
    }
    return <React.Fragment key={`txt-${idx}`}>{part}</React.Fragment>;
  });
};
