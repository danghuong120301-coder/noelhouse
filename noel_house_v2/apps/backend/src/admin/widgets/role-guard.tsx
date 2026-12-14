import { defineWidgetConfig } from "@medusajs/admin-sdk"
import React, { useEffect, useState } from "react"

type AccessInfo = {
  user_id: string
  role: "super_admin" | "admin" | "staff"
  is_active: boolean
  permissions: string[]
}

declare global {
  interface Window {
    __STAFF_ACCESS__?: AccessInfo
  }
}

const syncCustomIconsWithMedusa = () => {
  const sidebarNav =
    document.querySelector("aside nav") || document.querySelector("nav")
  if (!sidebarNav) return

  const customLinks = Array.from(
    sidebarNav.querySelectorAll(
      'a[href*="/analytics"], a[href*="/reports"], a[href*="/staff-access"]'
    )
  ) as HTMLElement[]

  if (!customLinks.length) return

  const nativeLink = sidebarNav.querySelector(
    'a[href*="/orders"], a[href*="/products"], a[href*="/inventory"]'
  ) as HTMLElement | null
  const nativeSvg = nativeLink?.querySelector("svg") as SVGElement | null
  const targetSvgLeft = nativeSvg
    ? nativeSvg.getBoundingClientRect().left
    : null

  customLinks.forEach((anchor) => {
    const itemWrapper = (anchor.closest("li") || anchor) as HTMLElement
    itemWrapper.style.setProperty("margin-left", "0px", "important")
    itemWrapper.style.setProperty("padding-left", "0px", "important")

    anchor.style.setProperty("margin-left", "0px", "important")
    anchor.style.setProperty("transform", "none", "important")

    const svg = anchor.querySelector("svg") as SVGElement | null
    if (!svg) return

    // 1. Gỡ sạch mọi khung/nền/viền/ô vuông quanh icon trên mọi lớp bọc trung gian
    let current: HTMLElement | null = svg.parentElement
    while (current && current !== anchor) {
      Array.from(current.classList).forEach((cls) => {
        if (
          cls.includes("shadow") ||
          cls.includes("border") ||
          cls.includes("bg-ui-bg") ||
          cls.includes("rounded")
        ) {
          current?.classList.remove(cls)
        }
      })

      current.style.setProperty("background", "none", "important")
      current.style.setProperty("background-color", "transparent", "important")
      current.style.setProperty("box-shadow", "none", "important")
      current.style.setProperty("border", "none", "important")
      current.style.setProperty("outline", "none", "important")
      current.style.setProperty("border-radius", "0px", "important")
      current.style.setProperty("padding", "0px", "important")
      current.style.setProperty("margin", "0px", "important")
      current.style.setProperty("width", "auto", "important")
      current.style.setProperty("height", "auto", "important")
      current.style.setProperty("min-width", "0px", "important")
      current.style.setProperty("min-height", "0px", "important")
      current.style.setProperty("display", "inline-flex", "important")
      current.style.setProperty("align-items", "center", "important")
      current.style.setProperty("justify-content", "center", "important")

      current = current.parentElement
    }

    // 2. Chuẩn hóa kích thước và nét vẽ của icon (không dùng translateX)
    svg.setAttribute("width", "16")
    svg.setAttribute("height", "16")
    svg.style.setProperty("width", "16px", "important")
    svg.style.setProperty("height", "16px", "important")
    svg.style.setProperty("margin", "0px", "important")
    svg.style.setProperty("padding", "0px", "important")
    svg.style.setProperty("transform", "none", "important")
    svg.style.setProperty("flex-shrink", "0", "important")
    svg.style.setProperty("stroke-width", "2.1", "important")

    // 3. Căn mép trái icon custom trùng khít với icon gốc bằng padding-left của thẻ <a>
    if (typeof targetSvgLeft === "number" && targetSvgLeft > 0) {
      const currentSvgLeft = svg.getBoundingClientRect().left
      const diff = Math.round(targetSvgLeft - currentSvgLeft)
      if (diff !== 0) {
        const currentPadLeft = parseFloat(getComputedStyle(anchor).paddingLeft) || 0
        const nextPadLeft = Math.max(0, Math.round(currentPadLeft + diff))
        anchor.style.setProperty("padding-left", `${nextPadLeft}px`, "important")
      }
    }
  })
}

const moveAnalyticsAfterSearch = () => {
  const sidebarNav =
    document.querySelector("aside nav") || document.querySelector("nav")
  if (!sidebarNav) return

  const analyticsLink = sidebarNav.querySelector(
    'a[href*="/analytics"]'
  ) as HTMLElement | null
  if (!analyticsLink) return

  const analyticsItem = (analyticsLink.closest("li") ||
    analyticsLink) as HTMLElement

  const searchCandidate = Array.from(
    sidebarNav.querySelectorAll("button, a, div[role='button']")
  ).find((el) => {
    const text = (el.textContent || "").toLowerCase()
    return (
      text.includes("tìm kiếm") ||
      text.includes("⌘k") ||
      text.includes("ctrl k")
    )
  }) as HTMLElement | undefined

  if (!searchCandidate) return

  const searchItem = (searchCandidate.closest("li") ||
    searchCandidate) as HTMLElement

  if (
    analyticsItem.parentElement &&
    searchItem.parentElement === analyticsItem.parentElement &&
    searchItem.nextElementSibling !== analyticsItem
  ) {
    searchItem.parentElement.insertBefore(
      analyticsItem,
      searchItem.nextElementSibling
    )
  }
}

const applyMenuAndActionVisibility = (access: AccessInfo) => {
  syncCustomIconsWithMedusa()
  moveAnalyticsAfterSearch()

  const { role, is_active, permissions } = access

  // Nếu tài khoản bị khóa, vô hiệu hóa thao tác trên trang
  if (!is_active) {
    document.querySelectorAll("button, a[href]").forEach((el) => {
      const htmlEl = el as HTMLElement
      if (!htmlEl.closest("nav")) {
        htmlEl.style.pointerEvents = "none"
        htmlEl.style.opacity = "0.4"
      }
    })
    return
  }

  // 1. Ẩn link Quản lý nhân sự nếu không phải Super Admin
  if (role !== "super_admin") {
    document.querySelectorAll('a[href*="/staff-access"]').forEach((el) => {
      const li = el.closest("li") || (el as HTMLElement)
      li.style.display = "none"
    })
  }

  // 2. Ẩn link Tổng quan & Báo cáo nếu là Staff
  if (role === "staff") {
    document
      .querySelectorAll('a[href*="/analytics"], a[href*="/reports"]')
      .forEach((el) => {
        const li = el.closest("li") || (el as HTMLElement)
        li.style.display = "none"
      })

    // 3. Ẩn các nút tạo mới / xóa trên các trang sản phẩm & khuyến mãi
    const canCreateProduct = permissions.includes("products:create")
    const canManagePromo = permissions.includes("promotions:manage")

    document.querySelectorAll("a, button").forEach((el) => {
      const text = (el.textContent || "").trim().toLowerCase()
      const href = el.getAttribute("href") || ""

      const isCreateAction =
        text.includes("create") ||
        text.includes("tạo") ||
        text.includes("add") ||
        text.includes("thêm") ||
        href.includes("/create")

      const isDeleteAction = text.includes("delete") || text.includes("xóa")

      if (
        (!canCreateProduct &&
          (window.location.pathname.includes("/products") ||
            href.includes("/products/create")) &&
          isCreateAction) ||
        (!canManagePromo &&
          (window.location.pathname.includes("/promotions") ||
            href.includes("/promotions/create")) &&
          isCreateAction) ||
        isDeleteAction
      ) {
        ;(el as HTMLElement).style.display = "none"
      }
    })
  }
}

const RoleGuardWidget = () => {
  const [access, setAccess] = useState<AccessInfo | null>(
    window.__STAFF_ACCESS__ || null
  )

  useEffect(() => {
    let active = true

    const syncAccess = async () => {
      try {
        const res = await fetch("/admin/staff-access/me", {
          credentials: "include",
        })
        if (!res.ok) return
        const data: AccessInfo = await res.json()
        if (!active) return

        window.__STAFF_ACCESS__ = data
        setAccess(data)
        applyMenuAndActionVisibility(data)
      } catch {
        // Bỏ qua nếu chưa sẵn sàng
      }
    }

    syncAccess()

    const rafId = requestAnimationFrame(() => {
  const current = window.__STAFF_ACCESS__
  if (current) {
    applyMenuAndActionVisibility(current)
  } else {
    syncCustomIconsWithMedusa()
    moveAnalyticsAfterSearch()
  }
})

    const observer = new MutationObserver(() => {
      const current = window.__STAFF_ACCESS__
      if (current) {
        observer.disconnect()
        applyMenuAndActionVisibility(current)
        observer.observe(document.body, {
          childList: true,
          subtree: true,
        })
      }
    })

    observer.observe(document.body, {
      childList: true,
      subtree: true,
    })

    return () => {
      active = false
      cancelAnimationFrame(rafId)
      observer.disconnect()
    }
  }, [])

  if (!access) {
    return null
  }

  const roleBadgeText =
    access.role === "super_admin"
      ? "Super Admin"
      : access.role === "admin"
      ? "Admin"
      : "Staff"

  return (
    <div className="mb-3 flex items-center justify-between rounded-md border border-ui-border-base bg-ui-bg-subtle px-3 py-1.5 text-xs text-ui-fg-subtle">
      <span>
        Vai trò hiện tại:{" "}
        <strong className="text-ui-fg-base">{roleBadgeText}</strong>
        {!access.is_active && (
          <span className="ml-2 text-red-600">(Tài khoản đang bị khóa)</span>
        )}
      </span>
      <span>{access.permissions.length} quyền khả dụng</span>
    </div>
  )
}

export const config = defineWidgetConfig({
  zone: ["product.list.before", "order.list.before"],
})

export default RoleGuardWidget