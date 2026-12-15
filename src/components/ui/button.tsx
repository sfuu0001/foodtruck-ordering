import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"
import { Slot } from "radix-ui"

const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-full border border-transparent text-sm font-medium transition-all duration-150 ease-out outline-none select-none focus-visible:ring-[3px] focus-visible:ring-ring/45 active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default:
          "bg-[#141414] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.2),0_2px_6px_rgba(20,20,20,0.14)] hover:bg-[#141414]/90",
        outline:
          "border-[#E6E6E6] bg-white text-[#141414] shadow-[inset_0_1px_0_rgba(255,255,255,0.85),0_1px_2px_rgba(20,20,20,0.05)] hover:bg-[#FAFAFA]",
        secondary: "bg-[#F0F0F0] text-[#141414] hover:bg-[#E8E8E8]",
        ghost: "text-[#141414] hover:bg-[#F0F0F0]",
        destructive:
          "bg-[#BA1A1A] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.2),0_2px_6px_rgba(20,20,20,0.14)] hover:bg-[#A51616]",
        link: "text-[#141414] underline-offset-4 hover:underline",
      },
      size: {
        default: "h-9 px-4 text-[14px]",
        xs: "h-6 gap-1 px-2 text-xs",
        sm: "h-8 gap-1.5 px-3 text-[13px]",
        lg: "h-10 px-5 text-[14px]",
        icon: "size-9",
        "icon-xs": "size-6",
        "icon-sm": "size-8",
        "icon-lg": "size-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot.Root : "button"

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
