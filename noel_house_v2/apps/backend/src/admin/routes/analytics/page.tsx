import { defineRouteConfig } from "@medusajs/admin-sdk"
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react"

type OrderItemSummary = {
  title?: string
  quantity?: number
  unit_price?: number
  variant_id?: string | null
  variant?: {
    id?: string
    sku?: string | null
    title?: string | null
    product?: {
      id?: string
      title?: string
      categories?: { id: string; name?: string }[]
    }
  }
}

type OrderSummary = {
  id: string
  display_id?: number | string
  status?: string
  email?: string | null
  customer_id?: string | null
  customer?: {
    id?: string
    email?: string | null
    first_name?: string | null
    last_name?: string | null
  } | null
  total?: number
  subtotal?: number
  created_at?: string
  items?: OrderItemSummary[]
}

type ProductCategorySummary = {
  id: string
  name: string
}

type ProductSummary = {
  id: string
  title?: string
  categories?: { id: string; name?: string }[]
  variants?: { id: string; sku?: string | null; title?: string | null }[]
}

type InventoryLevelSummary = {
  stocked_quantity?: number
  reserved_quantity?: number
  available_quantity?: number
}

type InventoryItemSummary = {
  id: string
  sku?: string | null
  title?: string | null
  location_levels?: InventoryLevelSummary[]
}

type TrendPoint = {
  key: string
  label: string
  revenue: number
  ordersCount: number
}

type CategorySlice = {
  id: string
  name: string
  count: number
  percent: number
  color: string
}

type TopProductRow = {
  key: string
  sku: string
  name: string
  quantity: number
  revenue: number
}

type LowStockRow = {
  id: string
  sku: string
  title: string
  available: number
}

const CHART_COLORS = [
  "#34D399", // Xanh ngọc
  "#8B7CF6", // Tím oải hương
  "#F59E6C", // Cam san hô
  "#F472B6", // Hồng phấn
  "#38BDF8", // Xanh da trời
  "#A78BFA", // Tím nhạt
]

const AnalyticsIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.1"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <line x1="6" y1="20" x2="6" y2="11" />
    <line x1="12" y1="20" x2="12" y2="5" />
    <line x1="18" y1="20" x2="18" y2="14" />
  </svg>
)

const formatVND = (amount: number) =>
  new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0,
  }).format(Math.round(amount || 0))

const formatCompactVND = (amount: number) => {
  const val = Math.round(amount || 0)
  if (val >= 1_000_000_000) {
    return `${(val / 1_000_000_000).toFixed(1).replace(".", ",")} tỷ`
  }
  if (val >= 1_000_000) {
    return `${(val / 1_000_000).toFixed(1).replace(".", ",")}tr`
  }
  if (val >= 1_000) {
    return `${Math.round(val / 1_000)}k`
  }
  return `${val}đ`
}

const toDayKey = (date: Date) => {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, "0")
  const d = String(date.getDate()).padStart(2, "0")
  return `${y}-${m}-${d}`
}

const toMonthKey = (date: Date) => {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, "0")
  return `${y}-${m}`
}

const getOrderAmount = (order: OrderSummary): number => {
  if (typeof order.total === "number" && order.total > 0) {
    return order.total
  }
  if (typeof order.subtotal === "number" && order.subtotal > 0) {
    return order.subtotal
  }
  return (order.items || []).reduce(
    (sum, item) => sum + Number(item.unit_price || 0) * Number(item.quantity || 0),
    0
  )
}

/**
 * Hook chạy số tăng dần mượt mà (Count-Up) mỗi khi target thay đổi hoặc trang vừa mở
 */
function useCountUp(targetValue: number, duration = 850, triggerKey = 0) {
  const [displayValue, setDisplayValue] = useState<number>(0)
  const rafRef = useRef<number | null>(null)

  useEffect(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current)
    }

    const startVal = 0
    const endVal = Number.isFinite(targetValue) ? targetValue : 0
    if (endVal === 0) {
      setDisplayValue(0)
      return
    }

    const startTime = performance.now()

    const step = (now: number) => {
      const elapsed = now - startTime
      const progress = Math.min(elapsed / duration, 1)
      // easeOutCubic: tăng nhanh ở đầu và giảm tốc êm ái khi về đích
      const eased = 1 - Math.pow(1 - progress, 3)
      setDisplayValue(startVal + (endVal - startVal) * eased)

      if (progress < 1) {
        rafRef.current = requestAnimationFrame(step)
      } else {
        setDisplayValue(endVal)
      }
    }

    rafRef.current = requestAnimationFrame(step)

    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current)
      }
    }
  }, [targetValue, duration, triggerKey])

  return displayValue
}

/**
 * Tạo đường cong Bezier mềm mại cho Smooth Area Chart
 */
function buildSmoothLinePath(points: { x: number; y: number }[]): string {
  if (points.length === 0) return ""
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`

  let path = `M ${points[0].x} ${points[0].y}`
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i - 1] || points[i]
    const p1 = points[i]
    const p2 = points[i + 1]
    const p3 = points[i + 2] || p2

    const cp1x = p1.x + (p2.x - p0.x) / 6
    const cp1y = p1.y + (p2.y - p0.y) / 6
    const cp2x = p2.x - (p3.x - p1.x) / 6
    const cp2y = p2.y - (p3.y - p1.y) / 6

    path += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${p2.x} ${p2.y}`
  }
  return path
}

const AnalyticsDashboardPage = () => {
  const [orders, setOrders] = useState<OrderSummary[]>([])
  const [products, setProducts] = useState<ProductSummary[]>([])
  const [categories, setCategories] = useState<ProductCategorySummary[]>([])
  const [inventoryItems, setInventoryItems] = useState<InventoryItemSummary[]>([])

  const [loading, setLoading] = useState(true)
  const [lastSyncedAt, setLastSyncedAt] = useState<string>("")
  const [animationNonce, setAnimationNonce] = useState<number>(1)
  const [chartAnimReady, setChartAnimReady] = useState<boolean>(false)

  const [timeMode, setTimeMode] = useState<"7d" | "month">("7d")
  const [chartStyle, setChartStyle] = useState<"area" | "bar">("area")
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null)

  const triggerEntranceAnimation = useCallback(() => {
    setChartAnimReady(false)
    setAnimationNonce((n) => n + 1)
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setChartAnimReady(true)
      })
    })
  }, [])

  const fetchAllAnalyticsData = useCallback(async (isBackground = false) => {
    if (!isBackground) {
      setLoading(true)
    }
    try {
      const [ordersRes, productsRes, categoriesRes, inventoryRes] =
        await Promise.all([
          fetch(
            "/admin/orders?limit=500&fields=+items,+items.variant,+items.variant.product,+items.variant.product.categories,+customer",
            { credentials: "include" }
          ),
          fetch(
            "/admin/products?limit=300&fields=+categories,+variants.id,+variants.sku,+variants.title",
            { credentials: "include" }
          ),
          fetch("/admin/product-categories?limit=100", {
            credentials: "include",
          }),
          fetch(
            "/admin/inventory-items?limit=300&fields=+location_levels",
            { credentials: "include" }
          ).catch(() => null),
        ])

      if (ordersRes.ok) {
        const orderData = await ordersRes.json()
        setOrders(orderData.orders || [])
      }
      if (productsRes.ok) {
        const productData = await productsRes.json()
        setProducts(productData.products || [])
      }
      if (categoriesRes.ok) {
        const catData = await categoriesRes.json()
        setCategories(catData.product_categories || [])
      }
      if (inventoryRes && inventoryRes.ok) {
        const invData = await inventoryRes.json()
        setInventoryItems(invData.inventory_items || [])
      }

      const now = new Date()
      setLastSyncedAt(
        now.toLocaleTimeString("vi-VN", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        })
      )
    } finally {
      if (!isBackground) {
        setLoading(false)
      }
    }
  }, [])

  // Tải lần đầu + chạy hiệu ứng mở trang
  useEffect(() => {
    fetchAllAnalyticsData(false).then(() => {
      triggerEntranceAnimation()
    })
  }, [fetchAllAnalyticsData, triggerEntranceAnimation])

  // Đồng bộ định kỳ mỗi 20 giây & khi quay lại tab trình duyệt
  useEffect(() => {
    const intervalId = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        fetchAllAnalyticsData(true)
      }
    }, 20000)

    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        fetchAllAnalyticsData(true).then(() => {
          triggerEntranceAnimation()
        })
      }
    }

    document.addEventListener("visibilitychange", handleVisibilityChange)
    return () => {
      clearInterval(intervalId)
      document.removeEventListener("visibilitychange", handleVisibilityChange)
    }
  }, [fetchAllAnalyticsData, triggerEntranceAnimation])

  // Chạy lại hiệu ứng biểu đồ khi đổi chế độ 7 ngày / Theo tháng hoặc Cột / Đường miền mềm
  useEffect(() => {
    triggerEntranceAnimation()
  }, [timeMode, chartStyle, triggerEntranceAnimation])

  // Đơn hàng hợp lệ toàn thời gian (không bị hủy)
  const validOrders = useMemo(
    () => orders.filter((o) => o.status !== "canceled"),
    [orders]
  )

  // 5 chỉ số KPI toàn thời gian (vĩnh viễn)
  const kpiMetrics = useMemo(() => {
    const totalRevenue = validOrders.reduce(
      (sum, o) => sum + getOrderAmount(o),
      0
    )
    const validOrderCount = validOrders.length

    const uniqueCustomers = new Set<string>()
    validOrders.forEach((o) => {
      const key = (
        o.customer_id ||
        o.customer?.id ||
        o.customer?.email ||
        o.email ||
        ""
      )
        .trim()
        .toLowerCase()
      if (key) {
        uniqueCustomers.add(key)
      }
    })

    const avgOrderValue =
      validOrderCount > 0 ? totalRevenue / validOrderCount : 0
    const totalProductsCount = products.length

    return {
      totalRevenue,
      validOrderCount,
      purchasedCustomersCount: uniqueCustomers.size,
      avgOrderValue,
      totalProductsCount,
    }
  }, [validOrders, products.length])

  // Hiệu ứng Count-Up cho 5 thẻ KPI
  const animatedRevenue = useCountUp(
    kpiMetrics.totalRevenue,
    900,
    animationNonce
  )
  const animatedOrderCount = useCountUp(
    kpiMetrics.validOrderCount,
    750,
    animationNonce
  )
  const animatedCustomers = useCountUp(
    kpiMetrics.purchasedCustomersCount,
    750,
    animationNonce
  )
  const animatedAvgOrder = useCountUp(
    kpiMetrics.avgOrderValue,
    850,
    animationNonce
  )
  const animatedProducts = useCountUp(
    kpiMetrics.totalProductsCount,
    700,
    animationNonce
  )

  // Dữ liệu biểu đồ xu hướng doanh thu: 7 ngày gần nhất hoặc Theo tháng (Toàn thời gian)
  const trendPoints = useMemo<TrendPoint[]>(() => {
    if (timeMode === "7d") {
      const map = new Map<string, { revenue: number; ordersCount: number }>()
      validOrders.forEach((o) => {
        if (!o.created_at) return
        const dayKey = toDayKey(new Date(o.created_at))
        const prev = map.get(dayKey) || { revenue: 0, ordersCount: 0 }
        map.set(dayKey, {
          revenue: prev.revenue + getOrderAmount(o),
          ordersCount: prev.ordersCount + 1,
        })
      })

      const result: TrendPoint[] = []
      const now = new Date()
      for (let i = 6; i >= 0; i--) {
        const d = new Date(now)
        d.setDate(now.getDate() - i)
        const key = toDayKey(d)
        const label = `${String(d.getDate()).padStart(2, "0")}/${String(
          d.getMonth() + 1
        ).padStart(2, "0")}`
        const found = map.get(key) || { revenue: 0, ordersCount: 0 }
        result.push({
          key,
          label,
          revenue: found.revenue,
          ordersCount: found.ordersCount,
        })
      }
      return result
    }

    // Chế độ Theo tháng (Toàn thời gian / không giới hạn ngày)
    const monthMap = new Map<string, { revenue: number; ordersCount: number }>()
    validOrders.forEach((o) => {
      if (!o.created_at) return
      const dt = new Date(o.created_at)
      const key = toMonthKey(dt)
      const prev = monthMap.get(key) || { revenue: 0, ordersCount: 0 }
      monthMap.set(key, {
        revenue: prev.revenue + getOrderAmount(o),
        ordersCount: prev.ordersCount + 1,
      })
    })

    if (monthMap.size === 0) {
      const now = new Date()
      return [
        {
          key: toMonthKey(now),
          label: `T${now.getMonth() + 1}/${String(now.getFullYear()).slice(-2)}`,
          revenue: 0,
          ordersCount: 0,
        },
      ]
    }

    return Array.from(monthMap.entries())
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([key, val]) => {
        const [y, m] = key.split("-")
        return {
          key,
          label: `T${Number(m)}/${y.slice(-2)}`,
          revenue: val.revenue,
          ordersCount: val.ordersCount,
        }
      })
  }, [validOrders, timeMode])

  const maxTrendRevenue = useMemo(() => {
    const maxVal = Math.max(...trendPoints.map((p) => p.revenue), 0)
    return maxVal > 0 ? maxVal : 1
  }, [trendPoints])

  // Tỉ lệ danh mục được mua (toàn thời gian)
  const categorySlices = useMemo<CategorySlice[]>(() => {
    const productToCatIds = new Map<string, string[]>()
    const categoryNameMap = new Map<string, string>()

    categories.forEach((c) => {
      categoryNameMap.set(c.id, c.name)
    })

    products.forEach((p) => {
      const ids = (p.categories || []).map((c) => c.id)
      p.categories?.forEach((c) => {
        if (c.name && !categoryNameMap.has(c.id)) {
          categoryNameMap.set(c.id, c.name)
        }
      })
      if (ids.length > 0) {
        productToCatIds.set(p.id, ids)
      }
    })

    const countByCat = new Map<string, number>()
    categories.forEach((c) => countByCat.set(c.id, 0))

    let totalSoldItems = 0
    validOrders.forEach((o) => {
      ;(o.items || []).forEach((item) => {
        const qty = Number(item.quantity || 0)
        if (qty <= 0) return
        totalSoldItems += qty

        const prodId = item.variant?.product?.id
        const inlineCats = item.variant?.product?.categories || []
        const mappedIds =
          (prodId ? productToCatIds.get(prodId) : undefined) ||
          inlineCats.map((c) => c.id)

        if (mappedIds && mappedIds.length > 0) {
          const firstCatId = mappedIds[0]
          countByCat.set(firstCatId, (countByCat.get(firstCatId) || 0) + qty)
        }
      })
    })

    const entries = Array.from(countByCat.entries()).map(([id, count], idx) => {
      const percent =
        totalSoldItems > 0 ? Math.round((count / totalSoldItems) * 100) : 0
      return {
        id,
        name: categoryNameMap.get(id) || "Danh mục",
        count,
        percent,
        color: CHART_COLORS[idx % CHART_COLORS.length],
      }
    })

    return entries.sort((a, b) => b.count - a.count)
  }, [categories, products, validOrders])

  const topCategoryPercent = useMemo(() => {
    if (categorySlices.length === 0) return 0
    return categorySlices[0].percent
  }, [categorySlices])

  const animatedTopCategoryPercent = useCountUp(
    topCategoryPercent,
    850,
    animationNonce
  )

  // Top sản phẩm bán chạy (toàn thời gian)
  const topProducts = useMemo<TopProductRow[]>(() => {
    const skuByVariant = new Map<string, string>()
    products.forEach((p) => {
      ;(p.variants || []).forEach((v) => {
        if (v.id && v.sku) {
          skuByVariant.set(v.id, v.sku)
        }
      })
    })

    const map = new Map<string, TopProductRow>()
    validOrders.forEach((o) => {
      ;(o.items || []).forEach((item) => {
        const qty = Number(item.quantity || 0)
        if (qty <= 0) return
        const unitPrice = Number(item.unit_price || 0)
        const name = item.variant?.product?.title || item.title || "Sản phẩm"
        const variantId = item.variant_id || item.variant?.id || ""
        const sku =
          (item.variant?.sku || "").trim() ||
          (variantId ? skuByVariant.get(variantId) : "") ||
          "—"
        const key = `${sku}__${name}`
        const prev = map.get(key)
        if (prev) {
          prev.quantity += qty
          prev.revenue += qty * unitPrice
        } else {
          map.set(key, {
            key,
            sku,
            name,
            quantity: qty,
            revenue: qty * unitPrice,
          })
        }
      })
    })

    return Array.from(map.values())
      .sort((a, b) => b.quantity - a.quantity || b.revenue - a.revenue)
      .slice(0, 5)
  }, [validOrders, products])

  // Cảnh báo tồn kho thấp (<= 5 sản phẩm khả dụng)
  const lowStockItems = useMemo<LowStockRow[]>(() => {
    return inventoryItems
      .map((item) => {
        const levels = item.location_levels || []
        const available = levels.reduce((sum, lvl) => {
          if (typeof lvl.available_quantity === "number") {
            return sum + lvl.available_quantity
          }
          const stocked = Number(lvl.stocked_quantity || 0)
          const reserved = Number(lvl.reserved_quantity || 0)
          return sum + Math.max(0, stocked - reserved)
        }, 0)

        return {
          id: item.id,
          sku: (item.sku || "—").trim() || "—",
          title: (item.title || item.sku || "Mặt hàng kho").trim(),
          available,
        }
      })
      .filter((row) => row.available <= 5)
      .sort((a, b) => a.available - b.available)
      .slice(0, 5)
  }, [inventoryItems])

  // 5 đơn hàng gần đây nhất
  const recentOrders = useMemo(() => {
    return [...orders]
      .sort((a, b) => {
        const ta = a.created_at ? new Date(a.created_at).getTime() : 0
        const tb = b.created_at ? new Date(b.created_at).getTime() : 0
        return tb - ta
      })
      .slice(0, 5)
  }, [orders])

  // Tọa độ SVG cho Smooth Area Chart
  const areaGeometry = useMemo(() => {
    const svgWidth = 680
    const svgHeight = 200
    const padX = 24
    const padTop = 20
    const padBottom = 26
    const usableW = svgWidth - padX * 2
    const usableH = svgHeight - padTop - padBottom

    const coords = trendPoints.map((pt, idx) => {
      const x =
        trendPoints.length === 1
          ? svgWidth / 2
          : padX + (idx / (trendPoints.length - 1)) * usableW
      const ratio = chartAnimReady ? pt.revenue / maxTrendRevenue : 0
      const y = padTop + usableH * (1 - Math.max(0, Math.min(1, ratio)))
      return { x, y, ...pt }
    })

    const linePath = buildSmoothLinePath(coords)
    const baselineY = padTop + usableH
    const areaPath =
      coords.length > 0
        ? `${linePath} L ${coords[coords.length - 1].x} ${baselineY} L ${
            coords[0].x
          } ${baselineY} Z`
        : ""

    return { svgWidth, svgHeight, baselineY, coords, linePath, areaPath }
  }, [trendPoints, maxTrendRevenue, chartAnimReady])

  // Vòng cung Donut danh mục
  const donutRadius = 56
  const donutCircumference = 2 * Math.PI * donutRadius

  return (
    <div className="p-6 space-y-6">
      {/* Header + Trạng thái Realtime */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-sans font-medium h1-core text-ui-fg-base">
            Tổng quan
          </h1>
          <p className="mt-1 text-sm text-ui-fg-subtle">
            Tổng quan hiệu suất kinh doanh toàn thời gian, doanh thu và danh mục.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {lastSyncedAt && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-ui-border-base bg-ui-bg-base px-3 py-1 text-xs text-ui-fg-subtle">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              Realtime · {lastSyncedAt}
            </span>
          )}
          <button
            type="button"
            onClick={() =>
              fetchAllAnalyticsData(false).then(() => {
                triggerEntranceAnimation()
              })
            }
            className="rounded-md border border-ui-border-base bg-ui-bg-base px-3 py-1.5 text-xs font-medium text-ui-fg-basehover:bg-ui-bg-subtle transition"
          >
            Làm mới
          </button>
        </div>
      </div>

      {/* 5 Thẻ KPI Toàn thời gian (Vĩnh viễn) + Hiệu ứng Count-Up */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="rounded-2xl border border-ui-border-base bg-ui-bg-base p-4 transition hover:border-[#8B7CF6]/40">
          <div className="flex items-center justify-between text-xs text-ui-fg-subtle">
            <span>Tổng doanh thu</span>
            <span className="h-2.5 w-2.5 rounded-full bg-[#8B7CF6]" />
          </div>
          <div className="mt-2.5 text-xl font-medium text-[#6D5CE7] tabular-nums">
            {loading ? "..." : formatVND(animatedRevenue)}
          </div>
          <div className="mt-1 text-[11px] text-ui-fg-muted">Toàn thời gian</div>
        </div>

        <div className="rounded-2xl border border-ui-border-base bg-ui-bg-base p-4 transition hover:border-[#F59E6C]/40">
          <div className="flex items-center justify-between text-xs text-ui-fg-subtle">
            <span>Đơn hàng hợp lệ</span>
            <span className="h-2.5 w-2.5 rounded-full bg-[#F59E6C]" />
          </div>
          <div className="mt-2.5 text-xl font-medium text-[#EA7A3A] tabular-nums">
            {loading ? "..." : Math.round(animatedOrderCount)}
          </div>
          <div className="mt-1 text-[11px] text-ui-fg-muted">Không tính đơn hủy</div>
        </div>

        <div className="rounded-2xl border border-ui-border-base bg-ui-bg-base p-4 transition hover:border-[#38BDF8]/40">
          <div className="flex items-center justify-between text-xs text-ui-fg-subtle">
            <span>Khách hàng đã mua</span>
            <span className="h-2.5 w-2.5 rounded-full bg-[#38BDF8]" />
          </div>
          <div className="mt-2.5 text-xl font-medium text-[#0284C7] tabular-nums">
            {loading ? "..." : Math.round(animatedCustomers)}
          </div>
          <div className="mt-1 text-[11px] text-ui-fg-muted">Khách có đơn hợp lệ</div>
        </div>

        <div className="rounded-2xl border border-ui-border-base bg-ui-bg-base p-4 transition hover:border-[#34D399]/40">
          <div className="flex items-center justify-between text-xs text-ui-fg-subtle">
            <span>Giá trị đơn trung bình</span>
            <span className="h-2.5 w-2.5 rounded-full bg-[#34D399]" />
          </div>
          <div className="mt-2.5 text-xl font-medium text-[#059669] tabular-nums">
            {loading ? "..." : formatVND(animatedAvgOrder)}
          </div>
          <div className="mt-1 text-[11px] text-ui-fg-muted">AOV tích lũy</div>
        </div>

        <div className="rounded-2xl border border-ui-border-base bg-ui-bg-base p-4 transition hover:border-[#F472B6]/40">
          <div className="flex items-center justify-between text-xs text-ui-fg-subtle">
            <span>Tổng sản phẩm</span>
            <span className="h-2.5 w-2.5 rounded-full bg-[#F472B6]" />
          </div>
          <div className="mt-2.5 text-xl font-medium text-[#DB2777] tabular-nums">
            {loading ? "..." : Math.round(animatedProducts)}
          </div>
          <div className="mt-1 text-[11px] text-ui-fg-muted">Trên catalog</div>
        </div>
      </div>

      {/* Hàng giữa: Biểu đồ xu hướng doanh thu + Tỉ lệ danh mục */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Biểu đồ xu hướng doanh thu (7 ngày / Theo tháng vĩnh viễn + Area / Cột) */}
        <div className="lg:col-span-7 rounded-2xl border border-ui-border-base bg-ui-bg-base p-5 flex flex-col justify-between">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="text-sm font-normal text-ui-fg-base">
                {timeMode === "7d"
                  ? "Doanh thu 7 ngày gần nhất"
                  : "Doanh thu theo tháng (Toàn thời gian)"}
              </h2>
              <p className="text-xs text-ui-fg-subtle mt-0.5">
                {hoveredIdx !== null && trendPoints[hoveredIdx]
                  ? `${trendPoints[hoveredIdx].label}: ${formatVND(
                      trendPoints[hoveredIdx].revenue
                    )} (${trendPoints[hoveredIdx].ordersCount} đơn)`
                  : "Di chuột qua từng mốc để xem chi tiết"}
              </p>
            </div>

            <div className="flex items-center gap-1.5">
              <div className="inline-flex rounded-lg border border-ui-border-base bg-ui-bg-subtle p-0.5 text-xs">
                <button
                  type="button"
                  onClick={() => setTimeMode("7d")}
                  className={`rounded-md px-2.5 py-1 font-medium transition ${
                    timeMode === "7d"
                      ? "bg-ui-bg-base text-[#6D5CE7]"
                      : "text-ui-fg-subtle hover:text-ui-fg-base"
                  }`}
                >
                  7 ngày
                </button>
                <button
                  type="button"
                  onClick={() => setTimeMode("month")}
                  className={`rounded-md px-2.5 py-1 font-medium transition ${
                    timeMode === "month"
                      ? "bg-ui-bg-base text-[#6D5CE7]"
                      : "text-ui-fg-subtle hover:text-ui-fg-base"
                  }`}
                >
                  Theo tháng
                </button>
              </div>

              <div className="inline-flex rounded-lg border border-ui-border-base bg-ui-bg-subtle p-0.5 text-xs">
                <button
                  type="button"
                  onClick={() => setChartStyle("area")}
                  className={`rounded-md px-2.5 py-1 font-medium transition ${
                    chartStyle === "area"
                      ? "bg-ui-bg-base text-[#EA7A3A]"
                      : "text-ui-fg-subtle hover:text-ui-fg-base"
                  }`}
                >
                  Đường miền
                </button>
                <button
                  type="button"
                  onClick={() => setChartStyle("bar")}
                  className={`rounded-md px-2.5 py-1 font-medium transition ${
                    chartStyle === "bar"
                      ? "bg-ui-bg-base text-[#EA7A3A]"
                      : "text-ui-fg-subtle hover:text-ui-fg-base"
                  }`}
                >
                  Cột
                </button>
              </div>
            </div>
          </div>

          {chartStyle === "area" ? (
            <div className="w-full">
              <svg
                viewBox={`0 0 ${areaGeometry.svgWidth} ${areaGeometry.svgHeight}`}
                className="w-full h-52 overflow-visible"
              >
                <defs>
                  <linearGradient
                    id="noelAreaGradient"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop offset="0%" stopColor="#8B7CF6" stopOpacity="0.28" />
                    <stop offset="100%" stopColor="#8B7CF6" stopOpacity="0.01" />
                  </linearGradient>
                </defs>

                {/* Đường kẻ ngang mờ */}
                {[0.25, 0.5, 0.75, 1].map((ratio) => {
                  const yLine =
                    areaGeometry.baselineY -
                    ratio * (areaGeometry.baselineY - 20)
                  return (
                    <line
                      key={ratio}
                      x1={24}
                      x2={areaGeometry.svgWidth - 24}
                      y1={yLine}
                      y2={yLine}
                      stroke="currentColor"
                      strokeOpacity="0.08"
                      strokeDasharray="3 3"
                    />
                  )
                })}

                {/* Vùng đổ gradient mềm */}
                {areaGeometry.areaPath && (
                  <path
                    d={areaGeometry.areaPath}
                    fill="url(#noelAreaGradient)"
                    style={{
                      opacity: chartAnimReady ? 1 : 0,
                      transition: "opacity 650ms ease-out, d 700ms cubic-bezier(0.22, 1, 0.36, 1)",
                    }}
                  />
                )}

                {/* Đường cong mượt */}
                {areaGeometry.linePath && (
                  <path
                    d={areaGeometry.linePath}
                    fill="none"
                    stroke="#8B7CF6"
                    strokeWidth="2.75"
                    strokeLinecap="round"
                    style={{
                      transition: "all 750ms cubic-bezier(0.22, 1, 0.36, 1)",
                    }}
                  />
                )}

                {/* Các điểm nút + nhãn trục */}
                {areaGeometry.coords.map((pt, idx) => {
                  const isHovered = hoveredIdx === idx
                  return (
                    <g
                      key={pt.key}
                      className="cursor-pointer"
                      onMouseEnter={() => setHoveredIdx(idx)}
                      onMouseLeave={() => setHoveredIdx(null)}
                    >
                      <circle
                        cx={pt.x}
                        cy={pt.y}
                        r={isHovered ? 6 : 4}
                        fill="#FFFFFF"
                        stroke="#8B7CF6"
                        strokeWidth="2.5"
                        style={{
                          transition:
                            "all 450ms cubic-bezier(0.22, 1, 0.36, 1)",
                        }}
                      />
                      {pt.revenue > 0 && (
                        <text
                          x={pt.x}
                          y={Math.max(12, pt.y - 10)}
                          textAnchor="middle"
                          fontSize="10"
                          fontWeight="600"
                          fill="#6D5CE7"
                        >
                          {formatCompactVND(pt.revenue)}
                        </text>
                      )}
                      <text
                        x={pt.x}
                        y={areaGeometry.svgHeight - 4}
                        textAnchor="middle"
                        fontSize="11"
                        fill="currentColor"
                        opacity={isHovered ? 0.95 : 0.65}
                      >
                        {pt.label}
                      </text>
                    </g>
                  )
                })}
              </svg>
            </div>
          ) : (
            <div className="h-52 pt-6 pb-1 flex items-end justify-between gap-2 sm:gap-3">
              {trendPoints.map((pt, idx) => {
                const targetHeightPercent = chartAnimReady
                  ? Math.max(4, Math.round((pt.revenue / maxTrendRevenue) * 100))
                  : 0
                const barColor = CHART_COLORS[idx % CHART_COLORS.length]

                return (
                  <div
                    key={pt.key}
                    onMouseEnter={() => setHoveredIdx(idx)}
                    onMouseLeave={() => setHoveredIdx(null)}
                    className="flex-1 h-full flex flex-col items-center justify-end gap-2 group"
                  >
                    <span className="text-[11px] font-medium text-ui-fg-subtle tabular-nums whitespace-nowrap">
                      {pt.revenue > 0 ? formatCompactVND(pt.revenue) : "0đ"}
                    </span>
                    <div className="w-full max-w-[38px] flex-1 flex items-end">
                      <div
                        className="w-full rounded-t-xl transition-all duration-700 ease-out group-hover:brightness-95"
                        style={{
                          height: `${targetHeightPercent}%`,
                          backgroundColor: barColor,
                        }}
                      />
                    </div>
                    <span className="text-[11px] text-ui-fg-subtle whitespace-nowrap">
                      {pt.label}
                    </span>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {/* Biểu đồ tròn Tỉ lệ danh mục được mua */}
        <div className="lg:col-span-5 rounded-2xl border border-ui-border-base bg-ui-bg-base p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-normal text-ui-fg-base">
              Tỉ lệ danh mục được mua
            </h2>
            <span className="text-xs text-ui-fg-subtle">
              {categorySlices.length} danh mục
            </span>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-5 my-auto py-2">
            <div className="relative h-36 w-36 shrink-0 flex items-center justify-center">
              <svg viewBox="0 0 140 140" className="h-36 w-36 -rotate-90">
                <circle
                  cx="70"
                  cy="70"
                  r={donutRadius}
                  fill="none"
                  stroke="currentColor"
                  strokeOpacity="0.08"
                  strokeWidth="14"
                />
                {(() => {
                  let accumulatedPercent = 0
                  return categorySlices.map((slice) => {
                    const effectivePercent = chartAnimReady ? slice.percent : 0
                    const dashLength =
                      (effectivePercent / 100) * donutCircumference
                    const dashOffset =
                      -(accumulatedPercent / 100) * donutCircumference
                    accumulatedPercent += chartAnimReady ? slice.percent : 0

                    return (
                      <circle
                        key={slice.id}
                        cx="70"
                        cy="70"
                        r={donutRadius}
                        fill="none"
                        stroke={slice.color}
                        strokeWidth="14"
                        strokeLinecap="round"
                        strokeDasharray={`${dashLength} ${donutCircumference}`}
                        strokeDashoffset={dashOffset}
                        style={{
                          transition:
                            "stroke-dasharray 800ms cubic-bezier(0.22, 1, 0.36, 1)",
                        }}
                      />
                    )
                  })
                })()}
              </svg>

              <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
                <span className="text-[11px] text-ui-fg-subtle">Bán chạy</span>
                <span className="text-lg font-medium text-ui-fg-base tabular-nums">
                  {Math.round(animatedTopCategoryPercent)}%
                </span>
              </div>
            </div>

            <div className="flex-1 w-full space-y-2.5">
              {categorySlices.length === 0 ? (
                <p className="text-xs text-ui-fg-subtle">
                  Chưa có dữ liệu danh mục.
                </p>
              ) : (
                categorySlices.map((slice) => (
                  <div
                    key={slice.id}
                    className="flex items-center justify-between text-xs gap-2"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className="h-2.5 w-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: slice.color }}
                      />
                      <span className="truncate text-ui-fg-base font-medium">
                        {slice.name}
                      </span>
                    </div>
                    <span className="text-ui-fg-subtle tabular-nums shrink-0">
                      {slice.count} SP ({slice.percent}%)
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Hàng dưới: Top sản phẩm bán chạy + Cảnh báo tồn kho thấp + Đơn hàng gần đây */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Top sản phẩm bán chạy */}
        <div className="rounded-2xl border border-ui-border-base bg-ui-bg-base p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-normal text-ui-fg-base">
            Sản phẩm bán chạy
            </h2>
            <span className="text-xs text-[#6D5CE7] font-medium">
              Toàn thời gian
            </span>
          </div>

          {topProducts.length === 0 ? (
            <p className="text-xs text-ui-fg-subtle py-6 text-center">
              Chưa có sản phẩm bán ra.
            </p>
          ) : (
            <div className="divide-y divide-ui-border-base">
              {topProducts.map((item, idx) => (
                <div
                  key={item.key}
                  className="py-2.5 flex items-center justify-between gap-3 text-xs"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="h-5 w-5 rounded-full bg-ui-bg-subtle text-ui-fg-base font-semibold flex items-center justify-center shrink-0">
                      {idx + 1}
                    </span>
                    <div className="min-w-0">
                      <div className="font-medium text-ui-fg-base truncate">
                        {item.name}
                      </div>
                      <div className="text-[11px] text-ui-fg-muted font-mono truncate">
                        {item.sku}
                      </div>
                    </div>
                  </div>
                  <div className="text-right shrink-0 tabular-nums">
                    <div className="font-semibold text-[#6D5CE7]">
                      {item.quantity} SP
                    </div>
                    <div className="text-[11px] text-ui-fg-subtle">
                      {formatCompactVND(item.revenue)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Cảnh báo tồn kho thấp */}
        <div className="rounded-2xl border border-ui-border-base bg-ui-bg-base p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-normal text-ui-fg-base">
              Sản phẩm có tồn kho thấp
            </h2>
            <span className="text-xs text-[#EA7A3A] font-medium">
              SL ≤ 5
            </span>
          </div>

          {lowStockItems.length === 0 ? (
            <p className="text-xs text-ui-fg-subtle py-6 text-center">
              Tồn kho đang ở mức ổn định.
            </p>
          ) : (
            <div className="divide-y divide-ui-border-base">
              {lowStockItems.map((inv) => (
                <div
                  key={inv.id}
                  className="py-2.5 flex items-center justify-between gap-3 text-xs"
                >
                  <div className="min-w-0">
                    <div className="font-medium text-ui-fg-base truncate">
                      {inv.title}
                    </div>
                    <div className="text-[11px] text-ui-fg-muted font-mono truncate">
                      SKU: {inv.sku}
                    </div>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium shrink-0 tabular-nums ${
                      inv.available <= 0
                        ? "bg-red-100 text-red-700"
                        : "bg-amber-100 text-amber-800"
                    }`}
                  >
                    {inv.available <= 0 ? "Hết hàng" : `Còn ${inv.available}`}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Đơn hàng gần đây */}
        <div className="rounded-2xl border border-ui-border-base bg-ui-bg-base p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-normal text-ui-fg-base">
              Đơn hàng gần đây
            </h2>
            <a
              href="/app/orders"
              className="text-xs font-medium text-[#6D5CE7] hover:underline"
            >
              Xem tất cả
            </a>
          </div>

          {recentOrders.length === 0 ? (
            <p className="text-xs text-ui-fg-subtle py-6 text-center">
              Chưa có đơn hàng nào.
            </p>
          ) : (
            <div className="divide-y divide-ui-border-base">
              {recentOrders.map((ord) => {
                const code = ord.display_id ? `#${ord.display_id}` : ord.id.slice(-6)
                const customerLabel =
                  [ord.customer?.first_name, ord.customer?.last_name]
                    .filter(Boolean)
                    .join(" ") ||
                  ord.customer?.email ||<h2 className="text-sm font-semibold text-ui-fg-base"></h2>
                  ord.email ||
                  "Khách vãng lai"
                const isCanceled = ord.status === "canceled"

                return (
                  <div
                    key={ord.id}
                    className="py-2.5 flex items-center justify-between gap-3 text-xs"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="font-medium text-ui-fg-base">
                          {code}
                        </span>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${
                            isCanceled
                              ? "bg-red-100 text-red-700"
                              : "bg-emerald-100 text-emerald-800"
                          }`}
                        >
                          {isCanceled ? "Đã hủy" : "Hợp lệ"}
                        </span>
                      </div>
                      <div className="text-[11px] text-ui-fg-subtle truncate mt-0.5">
                        {customerLabel}
                      </div>
                    </div>

                    <div className="text-right shrink-0 tabular-nums font-medium text-ui-fg-base">
                      {formatVND(getOrderAmount(ord))}
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export const config = defineRouteConfig({
  label: "Tổng quan",
  icon: AnalyticsIcon,
})

export default AnalyticsDashboardPage