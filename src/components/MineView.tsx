import { useEffect, useMemo, useRef, useState } from "react"
import type { User as FirebaseUser } from "firebase/auth"
import { format } from "date-fns"
import { zhCN } from "date-fns/locale"
import {
  ArrowLeftRight,
  CalendarIcon,
  Check,
  CheckCircle2,
  Clock,
  Cloud,
  JapaneseYen,
  LogOut,
  MapPin,
  Phone,
  Receipt,
  Search,
  SlidersHorizontal,
  Trash2,
  UserPlus,
  Users,
  X,
} from "lucide-react"
import { toast } from "sonner"

import { StampsCard } from "@/components/StampsCard"
import { Avatar, AvatarBadge, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer"
import { Input } from "@/components/ui/input"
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
import { Label } from "@/components/ui/label"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Separator } from "@/components/ui/separator"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { STAMP_SLIDES, type Dish } from "@/data"

export type AccountProfile = {
  id: string
  phone: string
  nickname: string
  tableCode: string
  diners: number
}

export type OrderRecord = {
  id: string
  accountId?: string
  pickupCode: string
  tableCode: string
  dateStr?: string
  timeLabel: string
  status: "preparing" | "completed"
  items: { dishName: string; qty: number; note?: string; subtotal: number }[]
  totalPrice: number
}

type DatePreset = "all" | "today" | "7d" | "30d" | "custom"
type AmountPreset = "all" | "under20" | "20to50" | "over50" | "custom"

type OrderFilterState = {
  dishQuery: string
  datePreset: DatePreset
  customDate?: Date
  amountPreset: AmountPreset
  amountRange: [number, number]
}

const MAX_AMOUNT_CAP = 120
const PHONE_REGEX = /^1[3-9]\d{9}$/

const DEFAULT_FILTER: OrderFilterState = {
  dishQuery: "",
  datePreset: "all",
  customDate: undefined,
  amountPreset: "all",
  amountRange: [0, MAX_AMOUNT_CAP],
}

const AMOUNT_PRESETS: {
  id: Exclude<AmountPreset, "custom">
  label: string
  range: [number, number]
}[] = [
  { id: "all", label: "不限", range: [0, MAX_AMOUNT_CAP] },
  { id: "under20", label: "¥20 以下", range: [0, 20] },
  { id: "20to50", label: "¥20–50", range: [20, 50] },
  { id: "over50", label: "¥50 以上", range: [50, MAX_AMOUNT_CAP] },
]

const QUICK_DISH_TAGS = ["拌川", "拉面", "小火锅", "小笼包", "冰拿铁"]

function maskPhone(phone: string) {
  if (phone.length !== 11) return phone
  return `${phone.slice(0, 3)}****${phone.slice(7)}`
}

function getTodayStr() {
  return format(new Date(), "yyyy-MM-dd")
}

function applyOrderFilters(orders: OrderRecord[], f: OrderFilterState): OrderRecord[] {
  const todayStr = getTodayStr()
  const todayMs = new Date(`${todayStr}T00:00:00`).getTime()
  const query = f.dishQuery.trim().toLowerCase()
  const customDateStr = f.customDate ? format(f.customDate, "yyyy-MM-dd") : ""

  return orders.filter((order) => {
    if (query) {
      const hit = order.items.some(
        (item) =>
          item.dishName.toLowerCase().includes(query) ||
          (item.note ?? "").toLowerCase().includes(query)
      )
      if (!hit) return false
    }

    const orderDate = order.dateStr ?? todayStr
    if (f.datePreset === "today" && orderDate !== todayStr) {
      return false
    }
    if (f.datePreset === "7d" || f.datePreset === "30d") {
      const orderMs = new Date(`${orderDate}T00:00:00`).getTime()
      const diffDays = Math.floor((todayMs - orderMs) / (1000 * 60 * 60 * 24))
      const limit = f.datePreset === "7d" ? 6 : 29
      if (diffDays < 0 || diffDays > limit) return false
    }
    if (f.datePreset === "custom" && customDateStr && orderDate !== customDateStr) {
      return false
    }

    if (f.amountPreset === "under20" && order.totalPrice >= 20) return false
    if (
      f.amountPreset === "20to50" &&
      (order.totalPrice < 20 || order.totalPrice > 50)
    ) {
      return false
    }
    if (f.amountPreset === "over50" && order.totalPrice <= 50) return false
    if (f.amountPreset === "custom") {
      const [min, max] = f.amountRange
      if (order.totalPrice < min) return false
      if (max < MAX_AMOUNT_CAP && order.totalPrice > max) return false
    }

    return true
  })
}

function AmountWheelSwitcher({
  value,
  onChange,
}: {
  value: AmountPreset
  onChange: (preset: {
    id: Exclude<AmountPreset, "custom">
    label: string
    range: [number, number]
  }) => void
}) {
  const listRef = useRef<HTMLDivElement>(null)
  const itemHeight = 24
  const activeIndex = Math.max(
    0,
    AMOUNT_PRESETS.findIndex((item) => item.id === value)
  )
  const isProgrammaticScrollRef = useRef(false)
  const scrollTimeoutRef = useRef<number | null>(null)
  const wheelLockRef = useRef(0)

  useEffect(() => {
    const el = listRef.current
    if (!el) return
    const targetTop = activeIndex * itemHeight
    if (Math.abs(el.scrollTop - targetTop) > 2) {
      isProgrammaticScrollRef.current = true
      el.scrollTo({ top: targetTop, behavior: "smooth" })
      if (scrollTimeoutRef.current) window.clearTimeout(scrollTimeoutRef.current)
      scrollTimeoutRef.current = window.setTimeout(() => {
        isProgrammaticScrollRef.current = false
      }, 220)
    }
  }, [activeIndex])

  useEffect(() => {
    return () => {
      if (scrollTimeoutRef.current) window.clearTimeout(scrollTimeoutRef.current)
    }
  }, [])

  function selectByIndex(idx: number) {
    const clamped = Math.max(0, Math.min(AMOUNT_PRESETS.length - 1, idx))
    const preset = AMOUNT_PRESETS[clamped]
    const el = listRef.current
    if (el) {
      isProgrammaticScrollRef.current = true
      el.scrollTo({ top: clamped * itemHeight, behavior: "smooth" })
      if (scrollTimeoutRef.current) window.clearTimeout(scrollTimeoutRef.current)
      scrollTimeoutRef.current = window.setTimeout(() => {
        isProgrammaticScrollRef.current = false
      }, 220)
    }
    if (preset.id !== value) {
      onChange(preset)
    }
  }

  function handleScroll() {
    if (isProgrammaticScrollRef.current) return
    const el = listRef.current
    if (!el) return
    const idx = Math.max(
      0,
      Math.min(AMOUNT_PRESETS.length - 1, Math.round(el.scrollTop / itemHeight))
    )
    const preset = AMOUNT_PRESETS[idx]
    if (preset && preset.id !== value) {
      onChange(preset)
    }
  }

  function handleWheel(e: React.WheelEvent<HTMLDivElement>) {
    e.preventDefault()
    e.stopPropagation()
    const now = Date.now()
    if (now - wheelLockRef.current < 110) return
    if (Math.abs(e.deltaY) < 4) return
    wheelLockRef.current = now
    const step = e.deltaY > 0 ? 1 : -1
    selectByIndex(activeIndex + step)
  }

  return (
    <div
      onWheel={handleWheel}
      aria-label="滚轮金额切换器"
      className="relative h-[72px] w-[104px] shrink-0 overflow-hidden rounded-2xl border border-border bg-white shadow-xs select-none"
    >
      <div className="pointer-events-none absolute inset-x-1.5 top-1/2 h-6 -translate-y-1/2 rounded-lg bg-[#F5F5F5] ring-1 ring-black/5" />

      <div
        ref={listRef}
        onScroll={handleScroll}
        className="no-scrollbar relative z-10 h-full snap-y snap-mandatory overflow-y-auto"
      >
        <div className="h-6 shrink-0" />
        {AMOUNT_PRESETS.map((item, idx) => {
          const active = idx === activeIndex
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => selectByIndex(idx)}
              className={`flex h-6 w-full snap-center items-center justify-center px-2 text-xs tabular-nums transition-all ${
                active
                  ? "font-semibold text-foreground"
                  : "font-normal text-muted-foreground/65"
              }`}
            >
              {item.label}
            </button>
          )
        })}
        <div className="h-6 shrink-0" />
      </div>

      <div className="pointer-events-none absolute inset-x-0 top-0 z-20 h-5 bg-gradient-to-b from-white via-white/80 to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-5 bg-gradient-to-t from-white via-white/80 to-transparent" />
    </div>
  )
}

type Props = {
  tableCode: string
  diners: number
  orders: OrderRecord[]
  accounts: AccountProfile[]
  activeAccount: AccountProfile | null
  firebaseUser: FirebaseUser | null
  onRegisterPhone: (payload: { phone: string; nickname: string }) => void
  onSwitchAccount: (accountId: string) => void
  onRemoveAccount: (accountId: string) => void
  onGoogleSignIn: () => Promise<void>
  onLogout: () => Promise<void>
  onEditTable: () => void
  onPickDish: (dish: Dish) => void
  onGoOrder: () => void
}

export function MineView({
  tableCode,
  diners,
  orders,
  accounts,
  activeAccount,
  firebaseUser,
  onRegisterPhone,
  onSwitchAccount,
  onRemoveAccount,
  onGoogleSignIn,
  onLogout,
  onEditTable,
  onPickDish,
  onGoOrder,
}: Props) {
  const [filterOpen, setFilterOpen] = useState(false)
  const [dateDialogOpen, setDateDialogOpen] = useState(false)
  const [amountPopoverOpen, setAmountPopoverOpen] = useState(false)
  const [filters, setFilters] = useState<OrderFilterState>(DEFAULT_FILTER)
  const [draft, setDraft] = useState<OrderFilterState>(DEFAULT_FILTER)

  // Account management modals
  const [registerOpen, setRegisterOpen] = useState(false)
  const [switcherOpen, setSwitcherOpen] = useState(false)
  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false)
  const [googleBusy, setGoogleBusy] = useState(false)

  // Phone registration form state
  const [phoneInput, setPhoneInput] = useState("")
  const [nicknameInput, setNicknameInput] = useState("")
  const [codeInput, setCodeInput] = useState("")
  const [sentCode, setSentCode] = useState("")
  const [countdown, setCountdown] = useState(0)
  const [formError, setFormError] = useState("")

  useEffect(() => {
    if (countdown <= 0) return
    const timer = window.setTimeout(() => setCountdown((c) => c - 1), 1000)
    return () => window.clearTimeout(timer)
  }, [countdown])

  const totalStamps = STAMP_SLIDES.flat().reduce((sum, s) => sum + s.count, 0)
  const isLoggedIn = Boolean(activeAccount || firebaseUser)

  const hasActiveFilter =
    filters.dishQuery.trim() !== "" ||
    filters.datePreset !== "all" ||
    filters.amountPreset !== "all"

  const filteredOrders = useMemo(
    () => applyOrderFilters(orders, filters),
    [orders, filters]
  )
  const draftMatchedCount = useMemo(
    () => applyOrderFilters(orders, draft).length,
    [orders, draft]
  )

  function openFilterDrawer() {
    setDraft(filters)
    setFilterOpen(true)
  }

  function handleResetDraft() {
    setDraft(DEFAULT_FILTER)
  }

  function handleApplyFilter() {
    setFilters(draft)
    setFilterOpen(false)
  }

  function openRegisterDialog() {
    setPhoneInput("")
    setNicknameInput("")
    setCodeInput("")
    setSentCode("")
    setCountdown(0)
    setFormError("")
    setRegisterOpen(true)
  }

  function handleSendCode() {
    const cleaned = phoneInput.replace(/\D/g, "")
    if (!PHONE_REGEX.test(cleaned)) {
      setFormError("请输入有效的 11 位中国大陆手机号")
      return
    }
    setFormError("")
    const generated = String(Math.floor(100000 + Math.random() * 900000))
    setSentCode(generated)
    setCountdown(60)
    toast.info(`短信验证码：${generated}`, {
      description: `已发送至 ${maskPhone(cleaned)}，请在下方输入完成注册。`,
    })
  }

  function handleSubmitRegister(e: React.FormEvent) {
    e.preventDefault()
    const cleaned = phoneInput.replace(/\D/g, "")
    if (!PHONE_REGEX.test(cleaned)) {
      setFormError("请输入有效的 11 位手机号码")
      return
    }
    if (!sentCode) {
      setFormError("请先获取手机验证码")
      return
    }
    if (codeInput.trim() !== sentCode) {
      setFormError("验证码不正确，请检查后重试")
      return
    }

    const finalNickname =
      nicknameInput.trim().slice(0, 24) || `食客${cleaned.slice(-4)}`
    onRegisterPhone({ phone: cleaned, nickname: finalNickname })
    setRegisterOpen(false)
  }

  async function handleGoogleSyncClick() {
    setGoogleBusy(true)
    try {
      await onGoogleSignIn()
    } finally {
      setGoogleBusy(false)
    }
  }

  async function handleConfirmLogout() {
    await onLogout()
    setLogoutConfirmOpen(false)
  }

  const activeTags: string[] = []
  if (filters.dishQuery.trim()) activeTags.push(`菜品：${filters.dishQuery.trim()}`)
  if (filters.datePreset === "today") activeTags.push("今天")
  if (filters.datePreset === "7d") activeTags.push("近 7 天")
  if (filters.datePreset === "30d") activeTags.push("近 30 天")
  if (filters.datePreset === "custom" && filters.customDate) {
    activeTags.push(format(filters.customDate, "MM月dd日"))
  }
  if (filters.amountPreset === "under20") activeTags.push("¥20 以下")
  if (filters.amountPreset === "20to50") activeTags.push("¥20–50")
  if (filters.amountPreset === "over50") activeTags.push("¥50 以上")
  if (filters.amountPreset === "custom") {
    const [min, max] = filters.amountRange
    activeTags.push(max >= MAX_AMOUNT_CAP ? `¥${min}+` : `¥${min}–¥${max}`)
  }

  const draftAmountText =
    draft.amountPreset === "all"
      ? "不限"
      : draft.amountRange[1] >= MAX_AMOUNT_CAP
        ? `¥${draft.amountRange[0]}+`
        : `¥${draft.amountRange[0]} – ¥${draft.amountRange[1]}`

  const avatarText = activeAccount
    ? activeAccount.phone.slice(-2)
    : firebaseUser?.displayName?.slice(0, 1) || tableCode

  const displayTitle = activeAccount
    ? activeAccount.nickname
    : firebaseUser
      ? firebaseUser.displayName || "云同步食客"
      : "未登录 · 游客模式"

  const displayDesc = activeAccount
    ? `${maskPhone(activeAccount.phone)} · ${tableCode} 桌`
    : firebaseUser
      ? `${firebaseUser.email ?? "Google 账号"} · ${tableCode} 桌`
      : `登录后可保存手机号账号与历史订单 · ${tableCode} 桌`

  return (
    <div className="space-y-3.5">
      {/* 账号与桌台主卡片：支持手机号注册、切换账号、退出账号 */}
      <Card className="gap-3.5 rounded-[24px] border-0 py-4 shadow-[0_1px_2px_rgba(20,20,20,0.04)] ring-1 ring-border">
        <CardHeader className="items-center px-4">
          <div className="flex min-w-0 items-center gap-3">
            <Avatar size="lg" className="size-11 bg-primary">
              <AvatarFallback className="bg-primary font-heading text-sm font-bold text-[#A3B82E]">
                {avatarText}
              </AvatarFallback>
              <AvatarBadge
                className={
                  isLoggedIn
                    ? "bg-[#A3B82E] ring-card"
                    : "bg-muted-foreground/40 ring-card"
                }
              />
            </Avatar>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <CardTitle className="truncate text-[16px] font-semibold">
                  {displayTitle}
                </CardTitle>
                {firebaseUser && (
                  <Badge
                    variant="secondary"
                    className="h-5 shrink-0 gap-1 rounded-full bg-[#EEF3D4] px-2 text-[10px] font-semibold text-[#4E5C0A]"
                  >
                    <Cloud className="size-2.5" />
                    云同步
                  </Badge>
                )}
              </div>
              <CardDescription className="truncate text-xs tabular-nums">
                {displayDesc}
              </CardDescription>
            </div>
          </div>
          <CardAction>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onEditTable}
              className="h-8 rounded-full px-3 text-xs"
            >
              修改桌号
            </Button>
          </CardAction>
        </CardHeader>

        <CardContent className="space-y-3 px-4">
          <div className="flex items-center justify-between rounded-2xl bg-muted/60 px-2 py-2.5 text-center">
            <div className="flex-1">
              <p className="font-heading text-[17px] font-bold text-foreground tabular-nums">
                {orders.length}
              </p>
              <p className="mt-0.5 text-[11px] text-muted-foreground">今日订单</p>
            </div>
            <Separator orientation="vertical" className="h-7" />
            <div className="flex-1">
              <p className="font-heading text-[17px] font-bold text-[#5E6E10] tabular-nums">
                {totalStamps}
              </p>
              <p className="mt-0.5 text-[11px] text-muted-foreground">已集印章</p>
            </div>
            <Separator orientation="vertical" className="h-7" />
            <div className="flex-1">
              <p className="font-heading text-[17px] font-bold text-foreground tabular-nums">
                {accounts.length}
              </p>
              <p className="mt-0.5 text-[11px] text-muted-foreground">已存账号</p>
            </div>
          </div>
        </CardContent>

        <CardFooter className="grid grid-cols-3 gap-2 border-t border-border/70 bg-muted/25 px-4 py-3">
          {isLoggedIn ? (
            <>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setSwitcherOpen(true)}
                className="h-9 rounded-full px-2 text-xs"
              >
                <ArrowLeftRight className="size-3.5" />
                切换账号
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={openRegisterDialog}
                className="h-9 rounded-full px-2 text-xs"
              >
                <UserPlus className="size-3.5" />
                手机注册
              </Button>
              <Button
                type="button"
                variant="destructive"
                size="sm"
                onClick={() => setLogoutConfirmOpen(true)}
                className="h-9 rounded-full px-2 text-xs"
              >
                <LogOut className="size-3.5" />
                退出账号
              </Button>
            </>
          ) : (
            <>
              <Button
                type="button"
                size="sm"
                onClick={openRegisterDialog}
                className="col-span-2 h-9 rounded-full text-xs font-semibold"
              >
                <Phone className="size-3.5" />
                手机号注册 / 登录
              </Button>
              {accounts.length > 0 ? (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setSwitcherOpen(true)}
                  className="h-9 rounded-full px-2 text-xs"
                >
                  <ArrowLeftRight className="size-3.5" />
                  切换账号
                </Button>
              ) : (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={googleBusy}
                  onClick={handleGoogleSyncClick}
                  className="h-9 rounded-full px-2 text-xs"
                >
                  <Cloud className="size-3.5" />
                  云登录
                </Button>
              )}
            </>
          )}
        </CardFooter>
      </Card>

      {/* 我的订单 */}
      <Card className="gap-3 rounded-[24px] border-0 py-4 shadow-[0_1px_2px_rgba(20,20,20,0.04)] ring-1 ring-border">
        <CardHeader className="px-4">
          <div className="flex items-center gap-2">
            <Receipt className="size-4 text-foreground" />
            <CardTitle className="text-[16px] font-semibold">我的订单</CardTitle>
          </div>
          <CardDescription className="text-xs">
            {hasActiveFilter
              ? `已筛选出 ${filteredOrders.length} 笔订单`
              : "点击右上角按菜品、日期或金额筛选"}
          </CardDescription>
          <CardAction>
            <Button
              type="button"
              variant={hasActiveFilter ? "default" : "outline"}
              size="icon-sm"
              onClick={openFilterDrawer}
              aria-expanded={filterOpen}
              aria-label="筛选订单（日期、金额与菜品）"
              className="relative size-8 rounded-full"
            >
              <SlidersHorizontal className="size-3.5" />
              {hasActiveFilter && (
                <span className="absolute -right-0.5 -top-0.5 size-2 rounded-full bg-[#A3B82E] ring-2 ring-card" />
              )}
            </Button>
          </CardAction>
        </CardHeader>

        <CardContent className="space-y-3 px-4">
          {hasActiveFilter && activeTags.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              {activeTags.map((tag) => (
                <Badge
                  key={tag}
                  variant="secondary"
                  className="rounded-full bg-[#EEF3D4] px-2.5 text-[11px] font-medium text-[#425008]"
                >
                  {tag}
                </Badge>
              ))}
              <Button
                type="button"
                variant="ghost"
                size="xs"
                onClick={() => setFilters(DEFAULT_FILTER)}
                className="ml-auto h-6 rounded-full px-2 text-[11px] text-muted-foreground"
              >
                清空
              </Button>
            </div>
          )}

          {filteredOrders.length === 0 ? (
            <div className="flex flex-col items-center gap-2 rounded-2xl border border-dashed border-border bg-muted/30 px-4 py-6 text-center">
              <p className="text-sm font-medium text-foreground">
                {hasActiveFilter ? "没有符合筛选条件的订单" : "暂无进行中的订单"}
              </p>
              <p className="text-xs text-muted-foreground">
                {hasActiveFilter
                  ? "调整日期、金额区间或菜品关键词试试"
                  : "去「点餐」挑几道招牌菜，现点现做"}
              </p>
              {hasActiveFilter ? (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setFilters(DEFAULT_FILTER)}
                  className="mt-1 h-8 rounded-full px-4 text-xs"
                >
                  重置筛选
                </Button>
              ) : (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={onGoOrder}
                  className="mt-1 h-8 rounded-full px-4 text-xs"
                >
                  去点餐
                </Button>
              )}
            </div>
          ) : (
            <div className="space-y-2.5">
              {filteredOrders.map((order) => (
                <Card
                  key={order.id}
                  size="sm"
                  className="gap-2 rounded-2xl border-0 bg-muted/40 py-3 ring-1 ring-border/70"
                >
                  <CardHeader className="px-3">
                    <div className="flex items-center gap-2">
                      <CardTitle className="text-sm font-bold tabular-nums">
                        取餐号 {order.pickupCode}
                      </CardTitle>
                      <span className="text-[11px] text-muted-foreground tabular-nums">
                        {order.dateStr ? `${order.dateStr} ` : ""}
                        {order.timeLabel}
                      </span>
                    </div>
                    <CardAction>
                      {order.status === "preparing" ? (
                        <Badge className="gap-1 border-0 bg-[#EEF3D4] text-[#5E6E10]">
                          <Clock className="size-3" />
                          制作中
                        </Badge>
                      ) : (
                        <Badge variant="secondary" className="gap-1">
                          <CheckCircle2 className="size-3" />
                          已完成
                        </Badge>
                      )}
                    </CardAction>
                  </CardHeader>

                  <CardContent className="space-y-1.5 px-3 text-xs text-muted-foreground">
                    {order.items.map((item, idx) => (
                      <div key={idx} className="flex items-center justify-between gap-2">
                        <span className="truncate">
                          {item.dishName} × {item.qty}
                          {item.note ? `（${item.note}）` : ""}
                        </span>
                        <span className="shrink-0 font-medium text-foreground tabular-nums">
                          ¥{item.subtotal}
                        </span>
                      </div>
                    ))}
                    <Separator className="my-2" />
                    <div className="flex items-center justify-between">
                      <span>桌号 {order.tableCode} · 现点现做</span>
                      <span className="font-heading text-sm font-bold text-destructive tabular-nums">
                        实付 ¥{order.totalPrice}
                      </span>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* 我的集章卡 */}
      <StampsCard onPickDish={onPickDish} />

      {/* 餐车服务信息 */}
      <Card className="gap-0 rounded-[24px] border-0 py-2 shadow-[0_1px_2px_rgba(20,20,20,0.04)] ring-1 ring-border">
        <CardContent className="px-2">
          <ItemGroup className="gap-0">
            <Item size="sm" className="px-2.5 py-2.5">
              <ItemMedia variant="icon" className="text-foreground">
                <MapPin className="size-4" />
              </ItemMedia>
              <ItemContent>
                <ItemTitle className="text-[13px] font-normal text-muted-foreground">
                  当前停靠站点
                </ItemTitle>
              </ItemContent>
              <ItemActions>
                <span className="text-[13px] font-medium text-foreground">
                  科技园地铁站 B 口
                </span>
              </ItemActions>
            </Item>
            <ItemSeparator className="my-0" />
            <Item size="sm" className="px-2.5 py-2.5">
              <ItemMedia variant="icon" className="text-foreground">
                <Users className="size-4" />
              </ItemMedia>
              <ItemContent>
                <ItemTitle className="text-[13px] font-normal text-muted-foreground">
                  当前桌位设置
                </ItemTitle>
              </ItemContent>
              <ItemActions>
                <Button
                  type="button"
                  variant="link"
                  size="sm"
                  onClick={onEditTable}
                  className="h-auto p-0 text-[13px] font-medium text-[#5E6E10]"
                >
                  {tableCode} · {diners} 人
                </Button>
              </ItemActions>
            </Item>
          </ItemGroup>
        </CardContent>
      </Card>

      {/* 手机号注册弹窗 */}
      <Dialog open={registerOpen} onOpenChange={setRegisterOpen}>
        <DialogContent className="max-w-[356px] rounded-[24px]">
          <DialogHeader>
            <DialogTitle className="font-heading text-[17px] font-semibold">
              手机号注册 / 登录
            </DialogTitle>
            <DialogDescription className="text-xs">
              输入手机号并验证即可创建或切换到该餐车账号
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmitRegister} className="space-y-3.5">
            <div className="space-y-1.5">
              <Label htmlFor="reg-phone" className="text-xs font-medium">
                手机号码
              </Label>
              <div className="relative flex items-center">
                <span className="pointer-events-none absolute left-3 text-xs font-medium text-muted-foreground tabular-nums">
                  +86
                </span>
                <Input
                  id="reg-phone"
                  type="tel"
                  inputMode="numeric"
                  maxLength={11}
                  placeholder="请输入 11 位手机号"
                  value={phoneInput}
                  onChange={(e) => {
                    setPhoneInput(e.target.value.replace(/\D/g, ""))
                    setFormError("")
                  }}
                  className="h-9 pl-11 text-[13px] tabular-nums"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="reg-code" className="text-xs font-medium">
                短信验证码
              </Label>
              <div className="flex items-center gap-2">
                <Input
                  id="reg-code"
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  placeholder="6 位验证码"
                  value={codeInput}
                  onChange={(e) => {
                    setCodeInput(e.target.value.replace(/\D/g, ""))
                    setFormError("")
                  }}
                  className="h-9 flex-1 text-[13px] tabular-nums"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={countdown > 0}
                  onClick={handleSendCode}
                  className="h-9 shrink-0 rounded-lg px-3 text-xs tabular-nums"
                >
                  {countdown > 0 ? `${countdown}s` : "获取验证码"}
                </Button>
              </div>
              {sentCode && (
                <p className="text-[11px] text-[#5E6E10] tabular-nums">
                  当前演示验证码：{sentCode}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="reg-nickname" className="text-xs font-medium">
                账号昵称（选填）
              </Label>
              <Input
                id="reg-nickname"
                type="text"
                maxLength={24}
                placeholder="如：小李同学"
                value={nicknameInput}
                onChange={(e) => setNicknameInput(e.target.value)}
                className="h-9 text-[13px]"
              />
            </div>

            {formError && (
              <p className="text-xs font-medium text-destructive">{formError}</p>
            )}

            <DialogFooter className="pt-1">
              <Button type="submit" className="h-10 w-full rounded-full font-semibold">
                注册并登录
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* 切换账号底部抽屉 */}
      <Drawer open={switcherOpen} onOpenChange={setSwitcherOpen}>
        <DrawerContent className="mx-auto max-w-[430px] rounded-t-[28px] border-0 bg-card p-0">
          <DrawerHeader className="px-5 pb-2 pt-2 text-left">
            <DrawerTitle className="font-heading text-[18px] font-semibold tracking-tight">
              切换账号
            </DrawerTitle>
            <DrawerDescription className="text-xs">
              选择已注册的手机号账号，或绑定 Google 云端同步
            </DrawerDescription>
          </DrawerHeader>

          <Separator />

          <div className="max-h-[54vh] space-y-3 overflow-y-auto px-5 py-4">
            {accounts.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-border bg-muted/30 px-4 py-6 text-center">
                <p className="text-sm font-medium text-foreground">暂无已注册手机号账号</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  注册一个手机号即可随时多账号切换
                </p>
              </div>
            ) : (
              <ItemGroup className="gap-2">
                {accounts.map((acc) => {
                  const isCurrent = activeAccount?.id === acc.id
                  return (
                    <Item
                      key={acc.id}
                      variant={isCurrent ? "outline" : "muted"}
                      size="sm"
                      className={`cursor-pointer rounded-2xl px-3 py-2.5 ${
                        isCurrent ? "border-primary bg-[#EEF3D4]/35" : ""
                      }`}
                      onClick={() => {
                        onSwitchAccount(acc.id)
                        setSwitcherOpen(false)
                      }}
                    >
                      <ItemMedia>
                        <Avatar size="default" className="bg-primary">
                          <AvatarFallback className="bg-primary text-xs font-bold text-[#A3B82E]">
                            {acc.phone.slice(-2)}
                          </AvatarFallback>
                        </Avatar>
                      </ItemMedia>
                      <ItemContent className="min-w-0 gap-0.5">
                        <ItemTitle className="text-sm font-semibold">
                          <span className="truncate">{acc.nickname}</span>
                          {isCurrent && (
                            <Badge className="h-4 border-0 bg-[#A3B82E] px-1.5 text-[10px] text-[#111404]">
                              当前使用
                            </Badge>
                          )}
                        </ItemTitle>
                        <ItemDescription className="text-xs tabular-nums">
                          {maskPhone(acc.phone)} · {acc.tableCode} 桌 · {acc.diners} 人
                        </ItemDescription>
                      </ItemContent>
                      <ItemActions className="shrink-0">
                        {isCurrent ? (
                          <span className="flex size-6 items-center justify-center rounded-full bg-primary text-primary-foreground">
                            <Check className="size-3.5" />
                          </span>
                        ) : (
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon-xs"
                            aria-label={`移除账号 ${acc.nickname}`}
                            onClick={(e) => {
                              e.stopPropagation()
                              onRemoveAccount(acc.id)
                            }}
                            className="rounded-full text-muted-foreground hover:text-destructive"
                          >
                            <Trash2 className="size-3.5" />
                          </Button>
                        )}
                      </ItemActions>
                    </Item>
                  )
                })}
              </ItemGroup>
            )}

            <Separator />

            <div className="flex items-center justify-between rounded-2xl bg-muted/40 px-3.5 py-2.5">
              <div className="min-w-0">
                <p className="text-xs font-semibold text-foreground">
                  {firebaseUser ? "已开启云端账号同步" : "开启云端账号同步"}
                </p>
                <p className="truncate text-[11px] text-muted-foreground">
                  {firebaseUser
                    ? firebaseUser.email || firebaseUser.displayName
                    : "使用 Google 登录同步手机号与订单"}
                </p>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={googleBusy}
                onClick={handleGoogleSyncClick}
                className="h-8 shrink-0 rounded-full px-3 text-xs"
              >
                <Cloud className="size-3.5" />
                {firebaseUser ? "切换 Google" : "登录同步"}
              </Button>
            </div>
          </div>

          <DrawerFooter className="border-t border-border px-5 pb-6 pt-3">
            <Button
              type="button"
              className="h-10 w-full rounded-full text-sm font-semibold"
              onClick={() => {
                setSwitcherOpen(false)
                openRegisterDialog()
              }}
            >
              <UserPlus className="size-4" />
              注册新手机号账号
            </Button>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>

      {/* 退出账号确认弹窗 */}
      <Dialog open={logoutConfirmOpen} onOpenChange={setLogoutConfirmOpen}>
        <DialogContent className="max-w-[330px] rounded-[24px]">
          <DialogHeader>
            <DialogTitle className="font-heading text-[17px] font-semibold">
              确认退出当前账号？
            </DialogTitle>
            <DialogDescription className="text-xs">
              退出后将切换为游客模式，已保存的手机号账号仍可通过「切换账号」随时登录。
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="grid grid-cols-2 gap-2 sm:grid-cols-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setLogoutConfirmOpen(false)}
              className="h-9 rounded-full"
            >
              取消
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={handleConfirmLogout}
              className="h-9 rounded-full"
            >
              确认退出
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 底部向上弹出 Shadcn 筛选抽屉 */}
      <Drawer
        open={filterOpen}
        onOpenChange={setFilterOpen}
        dismissible={!dateDialogOpen}
      >
        <DrawerContent
          onPointerDownOutside={(e) => {
            if (dateDialogOpen) e.preventDefault()
          }}
          onInteractOutside={(e) => {
            if (dateDialogOpen) e.preventDefault()
          }}
          className="mx-auto max-w-[430px] rounded-t-[28px] border-0 bg-card p-0"
        >
          <DrawerHeader className="px-5 pb-2 pt-2 text-left">
            <DrawerTitle className="font-heading text-[18px] font-semibold tracking-tight">
              订单筛选
            </DrawerTitle>
            <DrawerDescription className="text-xs">
              组合菜品搜索、日期与金额范围精准查找订单
            </DrawerDescription>
          </DrawerHeader>

          <Separator />

          <div className="max-h-[60vh] space-y-5 overflow-y-auto px-5 py-4">
            {/* 1. 菜品搜索 */}
            <div className="space-y-2.5">
              <Label htmlFor="order-dish-search" className="text-[13px] font-semibold">
                菜品搜索
              </Label>
              <div className="relative flex items-center">
                <Search className="pointer-events-none absolute left-3 size-4 text-muted-foreground" />
                <Input
                  id="order-dish-search"
                  type="text"
                  value={draft.dishQuery}
                  onChange={(e) =>
                    setDraft((prev) => ({ ...prev, dishQuery: e.target.value }))
                  }
                  placeholder="输入菜品关键词，如：拌川、拉面、小笼包"
                  className="h-9 rounded-lg bg-muted/40 pl-9 pr-9 text-[13px]"
                />
                {draft.dishQuery && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-xs"
                    onClick={() => setDraft((prev) => ({ ...prev, dishQuery: "" }))}
                    aria-label="清空搜索词"
                    className="absolute right-1.5 rounded-full text-muted-foreground"
                  >
                    <X className="size-3.5" />
                  </Button>
                )}
              </div>

              <ToggleGroup
                type="single"
                variant="outline"
                size="sm"
                spacing={2}
                value={
                  QUICK_DISH_TAGS.includes(draft.dishQuery.trim())
                    ? draft.dishQuery.trim()
                    : ""
                }
                onValueChange={(val) =>
                  setDraft((prev) => ({ ...prev, dishQuery: val }))
                }
                className="flex-wrap"
              >
                {QUICK_DISH_TAGS.map((tag) => (
                  <ToggleGroupItem
                    key={tag}
                    value={tag}
                    className="h-7 rounded-full px-3 text-xs data-[state=on]:border-primary data-[state=on]:bg-primary data-[state=on]:text-primary-foreground"
                  >
                    {tag}
                  </ToggleGroupItem>
                ))}
              </ToggleGroup>
            </div>

            <Separator />

            {/* 2 & 3. 下单日期与订单金额：精简为单个图标按钮 */}
            <div className="grid grid-cols-2 gap-3">
              <div className="flex items-center justify-between rounded-xl border border-border bg-muted/30 px-3 py-2.5">
                <div className="min-w-0">
                  <Label className="text-xs font-semibold">下单日期</Label>
                  <p className="mt-0.5 truncate text-[11px] text-muted-foreground tabular-nums">
                    {draft.customDate
                      ? format(draft.customDate, "MM月dd日", { locale: zhCN })
                      : "不限"}
                  </p>
                </div>
                <Button
                  type="button"
                  variant={draft.customDate ? "default" : "outline"}
                  size="icon-sm"
                  onClick={() => setDateDialogOpen(true)}
                  aria-label="选择下单日期"
                  className="size-9 shrink-0 rounded-lg"
                >
                  <CalendarIcon className="size-4" />
                </Button>
              </div>

              <div className="flex items-center justify-between rounded-xl border border-border bg-muted/30 px-3 py-2.5">
                <div className="min-w-0">
                  <Label className="text-xs font-semibold">订单金额</Label>
                  <p className="mt-0.5 truncate text-[11px] text-muted-foreground tabular-nums">
                    {draftAmountText}
                  </p>
                </div>
                <Popover open={amountPopoverOpen} onOpenChange={setAmountPopoverOpen}>
                  <PopoverTrigger asChild>
                    <Button
                      type="button"
                      variant={draft.amountPreset !== "all" ? "default" : "outline"}
                      size="icon-sm"
                      aria-label="选择订单金额"
                      className="size-9 shrink-0 rounded-lg"
                    >
                      <JapaneseYen className="size-4" />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent
                    align="end"
                    className="w-auto rounded-2xl border-border bg-white p-2 shadow-lg"
                  >
                    <AmountWheelSwitcher
                      value={draft.amountPreset}
                      onChange={(preset) =>
                        setDraft((prev) => ({
                          ...prev,
                          amountPreset: preset.id,
                          amountRange: preset.range,
                        }))
                      }
                    />
                  </PopoverContent>
                </Popover>
              </div>
            </div>
          </div>

          <DrawerFooter className="border-t border-border px-5 pb-6 pt-3">
            <div className="grid grid-cols-2 gap-2.5">
              <Button
                type="button"
                variant="outline"
                onClick={handleResetDraft}
                className="h-10 rounded-full text-sm"
              >
                重置
              </Button>
              <Button
                type="button"
                onClick={handleApplyFilter}
                className="h-10 rounded-full text-sm font-semibold"
              >
                确认筛选（{draftMatchedCount} 笔）
              </Button>
            </div>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>

      {/* 居中白底日历气泡卡片 + 右上角滚轮金额切换器 */}
      <Dialog open={dateDialogOpen} onOpenChange={setDateDialogOpen}>
        <DialogContent
          showCloseButton={false}
          className="z-[60] max-w-[356px] gap-3 rounded-[28px] border-0 bg-white p-4 text-foreground shadow-[0_20px_50px_rgba(0,0,0,0.16)] ring-1 ring-black/5"
        >
          <DialogHeader className="flex-row items-center justify-between gap-3 border-b border-border/70 pb-3 text-left">
            <div className="min-w-0">
              <DialogTitle className="font-heading text-[16px] font-semibold text-foreground">
                选择下单日期
              </DialogTitle>
              <DialogDescription className="mt-1 truncate text-xs text-muted-foreground tabular-nums">
                {draft.customDate
                  ? format(draft.customDate, "yyyy年MM月dd日", { locale: zhCN })
                  : "全部日期"}{" "}
                · {draftAmountText}
              </DialogDescription>
            </div>
            <AmountWheelSwitcher
              value={draft.amountPreset}
              onChange={(preset) =>
                setDraft((prev) => ({
                  ...prev,
                  amountPreset: preset.id,
                  amountRange: preset.range,
                }))
              }
            />
          </DialogHeader>

          <Calendar
            mode="single"
            locale={zhCN}
            selected={draft.customDate}
            onSelect={(date) =>
              setDraft((prev) => ({
                ...prev,
                customDate: date,
                datePreset: date ? "custom" : "all",
              }))
            }
            className="mx-auto bg-white p-1"
          />

          <div className="grid grid-cols-2 gap-2.5 border-t border-border/70 pt-3">
            <Button
              type="button"
              variant="outline"
              onClick={() =>
                setDraft((prev) => ({
                  ...prev,
                  customDate: undefined,
                  datePreset: "all",
                }))
              }
              className="h-9 rounded-full bg-white text-xs"
            >
              不限日期
            </Button>
            <Button
              type="button"
              onClick={() => setDateDialogOpen(false)}
              className="h-9 rounded-full text-xs font-semibold"
            >
              确定
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
