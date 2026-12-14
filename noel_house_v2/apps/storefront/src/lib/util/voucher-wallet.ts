"use client"

export type VoucherStatus = "unclaimed" | "unused" | "applied" | "used"

export type StoredVoucherRecord = {
  code: string
  title: string
  description: string
  discountAmount: number
  minOrderAmount: number
  status: VoucherStatus
  updatedAt: string
}

export const WELCOME_VOUCHER_CODE = "NOEL100"
export const WELCOME_VOUCHER_DISCOUNT = 100000
export const WELCOME_VOUCHER_MIN_SUBTOTAL = 300000

const STORAGE_KEY = "noelhouse_voucher_wallet_v1"

function getUserBucketKey(email?: string | null): string {
  const cleanEmail = (email || "").trim().toLowerCase()
  return cleanEmail || "guest"
}

export function createDefaultWelcomeVoucher(
  status: VoucherStatus = "unclaimed"
): StoredVoucherRecord {
  return {
    code: WELCOME_VOUCHER_CODE,
    title: "Ưu đãi thành viên mới NoelHouse — Giảm 100.000đ",
    description:
      "Áp dụng cho đơn hàng đầu tiên từ 300.000đ, trừ trực tiếp vào tiền hàng trước thuế (không trừ phí ship), dùng chung khuyến mãi khác.",
    discountAmount: WELCOME_VOUCHER_DISCOUNT,
    minOrderAmount: WELCOME_VOUCHER_MIN_SUBTOTAL,
    status,
    updatedAt: new Date().toISOString(),
  }
}

type WalletMap = Record<string, Record<string, StoredVoucherRecord>>

function readWalletMap(): WalletMap {
  if (typeof window === "undefined") return {}
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return {}
    const parsed = JSON.parse(raw)
    return parsed && typeof parsed === "object" ? parsed : {}
  } catch {
    return {}
  }
}

function writeWalletMap(map: WalletMap) {
  if (typeof window === "undefined") return
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(map))
    window.dispatchEvent(new Event("noelhouse:voucher-updated"))
  } catch {
    // Bỏ qua lỗi lưu trữ nếu trình duyệt chặn localStorage
  }
}

export function getWelcomeVoucherState(
  email?: string | null
): StoredVoucherRecord {
  const bucketKey = getUserBucketKey(email)
  const map = readWalletMap()
  const existing = map[bucketKey]?.[WELCOME_VOUCHER_CODE]
  if (existing) return existing

  // Nếu đăng nhập email cụ thể mà bucket email chưa có nhưng bucket guest đã lấy mã/dùng mã thì kế thừa
  if (email) {
    const guestRecord = map["guest"]?.[WELCOME_VOUCHER_CODE]
    if (guestRecord && guestRecord.status !== "unclaimed") {
      return { ...guestRecord }
    }
  }

  return createDefaultWelcomeVoucher("unclaimed")
}

export function setWelcomeVoucherStatus(
  status: VoucherStatus,
  email?: string | null
): StoredVoucherRecord {
  const bucketKey = getUserBucketKey(email)
  const map = readWalletMap()
  const current =
    map[bucketKey]?.[WELCOME_VOUCHER_CODE] ||
    createDefaultWelcomeVoucher(status)

  const updated: StoredVoucherRecord = {
    ...current,
    status,
    updatedAt: new Date().toISOString(),
  }

  const nextMap: WalletMap = {
    ...map,
    [bucketKey]: {
      ...(map[bucketKey] || {}),
      [WELCOME_VOUCHER_CODE]: updated,
    },
  }

  writeWalletMap(nextMap)
  return updated
}

// Kiểm tra xem khách đã có đơn hợp lệ trước đó chưa
// Đơn bị hủy ("canceled") hoặc chưa thanh toán thành công vẫn tính là chưa dùng mã
export function hasCompletedPriorOrder(orders: unknown[] | undefined | null): boolean {
  if (!Array.isArray(orders) || orders.length === 0) return false

  return orders.some((order) => {
    if (!order || typeof order !== "object") return false
    const o = order as {
      status?: string
      payment_status?: string
    }
    const status = (o.status || "").toLowerCase()
    const paymentStatus = (o.payment_status || "").toLowerCase()

    if (status === "canceled" || status === "cancelled" || status === "draft") {
      return false
    }

    // Nếu có thông tin payment_status thì yêu cầu đã thanh toán/cấp quyền hoặc đơn đã hoàn tất
    if (paymentStatus) {
      return (
        paymentStatus === "captured" ||
        paymentStatus === "authorized" ||
        paymentStatus === "partially_captured" ||
        status === "completed"
      )
    }

    return status === "completed" || status === "pending" || status === "requires_action"
  })
}

const JUST_REGISTERED_KEY = "noelhouse_just_registered_email"

export function markJustRegisteredEmail(email?: string | null) {
  if (typeof window === "undefined") return
  const cleanEmail = (email || "").trim().toLowerCase()
  if (!cleanEmail) return
  try {
    window.sessionStorage.setItem(JUST_REGISTERED_KEY, cleanEmail)
  } catch {
    // Bỏ qua nếu trình duyệt chặn sessionStorage
  }
}

export function consumeJustRegisteredEmail(email?: string | null): boolean {
  if (typeof window === "undefined") return false
  const cleanEmail = (email || "").trim().toLowerCase()
  if (!cleanEmail) return false
  try {
    const saved = window.sessionStorage.getItem(JUST_REGISTERED_KEY)
    if (saved && saved === cleanEmail) {
      window.sessionStorage.removeItem(JUST_REGISTERED_KEY)
      return true
    }
  } catch {
    // Bỏ qua lỗi đọc sessionStorage
  }
  return false
}