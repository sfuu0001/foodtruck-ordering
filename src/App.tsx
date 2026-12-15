import { useMemo, useState } from "react"
import { ChevronRight, ShoppingBag } from "lucide-react"
import { toast } from "sonner"

import { CartDrawer, type CartLine } from "@/components/CartDrawer"
import { DishDrawer } from "@/components/DishDrawer"
import { Header } from "@/components/Header"
import { MenuGrid } from "@/components/MenuGrid"
import { ScheduleCard } from "@/components/ScheduleCard"
import { SoldOutCard } from "@/components/SoldOutCard"
import { StampsCard } from "@/components/StampsCard"
import { Button } from "@/components/ui/button"
import { Toaster } from "@/components/ui/sonner"
import { DISHES, type Dish } from "@/data"

export default function App() {
  const [activeDish, setActiveDish] = useState<Dish | null>(null)
  const [dishQty, setDishQty] = useState(1)
  const [cart, setCart] = useState<Record<string, number>>({})
  const [cartOpen, setCartOpen] = useState(false)

  const lines = useMemo<CartLine[]>(
    () =>
      DISHES.filter((dish) => (cart[dish.id] ?? 0) > 0).map((dish) => ({
        dish,
        qty: cart[dish.id],
      })),
    [cart]
  )
  const totalQty = useMemo(() => lines.reduce((sum, line) => sum + line.qty, 0), [lines])
  const totalPrice = useMemo(
    () => lines.reduce((sum, line) => sum + line.qty * line.dish.price, 0),
    [lines]
  )

  function openDish(dish: Dish) {
    setActiveDish(dish)
    setDishQty(1)
  }

  function addDish() {
    if (!activeDish) return
    const nextQty = (cart[activeDish.id] ?? 0) + dishQty
    setCart({ ...cart, [activeDish.id]: nextQty })
    toast.success(`已加入 ${activeDish.name} × ${dishQty}`, {
      description: `合计 ¥${totalPrice + activeDish.price * dishQty}，可继续点餐或去结算。`,
    })
    setActiveDish(null)
  }

  function changeQty(id: string, qty: number) {
    const next = { ...cart }
    if (qty <= 0) {
      delete next[id]
    } else {
      next[id] = Math.min(9, qty)
    }
    setCart(next)
  }

  function checkout() {
    setCartOpen(false)
    setCart({})
    toast.success("下单成功，取餐号 A1", {
      description: "预计 12 分钟后出餐，请到取餐口凭 A1 取餐。",
    })
  }

  return (
    <div className="flex min-h-screen w-full justify-center bg-[#E9E8E3] sm:py-10">
      <div className="relative min-h-screen w-full max-w-[430px] overflow-hidden bg-[#F5F5F5] sm:min-h-0 sm:rounded-[38px] sm:shadow-[0_30px_70px_-20px_rgba(20,20,20,0.45)] sm:ring-[6px] sm:ring-[#141414]">
        <Header />

        <main className={`space-y-3.5 px-4 pb-10 ${totalQty > 0 ? "pb-28" : ""}`}>
          <MenuGrid onPick={openDish} />
          <StampsCard />
          <SoldOutCard />
          <ScheduleCard />
          <footer className="pt-2 text-center text-[11px] leading-4 text-[#A1A1AA]">
            01 流动餐车 · 每一份都现点现做
          </footer>
        </main>

        {totalQty > 0 && (
          <div className="pointer-events-none fixed inset-x-0 bottom-4 z-40 flex justify-center px-4">
            <div className="pointer-events-auto flex w-full max-w-[398px] items-center justify-between gap-3 rounded-full bg-[#141414] py-2 pl-3 pr-2 text-white shadow-[0_16px_40px_-8px_rgba(20,20,20,0.5)] ring-1 ring-white/10">
              <div className="flex items-center gap-3">
                <div className="relative flex size-10 items-center justify-center rounded-full bg-white/10">
                  <ShoppingBag className="size-[18px]" />
                  <span className="absolute -right-1 -top-1 flex size-5 items-center justify-center rounded-full bg-[#A3B82E] text-[11px] font-bold text-[#111404]">
                    {totalQty}
                  </span>
                </div>
                <div>
                  <p className="text-[11px] leading-4 text-white/55">已选 {totalQty} 件</p>
                  <p className="font-heading text-[17px] font-semibold leading-6 tabular-nums">
                    ¥{totalPrice}
                  </p>
                </div>
              </div>
              <Button
                className="h-10 bg-[#A3B82E] px-5 text-[13px] font-semibold text-[#111404] shadow-[inset_0_1px_0_rgba(255,255,255,0.35)] hover:bg-[#96AA27]"
                onClick={() => setCartOpen(true)}
              >
                去结算
                <ChevronRight className="size-4" />
              </Button>
            </div>
          </div>
        )}

        <DishDrawer
          dish={activeDish}
          qty={dishQty}
          onQty={setDishQty}
          onAdd={addDish}
          onClose={() => setActiveDish(null)}
        />

        <CartDrawer
          open={cartOpen}
          onOpenChange={setCartOpen}
          lines={lines}
          totalQty={totalQty}
          totalPrice={totalPrice}
          onQty={changeQty}
          onCheckout={checkout}
        />

        <Toaster position="top-center" />
      </div>
    </div>
  )
}
