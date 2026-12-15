export type Dish = {
  id: string
  label: string
  name: string
  price: number
  originalPrice?: number
  image: string
  desc: string
  rating: number
  wait: string
  promo?: string
}

export const DISHES: Dish[] = [
  {
    id: "noodles",
    label: "面食",
    name: "招牌海鲜拉面",
    price: 26,
    image: "/dishes/noodles.jpg",
    desc: "鲜虾、溏心蛋与慢熬豚骨汤，面条现点现煮，汤底浓郁不腻。",
    rating: 4.9,
    wait: "8 分钟",
  },
  {
    id: "hotpot",
    label: "火锅",
    name: "番茄肥牛小火锅",
    price: 32,
    image: "/dishes/hotpot.jpg",
    desc: "酸甜番茄汤底配雪花肥牛、时蔬与手打丸子，一人食刚刚好。",
    rating: 4.8,
    wait: "12 分钟",
  },
  {
    id: "banchuan",
    label: "拌川",
    name: "腰花拌川",
    price: 12,
    originalPrice: 24,
    image: "/dishes/banchuan.jpg",
    desc: "猛火现炒腰花浇头，碱水面弹牙挂汁，锅气十足。今日五折。",
    rating: 4.9,
    wait: "7 分钟",
    promo: "5折",
  },
  {
    id: "rice",
    label: "盖浇饭",
    name: "黑椒鸡排盖浇饭",
    price: 20,
    image: "/dishes/rice.jpg",
    desc: "焦香鸡排淋上现熬黑椒汁，盖在粒粒分明的炒饭上。",
    rating: 4.7,
    wait: "9 分钟",
  },
  {
    id: "bbq",
    label: "烧烤",
    name: "炭烤羊肉串（5 串）",
    price: 15,
    image: "/dishes/bbq.jpg",
    desc: "炭火现烤，外焦里嫩，撒上孜然与辣椒面。",
    rating: 4.8,
    wait: "10 分钟",
  },
  {
    id: "snack",
    label: "小吃",
    name: "鲜肉小笼包（6 只）",
    price: 12,
    image: "/dishes/snack.jpg",
    desc: "现包现蒸，皮薄馅足，轻轻提慢慢移，一口爆汁。",
    rating: 4.9,
    wait: "6 分钟",
  },
  {
    id: "braised",
    label: "卤味",
    name: "五香卤牛肉",
    price: 18,
    image: "/dishes/braised.jpg",
    desc: "八角桂皮慢卤六小时，切片冷吃更入味，下酒下饭都合适。",
    rating: 4.8,
    wait: "3 分钟",
  },
  {
    id: "soup",
    label: "汤羹",
    name: "番茄浓汤",
    price: 6,
    image: "/dishes/soup.jpg",
    desc: "番茄慢熬成浓汤，配奶油与香草碎，暖胃开场。",
    rating: 4.7,
    wait: "4 分钟",
  },
  {
    id: "salad",
    label: "凉菜",
    name: "凉拌时蔬",
    price: 9,
    image: "/dishes/salad.jpg",
    desc: "当季鲜蔬配油醋汁，清爽解腻，现拌现出。",
    rating: 4.8,
    wait: "3 分钟",
  },
  {
    id: "drink",
    label: "饮品",
    name: "冰拿铁",
    price: 12,
    image: "/dishes/drink.jpg",
    desc: "深烘浓缩与冰鲜奶，现点现萃，餐后来一杯。",
    rating: 4.8,
    wait: "3 分钟",
  },
  {
    id: "dessert",
    label: "甜品",
    name: "焦糖圣代",
    price: 8,
    image: "/dishes/dessert.jpg",
    desc: "香草冰淇淋淋上焦糖酱与坚果碎，甜而不腻。",
    rating: 4.9,
    wait: "2 分钟",
  },
  {
    id: "combo",
    label: "套餐",
    name: "轻食能量碗",
    price: 28,
    image: "/dishes/combo.jpg",
    desc: "谷物、时蔬、牛油果与煎蛋，一碗满足，轻负担。",
    rating: 4.8,
    wait: "8 分钟",
  },
]

export const SOLD_OUT = [
  { id: "sold-tea", name: "手打柠檬茶", price: 8, image: "/dishes/sold-tea.jpg" },
  { id: "sold-dessert", name: "焦糖圣代", price: 6, image: "/dishes/sold-dessert.jpg" },
  { id: "sold-cold", name: "凉拌时蔬", price: 4, image: "/dishes/sold-cold.jpg" },
  { id: "sold-drink", name: "冰镇特调", price: 7, image: "/dishes/sold-drink.jpg" },
]

export type StampGroup = {
  id: string
  dishId: string
  label: string
  count: number
  daysLeft: number
}

export const STAMP_SLIDES: StampGroup[][] = [
  [
    { id: "a1", dishId: "noodles", label: "1/4", count: 1, daysLeft: 18 },
    { id: "a2", dishId: "banchuan", label: "5/7", count: 5, daysLeft: 24 },
    { id: "a3", dishId: "hotpot", label: "1/9", count: 1, daysLeft: 28 },
    { id: "a4", dishId: "bbq", label: "3/7", count: 3, daysLeft: 15 },
    { id: "a5", dishId: "drink", label: "4/9", count: 4, daysLeft: 21 },
  ],
  [
    { id: "b1", dishId: "rice", label: "2/4", count: 2, daysLeft: 19 },
    { id: "b2", dishId: "snack", label: "6/7", count: 6, daysLeft: 11 },
    { id: "b3", dishId: "braised", label: "2/9", count: 2, daysLeft: 26 },
    { id: "b4", dishId: "salad", label: "4/7", count: 4, daysLeft: 14 },
    { id: "b5", dishId: "dessert", label: "5/9", count: 5, daysLeft: 22 },
  ],
]

export const WEEK_DAYS = [
  { wd: "一", d: "14", stall: false },
  { wd: "二", d: "15", stall: false },
  { wd: "三", d: "16", stall: true, today: true },
  { wd: "四", d: "17", stall: true },
  { wd: "五", d: "18", stall: true },
  { wd: "六", d: "19", stall: false },
  { wd: "日", d: "20", stall: true },
]

export type Schedule = {
  id: string
  when: string
  time: string
  place: string
  note: string
  badge: string
  status: "live" | "soon" | "plan"
}

export const SCHEDULES: Schedule[] = [
  {
    id: "s1",
    when: "今天",
    time: "17:00 – 22:00",
    place: "科技园地铁站 B 口",
    note: "距你 350 m",
    badge: "出摊中",
    status: "live",
  },
  {
    id: "s2",
    when: "明天",
    time: "11:30 – 13:30",
    place: "创新大厦南广场",
    note: "午市限定",
    badge: "明日",
    status: "soon",
  },
  {
    id: "s3",
    when: "周五",
    time: "17:30 – 21:30",
    place: "滨江公园东门",
    note: "夜市专场",
    badge: "预告",
    status: "plan",
  },
]
