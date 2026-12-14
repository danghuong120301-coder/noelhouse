import { defineWidgetConfig } from "@medusajs/admin-sdk"
import { useEffect } from "react"

const HideDefaultProductExportWidget = () => {
  useEffect(() => {
    const syncExportButtons = () => {
      const buttons = Array.from(document.querySelectorAll("button"))
      for (const btn of buttons) {
        const el = btn as HTMLElement
        if (el.dataset.customExport === "true") {
          el.style.display = ""
          continue
        }

        const label = (el.textContent || "").trim().toLowerCase()
        const isExportBtn = label === "export" || label === "xuất"
        if (!isExportBtn) continue

        // Không ẩn nút "Xuất" nằm bên trong modal / dialog
        if (el.closest('[role="dialog"]')) {
          el.style.display = ""
        } else {
          el.style.display = "none"
        }
      }
    }

    syncExportButtons()
    const observer = new MutationObserver(syncExportButtons)
    observer.observe(document.body, { childList: true, subtree: true })

    return () => observer.disconnect()
  }, [])

  return null
}

export const config = defineWidgetConfig({
  zone: "product.list.before",
})

export default HideDefaultProductExportWidget