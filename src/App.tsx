import { useEffect, useMemo, useState } from "react"
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User as FirebaseUser,
} from "firebase/auth"
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from "firebase/firestore"
import { ChevronRight, Minus, Plus, ShoppingBag } from "lucide-react"
import { toast } from "sonner"

import { BottomNav, type NavTab } from "@/components/BottomNav"
import { CartDrawer, type CartLine } from "@/components/CartDrawer"
import { DishDrawer } from "@/components/DishDrawer"
import { Header } from "@/components/Header"
import { HomeView } from "@/components/HomeView"
import { MineView, type AccountProfile, type OrderRecord } from "@/components/MineView"
import { OrderView, type MenuCategory } from "@/components/OrderView"
import { Button } from "@/components/ui/button"
import { ButtonGroup, ButtonGroupText } from "@/components/ui/button-group"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { Toaster } from "@/components/ui/sonner"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { DISHES, type Dish } from "@/data"
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
} from "@/firebase"

const TABLE_CODES = ["A1", "A2", "A3", "B1", "B2", "B3"]
const LS_ACCOUNTS = "ft_accounts_v1"
const LS_ACTIVE_ACCOUNT = "ft_active_account_id_v1"
const LS_ORDERS = "ft_orders_v1"

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState<NavTab>("home")
  const [orderCategory, setOrderCategory] = useState<MenuCategory>("all")
  const [activeDish, setActiveDish] = useState<Dish | null>(null)
  const [dishQty, setDishQty] = useState(1)
  const [cart, setCart] = useState<Record<string, number>>({})
  const [cartMeta, setCartMeta] = useState<Record<string, { extraPrice: number; note: string }>>({})
  const [cartOpen, setCartOpen] = useState(false)
  const [tableCode, setTableCode] = useState("A1")
  const [diners, setDiners] = useState(2)
  const [tableDialogOpen, setTableDialogOpen] = useState(false)

  const [accounts, setAccounts] = useState<AccountProfile[]>(() =>
    readStorage<AccountProfile[]>(LS_ACCOUNTS, [])
  )
  const [activeAccountId, setActiveAccountId] = useState<string | null>(() =>
    readStorage<string | null>(LS_ACTIVE_ACCOUNT, null)
  )
  const [orders, setOrders] = useState<OrderRecord[]>(() =>
    readStorage<OrderRecord[]>(LS_ORDERS, [])
  )
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null)
  const [authReady, setAuthReady] = useState(false)

  const activeAccount = useMemo(
    () => accounts.find((a) => a.id === activeAccountId) ?? null,
    [accounts, activeAccountId]
  )

  useEffect(() => {
    localStorage.setItem(LS_ACCOUNTS, JSON.stringify(accounts))
  }, [accounts])

  useEffect(() => {
    localStorage.setItem(LS_ACTIVE_ACCOUNT, JSON.stringify(activeAccountId))
  }, [activeAccountId])

  useEffect(() => {
    localStorage.setItem(LS_ORDERS, JSON.stringify(orders))
  }, [orders])

  useEffect(() => {
    if (activeAccount) {
      setTableCode(activeAccount.tableCode)
      setDiners(activeAccount.diners)
    }
  }, [activeAccount])

  // Firebase Auth listener + initial cloud sync
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user)
      setAuthReady(true)

      if (!user || !user.emailVerified) return

      const uid = user.uid
      const userPath = `users/${uid}`
      try {
        const userRef = doc(db, "users", uid)
        const userSnap = await getDoc(userRef)
        if (!userSnap.exists()) {
          await setDoc(userRef, {
            uid,
            displayName: (user.displayName || "餐车食客").slice(0, 64),
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          })
        }

        const accPath = `users/${uid}/accounts`
        const accSnap = await getDocs(
          query(collection(db, accPath), where("ownerId", "==", uid), limit(50))
        )
        const cloudAccounts: AccountProfile[] = accSnap.docs.map((d) => {
          const data = d.data()
          return {
            id: String(data.id),
            phone: String(data.phone),
            nickname: String(data.nickname),
            tableCode: String(data.tableCode || "A1"),
            diners: Number(data.diners || 2),
          }
        })

        setAccounts((prev) => {
          const byId = new Map(prev.map((a) => [a.id, a]))
          for (const ca of cloudAccounts) byId.set(ca.id, ca)
          return Array.from(byId.values())
        })

        const cloudActiveId = userSnap.exists()
          ? (userSnap.data().activeAccountId as string | undefined)
          : undefined
        if (cloudActiveId) {
          setActiveAccountId((prev) => prev ?? cloudActiveId)
        }

        const ordPath = `users/${uid}/orders`
        const ordSnap = await getDocs(
          query(collection(db, ordPath), where("ownerId", "==", uid), limit(50))
        )
        const cloudOrders: OrderRecord[] = ordSnap.docs.map((d) => {
          const data = d.data()
          return {
            id: String(data.id),
            accountId: data.accountId ? String(data.accountId) : undefined,
            pickupCode: String(data.pickupCode),
            tableCode: String(data.tableCode),
            dateStr: String(data.dateStr),
            timeLabel: String(data.timeLabel),
            status: data.status === "completed" ? "completed" : "preparing",
            items: Array.isArray(data.items) ? data.items : [],
            totalPrice: Number(data.totalPrice || 0),
          }
        })

        if (cloudOrders.length > 0) {
          setOrders((prev) => {
            const byId = new Map(prev.map((o) => [o.id, o]))
            for (const co of cloudOrders) byId.set(co.id, co)
            return Array.from(byId.values()).sort((a, b) => b.id.localeCompare(a.id))
          })
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.GET, userPath)
      }
    })
    return unsubscribe
  }, [])

  const visibleOrders = useMemo(() => {
    if (!activeAccountId) return orders
    return orders.filter((o) => !o.accountId || o.accountId === activeAccountId)
  }, [orders, activeAccountId])

  const lines = useMemo<CartLine[]>(
    () =>
      DISHES.filter((dish) => (cart[dish.id] ?? 0) > 0).map((dish) => ({
        dish,
        qty: cart[dish.id],
        extraPrice: cartMeta[dish.id]?.extraPrice ?? 0,
        note: cartMeta[dish.id]?.note,
      })),
    [cart, cartMeta]
  )
  const totalQty = useMemo(() => lines.reduce((sum, line) => sum + line.qty, 0), [lines])
  const totalPrice = useMemo(
    () =>
      lines.reduce(
        (sum, line) => sum + line.qty * (line.dish.price + (line.extraPrice ?? 0)),
        0
      ),
    [lines]
  )

  function openDish(dish: Dish) {
    setActiveDish(dish)
    setDishQty(1)
  }

  function addDish(custom?: { extraPrice: number; note: string }) {
    if (!activeDish) return
    const extra = custom?.extraPrice ?? 0
    const nextQty = (cart[activeDish.id] ?? 0) + dishQty
    setCart({ ...cart, [activeDish.id]: nextQty })
    if (custom) {
      setCartMeta({ ...cartMeta, [activeDish.id]: custom })
    }
    const prevUnitExtra = cartMeta[activeDish.id]?.extraPrice ?? 0
    const prevSubtotal =
      totalPrice - (cart[activeDish.id] ?? 0) * (activeDish.price + prevUnitExtra)
    const nextSubtotal = prevSubtotal + nextQty * (activeDish.price + extra)
    toast.success(`已加入 ${activeDish.name} × ${dishQty}`, {
      description: `${custom?.note ? `${custom.note} · ` : ""}合计 ¥${nextSubtotal}，可继续点餐或去结算。`,
    })
    setActiveDish(null)
  }

  function changeQty(id: string, qty: number) {
    const next = { ...cart }
    if (qty <= 0) {
      delete next[id]
      const nextMeta = { ...cartMeta }
      delete nextMeta[id]
      setCartMeta(nextMeta)
    } else {
      next[id] = Math.min(9, qty)
    }
    setCart(next)
  }

  async function ensureUserDoc(uid: string, displayName: string) {
    const userRef = doc(db, "users", uid)
    const snap = await getDoc(userRef)
    if (!snap.exists()) {
      await setDoc(userRef, {
        uid,
        displayName: displayName.slice(0, 64) || "餐车食客",
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      })
    }
  }

  async function registerPhoneAccount(payload: { phone: string; nickname: string }) {
    const existing = accounts.find((a) => a.phone === payload.phone)
    if (existing) {
      setActiveAccountId(existing.id)
      setTableCode(existing.tableCode)
      setDiners(existing.diners)
      toast.success(`已切换登录至 ${existing.nickname}`)
      if (authReady && firebaseUser && firebaseUser.emailVerified) {
        const path = `users/${firebaseUser.uid}`
        try {
          await ensureUserDoc(firebaseUser.uid, firebaseUser.displayName || "餐车食客")
          await updateDoc(doc(db, "users", firebaseUser.uid), {
            activeAccountId: existing.id,
            updatedAt: serverTimestamp(),
          })
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, path)
        }
      }
      return
    }

    const newAcc: AccountProfile = {
      id: `acc_${payload.phone}`,
      phone: payload.phone,
      nickname: payload.nickname,
      tableCode,
      diners,
    }
    setAccounts((prev) => [newAcc, ...prev])
    setActiveAccountId(newAcc.id)
    toast.success(`注册成功，欢迎 ${newAcc.nickname}`)

    if (authReady && firebaseUser && firebaseUser.emailVerified) {
      const uid = firebaseUser.uid
      const accPath = `users/${uid}/accounts/${newAcc.id}`
      try {
        await ensureUserDoc(uid, firebaseUser.displayName || newAcc.nickname)
        await setDoc(doc(db, "users", uid, "accounts", newAcc.id), {
          id: newAcc.id,
          ownerId: uid,
          phone: newAcc.phone,
          nickname: newAcc.nickname,
          tableCode: newAcc.tableCode,
          diners: newAcc.diners,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        })
        await updateDoc(doc(db, "users", uid), {
          activeAccountId: newAcc.id,
          updatedAt: serverTimestamp(),
        })
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, accPath)
      }
    }
  }

  async function switchAccount(accountId: string) {
    const target = accounts.find((a) => a.id === accountId)
    if (!target) return
    setActiveAccountId(target.id)
    setTableCode(target.tableCode)
    setDiners(target.diners)
    toast.success(`已切换账号：${target.nickname}`)

    if (authReady && firebaseUser && firebaseUser.emailVerified) {
      const uid = firebaseUser.uid
      const path = `users/${uid}`
      try {
        await ensureUserDoc(uid, firebaseUser.displayName || target.nickname)
        await updateDoc(doc(db, "users", uid), {
          activeAccountId: target.id,
          updatedAt: serverTimestamp(),
        })
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, path)
      }
    }
  }

  async function removeAccount(accountId: string) {
    setAccounts((prev) => prev.filter((a) => a.id !== accountId))
    if (activeAccountId === accountId) {
      setActiveAccountId(null)
    }
    toast.info("已移除该本地账号记录")

    if (authReady && firebaseUser && firebaseUser.emailVerified) {
      const path = `users/${firebaseUser.uid}/accounts/${accountId}`
      try {
        await deleteDoc(doc(db, "users", firebaseUser.uid, "accounts", accountId))
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, path)
      }
    }
  }

  async function handleGoogleSignIn() {
    try {
      const cred = await signInWithPopup(auth, googleProvider)
      toast.success(`已开启云同步：${cred.user.displayName || cred.user.email}`)
    } catch (err) {
      const msg = err instanceof Error ? err.message : ""
      if (!msg.includes("popup-closed-by-user")) {
        toast.error("Google 登录暂未完成，请重试")
      }
    }
  }

  async function handleLogout() {
    setActiveAccountId(null)
    if (firebaseUser) {
      await signOut(auth)
    }
    toast.success("已退出当前账号")
  }

  async function saveTablePreference(nextTable: string, nextDiners: number) {
    setTableCode(nextTable)
    setDiners(nextDiners)
    if (activeAccount) {
      setAccounts((prev) =>
        prev.map((a) =>
          a.id === activeAccount.id
            ? { ...a, tableCode: nextTable, diners: nextDiners }
            : a
        )
      )
      if (authReady && firebaseUser && firebaseUser.emailVerified) {
        const uid = firebaseUser.uid
        const accPath = `users/${uid}/accounts/${activeAccount.id}`
        try {
          await updateDoc(doc(db, "users", uid, "accounts", activeAccount.id), {
            tableCode: nextTable,
            diners: nextDiners,
            updatedAt: serverTimestamp(),
          })
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, accPath)
        }
      }
    }
  }

  async function checkout() {
    if (lines.length === 0) return
    const now = new Date()
    const y = now.getFullYear()
    const m = String(now.getMonth() + 1).padStart(2, "0")
    const d = String(now.getDate()).padStart(2, "0")
    const hh = String(now.getHours()).padStart(2, "0")
    const mm = String(now.getMinutes()).padStart(2, "0")
    const orderId = `ord_${Date.now()}`
    const accountId = activeAccountId ?? "guest"

    const newOrder: OrderRecord = {
      id: orderId,
      accountId,
      pickupCode: tableCode,
      tableCode,
      dateStr: `${y}-${m}-${d}`,
      timeLabel: `${hh}:${mm}`,
      status: "preparing",
      items: lines.map((line) => ({
        dishName: line.dish.name,
        qty: line.qty,
        note: line.note,
        subtotal: line.qty * (line.dish.price + (line.extraPrice ?? 0)),
      })),
      totalPrice,
    }
    setOrders((prev) => [newOrder, ...prev])
    setCartOpen(false)
    setCart({})
    setCartMeta({})
    toast.success(`下单成功，取餐号 ${tableCode}`, {
      description: `预计 12 分钟后出餐，请到取餐口凭 ${tableCode} 取餐。`,
    })

    if (authReady && firebaseUser && firebaseUser.emailVerified) {
      const uid = firebaseUser.uid
      const orderPath = `users/${uid}/orders/${orderId}`
      try {
        await ensureUserDoc(uid, firebaseUser.displayName || "餐车食客")
        await setDoc(doc(db, "users", uid, "orders", orderId), {
          id: orderId,
          ownerId: uid,
          accountId,
          pickupCode: newOrder.pickupCode,
          tableCode: newOrder.tableCode,
          dateStr: newOrder.dateStr,
          timeLabel: newOrder.timeLabel,
          status: newOrder.status,
          items: newOrder.items,
          totalPrice: newOrder.totalPrice,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        })
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, orderPath)
      }
    }
  }

  const activeOrdersCount = visibleOrders.filter((o) => o.status === "preparing").length

  return (
    <div className="flex min-h-screen w-full justify-center bg-[#E9E8E3] sm:py-10">
      <div className="relative flex h-[100dvh] w-full max-w-[430px] flex-col overflow-hidden bg-[#F5F5F5] sm:h-[min(844px,calc(100dvh-5rem))] sm:rounded-[38px] sm:shadow-[0_30px_70px_-20px_rgba(20,20,20,0.45)] sm:ring-[6px] sm:ring-[#141414]">
        <div className={activeDish ? "hidden" : "flex min-h-0 flex-1 flex-col"}>
          <Header
            activeTab={activeTab}
            category={orderCategory}
            onCategoryChange={setOrderCategory}
            tableCode={tableCode}
            diners={diners}
            totalQty={totalQty}
            onEditTable={() => setTableDialogOpen(true)}
            onOpenCart={() => setCartOpen(true)}
          />

          <main
            className={`min-h-0 flex-1 overflow-y-auto no-scrollbar px-4 pt-3.5 ${
              totalQty > 0 ? "pb-24" : "pb-6"
            }`}
          >
            {activeTab === "home" && (
              <HomeView
                onPickDish={openDish}
                onGoOrder={() => setActiveTab("order")}
              />
            )}
            {activeTab === "order" && (
              <OrderView category={orderCategory} onPickDish={openDish} />
            )}
            {activeTab === "mine" && (
              <MineView
                tableCode={tableCode}
                diners={diners}
                orders={visibleOrders}
                accounts={accounts}
                activeAccount={activeAccount}
                firebaseUser={firebaseUser}
                onRegisterPhone={registerPhoneAccount}
                onSwitchAccount={switchAccount}
                onRemoveAccount={removeAccount}
                onGoogleSignIn={handleGoogleSignIn}
                onLogout={handleLogout}
                onEditTable={() => setTableDialogOpen(true)}
                onPickDish={openDish}
                onGoOrder={() => setActiveTab("order")}
              />
            )}

            <footer className="pt-4 text-center text-[11px] leading-4 text-[#A1A1AA]">
              01 流动餐车 · 每一份都现点现做
            </footer>
          </main>

          {totalQty > 0 && (
            <div className="pointer-events-none absolute inset-x-0 bottom-[74px] z-30 flex justify-center px-4">
              <div className="pointer-events-auto flex w-full max-w-[398px] items-center justify-between gap-3 rounded-full bg-[#141414] py-2 pl-3 pr-2 text-white shadow-[0_16px_40px_-8px_rgba(20,20,20,0.5)] ring-1 ring-white/10">
                <div className="flex items-center gap-3">
                  <div className="relative flex size-10 items-center justify-center rounded-full bg-white/10">
                    <ShoppingBag className="size-[18px]" />
                    <span className="absolute -right-1 -top-1 flex size-5 items-center justify-center rounded-full bg-[#A3B82E] text-[11px] font-bold text-[#111404] tabular-nums">
                      {totalQty}
                    </span>
                  </div>
                  <div>
                    <p className="text-[11px] leading-4 text-white/55 tabular-nums">
                      已选 {totalQty} 件
                    </p>
                    <p className="font-heading text-[17px] font-semibold leading-6 tabular-nums">
                      ¥{totalPrice}
                    </p>
                  </div>
                </div>
                <Button
                  className="h-10 bg-[#A3B82E] px-5 text-[13px] font-semibold text-[#111404] shadow-[inset_0_1px_0_rgba(255,255,255,0.35)] hover:bg-[#96AA27]"
                  onClick={() => setCartOpen(true)}
                >
                  去结算
                  <ChevronRight className="size-4" />
                </Button>
              </div>
            </div>
          )}

          <BottomNav
            activeTab={activeTab}
            onChange={setActiveTab}
            cartCount={totalQty}
            activeOrdersCount={activeOrdersCount}
          />
        </div>

        <DishDrawer
          dish={activeDish}
          qty={dishQty}
          onQty={setDishQty}
          onAdd={addDish}
          onClose={() => setActiveDish(null)}
        />

        <CartDrawer
          open={cartOpen}
          onOpenChange={setCartOpen}
          lines={lines}
          totalQty={totalQty}
          totalPrice={totalPrice}
          tableCode={tableCode}
          diners={diners}
          onQty={changeQty}
          onCheckout={checkout}
        />

        <Dialog open={tableDialogOpen} onOpenChange={setTableDialogOpen}>
          <DialogContent className="max-w-[342px] rounded-[24px]">
            <DialogHeader>
              <DialogTitle className="font-heading text-[17px] font-semibold">
                桌号与人数设置
              </DialogTitle>
              <DialogDescription className="text-[13px] text-[#666666]">
                确认取餐桌号及就餐人数，下单后凭桌号取餐。
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4">
              <div className="space-y-2">
                <Label className="text-xs font-medium text-muted-foreground">
                  选择桌号
                </Label>
                <ToggleGroup
                  type="single"
                  variant="outline"
                  spacing={2}
                  value={tableCode}
                  onValueChange={(val) => {
                    if (val) void saveTablePreference(val, diners)
                  }}
                  className="grid w-full grid-cols-3"
                >
                  {TABLE_CODES.map((code) => (
                    <ToggleGroupItem
                      key={code}
                      value={code}
                      className="h-9 rounded-full text-[13px] font-semibold data-[state=on]:border-primary data-[state=on]:bg-primary data-[state=on]:text-primary-foreground"
                    >
                      {code}
                    </ToggleGroupItem>
                  ))}
                </ToggleGroup>
              </div>

              <Separator />

              <div className="flex items-center justify-between rounded-2xl bg-muted/50 px-3.5 py-2.5">
                <Label className="text-[13px] font-medium">就餐人数</Label>
                <ButtonGroup className="rounded-full border border-border bg-card p-0.5">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    onClick={() => void saveTablePreference(tableCode, Math.max(1, diners - 1))}
                    className="size-7 rounded-full"
                    aria-label="减少人数"
                  >
                    <Minus className="size-3.5" />
                  </Button>
                  <ButtonGroupText className="h-7 min-w-10 justify-center border-0 bg-transparent px-1 text-[13px] font-semibold tabular-nums shadow-none">
                    {diners}人
                  </ButtonGroupText>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    onClick={() => void saveTablePreference(tableCode, Math.min(8, diners + 1))}
                    className="size-7 rounded-full"
                    aria-label="增加人数"
                  >
                    <Plus className="size-3.5" />
                  </Button>
                </ButtonGroup>
              </div>
            </div>

            <DialogFooter>
              <DialogClose asChild>
                <Button className="w-full rounded-full">确定</Button>
              </DialogClose>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Toaster position="top-center" />
      </div>
    </div>
  )
}
