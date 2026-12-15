import { type CSSProperties, useEffect, useMemo, useState } from "react"
import { Check, Minus, Plus, ShoppingBag, Star, Utensils, X } from "lucide-react"

import toppingBobaCaramelImg from "@/assets/images/topping_boba_caramel_1797373604588.jpg"
import toppingChiliDipImg from "@/assets/images/topping_chili_dip_1797373605144.jpg"
import toppingFreshHerbsImg from "@/assets/images/topping_fresh_herbs_1797373605583.jpg"
import toppingGrilledSausageImg from "@/assets/images/topping_grilled_sausage_1797373605492.jpg"
import toppingSlicedBeefImg from "@/assets/images/topping_sliced_beef_1797373604370.jpg"
import toppingSoftEggImg from "@/assets/images/topping_soft_egg_1797373602504.jpg"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ButtonGroup, ButtonGroupText } from "@/components/ui/button-group"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import type { Dish } from "@/data"

type SpecOption = {
  id: string
  label: string
  extra: number
}

type ToppingOption = {
  id: string
  label: string
  extra: number
  image: string
}

type StapleOption = {
  id: string
  label: string
  tx: string
  ty: string
  delay: string
}

const STAPLE_ORBIT_ITEMS: StapleOption[] = [
  { id: "rice", label: "米饭", tx: "113px", ty: "-102px", delay: "220ms" },
  { id: "noodle", label: "拌面", tx: "147px", ty: "-37px", delay: "300ms" },
  { id: "bun", label: "鲜包", tx: "147px", ty: "37px", delay: "380ms" },
  { id: "cake", label: "烧饼", tx: "113px", ty: "102px", delay: "460ms" },
]

function StapleSvg({ id, className }: { id: string; className?: string }) {
  switch (id) {
    case "rice":
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M4 12h16a8 8 0 0 1-16 0Z"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path
            d="M6.5 12c0-2.8 2.4-5 5.5-5s5.5 2.2 5.5 5"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <path d="M9 19.5h6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      )
    case "noodle":
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M4 13h16a8 8 0 0 1-16 0Z"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path
            d="M7 9l10-3M8 12.5l9-2.5M9 7.5v5.5M12 6.8v6.2M15 6v7"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      )
    case "bun":
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M4.5 14.5c0-4.2 3.3-7.5 7.5-7.5s7.5 3.3 7.5 7.5c0 1.9-1.5 3-3.5 3H8c-2 0-3.5-1.1-3.5-3Z"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path
            d="M12 7v2.5M9.5 8l1 2M14.5 8l-1 2"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      )
    default:
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="7" stroke="currentColor" strokeWidth="1.8" />
          <circle cx="10" cy="10" r="1" fill="currentColor" />
          <circle cx="14" cy="11" r="1" fill="currentColor" />
          <circle cx="11.5" cy="14" r="1" fill="currentColor" />
        </svg>
      )
  }
}

function getSpecsForDish(dish: Dish): SpecOption[] {
  if (dish.id === "drink" || dish.id === "dessert") {
    return [
      { id: "std", label: "常规", extra: 0 },
      { id: "large", label: "大杯升级", extra: 3 },
      { id: "light", label: "少冰微糖", extra: 0 },
      { id: "room", label: "去冰", extra: 0 },
    ]
  }
  return [
    { id: "std", label: "标准份", extra: 0 },
    { id: "large", label: "大份加主食", extra: 4 },
    { id: "mild", label: "少油微辣", extra: 0 },
    { id: "no-garlic", label: "免葱蒜", extra: 0 },
  ]
}

function getToppingsForDish(dish: Dish): ToppingOption[] {
  if (dish.id === "drink" || dish.id === "dessert") {
    return [
      { id: "coconut", label: "脆波波", extra: 2, image: toppingBobaCaramelImg },
      { id: "caramel", label: "焦糖碎", extra: 2, image: "/dishes/dessert.jpg" },
      { id: "oat", label: "燕麦奶", extra: 3, image: "/dishes/drink.jpg" },
      { id: "less-ice", label: "少冰", extra: 0, image: "/dishes/sold-drink.jpg" },
    ]
  }
  if (
    dish.id === "bbq" ||
    dish.id === "snack" ||
    dish.id === "braised" ||
    dish.id === "soup" ||
    dish.id === "salad"
  ) {
    return [
      { id: "dip", label: "秘制蘸料", extra: 1, image: toppingChiliDipImg },
      { id: "sausage", label: "加烤肠", extra: 4, image: toppingGrilledSausageImg },
      { id: "garlic", label: "多蒜蓉", extra: 0, image: toppingFreshHerbsImg },
      { id: "no-herb", label: "免香菜", extra: 0, image: "/dishes/sold-cold.jpg" },
    ]
  }
  return [
    { id: "egg", label: "溏心蛋", extra: 3, image: toppingSoftEggImg },
    { id: "beef", label: "加肥牛", extra: 8, image: toppingSlicedBeefImg },
    { id: "scallion", label: "多葱花", extra: 0, image: toppingFreshHerbsImg },
    { id: "coriander", label: "加香菜", extra: 0, image: "/dishes/salad.jpg" },
  ]
}

type Props = {
  dish: Dish | null
  qty: number
  onQty: (n: number) => void
  onAdd: (custom?: { extraPrice: number; note: string }) => void
  onClose: () => void
}

export function DishDrawer({ dish, qty, onQty, onAdd, onClose }: Props) {
  const [imgError, setImgError] = useState(false)
  const [tab, setTab] = useState("specs")
  const [specId, setSpecId] = useState("std")
  const [stapleId, setStapleId] = useState("rice")
  const [selectedToppings, setSelectedToppings] = useState<string[]>([])
  const [confirmOpen, setConfirmOpen] = useState(false)

  useEffect(() => {
    setImgError(false)
    setTab("specs")
    setSpecId("std")
    setStapleId("rice")
    setSelectedToppings([])
    setConfirmOpen(false)
  }, [dish?.id])

  useEffect(() => {
    if (!confirmOpen) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setConfirmOpen(false)
      }
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [confirmOpen])

  const specs = useMemo(() => (dish ? getSpecsForDish(dish) : []), [dish])
  const toppings = useMemo(() => (dish ? getToppingsForDish(dish) : []), [dish])

  const activeSpec = specs.find((s) => s.id === specId) ?? specs[0]
  const isStapleBoost = Boolean(activeSpec && activeSpec.label.includes("主食"))
  const activeStaple =
    STAPLE_ORBIT_ITEMS.find((item) => item.id === stapleId) ?? STAPLE_ORBIT_ITEMS[0]
  const activeToppings = toppings.filter((t) => selectedToppings.includes(t.id))
  const extraPrice =
    (activeSpec?.extra ?? 0) + activeToppings.reduce((sum, t) => sum + t.extra, 0)
  const unitPrice = (dish?.price ?? 0) + extraPrice

  const specSummary = isStapleBoost
    ? `${activeSpec?.label}（配${activeStaple.label}）`
    : activeSpec?.label

  const customNote = [specSummary, ...activeToppings.map((t) => t.label)]
    .filter(Boolean)
    .join(" · ")

  function toggleTopping(id: string) {
    setSelectedToppings((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    )
  }

  if (!dish) return null

  return (
    <section
      aria-label={`${dish.name} 规格详情`}
      className="relative flex h-[100dvh] w-full flex-col overflow-hidden bg-white sm:h-[min(844px,calc(100dvh-5rem))]"
    >
      {/* 顶部栏 */}
      <div className="flex shrink-0 items-center justify-between px-4 pb-1 pt-3.5">
        <span className="text-[12px] font-medium text-[#71717A] tabular-nums">
          {dish.label} · 约 {dish.wait} 出餐
        </span>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          onClick={onClose}
          className="size-9 rounded-full bg-[#F4F4F5] text-[#52525B] hover:bg-[#E4E4E7] hover:text-[#141414]"
          aria-label="关闭"
        >
          <X className="size-4" />
        </Button>
      </div>

      {/* 主体居中布局 */}
      <div className="flex min-h-0 flex-1 flex-col items-center gap-3.5 overflow-y-auto no-scrollbar px-4 pb-3 pt-2">
        {/* 主图舞台：默认居中圆角方形；选择「加主食」时过渡为圆形并向左移动裁切为半屏半圆，主食环绕半圆轻微抖动固定 */}
        <div className="relative -mx-4 w-[calc(100%+2rem)] min-h-[280px] flex-[3] shrink-0 overflow-hidden">
          {/* 环绕半圆的虚线轨道 */}
          <svg
            viewBox="0 0 220 280"
            className={`pointer-events-none absolute left-0 top-1/2 h-[280px] w-[220px] -translate-y-1/2 transition-opacity duration-500 ${
              isStapleBoost ? "opacity-100" : "opacity-0"
            }`}
            aria-hidden="true"
          >
            <circle
              cx="0"
              cy="140"
              r="152"
              fill="none"
              stroke="#D8E0B4"
              strokeWidth="1.5"
              strokeDasharray="4 5"
            />
          </svg>

          {/* 菜品图片容器：方形 -> 圆形 + 向左半屏遮罩裁切 */}
          <div
            className={`absolute top-1/2 -translate-x-1/2 -translate-y-1/2 overflow-hidden bg-[#F4F4F5] transition-[left,width,height,border-radius,box-shadow] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              isStapleBoost
                ? "left-0 h-[220px] w-[220px] rounded-full shadow-[0_16px_36px_-10px_rgba(20,20,20,0.28)] ring-4 ring-[#EEF3D4]"
                : "left-1/2 h-[264px] w-[280px] rounded-[24px] shadow-[0_14px_32px_-12px_rgba(20,20,20,0.2)] ring-1 ring-black/5"
            }`}
          >
            {!imgError ? (
              <img
                src={dish.image}
                alt={dish.name}
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className="size-full object-cover"
              />
            ) : (
              <div className="flex size-full flex-col items-center justify-center gap-1.5 bg-[#F4F7E6] text-[#5E6E10]">
                <Utensils className="size-7" />
                <span className="text-xs font-medium">{dish.name}</span>
              </div>
            )}

            {dish.promo && (
              <Badge
                className={`absolute left-3 top-3 border-0 bg-[#BA1A1A] px-2.5 text-white shadow-[0_2px_6px_rgba(20,20,20,0.2)] transition-opacity duration-200 ${
                  isStapleBoost ? "opacity-0" : "opacity-100"
                }`}
              >
                {dish.promo}
              </Badge>
            )}
          </div>

          {/* 围绕半圆展开的主食图标，轻微抖动后固定 */}
          {isStapleBoost && (
            <>
              {STAPLE_ORBIT_ITEMS.map((item) => {
                const picked = item.id === activeStaple.id
                const orbitStyle = {
                  "--tx": item.tx,
                  "--ty": item.ty,
                  animationDelay: item.delay,
                } as CSSProperties

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setStapleId(item.id)}
                    aria-pressed={picked}
                    aria-label={`配餐主食：${item.label}`}
                    style={orbitStyle}
                    className={`animate-staple-arc absolute left-0 top-1/2 z-10 flex items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-[11.5px] font-semibold shadow-[0_6px_16px_-4px_rgba(20,20,20,0.16)] outline-none transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-[#141414]/30 ${
                      picked
                        ? "border-[#7E9416] bg-[#A3B82E] text-[#111404]"
                        : "border-[#E6E6E6] bg-[#FFF9EF] text-[#141414] hover:border-[#A3B82E]"
                    }`}
                  >
                    <StapleSvg id={item.id} className="size-4 shrink-0" />
                    <span className="whitespace-nowrap">{item.label}</span>
                  </button>
                )
              })}

              <div className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-right">
                <p className="text-[11px] font-medium text-[#71717A] tabular-nums">
                  加主食 · +¥{activeSpec?.extra ?? 4}
                </p>
                <p className="mt-0.5 font-heading text-[15px] font-semibold text-[#141414]">
                  已配「{activeStaple.label}」
                </p>
                <p className="mt-0.5 text-[11px] text-[#888888]">点击主食切换搭配</p>
              </div>
            </>
          )}
        </div>

        {/* 居中价格与菜品标题、评分简介 */}
        <div className="w-full shrink-0 text-center">
          <div className="flex flex-wrap items-baseline justify-center gap-2">
            <span className="font-heading text-[22px] font-bold leading-6 tracking-tight text-[#BA1A1A] tabular-nums">
              ¥{unitPrice}
            </span>
            {dish.originalPrice && (
              <span className="text-xs text-[#888888] line-through tabular-nums">
                ¥{dish.originalPrice + extraPrice}
              </span>
            )}
            <h2 className="font-heading text-[20px] font-semibold leading-6 tracking-tight text-[#141414]">
              {dish.name}
            </h2>
          </div>
          <p className="mt-1.5 flex items-center justify-center gap-1.5 text-[12px] leading-4 text-[#666666] tabular-nums">
            <span className="inline-flex items-center gap-1 font-medium text-[#141414]">
              <Star className="size-3.5 fill-[#A3B82E] text-[#A3B82E]" />
              {dish.rating}
            </span>
            <span aria-hidden="true">·</span>
            <span className="max-w-[260px] truncate">{dish.desc}</span>
          </p>
        </div>

        {/* 居中 Tab 选项区 */}
        <Tabs
          value={tab}
          onValueChange={setTab}
          className="flex min-h-[172px] w-full flex-[2] shrink-0 flex-col items-center gap-3"
        >
          <TabsList
            variant="line"
            className="h-9 w-full max-w-[240px] shrink-0 justify-center gap-8 border-b border-[#EFEFEF] p-0"
          >
            <TabsTrigger
              value="specs"
              className="h-9 flex-none rounded-none px-2 pb-2 pt-1 text-[13px] font-medium text-[#71717A] after:bottom-0 after:h-[2px] after:rounded-full after:bg-[#141414] data-[active]:font-semibold data-[active]:text-[#141414]"
            >
              规格
            </TabsTrigger>
            <TabsTrigger
              value="toppings"
              className="h-9 flex-none rounded-none px-2 pb-2 pt-1 text-[13px] font-medium text-[#71717A] after:bottom-0 after:h-[2px] after:rounded-full after:bg-[#141414] data-[active]:font-semibold data-[active]:text-[#141414]"
            >
              配料
            </TabsTrigger>
          </TabsList>

          {/* 规格：居中不等宽胶囊横排 */}
          <TabsContent
            value="specs"
            className="mt-0 flex min-h-0 w-full flex-1 flex-col items-center justify-start overflow-y-auto no-scrollbar"
          >
            <div className="flex w-full flex-wrap items-center justify-center gap-2 px-1 py-2">
              {specs.map((spec) => {
                const active = spec.id === activeSpec?.id
                return (
                  <button
                    key={spec.id}
                    type="button"
                    onClick={() => setSpecId(spec.id)}
                    aria-pressed={active}
                    className={`inline-flex w-auto shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border bg-white px-4 py-2 text-[12.5px] leading-4 transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] active:scale-95 outline-none focus-visible:ring-2 focus-visible:ring-[#141414]/30 ${
                      active
                        ? "scale-[1.03] border-[#141414] font-semibold text-[#141414] shadow-[0_6px_16px_-4px_rgba(20,20,20,0.16)]"
                        : "border-[#E6E6E6] font-medium text-[#52525B] hover:border-[#A3B82E] hover:text-[#141414]"
                    }`}
                  >
                    {active && (
                      <span className="flex size-4 shrink-0 items-center justify-center rounded-full bg-[#A3B82E] text-[#111404] animate-in zoom-in-50 fade-in duration-200">
                        <Check className="size-2.5" strokeWidth={2.8} />
                      </span>
                    )}
                    <span>{spec.label}</span>
                    {spec.extra > 0 && (
                      <span
                        className={`tabular-nums text-[11px] ${
                          active ? "font-semibold text-[#5E6E10]" : "text-[#71717A]"
                        }`}
                      >
                        +¥{spec.extra}
                      </span>
                    )}
                  </button>
                )
              })}
            </div>
          </TabsContent>

          {/* 菜品配料：图片加文字方形网格 */}
          <TabsContent
            value="toppings"
            className="mt-0 flex min-h-0 w-full flex-1 flex-col items-center justify-start overflow-y-auto no-scrollbar"
          >
            <div className="grid w-full grid-cols-4 gap-2.5 px-0.5 py-1">
              {toppings.map((topping) => {
                const checked = selectedToppings.includes(topping.id)
                return (
                  <button
                    key={topping.id}
                    type="button"
                    onClick={() => toggleTopping(topping.id)}
                    aria-pressed={checked}
                    className="group flex flex-col items-center gap-1.5 outline-none transition-transform duration-150 active:scale-95"
                  >
                    <div
                      className={`relative aspect-square w-full overflow-hidden rounded-[16px] bg-[#F4F4F5] transition-all duration-200 ${
                        checked
                          ? "ring-2 ring-[#141414] shadow-[0_6px_14px_-4px_rgba(20,20,20,0.2)]"
                          : "ring-1 ring-black/8 group-hover:ring-[#A3B82E]"
                      }`}
                    >
                      <img
                        src={topping.image}
                        alt={topping.label}
                        referrerPolicy="no-referrer"
                        className="size-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.06]"
                        draggable={false}
                      />
                      {checked && (
                        <span className="absolute right-1.5 top-1.5 flex size-5 items-center justify-center rounded-full bg-[#A3B82E] text-[#111404] shadow-[0_2px_6px_rgba(20,20,20,0.2)] animate-in zoom-in-50 fade-in duration-150">
                          <Check className="size-3" strokeWidth={2.8} />
                        </span>
                      )}
                    </div>
                    <div className="flex w-full flex-col items-center">
                      <span
                        className={`max-w-full truncate text-[12px] leading-4 transition-colors ${
                          checked
                            ? "font-semibold text-[#141414]"
                            : "font-medium text-[#3F3F46] group-hover:text-[#141414]"
                        }`}
                      >
                        {topping.label}
                      </span>
                      <span
                        className={`text-[10.5px] leading-3.5 tabular-nums ${
                          checked && topping.extra > 0
                            ? "font-semibold text-[#5E6E10]"
                            : "text-[#71717A]"
                        }`}
                      >
                        {topping.extra > 0 ? `+¥${topping.extra}` : "免费"}
                      </span>
                    </div>
                  </button>
                )
              })}
            </div>
          </TabsContent>
        </Tabs>
      </div>

      {/* 底部 2 合 1 胶囊容器：包裹数量添加器与加入购物车按钮 */}
      <div className="relative z-30 flex shrink-0 flex-col items-center gap-2.5 border-t border-[#F0F0F0] bg-white px-4 pb-5 pt-3">
        <p className="max-w-full truncate text-center text-[11px] text-[#888888]">
          {customNote}
        </p>

        <div className="mx-auto flex w-fit max-w-full items-center gap-2 rounded-full bg-[#141414] p-1.5 text-white shadow-[0_12px_28px_-8px_rgba(20,20,20,0.42)] ring-1 ring-black/10">
          <ButtonGroup className="shrink-0 items-center rounded-full bg-white/10 p-0.5">
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              className="size-8 rounded-full text-white hover:bg-white/15 hover:text-white"
              onClick={() => onQty(Math.max(1, qty - 1))}
              aria-label="减少"
            >
              <Minus className="size-3.5" />
            </Button>
            <ButtonGroupText className="h-8 min-w-6 justify-center border-0 bg-transparent px-1 text-[13.5px] font-semibold text-white tabular-nums shadow-none">
              {qty}
            </ButtonGroupText>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              className="size-8 rounded-full text-white hover:bg-white/15 hover:text-white"
              onClick={() => onQty(Math.min(9, qty + 1))}
              aria-label="增加"
            >
              <Plus className="size-3.5" />
            </Button>
          </ButtonGroup>

          <Button
            type="button"
            size="default"
            aria-expanded={confirmOpen}
            className="h-9 shrink-0 rounded-full bg-[#fff9ef] px-5 text-[13px] font-semibold text-[#111404] shadow-[inset_0_1px_0_rgba(255,255,255,0.35)] hover:bg-[#f5ebd8]"
            onClick={() => setConfirmOpen(true)}
          >
            <ShoppingBag className="size-3.5" />
            加入购物车 · ¥{unitPrice * qty}
          </Button>
        </div>

        {/* 选中内容确认表单气泡 */}
        {confirmOpen && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="确认所选内容"
            className="absolute bottom-full left-4 right-4 z-30 mb-3 rounded-[22px] border border-[#E6E6E6] bg-white p-4 shadow-[0_20px_48px_-12px_rgba(20,20,20,0.28)] animate-in fade-in slide-in-from-bottom-2 duration-200"
          >
            <div className="flex items-center justify-between gap-2 pb-3">
              <div className="flex min-w-0 items-center gap-2">
                <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-[#A3B82E] text-[#111404]">
                  <Check className="size-3" strokeWidth={2.8} />
                </span>
                <span className="truncate font-heading text-[14px] font-semibold text-[#141414]">
                  确认加入购物车
                </span>
              </div>
              <span className="shrink-0 font-heading text-[16px] font-bold text-[#BA1A1A] tabular-nums">
                ¥{unitPrice * qty}
              </span>
            </div>

            <div className="divide-y divide-[#EFEFEF] overflow-hidden rounded-[14px] border border-[#EFEFEF] bg-[#FAFAFA] text-[12px]">
              <div className="flex items-center justify-between gap-3 px-3 py-2">
                <span className="shrink-0 text-[#71717A]">菜品</span>
                <span className="truncate font-medium text-[#141414]">{dish.name}</span>
              </div>
              <div className="flex items-center justify-between gap-3 px-3 py-2">
                <span className="shrink-0 text-[#71717A]">规格</span>
                <span className="truncate font-medium text-[#141414] tabular-nums">
                  {specSummary}
                  {activeSpec && activeSpec.extra > 0 ? ` (+¥${activeSpec.extra})` : ""}
                </span>
              </div>
              <div className="flex items-start justify-between gap-3 px-3 py-2">
                <span className="shrink-0 text-[#71717A]">配料</span>
                <span className="text-right font-medium text-[#141414] tabular-nums">
                  {activeToppings.length > 0
                    ? activeToppings
                        .map((t) => (t.extra > 0 ? `${t.label} (+¥${t.extra})` : t.label))
                        .join("、")
                    : "无额外加料"}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3 px-3 py-2">
                <span className="shrink-0 text-[#71717A]">数量</span>
                <span className="font-medium text-[#141414] tabular-nums">
                  {qty} 份（¥{unitPrice}/份）
                </span>
              </div>
            </div>

            <div className="mt-3.5 grid grid-cols-2 gap-2.5">
              <Button
                type="button"
                variant="outline"
                onClick={() => setConfirmOpen(false)}
                className="h-9 rounded-full border-[#E6E6E6] bg-[#F4F4F5] text-[13px] font-medium text-[#52525B] hover:bg-[#E4E4E7] hover:text-[#141414]"
              >
                返回
              </Button>
              <Button
                type="button"
                onClick={() => {
                  setConfirmOpen(false)
                  onAdd({ extraPrice, note: customNote })
                }}
                className="h-9 rounded-full bg-[#141414] text-[13px] font-semibold text-white hover:bg-[#27272A]"
              >
                OK
              </Button>
            </div>

            {/* 气泡底部的指向三角 */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-1.5 right-16 size-3 rotate-45 border-b border-r border-[#E6E6E6] bg-white"
            />
          </div>
        )}
      </div>

      {/* 气泡打开时的遮罩层（置于底部区之后以保持元素顺序不变） */}
      {confirmOpen && (
        <div
          aria-hidden="true"
          onClick={() => setConfirmOpen(false)}
          className="absolute inset-0 z-20 bg-black/20 animate-in fade-in duration-150"
        />
      )}
    </section>
  )
}
