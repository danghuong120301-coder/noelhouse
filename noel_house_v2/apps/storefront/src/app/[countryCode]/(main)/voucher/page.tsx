"use client"

import React, { useEffect, useState } from "react"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import {
  StoredVoucherRecord,
  WELCOME_VOUCHER_CODE,
  createDefaultWelcomeVoucher,
  getWelcomeVoucherState,
  setWelcomeVoucherStatus,
} from "@lib/util/voucher-wallet"

function renderStatusBadge(status: StoredVoucherRecord["status"]) {
  switch (status) {
    case "used":
      return (
        <span className="rounded-full bg-neutral-200 px-3 py-1 text-xs font-semibold text-neutral-700">
          Đã sử dụng
        </span>
      )
    case "applied":
      return (
        <span className="rounded-full bg-[#5C061C]/15 px-3 py-1 text-xs font-semibold text-[#5C061C]">
          Đang áp dụng
        </span>
      )
    case "unused":
      return (
        <span className="rounded-full bg-[#0F2E24]/15 px-3 py-1 text-xs font-semibold text-[#0F2E24]">
          Chưa sử dụng
        </span>
      )
    default:
      return (
        <span className="rounded-full bg-[#DFBA73]/30 px-3 py-1 text-xs font-semibold text-[#5C061C]">
          Chưa nhận mã
        </span>
      )
  }
}

export default function VoucherWalletPage() {
  // Khởi tạo cố định để SSR và lần render đầu trên Client khớp nhau 100%
  const [voucher, setVoucher] = useState<StoredVoucherRecord>(() =>
    createDefaultWelcomeVoucher("unclaimed")
  )
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    const syncVoucher = () => {
      setVoucher(getWelcomeVoucherState())
    }
    syncVoucher()
    window.addEventListener("noelhouse:voucher-updated", syncVoucher)
    window.addEventListener("storage", syncVoucher)
    return () => {
      window.removeEventListener("noelhouse:voucher-updated", syncVoucher)
      window.removeEventListener("storage", syncVoucher)
    }
  }, [])

  const handleClaim = () => {
    const updated = setWelcomeVoucherStatus("unused")
    setVoucher(updated)
  }

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(voucher.code || WELCOME_VOUCHER_CODE)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      setCopied(false)
    }
  }

  return (
    <div className="min-h-[70vh] bg-[#EFE9DC] pt-28 pb-16 px-4 sm:px-8">
      <div className="mx-auto max-w-4xl">
        <div className="mb-8 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#5C061C]">
              Ưu đãi thành viên NoelHouse
            </p>
            <h1 className="mt-1 text-2xl sm:text-3xl font-bold text-[#0F2E24]">
              Ví Voucher Của Bạn
            </h1>
          </div>
          <LocalizedClientLink
            href="/cart"
            className="inline-flex items-center justify-center rounded-xl bg-[#0F2E24] px-4 py-2.5 text-sm font-semibold text-[#FFD166] hover:bg-[#164234] transition-colors"
          >
            Đi tới giỏ hàng áp mã
          </LocalizedClientLink>
        </div>

        <div className="rounded-2xl border border-[#0F2E24]/15 bg-white p-6 shadow-sm">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="rounded-lg bg-[#5C061C] px-3 py-1 text-sm font-extrabold tracking-wider text-[#FFD166]">
                  {voucher.code}
                </span>
                {renderStatusBadge(voucher.status)}
              </div>

              <h2 className="text-lg font-bold text-neutral-900">
                {voucher.title}
              </h2>
              <p className="text-sm text-neutral-600 max-w-2xl leading-relaxed">
                {voucher.description}
              </p>
              <p className="text-xs text-neutral-500">
                Lưu ý: Đơn hủy hoặc chưa thanh toán thành công vẫn được tính là
                chưa sử dụng mã.
              </p>
            </div>

            <div className="flex flex-wrap gap-2 sm:flex-col sm:min-w-[150px]">
              {voucher.status === "unclaimed" ? (
                <button
                  type="button"
                  onClick={handleClaim}
                  className="rounded-xl bg-[#0F2E24] px-4 py-2 text-xs font-semibold text-[#FFD166] hover:bg-[#164234] transition-colors cursor-pointer"
                >
                  Lấy mã ngay
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleCopyCode}
                  className="rounded-xl border border-[#0F2E24]/25 bg-[#EFE9DC] px-4 py-2 text-xs font-semibold text-[#0F2E24] hover:bg-[#E8DCC4] transition-colors cursor-pointer"
                >
                  {copied ? "Đã sao chép mã!" : "Sao chép mã"}
                </button>
              )}

              <LocalizedClientLink
                href="/store"
                className="rounded-xl border border-[#5C061C]/25 px-4 py-2 text-center text-xs font-semibold text-[#5C061C] hover:bg-[#5C061C]/5 transition-colors"
              >
                Xem sản phẩm
              </LocalizedClientLink>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}