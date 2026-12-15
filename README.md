# 01 流动餐车 · 高保真点餐页（shadcn/ui）

基于草图「01 流动餐车」实现的移动端点餐页，使用真实的 **shadcn/ui（radix-nova 风格）+ Tailwind CSS v4 + Vite + React 19** 组件，配真实菜品图与可交互的购物车。

## 预览

![点餐首页](shots/02-full.png)

| 菜品抽屉 | 购物车抽屉 |
| --- | --- |
| ![菜品抽屉](shots/04-dish-drawer.png) | ![购物车抽屉](shots/06-cart-drawer.png) |

## 直接查看

- 静态构建产物：`dist/`（可直接部署到任意静态服务器）
- 本地运行：

```bash
npm install
npm run dev      # http://127.0.0.1:5173/
npm run build    # 输出到 dist/
npm run preview  # http://127.0.0.1:4173/
```

## 功能

- **顶部**：品牌 01 + 站点/时段 + 桌号胶囊（`Button variant="outline"` + `Users` 图标）
- **菜单 4×3 宫格**：12 个分类/菜品，方形食物照片 + 名称 + `Badge`「5折」（拌川）；点任意格子打开 `Drawer` 菜品详情
- **菜品详情抽屉**：大图、评分/出餐时间/分类徽章、现价 + 划线原价、`ButtonGroup` 数量步进、加入购物车
- **集章**：`Carousel`（Embla）两页共 10 枚 citrus 圆章 + 分数 + 分页条；「查看规则」打开 `Dialog`
- **晚间沽清 7:00–12:00**：`Badge variant="destructive"`「已售罄」+ 4 个灰度菜品图 + 价格 8/6/4/7 元；点击提示已沽清（Sonner toast）
- **出摊日程**：周条（今日 16 黑圆、出摊日 citrus 圆点）+ `ItemGroup > Item` 三行（`ItemMedia` 圆形图标气泡、`ItemTitle`、`ItemDescription`、`ItemActions` 状态徽章：出摊中 live 脉冲 / 明日 / 预告）
- **购物车**：加购后底部浮出黑色胶囊结算栏（citrus 数量角标 + 合计）；`Drawer` 购物车可增减/删除/合计，`ButtonGroup` 步进，结算后 `Sonner` 成功提示「下单成功，取餐号 A1」并清空
- **响应式**：≤430px 为全屏移动端；桌面端居中显示手机框（黑色圆角描边 + 投影）

## 目录结构

```
foodtruck-app/
├─ public/dishes/*.jpg       菜品照片（600×600，本地化，来源 Unsplash / 21st.dev demo CDN）
├─ scripts/shoot.mjs         无头 Chrome CDP 脚本：自动走点餐流程并输出 shots/*.png
├─ shots/                    界面状态截图（01-fold / 02-full / 03-rules-dialog / 04-dish-drawer / 05-added-toast-bar / 06-cart-drawer / 07-checkout-success）
├─ src/
│  ├─ App.tsx                页面装配、购物车状态、浮动结算栏、Toaster
│  ├─ data.ts                菜品/沽清/集章/日程数据
│  ├─ index.css              Tailwind v4 + shadcn 变量 + 设计 token（#F5F5F5 底、#141414 墨、#A3B82E citrus、#E6E6E6 线）
│  └─ components/
│     ├─ Header.tsx  MenuGrid.tsx  StampsCard.tsx  SoldOutCard.tsx
│     ├─ ScheduleCard.tsx  DishDrawer.tsx  CartDrawer.tsx
│     └─ ui/                 通过 shadcn CLI 生成的真实 shadcn/ui 组件
└─ dist/                     构建产物
```

## 实际使用的 shadcn/ui 组件

`Button`、`Badge`、`Card / CardContent`、`Item / ItemGroup / ItemMedia / ItemContent / ItemTitle / ItemDescription / ItemActions`、`Carousel`（Embla）、`Drawer`（Vaul）、`Dialog`、`ButtonGroup / ButtonGroupText`、`Separator`、`Sonner`，以及基础 `Input / Textarea / Sheet / Tabs / ToggleGroup / ScrollArea / Avatar / Skeleton / Progress / AspectRatio` 已安装备用。

样式按「美学按钮/徽章」规范在 `src/components/ui/button.tsx`、`badge.tsx` 做了定制：胶囊圆角、11px/600 徽章、触感内高光 + 柔和投影。

## 字体与图片

- 字体：Google Fonts `Instrument Sans` / `Red Hat Text` / `Red Hat Mono`；离线时回退到随包安装的 `Geist Variable` + 系统中文黑体。
- 菜品图：`public/dishes/` 已本地化（Unsplash CC 图片与 21st.dev Menu Item Card 演示图），运行时不依赖外网。
- 图标：`lucide-react`。
