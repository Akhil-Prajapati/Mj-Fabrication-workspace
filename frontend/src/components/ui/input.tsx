import * as React from "react"

import { cn } from "@/lib/utils"

const Input = React.forwardRef<HTMLInputElement, React.ComponentProps<"input">>(
  ({ className, type, ...props }, ref) => {
    const isNativePicker =
      type === "date" ||
      type === "month" ||
      type === "time" ||
      type === "datetime-local"

    return (
      <input
        type={type}
        className={cn(
          "h-10 w-full rounded-lg border border-input bg-white px-3 py-2 text-sm text-[#0F172A] shadow-[0_1px_2px_rgba(16,24,40,0.02)] transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-slate-400 hover:border-[#C5CAD3] focus-visible:outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/20 disabled:cursor-not-allowed disabled:bg-muted/60 disabled:opacity-60",
          isNativePicker ? "block leading-normal tabular-nums pr-2.5" : "flex",
          className
        )}
        ref={ref}
        {...props}
      />
    )
  }
)
Input.displayName = "Input"

export { Input }
