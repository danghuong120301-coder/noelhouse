"use client"

import React, { useState } from "react"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import {
  WELCOME_VOUCHER_CODE,
  setWelcomeVoucherStatus,
} from "@lib/util/voucher-wallet"

type WelcomeVoucherModalProps = {
  isOpen: boolean
  email?: string | null
  onClose: () => void
}

export default function WelcomeVoucherModal({
  isOpen,
  email,
  onClose,
}: WelcomeVoucherModalProps) {
  const [claimed, setClaimed] = useState(false)

  if (!isOpen) return null

  const handleClaimVoucher = () => {
    setWelcomeVoucherStatus("unused", email)
    setClaimed(true)
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="welcome-voucher-title"
    >
      <div className="w-full max-w-md overflow-hidden rounded-2xl border-2 border-[#DFBA73] bg-[#EFE9DC] shadow-[0_24px_60px_rgba(0,0,0,0.45)]">
        {/* Header */}
        <div className="bg-[#5C061C] px-6 py-4 text-center text-[#FFD166]">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#DFBA73]">
            Chào mừng thành viên mới
          </p>
          <h3
            id="welcome-voucher-title"
            className="mt-1 text-xl font-bold tracking-wide"
          >
            Chúc mừng bạn gia nhập NoelHouse! 🎄
          </h3>
        </div>

        {/* Nội dung */}
        <div className="p-6 text-center text-neutral-800">
          <p className="text-sm leading-relaxed">
            Cảm ơn bạn đã đăng ký tài khoản tại{" "}
            <strong className="text-[#0F2E24]">NoelHouse</strong>. Shop gửi
            tặng bạn mã giảm trực tiếp{" "}
            <strong className="text-[#5C061C]">100.000đ</strong> cho đơn hàng
            đầu tiên!
          </p>

          <div className="my-4 rounded-xl border border-dashed border-[#0F2E24]/40 bg-white/90 px-4 py-3">
            <div className="text-xs uppercase tracking-wider text-neutral-500">
              Mã ưu đãi dành cho bạn
            </div>
            <div className="mt-1 text-xl font-extrabold tracking-widest text-[#0F2E24]">
              {WELCOME_VOUCHER_CODE}
            </div>
            <div className="mt-1.5 text-xs text-neutral-600">
              Đơn tối thiểu <strong>300.000đ</strong> • Trừ tiền hàng trước
              thuế (không trừ ship) • Dùng chung khuyến mãi khác
            </div>
          </div>

          {claimed ? (
            <div className="mb-4 rounded-lg border border-[#0F2E24]/25 bg-[#0F2E24]/10 px-3 py-2 text-xs font-medium text-[#0F2E24]">
              Đã lưu mã <strong>{WELCOME_VOUCHER_CODE}</strong> vào{" "}
              <strong>Ví Voucher</strong> với trạng thái{" "}
              <strong>Chưa sử dụng</strong>!
            </div>
          ) : null}

          <div className="flex flex-col gap-2.5 sm:flex-row sm:justify-center">
            {!claimed ? (
              <button
                type="button"
                onClick={handleClaimVoucher}
                className="flex-1 rounded-xl bg-[#0F2E24] px-4 py-2.5 text-sm font-semibold text-[#FFD166] shadow hover:bg-[#164234] transition-colors cursor-pointer"
              >
                Lấy mã ngay
              </button>
            ) : (
              <LocalizedClientLink
                href="/voucher"
                onClick={onClose}
                className="flex-1 rounded-xl bg-[#0F2E24] px-4 py-2.5 text-sm font-semibold text-[#FFD166] shadow hover:bg-[#164234] transition-colors text-center"
              >
                Đi tới Ví Voucher
              </LocalizedClientLink>
            )}

            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-[#5C061C]/30 bg-white px-4 py-2.5 text-sm font-medium text-[#5C061C] hover:bg-[#5C061C]/5 transition-colors cursor-pointer"
            >
              {claimed ? "Đóng" : "Để sau"}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}