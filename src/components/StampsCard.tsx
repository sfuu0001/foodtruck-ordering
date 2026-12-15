import { useEffect, useState } from "react"
import { ChevronRight, Star } from "lucide-react"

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
import { STAMP_SLIDES } from "@/data"

export function StampsCard() {
  const [api, setApi] = useState<CarouselApi>()
  const [page, setPage] = useState(0)

  useEffect(() => {
    if (!api) return
    const onSelect = () => setPage(api.selectedScrollSnap())
    onSelect()
    api.on("select", onSelect)
    return () => {
      api.off("select", onSelect)
    }
  }, [api])

  return (
    <Card className="gap-0 rounded-[24px] border-0 py-0 shadow-[0_1px_2px_rgba(20,20,20,0.04)] ring-1 ring-[#E6E6E6]">
      <CardContent className="p-4">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-heading text-[16px] font-semibold leading-6 tracking-tight text-[#141414]">
            集章
          </h2>
          <Dialog>
            <DialogTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                className="h-7 px-2 text-xs text-[#888888]"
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
                <li>· 每消费满 ¥20 即可集 1 章，单笔最多 2 章。</li>
                <li>· 集满 7 章可兑换招牌拌川 1 份。</li>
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

        <Carousel setApi={setApi} opts={{ align: "start" }} className="w-full">
          <CarouselContent className="-ml-2">
            {STAMP_SLIDES.map((slide, slideIndex) => (
              <CarouselItem key={slideIndex} className="basis-full pl-2">
                <div className="grid grid-cols-5 gap-1">
                  {slide.map((stamp) => (
                    <div key={stamp.id} className="flex flex-col items-center gap-2.5">
                      <div className="relative flex size-[46px] items-center justify-center rounded-full bg-[#A3B82E] shadow-[inset_0_1px_0_rgba(255,255,255,0.45),inset_0_0_0_1px_rgba(147,166,40,0.6),0_2px_5px_rgba(163,184,46,0.28)]">
                        <span className="pointer-events-none absolute left-[9px] top-[6px] h-[9px] w-[18px] rounded-full bg-white/25" />
                        <Star className="size-[15px] fill-[#111404] text-[#111404]" />
                      </div>
                      <span className="text-[12px] font-semibold leading-4 tabular-nums text-[#141414]">
                        {stamp.label}
                      </span>
                    </div>
                  ))}
                </div>
              </CarouselItem>
            ))}
          </CarouselContent>
        </Carousel>

        <div className="mt-3.5 flex items-center justify-center gap-1.5">
          {STAMP_SLIDES.map((_, i) => (
            <button
              key={i}
              type="button"
              aria-label={`第 ${i + 1} 页`}
              onClick={() => api?.scrollTo(i)}
              className={
                page === i
                  ? "h-1.5 w-8 rounded-full bg-[#141414] transition-all"
                  : "h-1.5 w-4 rounded-full bg-[#F0908A] transition-all"
              }
            />
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
