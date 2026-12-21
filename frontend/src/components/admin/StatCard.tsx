import { type ComponentType } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

export type StatAccent = "orange" | "navy" | "emerald" | "amber" | "red" | "slate";

const ACCENT_ICON_MAP: Record<StatAccent, string> = {
  orange: "bg-[#FFF4EC] text-[#C2410C] ring-1 ring-inset ring-[#FBD3B6]/70",
  navy: "bg-[#F1F5F9] text-[#0F172A] ring-1 ring-inset ring-[#E2E8F0]",
  emerald: "bg-[#ECFDF3] text-[#067647] ring-1 ring-inset ring-[#ABEFC6]/80",
  amber: "bg-[#FFFAEB] text-[#B54708] ring-1 ring-inset ring-[#FEDF89]/80",
  red: "bg-[#FEF3F2] text-[#B42318] ring-1 ring-inset ring-[#FECDCA]/80",
  slate: "bg-[#F2F4F7] text-[#475467] ring-1 ring-inset ring-[#E4E7EC]",
};

interface StatCardProps {
  label: string;
  value: string;
  subtitle?: string;
  icon?: ComponentType<{ className?: string }>;
  accent?: StatAccent;
  valueClassName?: string;
  href?: string;
  className?: string;
}

export const StatCard = ({
  label,
  value,
  subtitle,
  icon: Icon,
  accent = "slate",
  valueClassName,
  href,
  className,
}: StatCardProps) => {
  const card = (
    <div
      className={cn(
        "group relative h-full rounded-xl border border-border bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)] transition-[border-color,box-shadow,transform] duration-150",
        href && "hover:border-[#CBD5E1] hover:shadow-[0_4px_12px_-2px_rgba(16,24,40,0.06)]",
        className
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-[12.5px] font-medium text-slate-500 truncate">
            {label}
          </p>
          <p
            className={cn(
              "mt-2 font-display text-2xl font-bold tracking-[-0.025em] text-[#0F172A] tabular-nums leading-tight",
              valueClassName
            )}
          >
            {value}
          </p>
          {subtitle && (
            <p className="mt-1.5 text-xs text-slate-500 leading-snug truncate">
              {subtitle}
            </p>
          )}
        </div>
        {Icon && (
          <div
            className={cn(
              "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg",
              ACCENT_ICON_MAP[accent]
            )}
          >
            <Icon className="h-[18px] w-[18px]" />
          </div>
        )}
      </div>
      {href && (
        <ArrowUpRight className="absolute right-3.5 bottom-3.5 h-3.5 w-3.5 text-slate-300 opacity-0 transition-all duration-150 group-hover:opacity-100 group-hover:text-[#1558B0]" />
      )}
    </div>
  );

  return href ? (
    <Link to={href} className="block h-full focus:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 rounded-xl">
      {card}
    </Link>
  ) : (
    card
  );
};
