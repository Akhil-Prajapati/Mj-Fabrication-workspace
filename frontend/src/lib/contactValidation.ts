export interface CountryCodeOption {
  code: string;
  dial: string;
  flag: string;
  name: string;
  minDigits: number;
  maxDigits: number;
}

export const COUNTRY_CODES: CountryCodeOption[] = [
  { code: "IN", dial: "+91", flag: "🇮🇳", name: "India", minDigits: 10, maxDigits: 10 },
  { code: "US", dial: "+1", flag: "🇺🇸", name: "United States", minDigits: 10, maxDigits: 10 },
  { code: "CA", dial: "+1", flag: "🇨🇦", name: "Canada", minDigits: 10, maxDigits: 10 },
  { code: "GB", dial: "+44", flag: "🇬🇧", name: "United Kingdom", minDigits: 10, maxDigits: 11 },
  { code: "AE", dial: "+971", flag: "🇦🇪", name: "UAE", minDigits: 9, maxDigits: 9 },
  { code: "AU", dial: "+61", flag: "🇦🇺", name: "Australia", minDigits: 9, maxDigits: 9 },
  { code: "SG", dial: "+65", flag: "🇸🇬", name: "Singapore", minDigits: 8, maxDigits: 8 },
  { code: "DE", dial: "+49", flag: "🇩🇪", name: "Germany", minDigits: 10, maxDigits: 11 },
];

export const DEFAULT_COUNTRY = COUNTRY_CODES[0]; // India +91

export function parsePhoneValue(raw?: string | null): {
  country: CountryCodeOption;
  digits: string;
} {
  const value = (raw || "").trim();
  if (!value) return { country: DEFAULT_COUNTRY, digits: "" };

  // Match explicit dial prefix first (longest dial code wins, e.g. +971 before +9)
  if (value.startsWith("+")) {
    const byLen = [...COUNTRY_CODES].sort((a, b) => b.dial.length - a.dial.length);
    for (const c of byLen) {
      if (value.startsWith(c.dial)) {
        const rest = value.slice(c.dial.length).replace(/\D/g, "").slice(0, c.maxDigits);
        return { country: c, digits: rest };
      }
    }
  }

  const allDigits = value.replace(/\D/g, "");
  // Handle stored "91XXXXXXXXXX" (12 digits for India)
  if (allDigits.length === 12 && allDigits.startsWith("91")) {
    return { country: DEFAULT_COUNTRY, digits: allDigits.slice(2) };
  }
  // Handle leading 0 trunk prefix for Indian 11-digit entry
  if (allDigits.length === 11 && allDigits.startsWith("0")) {
    return { country: DEFAULT_COUNTRY, digits: allDigits.slice(1) };
  }
  return {
    country: DEFAULT_COUNTRY,
    digits: allDigits.slice(0, DEFAULT_COUNTRY.maxDigits),
  };
}

export function formatPhoneValue(country: CountryCodeOption, digits: string): string {
  const clean = digits.replace(/\D/g, "").slice(0, country.maxDigits);
  if (!clean) return "";
  return `${country.dial} ${clean}`;
}

export function validatePhone(raw?: string | null, required = false): string | null {
  const trimmed = (raw || "").trim();
  if (!trimmed) return required ? "Phone number is required." : null;
  const { country, digits } = parsePhoneValue(trimmed);
  if (!digits) return required ? "Phone number is required." : null;
  if (digits.length < country.minDigits || digits.length > country.maxDigits) {
    return country.minDigits === country.maxDigits
      ? `Enter a valid ${country.maxDigits}-digit phone number for ${country.name} (${country.dial}).`
      : `Enter ${country.minDigits}–${country.maxDigits} digits for ${country.name} (${country.dial}).`;
  }
  return null;
}

/** Strips spaces and invalid characters from email input while typing or pasting. */
export function sanitizeEmailInput(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9._%+\-@]/g, "").replace(/\s+/g, "");
}

const STRICT_EMAIL_RE = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

export function validateEmail(raw?: string | null, required = false): string | null {
  const trimmed = (raw || "").trim();
  if (!trimmed) return required ? "Email address is required." : null;
  if (!STRICT_EMAIL_RE.test(trimmed)) {
    return "Enter a valid email address (e.g. name@company.com).";
  }
  return null;
}
