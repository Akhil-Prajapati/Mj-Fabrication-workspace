import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-[color,background-color,border-color,box-shadow,transform] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1558B0]/45 focus-visible:ring-offset-2 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:transition-colors [&_svg]:duration-150",
  {
    variants: {
      variant: {
        default:
          "bg-[#1558B0] text-white shadow-sm hover:bg-[#0F448B] hover:shadow active:bg-[#0C3770]",
        destructive:
          "bg-[#DC2626] text-white shadow-sm hover:bg-[#B91C1C] hover:shadow active:bg-[#991B1B]",
        outline:
          "border border-[#DDE5F0] bg-white text-[#0F172A] hover:bg-[#EFF6FF] hover:text-[#1558B0] hover:border-[#1558B0]/35 active:bg-[#DBEAFE]",
        secondary:
          "bg-[#F1F5F9] text-[#0F172A] hover:bg-[#E2E8F0] hover:text-[#0F172A] active:bg-[#CBD5E1]",
        ghost:
          "text-slate-600 hover:bg-[#EFF6FF] hover:text-[#1558B0] active:bg-[#DBEAFE]",
        link: "text-[#1558B0] underline-offset-4 hover:text-[#0F448B] hover:underline",
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-9 rounded-md px-3",
        lg: "h-11 rounded-md px-8",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button"
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    )
  }
)
Button.displayName = "Button"

export { Button, buttonVariants }
