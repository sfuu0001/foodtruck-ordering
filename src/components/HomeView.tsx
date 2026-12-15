import { ChevronRight, Clock, MapPin, Star } from "lucide-react"

import { ScheduleCard } from "@/components/ScheduleCard"
import { StampsCard } from "@/components/StampsCard"
import { AspectRatio } from "@/components/ui/aspect-ratio"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { DISHES, SCHEDULES, type Dish } from "@/data"

type Props = {
  onPickDish: (dish: Dish) => void
  onGoOrder: () => void
}

const FEATURED_IDS = ["banchuan", "noodles", "hotpot", "snack"]

export function HomeView({ onPickDish, onGoOrder }: Props) {
  const liveStop = SCHEDULES.find((s) => s.status === "live") ?? SCHEDULES[0]
  const featured = FEATURED_IDS.map((id) => DISHES.find((d) => d.id === id)).filter(
    (d): d is Dish => Boolean(d)
  )

  return (
    <div className="space-y-3.5">
      {/* 出摊实况卡 */}
      <Card className="gap-3 rounded-[24px] border-0 bg-primary py-4 text-primary-foreground shadow-[0_10px_28px_-12px_rgba(20,20,20,0.45)] ring-0">
        <CardHeader className="px-4">
          <div className="flex items-center gap-2">
            <Badge className="gap-1.5 border-0 bg-[#A3B82E]/20 px-2.5 text-[11px] font-semibold text-[#D6E870]">
              <span className="size-1.5 rounded-full bg-[#A3B82E]" />
              {liveStop.badge}
            </Badge>
            <span className="text-xs text-primary-foreground/60 tabular-nums">
              {liveStop.time}
            </span>
          </div>
          <CardTitle className="mt-1 text-[18px] font-semibold text-primary-foreground">
            {liveStop.place}
          </CardTitle>
          <CardDescription className="flex items-center gap-3 text-xs text-primary-foreground/65">
            <span className="inline-flex items-center gap-1">
              <MapPin className="size-3.5 text-[#A3B82E]" />
              {liveStop.note}
            </span>
            <span className="inline-flex items-center gap-1">
              <Clock className="size-3.5" />
              约 6–12 分钟出餐
            </span>
          </CardDescription>
        </CardHeader>

        <CardFooter className="justify-between gap-3 border-white/10 bg-white/5 px-4 py-3">
          <p className="text-xs text-primary-foreground/75">
            腰花拌川今日 5 折，满 ¥20 可集 1 章
          </p>
          <Button
            type="button"
            size="sm"
            onClick={onGoOrder}
            className="h-8 shrink-0 rounded-full bg-[#A3B82E] px-3.5 text-xs font-semibold text-[#111404] hover:bg-[#96AA27]"
          >
            去点餐
            <ChevronRight className="size-3.5" />
          </Button>
        </CardFooter>
      </Card>

      {/* 今日招牌 */}
      <Card className="gap-3 rounded-[24px] border-0 py-4 shadow-[0_1px_2px_rgba(20,20,20,0.04)] ring-1 ring-border">
        <CardHeader className="px-4">
          <CardTitle className="text-[16px] font-semibold">今日招牌</CardTitle>
          <CardDescription className="text-xs">热销现做 · 点击选规格与配料</CardDescription>
          <CardAction>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={onGoOrder}
              className="h-8 rounded-full px-2.5 text-xs text-muted-foreground hover:text-foreground"
            >
              全部菜单
              <ChevronRight className="size-3.5" />
            </Button>
          </CardAction>
        </CardHeader>

        <CardContent className="px-4">
          <div className="grid grid-cols-2 gap-2.5">
            {featured.map((dish) => (
              <Card
                key={dish.id}
                size="sm"
                className="group cursor-pointer gap-2 rounded-2xl border-0 bg-muted/40 py-0 ring-1 ring-border/80 transition-all duration-150 hover:ring-[#A3B82E] active:scale-[0.98]"
              >
                <button
                  type="button"
                  onClick={() => onPickDish(dish)}
                  className="flex h-full w-full flex-col text-left outline-none"
                >
                  <div className="relative w-full overflow-hidden rounded-t-2xl bg-muted">
                    <AspectRatio ratio={16 / 10}>
                      <img
                        src={dish.image}
                        alt={dish.name}
                        referrerPolicy="no-referrer"
                        className="size-full object-cover transition-transform duration-300 group-hover:scale-105"
                        draggable={false}
                      />
                    </AspectRatio>
                    {dish.promo && (
                      <Badge className="absolute left-2 top-2 border-0 bg-[#BA1A1A] px-2 text-[10.5px] text-white shadow-sm">
                        {dish.promo}
                      </Badge>
                    )}
                  </div>
                  <div className="flex flex-1 flex-col justify-between p-2.5">
                    <div>
                      <p className="truncate text-[13px] font-semibold text-foreground">
                        {dish.name}
                      </p>
                      <p className="mt-0.5 flex items-center gap-1 text-[11px] text-muted-foreground tabular-nums">
                        <Star className="size-3 fill-[#A3B82E] text-[#A3B82E]" />
                        {dish.rating} · 约{dish.wait}
                      </p>
                    </div>
                    <div className="mt-2 flex items-baseline gap-1.5 tabular-nums">
                      <span className="font-heading text-[15px] font-bold text-destructive">
                        ¥{dish.price}
                      </span>
                      {dish.originalPrice && (
                        <span className="text-[11px] text-muted-foreground line-through">
                          ¥{dish.originalPrice}
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>

      <StampsCard onPickDish={onPickDish} />
      <ScheduleCard />
    </div>
  )
}
