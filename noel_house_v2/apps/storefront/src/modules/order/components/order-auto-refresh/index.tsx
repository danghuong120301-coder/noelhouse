"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"

type OrderAutoRefreshProps = {
  intervalMs?: number
  isFinalStatus?: boolean
}

export default function OrderAutoRefresh({
  intervalMs = 4000,
  isFinalStatus = false,
}: OrderAutoRefreshProps) {
  const router = useRouter()

  useEffect(() => {
    if (isFinalStatus) return

    const refreshIfVisible = () => {
      if (document.visibilityState === "visible") {
        router.refresh()
      }
    }

    const timer = setInterval(refreshIfVisible, intervalMs)
    document.addEventListener("visibilitychange", refreshIfVisible)

    return () => {
      clearInterval(timer)
      document.removeEventListener("visibilitychange", refreshIfVisible)
    }
  }, [router, intervalMs, isFinalStatus])

  return null
}