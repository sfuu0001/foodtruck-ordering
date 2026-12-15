import { Home, User, UtensilsCrossed } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"

export type NavTab = "home" | "order" | "mine"

type Props = {
  activeTab: NavTab
  onChange: (tab: NavTab) => void
  cartCount?: number
  activeOrdersCount?: number
}

const NAV_ITEMS: { id: NavTab; label: string; icon: typeof Home }[] = [
  { id: "home", label: "主页", icon: Home },
  { id: "order", label: "点餐", icon: UtensilsCrossed },
  { id: "mine", label: "我的", icon: User },
]

export function BottomNav({
  activeTab,
  onChange,
  cartCount = 0,
  activeOrdersCount = 0,
}: Props) {
  return (
    <nav
      aria-label="底部主导航栏"
      className="relative z-30 shrink-0 border-t border-border bg-card/95 px-3 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-1.5 backdrop-blur-md"
    >
      <div className="grid grid-cols-3 gap-1">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon
          const active = activeTab === item.id
          const badgeCount =
            item.id === "order" ? cartCount : item.id === "mine" ? activeOrdersCount : 0

          return (
            <Button
              key={item.id}
              type="button"
              variant="ghost"
              onClick={() => onChange(item.id)}
              aria-current={active ? "page" : undefined}
              className="h-auto min-h-[48px] flex-col gap-0.5 rounded-xl py-1 hover:bg-muted/60"
            >
              <span
                className={`relative flex h-7 w-12 items-center justify-center rounded-full transition-colors duration-200 ${
                  active
                    ? "bg-[#EEF3D4] text-foreground"
                    : "text-muted-foreground"
                }`}
              >
                <Icon className="size-[18px]" strokeWidth={active ? 2.2 : 1.9} />
                {badgeCount > 0 && (
                  <Badge
                    className={`absolute -right-1 -top-0.5 h-4 min-w-4 rounded-full border-0 px-1 text-[10px] font-bold leading-none tabular-nums ${
                      item.id === "order"
                        ? "bg-[#BA1A1A] text-white"
                        : "bg-[#A3B82E] text-[#111404]"
                    }`}
                  >
                    {badgeCount}
                  </Badge>
                )}
              </span>
              <span
                className={`text-[11px] leading-4 ${
                  active ? "font-semibold text-foreground" : "font-medium text-muted-foreground"
                }`}
              >
                {item.label}
              </span>
            </Button>
          )
        })}
      </div>
    </nav>
  )
}
