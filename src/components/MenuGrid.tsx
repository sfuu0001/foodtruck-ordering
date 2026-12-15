import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { DISHES, type Dish } from "@/data"

export function MenuGrid({
  dishes = DISHES,
  onPick,
}: {
  dishes?: Dish[]
  onPick: (dish: Dish) => void
}) {
  return (
    <Card className="gap-0 rounded-[24px] border-0 py-0 shadow-[0_1px_2px_rgba(20,20,20,0.04)] ring-1 ring-[#E6E6E6]">
      <CardContent className="p-4">
        <div className="grid grid-cols-4 gap-x-3 gap-y-4">
          {dishes.map((dish) => (
            <button
              key={dish.id}
              type="button"
              onClick={() => onPick(dish)}
              className="group flex flex-col items-center gap-1.5 outline-none"
              aria-label={`${dish.label} · ${dish.name} ¥${dish.price}`}
            >
              <div className="relative w-full">
                <div className="aspect-square w-full overflow-hidden rounded-[18px] bg-[#F0F0F0] ring-1 ring-black/5">
                  <img
                    src={dish.image}
                    alt={dish.label}
                    className="size-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.06] group-active:scale-95"
                    draggable={false}
                  />
                </div>
                {dish.promo && (
                  <Badge className="absolute -right-1.5 -top-1.5 border-0 bg-[#BA1A1A] px-2 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.25),0_2px_6px_rgba(20,20,20,0.2)]">
                    {dish.promo}
                  </Badge>
                )}
              </div>
              <span className="text-[13px] font-medium leading-[18px] text-[#141414]">
                {dish.label}
              </span>
            </button>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
