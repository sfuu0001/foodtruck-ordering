import { Minus, Plus, ShoppingBag } from "lucide-react"

import { Button } from "@/components/ui/button"
import { ButtonGroup, ButtonGroupText } from "@/components/ui/button-group"
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item"
import { Separator } from "@/components/ui/separator"
import type { Dish } from "@/data"

export type CartLine = {
  dish: Dish
  qty: number
  extraPrice?: number
  note?: string
}

type Props = {
  open: boolean
  onOpenChange: (open: boolean) => void
  lines: CartLine[]
  totalQty: number
  totalPrice: number
  tableCode?: string
  diners?: number
  onQty: (id: string, qty: number) => void
  onCheckout: () => void
}

export function CartDrawer({
  open,
  onOpenChange,
  lines,
  totalQty,
  totalPrice,
  tableCode = "A1",
  diners = 2,
  onQty,
  onCheckout,
}: Props) {
  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent className="mx-auto max-w-[430px] rounded-t-[28px] border-0 bg-white p-0">
        <DrawerHeader className="px-5 pb-1 pt-0 text-left">
          <DrawerTitle className="font-heading text-[18px] font-semibold tracking-tight text-[#141414]">
            购物车
          </DrawerTitle>
          <DrawerDescription className="text-xs text-[#666666]">
            桌号 {tableCode} · {diners} 人 · 现点现做
          </DrawerDescription>
        </DrawerHeader>

        {lines.length === 0 ? (
          <div className="flex flex-col items-center gap-3 px-5 py-10 text-center">
            <div className="flex size-12 items-center justify-center rounded-full bg-[#F4F4F5] text-[#888888]">
              <ShoppingBag className="size-5" />
            </div>
            <p className="text-sm font-medium text-[#141414]">购物车还是空的</p>
            <p className="text-xs text-[#888888]">挑一份喜欢的，现点现做</p>
          </div>
        ) : (
          <>
            <div className="max-h-[44vh] overflow-y-auto px-5">
              <ItemGroup className="gap-0">
                {lines.map((line, index) => {
                  const unitPrice = line.dish.price + (line.extraPrice ?? 0)
                  return (
                    <div key={line.dish.id}>
                      <Item className="flex-nowrap gap-3 px-0 py-3">
                        <ItemMedia className="size-14 shrink-0 overflow-hidden rounded-[14px] ring-1 ring-black/5">
                          <img
                            src={line.dish.image}
                            alt={line.dish.name}
                            className="size-full object-cover"
                          />
                        </ItemMedia>
                        <ItemContent className="min-w-0 gap-1">
                          <ItemTitle className="truncate text-[13.5px] font-semibold text-[#141414]">
                            {line.dish.name}
                          </ItemTitle>
                          <ItemDescription className="truncate text-xs text-[#888888]">
                            ¥{unitPrice} · {line.note || line.dish.label}
                          </ItemDescription>
                          <span className="text-[13px] font-semibold tabular-nums text-[#141414]">
                            ¥{unitPrice * line.qty}
                          </span>
                        </ItemContent>
                      <ItemActions className="shrink-0">
                        <ButtonGroup className="rounded-full border border-[#E6E6E6] bg-white p-0.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.85),0_1px_2px_rgba(20,20,20,0.05)]">
                          <Button
                            variant="ghost"
                            size="icon-xs"
                            className="size-7 rounded-full"
                            onClick={() => onQty(line.dish.id, line.qty - 1)}
                            aria-label="减少"
                          >
                            <Minus className="size-3" />
                          </Button>
                          <ButtonGroupText className="h-7 min-w-5 justify-center border-0 bg-transparent px-0.5 text-[13px] font-semibold tabular-nums shadow-none">
                            {line.qty}
                          </ButtonGroupText>
                          <Button
                            variant="ghost"
                            size="icon-xs"
                            className="size-7 rounded-full"
                            onClick={() => onQty(line.dish.id, line.qty + 1)}
                            aria-label="增加"
                          >
                            <Plus className="size-3" />
                          </Button>
                        </ButtonGroup>
                      </ItemActions>
                    </Item>
                    {index < lines.length - 1 && <Separator className="bg-[#F0F0F0]" />}
                  </div>
                  )
                })}
              </ItemGroup>
            </div>

            <DrawerFooter className="border-t border-[#F0F0F0] px-5 pb-6 pt-4">
              <div className="flex items-center justify-between">
                <span className="text-[13px] text-[#666666]">合计（{totalQty} 件）</span>
                <span className="font-heading text-[24px] font-semibold tabular-nums tracking-tight text-[#141414]">
                  ¥{totalPrice}
                </span>
              </div>
              <Button size="lg" className="h-12 w-full text-[15px]" onClick={onCheckout}>
                去结算 · 取餐号 {tableCode}
              </Button>
              <p className="text-center text-[11px] leading-4 text-[#888888]">
                下单后约 12 分钟出餐，请到取餐口凭 {tableCode} 取餐
              </p>
            </DrawerFooter>
          </>
        )}
      </DrawerContent>
    </Drawer>
  )
}
