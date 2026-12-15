import { Clock, MapPin } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item"
import { SCHEDULES, WEEK_DAYS, type Schedule } from "@/data"

function ScheduleBadge({ item }: { item: Schedule }) {
  if (item.status === "live") {
    return (
      <Badge
        variant="outline"
        className="gap-1.5 border-[#006780]/30 bg-[#DDF4FF] px-2.5 text-[#004E61] shadow-[inset_0_1px_0_rgba(255,255,255,0.6)]"
      >
        <span className="relative flex size-2">
          <span className="absolute inline-flex size-full animate-soft-ping rounded-full bg-[#006780]/60" />
          <span className="relative inline-flex size-2 rounded-full bg-[#006780]" />
        </span>
        出摊中
      </Badge>
    )
  }
  if (item.status === "soon") {
    return (
      <Badge variant="outline" className="bg-[#FAFAFA] text-[#666666]">
        明日
      </Badge>
    )
  }
  return (
    <Badge variant="secondary" className="text-[#141414]">
      预告
    </Badge>
  )
}

export function ScheduleCard() {
  return (
    <Card className="gap-0 rounded-[24px] border-0 py-0 shadow-[0_1px_2px_rgba(20,20,20,0.04)] ring-1 ring-[#E6E6E6]">
      <CardContent className="p-4">
        <div className="flex items-center justify-between">
          <h2 className="font-heading text-[16px] font-semibold leading-6 tracking-tight text-[#141414]">
            出摊日程
          </h2>
          <span className="text-xs text-[#888888]">12/16 – 12/22</span>
        </div>

        <div className="mt-3 grid grid-cols-7">
          {WEEK_DAYS.map((day) => (
            <div key={day.d} className="flex flex-col items-center gap-1.5">
              <span className="text-[11px] font-medium leading-3.5 text-[#888888]">{day.wd}</span>
              <span
                className={
                  day.today
                    ? "flex size-8 items-center justify-center rounded-full bg-[#141414] text-[13px] font-semibold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.2),0_2px_5px_rgba(20,20,20,0.2)]"
                    : "flex size-8 items-center justify-center rounded-full text-[13px] font-medium text-[#141414]"
                }
              >
                {day.d}
              </span>
              <span
                className={
                  day.stall
                    ? "size-[5px] rounded-full bg-[#A3B82E]"
                    : "size-[5px] rounded-full bg-transparent"
                }
              />
            </div>
          ))}
        </div>

        <ItemGroup className="mt-3.5 gap-2">
          {SCHEDULES.map((item) => (
            <Item
              key={item.id}
              size="sm"
              className="flex-nowrap gap-3 rounded-[16px] bg-[#FAFAFA] px-3 py-2.5"
            >
              <ItemMedia
                className={
                  item.status === "live"
                    ? "flex size-9 shrink-0 items-center justify-center rounded-full bg-[#DDF4FF] text-[#006780]"
                    : "flex size-9 shrink-0 items-center justify-center rounded-full bg-[#F0F0F0] text-[#52525B]"
                }
              >
                {item.status === "live" ? (
                  <MapPin className="size-[15px]" />
                ) : (
                  <Clock className="size-[15px]" />
                )}
              </ItemMedia>
              <ItemContent className="min-w-0 gap-0.5">
                <ItemTitle className="text-[13px] font-semibold leading-[18px] text-[#141414]">
                  {item.when} · {item.time}
                </ItemTitle>
                <ItemDescription className="truncate text-xs leading-4 text-[#666666]">
                  {item.place} · {item.note}
                </ItemDescription>
              </ItemContent>
              <ItemActions className="shrink-0">
                <ScheduleBadge item={item} />
              </ItemActions>
            </Item>
          ))}
        </ItemGroup>
      </CardContent>
    </Card>
  )
}
