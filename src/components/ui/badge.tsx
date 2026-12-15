import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"
import { Slot } from "radix-ui"

const badgeVariants = cva(
  "group/badge inline-flex h-[22px] w-fit shrink-0 items-center justify-center gap-1.5 overflow-hidden rounded-full border border-transparent px-2.5 text-[11px] leading-none font-semibold tracking-[0.02em] whitespace-nowrap transition-all focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 [&>svg]:pointer-events-none [&>svg]:size-3",
  {
    variants: {
      variant: {
        default:
          "bg-[#141414] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.2),0_2px_6px_rgba(20,20,20,0.14)]",
        secondary: "bg-[#F0F0F0] text-[#141414]",
        destructive:
          "border-[#BA1A1A]/25 bg-[#FADBD8] text-[#7A0D0D] shadow-[inset_0_1px_0_rgba(255,255,255,0.5)]",
        outline:
          "border-[#E6E6E6] bg-white text-[#3F3F46] shadow-[inset_0_1px_0_rgba(255,255,255,0.85),0_1px_2px_rgba(20,20,20,0.05)]",
        ghost: "hover:bg-muted text-[#666666]",
        link: "text-[#141414] underline-offset-4 hover:underline",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

function Badge({
  className,
  variant = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"span"> &
  VariantProps<typeof badgeVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : "span"

  return (
    <Comp
      data-slot="badge"
      data-variant={variant}
      className={cn(badgeVariants({ variant }), className)}
      {...props}
    />
  )
}

export { Badge, badgeVariants }
