import { Fragment } from "react"
import { Plus, Star } from "lucide-react"

import { MenuGrid } from "@/components/MenuGrid"
import { SoldOutCard } from "@/components/SoldOutCard"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemSeparator,
  ItemTitle,
} from "@/components/ui/item"
import { DISHES, type Dish } from "@/data"

export type MenuCategory = "all" | "main" | "grill" | "light"

export const MENU_CATEGORIES: { id: MenuCategory; label: string; dishIds?: string[] }[] = [
  { id: "all", label: "全部" },
  { id: "main", label: "面饭锅物", dishIds: ["noodles", "hotpot", "banchuan", "rice", "combo"] },
  { id: "grill", label: "烧烤卤味", dishIds: ["bbq", "snack", "braised"] },
  { id: "light", label: "汤菜甜饮", dishIds: ["soup", "salad", "drink", "dessert"] },
]

type Props = {
  category: MenuCategory
  onPickDish: (dish: Dish) => void
}

export function OrderView({ category, onPickDish }: Props) {
  const activeCat = MENU_CATEGORIES.find((c) => c.id === category) ?? MENU_CATEGORIES[0]
  const filteredDishes = activeCat.dishIds
    ? DISHES.filter((d) => activeCat.dishIds?.includes(d.id))
    : DISHES

  return (
    <div className="space-y-3.5">
      <MenuGrid dishes={filteredDishes} onPick={onPickDish} />

      <Card className="gap-3 rounded-[24px] border-0 py-4 shadow-[0_1px_2px_rgba(20,20,20,0.04)] ring-1 ring-border">
        <CardHeader className="px-4">
          <CardTitle className="text-[16px] font-semibold">
            {activeCat.id === "all" ? "全部菜品" : activeCat.label}
          </CardTitle>
          <CardDescription className="text-xs">现点现做 · 支持自定义规格与配料</CardDescription>
          <CardAction>
            <Badge variant="secondary" className="rounded-full tabular-nums">
              {filteredDishes.length} 款
            </Badge>
          </CardAction>
        </CardHeader>

        <CardContent className="px-4">
          <ItemGroup className="gap-0">
            {filteredDishes.map((dish, index) => (
              <Fragment key={dish.id}>
                <Item
                  size="sm"
                  className="cursor-pointer flex-nowrap gap-3 rounded-2xl px-1.5 py-2.5 hover:bg-muted/50"
                  onClick={() => onPickDish(dish)}
                >
                  <ItemMedia
                    variant="image"
                    className="relative size-[72px] shrink-0 overflow-hidden rounded-2xl bg-muted ring-1 ring-border/60"
                  >
                    <img
                      src={dish.image}
                      alt={dish.name}
                      referrerPolicy="no-referrer"
                      className="size-full object-cover"
                      draggable={false}
                    />
                    {dish.promo && (
                      <Badge className="absolute left-1 top-1 border-0 bg-[#BA1A1A] px-1.5 py-0 text-[10px] text-white">
                        {dish.promo}
                      </Badge>
                    )}
                  </ItemMedia>

                  <ItemContent className="min-w-0 gap-1">
                    <ItemTitle className="truncate font-heading text-[14.5px] font-semibold text-foreground">
                      {dish.name}
                    </ItemTitle>
                    <ItemDescription className="line-clamp-1 text-xs">
                      {dish.desc}
                    </ItemDescription>
                    <div className="mt-0.5 flex items-baseline gap-1.5 tabular-nums">
                      <span className="font-heading text-[15px] font-bold text-destructive">
                        ¥{dish.price}
                      </span>
                      {dish.originalPrice && (
                        <span className="text-[11px] text-muted-foreground line-through">
                          ¥{dish.originalPrice}
                        </span>
                      )}
                      <span className="ml-1 inline-flex items-center gap-0.5 text-[11px] text-muted-foreground">
                        <Star className="size-3 fill-[#A3B82E] text-[#A3B82E]" />
                        {dish.rating} · {dish.wait}
                      </span>
                    </div>
                  </ItemContent>

                  <ItemActions className="shrink-0">
                    <Button
                      type="button"
                      size="icon-sm"
                      onClick={(e) => {
                        e.stopPropagation()
                        onPickDish(dish)
                      }}
                      aria-label={`选择 ${dish.name}`}
                      className="size-8 rounded-full"
                    >
                      <Plus className="size-3.5" />
                    </Button>
                  </ItemActions>
                </Item>
                {index < filteredDishes.length - 1 && <ItemSeparator className="my-0.5" />}
              </Fragment>
            ))}
          </ItemGroup>
        </CardContent>
      </Card>

      <SoldOutCard />
    </div>
  )
}
