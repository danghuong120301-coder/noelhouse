import { defineWidgetConfig } from "@medusajs/admin-sdk"
import { Button, Container, Heading, Text } from "@medusajs/ui"
import React, { useState } from "react"

type ProductVariant = {
  id?: string
  title?: string
  sku?: string | null
  prices?: { amount?: number; currency_code?: string }[]
}

type ProductRow = {
  id: string
  title?: string
  handle?: string
  status?: string
  variants?: ProductVariant[]
  created_at?: string
}

const STATUS_VI: Record<string, string> = {
  published: "Đã xuất bản",
  draft: "Bản nháp",
  proposed: "Chờ duyệt",
  rejected: "Từ chối",
}

const escapeCsv = (val: string | number | undefined | null) => {
  const s = String(val ?? "")
  if (s.includes(",") || s.includes('"') || s.includes("\n")) {
    return `"${s.replace(/"/g, '""')}"`
  }
  return s
}

const formatPriceVND = (amount?: number) => {
  if (typeof amount !== "number") return "—"
  return new Intl.NumberFormat("vi-VN").format(amount) + " đ"
}

const ExportProductsViWidget = () => {
  const [exporting, setExporting] = useState(false)

  const handleExport = async () => {
    setExporting(true)
    try {
      const res = await fetch(
        "/admin/products?limit=500&fields=+variants,+variants.prices",
        { credentials: "include" }
      )
      if (!res.ok) return

      const data = await res.json()
      const products: ProductRow[] = data.products || []

      const headers = [
        "Mã sản phẩm",
        "Tên sản phẩm",
        "Đường dẫn (Handle)",
        "Trạng thái",
        "Biến thể / SKU",
        "Giá bán",
        "Ngày tạo",
      ]

      const rows: string[] = [headers.map(escapeCsv).join(",")]

      for (const p of products) {
        const statusLabel = STATUS_VI[p.status || ""] || p.status || "—"
        const createdAt = p.created_at
          ? new Date(p.created_at).toLocaleDateString("vi-VN")
          : "—"

        if (p.variants && p.variants.length > 0) {
          for (const v of p.variants) {
            const variantLabel =
              [v.title, v.sku].filter(Boolean).join(" • ") || "Mặc định"
            const price = v.prices?.[0]?.amount
            rows.push(
              [
                p.id,
                p.title || "—",
                p.handle || "—",
                statusLabel,
                variantLabel,
                formatPriceVND(price),
                createdAt,
              ]
                .map(escapeCsv)
                .join(",")
            )
          }
        } else {
          rows.push(
            [
              p.id,
              p.title || "—",
              p.handle || "—",
              statusLabel,
              "—",
              "—",
              createdAt,
            ]
              .map(escapeCsv)
              .join(",")
          )
        }
      }

      const csvContent = "\uFEFF" + rows.join("\n")
      const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" })
      const url = URL.createObjectURL(blob)

      const a = document.createElement("a")
      a.href = url
      a.download = `danh-sach-san-pham-noelhouse-${new Date()
        .toISOString()
        .slice(0, 10)}.csv`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
    } finally {
      setExporting(false)
    }
  }

  return (
    <Container className="mb-4 flex items-center justify-between gap-4 py-3 px-4">
      <div>
        <Heading level="h2" className="text-sm font-medium">
          Xuất danh sách sản phẩm (Tiếng Việt)
        </Heading>
        <Text size="xsmall" className="text-ui-fg-subtle">
          Đồng bộ tên sản phẩm, trạng thái, biến thể và giá tiền tiếng Việt chuẩn UTF-8 cho Excel.
        </Text>
      </div>
      <Button
        size="small"
        variant="secondary"
        data-custom-export="true"
        onClick={handleExport}
        disabled={exporting}
      >
        {exporting ? "Đang xuất..." : "Xuất Excel (.csv)"}
      </Button>
    </Container>
  )
}

export const config = defineWidgetConfig({
  zone: "product.list.before",
})

export default ExportProductsViWidget