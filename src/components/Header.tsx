import { Users } from "lucide-react"

import { Button } from "@/components/ui/button"

export function Header() {
  return (
    <header className="px-4 pb-3 pt-4">
      <div className="flex items-center gap-3">
        <div className="flex size-11 shrink-0 items-center justify-center rounded-[14px] bg-[#141414] font-heading text-[15px] font-bold tracking-wide text-[#A3B82E] shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_2px_6px_rgba(20,20,20,0.16)]">
          01
        </div>
        <div className="min-w-0 flex-1">
          <h1 className="font-heading text-[18px] font-semibold leading-6 tracking-tight text-[#141414]">
            01 流动餐车
          </h1>
          <p className="mt-0.5 truncate text-[11.5px] leading-4 text-[#666666]">
            科技园站 · 晚间场 17:00 – 22:00
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          className="h-9 shrink-0 px-3 text-[13px]"
          aria-label="桌号 A1，2 人"
        >
          <Users className="size-3.5" />
          A1 · 2 人
        </Button>
      </div>
    </header>
  )
}
