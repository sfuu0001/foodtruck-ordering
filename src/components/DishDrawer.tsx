import { Minus, Plus, ShoppingBag, Star, X } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ButtonGroup, ButtonGroupText } from "@/components/ui/button-group"
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerTitle,
} from "@/components/ui/drawer"
import type { Dish } from "@/data"

type Props = {
  dish: Dish | null
  qty: number
  onQty: (n: number) => void
  onAdd: () => void
  onClose: () => void
}

export function DishDrawer({ dish, qty, onQty, onAdd, onClose }: Props) {
  return (
    <Drawer
      open={!!dish}
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
    >
      <DrawerContent className="mx-auto max-w-[430px] rounded-t-[28px] border-0 bg-white p-0">
        {dish && (
          <>
            <div className="relative mx-4 overflow-hidden rounded-[20px]">
              <img
                src={dish.image}
                alt={dish.name}
                className="h-[176px] w-full object-cover"
              />
              {dish.promo && (
                <Badge className="absolute left-3 top-3 border-0 bg-[#BA1A1A] px-2.5 text-white">
                  {dish.promo}
                </Badge>
              )}
              <DrawerClose asChild>
                <Button
                  variant="outline"
                  size="icon-sm"
                  className="absolute right-3 top-3 size-8 border-0 bg-white/90 backdrop-blur"
                  aria-label="关闭"
                >
                  <X className="size-4" />
                </Button>
              </DrawerClose>
            </div>

            <div className="px-5 pb-6 pt-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <DrawerTitle className="font-heading text-[20px] font-semibold leading-7 tracking-tight text-[#141414]">
                    {dish.name}
                  </DrawerTitle>
                  <DrawerDescription className="mt-1 text-[13px] leading-5 text-[#666666]">
                    {dish.desc}
                  </DrawerDescription>
                </div>
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-1.5">
                <Badge variant="outline" className="gap-1">
                  <Star className="fill-[#A3B82E] text-[#A3B82E]" />
                  {dish.rating}
                </Badge>
                <Badge variant="secondary">约 {dish.wait} 出餐</Badge>
                <Badge variant="outline" className="bg-[#FAFAFA] text-[#666666]">
                  {dish.label}
                </Badge>
              </div>

              <div className="mt-4 flex items-end justify-between">
                <div>
                  <div className="flex items-baseline gap-2">
                    <span className="font-heading text-[26px] font-semibold leading-8 tracking-tight text-[#141414]">
                      ¥{dish.price}
                    </span>
                    {dish.originalPrice && (
                      <span className="text-xs text-[#888888] line-through">
                        ¥{dish.originalPrice}
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-[11px] text-[#888888]">
                    现点现做 · 支持打包带走
                  </p>
                </div>

                <ButtonGroup className="rounded-full border border-[#E6E6E6] bg-white p-1 shadow-[inset_0_1px_0_rgba(255,255,255,0.85),0_1px_2px_rgba(20,20,20,0.05)]">
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    className="size-8 rounded-full"
                    onClick={() => onQty(Math.max(1, qty - 1))}
                    aria-label="减少"
                  >
                    <Minus className="size-3.5" />
                  </Button>
                  <ButtonGroupText className="h-8 min-w-7 justify-center border-0 bg-transparent px-1 text-sm font-semibold tabular-nums shadow-none">
                    {qty}
                  </ButtonGroupText>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    className="size-8 rounded-full"
                    onClick={() => onQty(Math.min(9, qty + 1))}
                    aria-label="增加"
                  >
                    <Plus className="size-3.5" />
                  </Button>
                </ButtonGroup>
              </div>

              <Button
                size="lg"
                className="mt-4 h-12 w-full text-[15px]"
                onClick={onAdd}
              >
                <ShoppingBag className="size-4" />
                加入购物车 · ¥{dish.price * qty}
              </Button>
            </div>
          </>
        )}
      </DrawerContent>
    </Drawer>
  )
}
