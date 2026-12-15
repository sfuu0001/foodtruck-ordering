import { toast } from "sonner"

import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { SOLD_OUT } from "@/data"

export function SoldOutCard() {
  return (
    <Card className="gap-0 rounded-[24px] border-0 py-0 shadow-[0_1px_2px_rgba(20,20,20,0.04)] ring-1 ring-[#E6E6E6]">
      <CardContent className="p-4 pb-5">
        <div className="mb-3 flex items-center gap-2">
          <h2 className="font-heading text-[16px] font-semibold leading-6 tracking-tight text-[#141414]">
            晚间沽清
          </h2>
          <span className="text-xs text-[#888888]">7:00 – 12:00</span>
          <Badge variant="destructive" className="ml-auto">
            <span className="size-2 rounded-full bg-[#BA1A1A]" />
            已售罄
          </Badge>
        </div>

        <div className="grid grid-cols-4 gap-3">
          {SOLD_OUT.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => toast.info(`${item.name} 今晚已沽清`, { description: "明天早点来，出摊时间见下方日程。" })}
              className="group flex flex-col items-center gap-1.5 outline-none"
              aria-label={`${item.name} 已售罄`}
            >
              <div className="aspect-square w-full overflow-hidden rounded-[18px] bg-[#F4F4F5] ring-1 ring-[#E9E9EB]">
                <img
                  src={item.image}
                  alt={item.name}
                  className="size-full object-cover opacity-55 grayscale transition-transform duration-300 group-hover:scale-105"
                  draggable={false}
                />
              </div>
              <span className="text-[13px] font-medium leading-5 text-[#141414]">
                {item.price}元
              </span>
            </button>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
