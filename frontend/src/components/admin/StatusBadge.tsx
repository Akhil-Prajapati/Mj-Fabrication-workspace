import { cn } from "@/lib/utils";

type StatusTone = "success" | "warning" | "danger" | "info" | "neutral" | "accent";

const TONE_CLASSES: Record<StatusTone, { pill: string; dot: string }> = {
  success: {
    pill: "bg-[#ECFDF3] text-[#067647] border-[#ABEFC6]",
    dot: "bg-[#12B76A]",
  },
  warning: {
    pill: "bg-[#FFFAEB] text-[#B54708] border-[#FEDF89]",
    dot: "bg-[#F79009]",
  },
  danger: {
    pill: "bg-[#FEF3F2] text-[#B42318] border-[#FECDCA]",
    dot: "bg-[#F04438]",
  },
  info: {
    pill: "bg-[#EFF4FF] text-[#1D4ED8] border-[#C7D7FE]",
    dot: "bg-[#3B82F6]",
  },
  accent: {
    pill: "bg-[#FFF4EC] text-[#C2410C] border-[#FBD3B6]",
    dot: "bg-[#EA6A1A]",
  },
  neutral: {
    pill: "bg-[#F2F4F7] text-[#475467] border-[#E4E7EC]",
    dot: "bg-[#667085]",
  },
};

const STATUS_TONE_MAP: Record<string, StatusTone> = {
  paid: "success",
  accepted: "success",
  won: "success",
  present: "success",
  active: "success",
  in: "success",
  healthy: "success",

  partially_paid: "warning",
  contacted: "warning",
  half_day: "warning",
  pending: "warning",
  advance: "accent",
  out: "accent",

  unpaid: "danger",
  overdue: "danger",
  absent: "danger",
  low: "danger",
  low_stock: "danger",
  deduction: "danger",

  converted: "info",
  sent: "info",
  new: "info",
  quoted: "info",
  bonus: "info",
  payout: "success",

  draft: "neutral",
  cancelled: "neutral",
  lost: "neutral",
  inactive: "neutral",
  adjust: "neutral",
};

interface StatusBadgeProps {
  status: string;
  label?: string;
  tone?: StatusTone;
  showDot?: boolean;
  className?: string;
}

export const StatusBadge = ({
  status,
  label,
  tone,
  showDot = true,
  className,
}: StatusBadgeProps) => {
  const normalized = status.toLowerCase().trim();
  const resolvedTone = tone ?? STATUS_TONE_MAP[normalized] ?? "neutral";
  const style = TONE_CLASSES[resolvedTone];
  const displayLabel = label ?? status.replace(/_/g, " ");

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11.5px] font-medium capitalize leading-4 whitespace-nowrap",
        style.pill,
        className
      )}
    >
      {showDot && (
        <span
          className={cn("h-1.5 w-1.5 shrink-0 rounded-full", style.dot)}
          aria-hidden="true"
        />
      )}
      {displayLabel}
    </span>
  );
};
