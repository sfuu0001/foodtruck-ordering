import { ShoppingBag, Users } from "lucide-react"

import type { NavTab } from "@/components/BottomNav"
import { MENU_CATEGORIES, type MenuCategory } from "@/components/OrderView"
import { Avatar, AvatarBadge, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"

const TAB_TITLES: Record<NavTab, string> = {
  home: "01 流动餐车",
  order: "点餐菜单",
  mine: "我的餐车",
}

const TAB_SUBTITLES: Record<NavTab, string> = {
  home: "科技园站 · 晚间场 17:00 – 22:00",
  order: "现点现做 · 点击菜品可选规格配料",
  mine: "订单记录 · 集章卡与桌位设置",
}

type Props = {
  activeTab: NavTab
  category: MenuCategory
  onCategoryChange: (cat: MenuCategory) => void
  tableCode: string
  diners: number
  totalQty: number
  onEditTable: () => void
  onOpenCart: () => void
}

export function Header({
  activeTab,
  category,
  onCategoryChange,
  tableCode,
  diners,
  totalQty,
  onEditTable,
  onOpenCart,
}: Props) {
  return (
    <header className="relative z-30 shrink-0 border-b border-border bg-card/95 backdrop-blur-md">
      <nav aria-label="顶部导航栏" className="flex items-center gap-3 px-4 py-2.5">
        <Avatar size="lg" className="rounded-xl bg-primary after:rounded-xl">
          <AvatarFallback className="rounded-xl bg-primary font-heading text-sm font-bold text-[#A3B82E]">
            01
          </AvatarFallback>
          <AvatarBadge className="bg-[#A3B82E] ring-card" />
        </Avatar>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <h1 className="truncate font-heading text-[16px] font-semibold leading-5 tracking-tight text-foreground">
              {TAB_TITLES[activeTab]}
            </h1>
            <Badge
              variant="secondary"
              className="h-5 rounded-full bg-[#EEF3D4] px-2 text-[10px] font-semibold text-[#4E5C0A]"
            >
              营业中
            </Badge>
          </div>
          <p className="mt-0.5 truncate text-[11px] leading-4 text-muted-foreground">
            {TAB_SUBTITLES[activeTab]}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onEditTable}
            className="h-8 rounded-full px-2.5 text-xs font-medium tabular-nums"
            aria-label={`桌号 ${tableCode}，${diners} 人`}
          >
            <Users className="size-3.5 text-muted-foreground" />
            {tableCode} · {diners}人
          </Button>

          <Button
            type="button"
            variant="secondary"
            size="icon-sm"
            onClick={onOpenCart}
            className="relative size-8 rounded-full"
            aria-label={totalQty > 0 ? `打开购物车，共 ${totalQty} 件` : "打开购物车"}
          >
            <ShoppingBag className="size-4" />
            {totalQty > 0 && (
              <Badge
                variant="destructive"
                className="absolute -right-1.5 -top-1.5 h-4 min-w-4 rounded-full bg-[#BA1A1A] px-1 text-[10px] font-bold leading-none text-white tabular-nums"
              >
                {totalQty}
              </Badge>
            )}
          </Button>
        </div>
      </nav>

      {activeTab === "order" && (
        <>
          <Separator />
          <Tabs
            value={category}
            onValueChange={(v) => onCategoryChange(v as MenuCategory)}
            className="w-full px-4"
          >
            <TabsList
              variant="line"
              aria-label="菜品分类导航"
              className="h-10 w-full justify-between gap-1 bg-transparent p-0"
            >
              {MENU_CATEGORIES.map((item) => (
                <TabsTrigger
                  key={item.id}
                  value={item.id}
                  className="h-10 flex-1 rounded-none px-1 text-[12.5px] font-medium text-muted-foreground after:bottom-0 after:h-[2px] after:bg-foreground data-[active]:font-semibold data-[active]:text-foreground"
                >
                  {item.label}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        </>
      )}
    </header>
  )
}
