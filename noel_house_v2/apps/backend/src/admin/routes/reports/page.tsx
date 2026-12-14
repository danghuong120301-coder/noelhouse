import { defineRouteConfig } from "@medusajs/admin-sdk"
import React, { useEffect, useMemo, useState } from "react"

type SoldItemRow = {
  sku: string
  productName: string
  unitPrice: number
  quantity: number
  subtotal: number
}

type OrderItemDetail = {
  title?: string
  quantity?: number
  unit_price?: number
  variant_id?: string | null
  variant?: {
    id?: string
    sku?: string
    title?: string
    prices?: { amount?: number }[]
    product?: {
      title?: string
    }
  }
}

type OrderDetail = {
  id: string
  status?: string
  created_at?: string
  items?: OrderItemDetail[]
}

type InventoryItemRecord = {
  id: string
  sku?: string | null
  title?: string | null
}

type ProductVariantRecord = {
  id: string
  sku?: string | null
  title?: string | null
}

type ProductRecord = {
  id: string
  title?: string
  variants?: ProductVariantRecord[]
}

type PresetKey = "7d" | "60d" | "90d" | "365d" | "all" | "custom"

const ReportIcon = () => (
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
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
    <polyline points="14 2 14 8 20 8" />
    <line x1="16" y1="13" x2="8" y2="13" />
    <line x1="16" y1="17" x2="8" y2="17" />
  </svg>
)

const toInputDate = (date: Date) => date.toISOString().slice(0, 10)

const getPresetRange = (days: number) => {
  const end = new Date()
  const start = new Date()
  start.setDate(end.getDate() - (days - 1))
  return {
    from: toInputDate(start),
    to: toInputDate(end),
  }
}

const formatVND = (amount: number) =>
  new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
  }).format(amount)

const escapeCsvCell = (value: string | number) => {
  const str = String(value ?? "")
  if (str.includes(",") || str.includes('"') || str.includes("\n")) {
    return `"${str.replace(/"/g, '""')}"`
  }
  return str
}

const SalesReportPage = () => {
  const initialRange = getPresetRange(7)
  const [fromDate, setFromDate] = useState(initialRange.from)
  const [toDate, setToDate] = useState(initialRange.to)
  const [activePreset, setActivePreset] = useState<PresetKey>("7d")
  const [loading, setLoading] = useState(true)
  const [orders, setOrders] = useState<OrderDetail[]>([])
  const [inventoryItems, setInventoryItems] = useState<InventoryItemRecord[]>([])
  const [products, setProducts] = useState<ProductRecord[]>([])

  useEffect(() => {
    const fetchReportSources = async () => {
      setLoading(true)
      try {
        const [ordersRes, inventoryRes, productsRes] = await Promise.all([
          fetch(
            "/admin/orders?limit=300&fields=+items,+items.variant,+items.variant.prices,+items.variant.product",
            { credentials: "include" }
          ),
          fetch("/admin/inventory-items?limit=300", {
            credentials: "include",
          }),
          fetch(
            "/admin/products?limit=300&fields=+variants.id,+variants.sku,+variants.title",
            { credentials: "include" }
          ),
        ])

        if (ordersRes.ok) {
          const data = await ordersRes.json()
          setOrders(data.orders || [])
        }
        if (inventoryRes.ok) {
          const invData = await inventoryRes.json()
          setInventoryItems(invData.inventory_items || [])
        }
        if (productsRes.ok) {
          const prodData = await productsRes.json()
          setProducts(prodData.products || [])
        }
      } finally {
        setLoading(false)
      }
    }

    fetchReportSources()
  }, [])

  const applyDaysPreset = (days: 7 | 60 | 90 | 365) => {
    const range = getPresetRange(days)
    setFromDate(range.from)
    setToDate(range.to)
    setActivePreset(`${days}d`)
  }

  const applyAllPreset = () => {
    const validDays = orders
      .filter((order) => order.status !== "canceled")
      .map((order) => (order.created_at || "").slice(0, 10))
      .filter(Boolean)
      .sort()

    setFromDate(validDays[0] || "")
    setToDate(toInputDate(new Date()))
    setActivePreset("all")
  }

  const skuLookup = useMemo(() => {
    const byVariantId = new Map<string, string>()
    const byTitle = new Map<string, string>()
    const inventorySkus = new Set<string>()

    inventoryItems.forEach((inv) => {
      const sku = (inv.sku || "").trim()
      if (sku) {
        inventorySkus.add(sku)
        if (inv.title) {
          byTitle.set(inv.title.trim().toLowerCase(), sku)
        }
      }
    })

    products.forEach((prod) => {
      const prodTitle = (prod.title || "").trim().toLowerCase()
      ;(prod.variants || []).forEach((variant) => {
        const sku = (variant.sku || "").trim()
        if (!sku) return
        if (variant.id) {
          byVariantId.set(variant.id, sku)
        }
        if (variant.title) {
          byTitle.set(variant.title.trim().toLowerCase(), sku)
        }
        if (prodTitle && !byTitle.has(prodTitle)) {
          byTitle.set(prodTitle, sku)
        }
      })
    })

    return { byVariantId, byTitle, inventorySkus }
  }, [inventoryItems, products])

  const reportRows = useMemo<SoldItemRow[]>(() => {
    const startKey = activePreset === "all" ? "0000-01-01" : fromDate || "0000-01-01"
    const endKey = activePreset === "all" ? "9999-12-31" : toDate || "9999-12-31"

    const map = new Map<string, SoldItemRow>()

    orders
      .filter((order) => order.status !== "canceled")
      .forEach((order) => {
        const orderDay = (order.created_at || "").slice(0, 10)
        if (!orderDay || orderDay < startKey || orderDay > endKey) {
          return
        }

        ;(order.items || []).forEach((item) => {
          const variantId = item.variant_id || item.variant?.id || ""
          const productName =
            item.variant?.product?.title || item.title || "Sản phẩm"
          const lookupTitle = (
            item.variant?.title ||
            item.variant?.product?.title ||
            item.title ||
            ""
          )
            .trim()
            .toLowerCase()

          const resolvedSku =
            (item.variant?.sku || "").trim() ||
            (variantId ? skuLookup.byVariantId.get(variantId) : "") ||
            (lookupTitle ? skuLookup.byTitle.get(lookupTitle) : "") ||
            Array.from(skuLookup.inventorySkus).find((s) =>
              productName.toLowerCase().includes(s.toLowerCase())
            ) ||
            "—"

          const unitPrice = Number(
            item.unit_price ?? item.variant?.prices?.[0]?.amount ?? 0
          )
          const qty = Number(item.quantity || 0)
          const key = `${resolvedSku}__${productName}__${unitPrice}`

          const existing = map.get(key)
          if (existing) {
            existing.quantity += qty
            existing.subtotal = existing.quantity * existing.unitPrice
          } else {
            map.set(key, {
              sku: resolvedSku,
              productName,
              unitPrice,
              quantity: qty,
              subtotal: qty * unitPrice,
            })
          }
        })
      })

    return Array.from(map.values()).sort((a, b) => b.quantity - a.quantity)
  }, [orders, fromDate, toDate, activePreset, skuLookup])

  const totalQty = reportRows.reduce((sum, r) => sum + r.quantity, 0)
  const totalAmount = reportRows.reduce((sum, r) => sum + r.subtotal, 0)

  const handleExportCsv = () => {
    const headers = [
      "Mã SKU",
      "Tên sản phẩm",
      "Giá tiền (VND)",
      "Số lượng",
      "Thành tiền (VND)",
    ]

    const lines = [
      headers.map(escapeCsvCell).join(","),
      ...reportRows.map((row) =>
        [
          row.sku,
          row.productName,
          row.unitPrice,
          row.quantity,
          row.subtotal,
        ]
          .map(escapeCsvCell)
          .join(",")
      ),
    ]

    const csvContent = "\uFEFF" + lines.join("\n")
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" })
    const url = URL.createObjectURL(blob)

    const link = document.createElement("a")
    link.href = url
    link.setAttribute(
      "download",
      `bao-cao-san-pham-${fromDate || "all"}-den-${toDate || "all"}.csv`
    )
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-sans font-medium h1-core text-ui-fg-base">
            Báo cáo sản phẩm đã bán
          </h1>
          <p className="mt-1 text-sm text-ui-fg-subtle">
            Tra cứu chi tiết mã SKU, tên sản phẩm, giá tiền và số lượng bán theo khoảng ngày.
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportCsv}
          disabled={loading || reportRows.length === 0}
          className="inline-flex items-center justify-center rounded-md border border-ui-border-base bg-ui-bg-base px-3 py-1.5 text-xs font-medium text-ui-fg-base hover:bg-ui-bg-subtle disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Xuất
        </button>
      </div>

      {/* Bộ lọc ngày: Gợi ý nhanh + Nhập tay */}
      <div className="rounded-xl border border-ui-border-base bg-ui-bg-base p-4 flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-wrap items-end gap-3">
          <div>
            <label className="block text-xs font-medium text-ui-fg-subtle mb-1">
              Từ ngày
            </label>
            <input
              type="date"
              value={fromDate}
              onChange={(e) => {
                setFromDate(e.target.value)
                setActivePreset("custom")
              }}
              className="rounded-md border border-ui-border-base bg-ui-bg-field px-3 py-1.5 text-sm text-ui-fg-base"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-ui-fg-subtle mb-1">
              Đến ngày
            </label>
            <input
              type="date"
              value={toDate}
              onChange={(e) => {
                setToDate(e.target.value)
                setActivePreset("custom")
              }}
              className="rounded-md border border-ui-border-base bg-ui-bg-field px-3 py-1.5 text-sm text-ui-fg-base"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => applyDaysPreset(7)}
              className={`rounded-md border px-3 py-1.5 text-xs font-medium transition ${
                activePreset === "7d"
                  ? "border-[#8B7CF6] bg-[#8B7CF6] text-white"
                  : "border-ui-border-base bg-ui-bg-subtle text-ui-fg-base hover:bg-ui-bg-subtle-hover"
              }`}
            >
              7 ngày
            </button>

            <button
              type="button"
              onClick={() => applyDaysPreset(60)}
              className={`rounded-md border px-3 py-1.5 text-xs font-medium transition ${
                activePreset === "60d"
                  ? "border-[#34D399] bg-[#34D399] text-slate-950"
                  : "border-ui-border-base bg-ui-bg-subtle text-ui-fg-base hover:bg-ui-bg-subtle-hover"
              }`}
            >
              60 ngày
            </button>

            <button
              type="button"
              onClick={() => applyDaysPreset(90)}
              className={`rounded-md border px-3 py-1.5 text-xs font-medium transition ${
                activePreset === "90d"
                  ? "border-[#F59E6C] bg-[#F59E6C] text-white"
                  : "border-ui-border-base bg-ui-bg-subtle text-ui-fg-base hover:bg-ui-bg-subtle-hover"
              }`}
            >
              90 ngày
            </button>

            <button
              type="button"
              onClick={() => applyDaysPreset(365)}
              className={`rounded-md border px-3 py-1.5 text-xs font-medium transition ${
                activePreset === "365d"
                  ? "border-[#38BDF8] bg-[#38BDF8] text-slate-950"
                  : "border-ui-border-base bg-ui-bg-subtle text-ui-fg-base hover:bg-ui-bg-subtle-hover"
              }`}
            >
              365 ngày
            </button>

            <button
              type="button"
              onClick={applyAllPreset}
              className={`rounded-md border px-3 py-1.5 text-xs font-medium transition ${
                activePreset === "all"
                  ? "border-[#FBBF24] bg-[#FBBF24] text-slate-950"
                  : "border-ui-border-base bg-ui-bg-subtle text-ui-fg-base hover:bg-ui-bg-subtle-hover"
              }`}
            >
              Tất cả
            </button>
          </div>
        </div>

        <div className="flex items-center gap-6 text-xs">
          <div>
            <span className="text-ui-fg-subtle">Tổng số lượng bán: </span>
            <span className="text-sm font-medium text-[#6D5CE7]">{totalQty}</span>
          </div>
          <div>
            <span className="text-ui-fg-subtle">Tổng tiền: </span>
            <span className="text-sm font-medium text-[#EA7A3A]">
              {formatVND(totalAmount)}
            </span>
          </div>
        </div>
      </div>

      {/* Bảng chi tiết sản phẩm đã bán */}
      <div className="rounded-xl border border-ui-border-base bg-ui-bg-base overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-ui-border-base bg-ui-bg-subtle text-xs font-medium text-ui-fg-subtle">
              <th className="py-3 px-4">Mã SKU</th>
              <th className="py-3 px-4">Tên sản phẩm</th>
              <th className="py-3 px-4 text-right">Giá tiền</th>
              <th className="py-3 px-4 text-right">Số lượng</th>
              <th className="py-3 px-4 text-right">Thành tiền</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-ui-border-base text-sm">
            {loading ? (
              <tr>
                <td colSpan={5} className="py-8 px-4 text-center text-ui-fg-subtle">
                  Đang tải dữ liệu báo cáo...
                </td>
              </tr>
            ) : reportRows.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-8 px-4 text-center text-ui-fg-subtle">
                  Không có sản phẩm nào được bán trong khoảng ngày này.
                </td>
              </tr>
            ) : (
              reportRows.map((row, idx) => (
                <tr key={`${row.sku}-${idx}`} className="hover:bg-ui-bg-subtle/50">
                  <td className="py-3 px-4 font-mono text-xs text-ui-fg-subtle">
                    {row.sku}
                  </td>
                  <td className="py-3 px-4 font-medium text-ui-fg-base">
                    {row.productName}
                  </td>
                  <td className="py-3 px-4 text-right font-normal text-ui-fg-base">
                    {formatVND(row.unitPrice)}
                  </td>
                  <td className="py-3 px-4 text-right font-normal text-[#6D5CE7]">
                    {row.quantity}
                  </td>
                  <td className="py-3 px-4 text-right font-normal text-ui-fg-base">
                    {formatVND(row.subtotal)}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export const config = defineRouteConfig({
  label: "Báo cáo",
  icon: ReportIcon,
})

export default SalesReportPage