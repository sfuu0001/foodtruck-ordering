import { useEffect, useMemo, useState } from "react"
import {
  Beef,
  ChefHat,
  ChevronRight,
  Coffee,
  Drumstick,
  Flame,
  Gift,
  IceCreamCone,
  Salad,
  Sandwich,
  ShoppingBag,
  Soup,
  Utensils,
  X,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  type CarouselApi,
} from "@/components/ui/carousel"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerTitle,
} from "@/components/ui/drawer"
import { Progress } from "@/components/ui/progress"
import { DISHES, STAMP_SLIDES, type Dish, type StampGroup } from "@/data"

function parseTotal(stamp: StampGroup): number {
  const parts = stamp.label.split("/")
  const parsed = Number(parts[1])
  return Number.isFinite(parsed) && parsed > 0 ? parsed : Math.max(stamp.count, 1)
}

function DishGlyph({ dishId, className }: { dishId: string; className?: string }) {
  switch (dishId) {
    case "noodles":
      return <Soup className={className} strokeWidth={2} />
    case "banchuan":
      return <Utensils className={className} strokeWidth={2} />
    case "hotpot":
      return <ChefHat className={className} strokeWidth={2} />
    case "bbq":
      return <Flame className={className} strokeWidth={2} />
    case "drink":
      return <Coffee className={className} strokeWidth={2} />
    case "rice":
      return <Drumstick className={className} strokeWidth={2} />
    case "snack":
      return <Sandwich className={className} strokeWidth={2} />
    case "braised":
      return <Beef className={className} strokeWidth={2} />
    case "salad":
      return <Salad className={className} strokeWidth={2} />
    case "dessert":
      return <IceCreamCone className={className} strokeWidth={2} />
    default:
      return <Utensils className={className} strokeWidth={2} />
  }
}

type Props = {
  onPickDish?: (dish: Dish) => void
}

type StampFilter = "all" | "ready" | "building"

const STAMP_FILTERS: { value: StampFilter; label: string }[] = [
  { value: "all", label: "全部" },
  { value: "ready", label: "快可兑" },
  { value: "building", label: "攒章中" },
]

export function StampsCard({ onPickDish }: Props) {
  const [api, setApi] = useState<CarouselApi>()
  const [page, setPage] = useState(0)
  const [filter, setFilter] = useState<StampFilter>("all")
  const [selectedId, setSelectedId] = useState<string>("a2")
  const [sheetOpen, setSheetOpen] = useState(false)
  const [imgError, setImgError] = useState(false)

  useEffect(() => {
    if (!api) return
    const onSelect = () => setPage(api.selectedScrollSnap())
    onSelect()
    api.on("select", onSelect)
    return () => {
      api.off("select", onSelect)
    }
  }, [api])

  const allStamps = useMemo(() => STAMP_SLIDES.flat(), [])
  const filteredStamps = useMemo(() => {
    if (filter === "ready") {
      return allStamps.filter((s) => s.count / parseTotal(s) >= 0.5)
    }
    if (filter === "building") {
      return allStamps.filter((s) => s.count / parseTotal(s) < 0.5)
    }
    return allStamps
  }, [allStamps, filter])

  const filteredSlides = useMemo(() => {
    const chunks: StampGroup[][] = []
    for (let i = 0; i < filteredStamps.length; i += 5) {
      chunks.push(filteredStamps.slice(i, i + 5))
    }
    return chunks
  }, [filteredStamps])

  const activeStamp =
    filteredStamps.find((s) => s.id === selectedId) ?? filteredSlides[page]?.[0] ?? filteredStamps[0] ?? allStamps[0]
  const activeDish = activeStamp ? DISHES.find((d) => d.id === activeStamp.dishId) : undefined
  const activeTotal = activeStamp ? parseTotal(activeStamp) : 7
  const remaining = activeStamp ? Math.max(0, activeTotal - activeStamp.count) : 0
  const progressPct = activeStamp ? Math.min(100, Math.round((activeStamp.count / activeTotal) * 100)) : 0

  function handleFilterChange(next: StampFilter) {
    setFilter(next)
    setPage(0)
    api?.scrollTo(0)
  }

  function handleOpenStamp(stamp: StampGroup) {
    setSelectedId(stamp.id)
    setImgError(false)
    setSheetOpen(true)
  }

  return (
    <>
      <Card className="gap-0 rounded-[24px] border-0 bg-white py-0 shadow-[0_2px_10px_rgba(20,20,20,0.04)] ring-1 ring-[#E6E6E6]">
        <CardContent className="p-4 pb-3.5">
          <div className="mb-3 flex items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-1.5">
              <h2 className="shrink-0 font-heading text-[16px] font-semibold leading-6 tracking-tight text-[#141414]">
                集章
              </h2>

              <Dialog>
                <DialogTrigger asChild>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 shrink-0 rounded-full px-2 text-[12px] font-medium text-[#71717A] transition-colors duration-200 hover:bg-[#F5F5F5] hover:text-[#141414]"
                  >
                    查看规则
                    <ChevronRight className="size-3.5" />
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-[342px] rounded-[24px]">
                  <DialogHeader>
                    <DialogTitle className="font-heading text-[17px] font-semibold">
                      集章规则
                    </DialogTitle>
                    <DialogDescription className="text-[13px] leading-5 text-[#666666]">
                      每一枚章都是餐车对你的小小回礼。
                    </DialogDescription>
                  </DialogHeader>
                  <ul className="space-y-2 text-[13px] leading-5 text-[#3F3F46]">
                    <li>· 点购对应菜品或单笔满 ¥20 即可集 1 章，单笔最多 2 章。</li>
                    <li>· 集满对应枚数即可免费兑换该菜品 1 份。</li>
                    <li>· 集章有效期 30 天，仅限本人使用。</li>
                  </ul>
                  <DialogFooter>
                    <DialogClose asChild>
                      <Button className="w-full">知道了</Button>
                    </DialogClose>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>

            <div
              role="group"
              aria-label="集章筛选"
              className="flex shrink-0 items-center gap-0.5 rounded-lg bg-[#F4F4F5] p-0.5"
            >
              {STAMP_FILTERS.map((item) => {
                const active = filter === item.value
                return (
                  <button
                    key={item.value}
                    type="button"
                    onClick={() => handleFilterChange(item.value)}
                    aria-pressed={active}
                    className={`min-h-[30px] shrink-0 whitespace-nowrap rounded-md px-2.5 py-1 text-[11.5px] font-medium outline-none transition-all duration-200 focus-visible:ring-2 focus-visible:ring-[#141414]/30 ${
                      active
                        ? "bg-white text-[#141414] shadow-[0_1px_2px_rgba(20,20,20,0.08)]"
                        : "text-[#666666] hover:text-[#141414]"
                    }`}
                  >
                    {item.label}
                  </button>
                )
              })}
            </div>
          </div>

          <div className="border-y border-[#F0F0F0] py-3">
            <Carousel setApi={setApi} opts={{ align: "start" }} className="w-full">
              <CarouselContent className="-ml-2">
                {filteredSlides.map((slide, slideIndex) => (
                  <CarouselItem key={slideIndex} className="basis-full pl-2">
                    <div className="grid grid-cols-5 gap-1">
                      {slide.map((stamp) => {
                        const dish = DISHES.find((d) => d.id === stamp.dishId)
                        const total = parseTotal(stamp)
                        const ratio = Math.min(1, stamp.count / total)
                        const isNearGoal = total - stamp.count <= 2 || ratio >= 0.65
                        const isSelected = selectedId === stamp.id

                        const radius = 22.5
                        const circumference = 2 * Math.PI * radius
                        const gap = total >= 9 ? 4.5 : 5.5
                        const segLen = Math.max(2, (circumference - total * gap) / total)
                        const stepAngle = 360 / total

                        return (
                          <button
                            key={stamp.id}
                            type="button"
                            onClick={() => handleOpenStamp(stamp)}
                            aria-pressed={isSelected}
                            aria-label={`${dish?.name ?? "菜品"} 集章 ${stamp.label}`}
                            className="group flex min-h-[44px] flex-col items-center gap-1.5 rounded-[14px] py-1 outline-none transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] active:scale-95 focus-visible:ring-2 focus-visible:ring-[#141414]/30"
                          >
                            <div className="relative flex size-[52px] items-center justify-center">
                              <svg
                                viewBox="0 0 52 52"
                                className="pointer-events-none absolute inset-0 size-full"
                                aria-hidden="true"
                              >
                                {Array.from({ length: total }).map((_, idx) => {
                                  const filled = idx < stamp.count
                                  const angle = -90 + idx * stepAngle
                                  return (
                                    <circle
                                      key={idx}
                                      cx="26"
                                      cy="26"
                                      r={radius}
                                      fill="none"
                                      stroke={
                                        filled
                                          ? isNearGoal
                                            ? "#7E9416"
                                            : "#A3B82E"
                                          : isSelected
                                            ? "#D8E0B4"
                                            : "#E4E4E7"
                                      }
                                      strokeWidth="2.6"
                                      strokeLinecap="round"
                                      strokeDasharray={`${segLen} ${circumference}`}
                                      transform={`rotate(${angle} 26 26)`}
                                      className="transition-colors duration-200"
                                    />
                                  )
                                })}
                              </svg>

                              <div
                                className={`relative flex size-[36px] items-center justify-center rounded-full transition-all duration-200 ${
                                  isNearGoal
                                    ? "bg-[#A3B82E] text-[#111404] shadow-[inset_0_1px_0_rgba(255,255,255,0.45),0_2px_6px_rgba(163,184,46,0.32)]"
                                    : isSelected
                                      ? "bg-[#EEF3D4] text-[#4C590C] ring-1 ring-[#A3B82E]/55"
                                      : "bg-[#FAFAFA] text-[#27272A] ring-1 ring-[#E4E4E7] group-hover:bg-[#F4F7E6] group-hover:ring-[#A3B82E]/60"
                                }`}
                              >
                                <DishGlyph
                                  dishId={stamp.dishId}
                                  className="size-[16px] transition-transform duration-200 group-hover:scale-110"
                                />
                              </div>
                            </div>

                            <div className="flex flex-col items-center">
                              <span
                                className={`max-w-[60px] truncate text-[11.5px] leading-4 transition-colors ${
                                  isSelected
                                    ? "font-semibold text-[#141414]"
                                    : "font-medium text-[#3F3F46] group-hover:text-[#141414]"
                                }`}
                              >
                                {dish?.label ?? "菜品"}
                              </span>
                              <span
                                className={`text-[10.5px] leading-3.5 tabular-nums ${
                                  isNearGoal
                                    ? "font-semibold text-[#5E6E10]"
                                    : "font-medium text-[#71717A]"
                                }`}
                              >
                                {stamp.label}
                              </span>
                            </div>
                          </button>
                        )
                      })}
                    </div>
                  </CarouselItem>
                ))}
              </CarouselContent>
            </Carousel>
          </div>

          <div className="mt-3 flex items-center justify-between gap-2 px-0.5">
            <button
              type="button"
              onClick={() => activeStamp && handleOpenStamp(activeStamp)}
              className="min-w-0 truncate text-left text-[12px] leading-4 text-[#666666] tabular-nums transition-colors hover:text-[#141414]"
            >
              {activeStamp && activeDish ? (
                remaining > 0 ? (
                  <>
                    <span className="font-semibold text-[#141414]">{activeDish.label}</span>
                    {" · 已集 "}
                    <span className="font-semibold text-[#141414]">{activeStamp.label}</span>
                    {" · 还差 "}
                    <span className="font-semibold text-[#5E6E10]">{remaining}</span> 枚
                  </>
                ) : (
                  <>
                    <span className="font-semibold text-[#141414]">{activeDish.label}</span>
                    {" · "}
                    <span className="font-semibold text-[#5E6E10]">已满章可兑换</span>
                  </>
                )
              ) : null}
            </button>

            {filteredSlides.length > 1 && (
              <div className="flex shrink-0 items-center gap-1">
                {filteredSlides.map((_, i) => (
                  <button
                    key={i}
                    type="button"
                    aria-label={`第 ${i + 1} 页`}
                    onClick={() => api?.scrollTo(i)}
                    className="flex h-7 items-center px-0.5 outline-none focus-visible:ring-2 focus-visible:ring-[#141414]/30"
                  >
                    <span
                      className={
                        page === i
                          ? "h-1.5 w-6 rounded-full bg-[#141414] transition-all duration-200"
                          : "h-1.5 w-2 rounded-full bg-[#D4D4D8] transition-all duration-200 hover:bg-[#A1A1AA]"
                      }
                    />
                  </button>
                ))}
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      <Drawer open={sheetOpen && !!activeStamp && !!activeDish} onOpenChange={setSheetOpen}>
        <DrawerContent className="mx-auto max-w-[430px] rounded-t-[28px] border-0 bg-white p-0">
          {activeStamp && activeDish && (
            <div className="px-5 pb-6 pt-3">
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-[16px] bg-[#F4F7E6] ring-1 ring-black/5">
                    {!imgError ? (
                      <img
                        src={activeDish.image}
                        alt={activeDish.name}
                        referrerPolicy="no-referrer"
                        onError={() => setImgError(true)}
                        className="size-full object-cover"
                      />
                    ) : (
                      <DishGlyph dishId={activeDish.id} className="size-6 text-[#5E6E10]" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <DrawerTitle className="truncate font-heading text-[18px] font-semibold leading-6 tracking-tight text-[#141414]">
                      {activeDish.name} · 集章卡
                    </DrawerTitle>
                    <DrawerDescription className="mt-0.5 truncate text-[12.5px] leading-4 text-[#666666] tabular-nums">
                      {activeDish.label} · ¥{activeDish.price} · 预计 {activeDish.wait} 出餐
                    </DrawerDescription>
                  </div>
                </div>

                <DrawerClose asChild>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    className="size-9 shrink-0 rounded-full bg-[#F5F5F5] text-[#52525B] hover:bg-[#EAEAEA] hover:text-[#141414]"
                    aria-label="关闭集章详情"
                  >
                    <X className="size-4" />
                  </Button>
                </DrawerClose>
              </div>

              <div className="mt-4 border-t border-[#F0F0F0] pt-4">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-[13px] font-semibold text-[#141414]">当前集章进度</span>
                  <div className="text-[12.5px] tabular-nums text-[#666666]">
                    <span className="font-heading text-[16px] font-semibold text-[#141414]">
                      {activeStamp.count}
                    </span>
                    <span className="text-[#888888]"> / {activeTotal} 枚</span>
                    {" · "}
                    <span className="font-medium text-[#5E6E10]">
                      {remaining > 0 ? `还差 ${remaining} 枚可兑` : "可免费兑换"}
                    </span>
                  </div>
                </div>

                <Progress
                  value={progressPct}
                  className="mt-2 h-1.5 bg-[#F0F0F0] [&_[data-slot=progress-indicator]]:rounded-full [&_[data-slot=progress-indicator]]:bg-[#A3B82E]"
                />

                <div
                  className={`mt-4 grid gap-y-3 ${
                    activeTotal <= 4 ? "grid-cols-4 gap-x-3" : "grid-cols-5 gap-x-2"
                  }`}
                >
                  {Array.from({ length: activeTotal }).map((_, idx) => {
                    const collected = idx < activeStamp.count
                    const isFinal = idx === activeTotal - 1

                    return (
                      <div key={idx} className="flex flex-col items-center gap-1.5">
                        <div
                          className={
                            collected
                              ? "flex size-11 items-center justify-center rounded-full bg-[#A3B82E] text-[#111404] shadow-[inset_0_1px_0_rgba(255,255,255,0.45),0_2px_6px_rgba(163,184,46,0.28)]"
                              : isFinal
                                ? "flex size-11 items-center justify-center rounded-full border border-dashed border-[#A3B82E] bg-[#F7FAEB] text-[#5E6E10]"
                                : "flex size-11 items-center justify-center rounded-full border border-dashed border-[#D4D4D8] bg-[#FAFAFA] text-[#A1A1AA]"
                          }
                        >
                          {collected ? (
                            <DishGlyph dishId={activeDish.id} className="size-[17px]" />
                          ) : isFinal ? (
                            <Gift className="size-[17px]" strokeWidth={2} />
                          ) : (
                            <span className="text-[12px] font-semibold tabular-nums">
                              {idx + 1}
                            </span>
                          )}
                        </div>
                        <span
                          className={`text-[11px] leading-3.5 tabular-nums ${
                            collected
                              ? "font-medium text-[#141414]"
                              : isFinal
                                ? "font-semibold text-[#5E6E10]"
                                : "text-[#A1A1AA]"
                          }`}
                        >
                          {collected ? `第 ${idx + 1} 枚` : isFinal ? "兑换礼" : "待集"}
                        </span>
                      </div>
                    )
                  })}
                </div>
              </div>

              <div className="mt-4 space-y-1.5 border-t border-[#F0F0F0] pt-3.5 text-[12px] leading-5 text-[#666666] tabular-nums">
                <p>
                  兑换奖励：集满 {activeTotal} 枚可免费兑换「
                  <span className="font-medium text-[#141414]">{activeDish.name}</span>」1 份（价值 ¥
                  {activeDish.price}）
                </p>
                <p>
                  有效期限：剩余{" "}
                  <span className="font-medium text-[#141414]">{activeStamp.daysLeft} 天</span> ·
                  点购本品或单笔满 ¥20 计 1 枚
                </p>
              </div>

              <Button
                size="lg"
                className="mt-4 h-12 w-full bg-[#141414] text-[14.5px] font-semibold text-white hover:bg-[#27272A]"
                onClick={() => {
                  setSheetOpen(false)
                  window.setTimeout(() => onPickDish?.(activeDish), 160)
                }}
              >
                <ShoppingBag className="size-4" />
                {remaining > 0
                  ? `点一份${activeDish.label}攒章 · ¥${activeDish.price}`
                  : `去点一份 · 立享免单兑换`}
              </Button>
            </div>
          )}
        </DrawerContent>
      </Drawer>
    </>
  )
}
