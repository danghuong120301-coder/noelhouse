import { defineWidgetConfig } from "@medusajs/admin-sdk"

const NEW_TITLE = "Chào mừng đến với trang quản trị NoelHouse"
const CLOUD_BG_URL =
  "https://images.unsplash.com/photo-1513002749550-c59d786b8e6c?fm=jpg&q=80&w=2400&auto=format&fit=crop"

const STYLE_ID = "noelhouse-glass-login-style"
const BG_ID = "noelhouse-animated-clouds-bg"
const CARD_ID = "noelhouse-glass-login-card"
const LOGO_ATTR = "data-noelhouse-login-logo"

const isOnLoginPage = () => {
  if (typeof window === "undefined") return false
  return window.location.pathname.includes("/login")
}

const ensureBrandFonts = () => {
  if (document.getElementById("noelhouse-brand-fonts")) return
  const link = document.createElement("link")
  link.id = "noelhouse-brand-fonts"
  link.rel = "stylesheet"
  link.href =
    "https://fonts.googleapis.com/css2?family=Fredoka:wght@700&family=Plus+Jakarta+Sans:wght@400;500;600&family=Titan+One&display=swap"
  document.head.appendChild(link)
}

const ensureLoginStyles = () => {
  if (document.getElementById(STYLE_ID)) return

  const style = document.createElement("style")
  style.id = STYLE_ID
  style.textContent = `
    @keyframes noelhouseCloudPan {
      0% {
        transform: translate3d(-2.5%, -1%, 0) scale(1.06);
      }
      50% {
        transform: translate3d(2.5%, 1.5%, 0) scale(1.09);
      }
      100% {
        transform: translate3d(-2.5%, -1%, 0) scale(1.06);
      }
    }

    #${BG_ID} {
      position: fixed;
      inset: 0;
      z-index: 0;
      pointer-events: none;
      overflow: hidden;
      background-color: #9ecae6;
    }

    #${BG_ID} .cloud-photo-layer {
      position: absolute;
      inset: -8%;
      background-image: url("${CLOUD_BG_URL}");
      background-size: cover;
      background-position: center;
      background-repeat: no-repeat;
      will-change: transform;
      animation: noelhouseCloudPan 26s ease-in-out infinite;
    }

    #${BG_ID} .cloud-soft-overlay {
      position: absolute;
      inset: 0;
      background: linear-gradient(
        180deg,
        rgba(173, 216, 242, 0.2) 0%,
        rgba(235, 247, 255, 0.24) 60%,
        rgba(255, 255, 255, 0.34) 100%
      );
    }

    #${CARD_ID} {
      position: relative;
      z-index: 10;
      width: 92vw;
      max-width: 390px;
      background: linear-gradient(
        160deg,
        rgba(235, 248, 255, 0.78) 0%,
        rgba(255, 255, 255, 0.64) 55%,
        rgba(242, 250, 255, 0.72) 100%
      );
      backdrop-filter: blur(18px) saturate(135%);
      -webkit-backdrop-filter: blur(18px) saturate(135%);
      border: 1px solid rgba(255, 255, 255, 0.85);
      border-radius: 22px;
      padding: 34px 32px;
      box-shadow:
        0 20px 50px rgba(15, 23, 42, 0.14),
        0 6px 18px rgba(18, 63, 54, 0.08),
        inset 0 1px 0 rgba(255, 255, 255, 0.92);
    }

    #${CARD_ID} form,
    #${CARD_ID} form > div,
    #${CARD_ID} .w-full.max-w-\\[280px\\],
    #${CARD_ID} .max-w-\\[280px\\] {
      width: 100% !important;
      max-width: 100% !important;
    }

    #${CARD_ID} input,
    #${CARD_ID} form [class*="border"],
    #${CARD_ID} form [class*="shadow"] {
      border: none !important;
      outline: none !important;
      box-shadow: none !important;
    }

    #${CARD_ID} input {
      height: 40px !important;
      font-size: 13.5px !important;
      font-family: 'Plus Jakarta Sans', sans-serif !important;
      color: #1e293b !important;
      background-color: rgba(255, 255, 255, 0.78) !important;
      border-radius: 10px !important;
    }

    #${CARD_ID} input:focus {
      background-color: rgba(255, 255, 255, 0.94) !important;
      box-shadow: 0 0 0 2px rgba(18, 63, 54, 0.14) !important;
    }

    #${CARD_ID} button[type="submit"] {
      height: 40px !important;
      font-size: 13.5px !important;
      font-weight: 500 !important;
      font-family: 'Plus Jakarta Sans', sans-serif !important;
      background-color: #18181b !important;
      color: #ffffff !important;
      border: none !important;
      border-radius: 10px !important;
      box-shadow: 0 6px 16px rgba(24, 24, 27, 0.18) !important;
    }
  `
  document.head.appendChild(style)
}

const ensureCloudsBackground = () => {
  if (document.getElementById(BG_ID)) return

  const bg = document.createElement("div")
  bg.id = BG_ID

  const photoLayer = document.createElement("div")
  photoLayer.className = "cloud-photo-layer"

  const softOverlay = document.createElement("div")
  softOverlay.className = "cloud-soft-overlay"

  bg.appendChild(photoLayer)
  bg.appendChild(softOverlay)
  document.body.prepend(bg)
}

const createNoelHouseLogo = () => {
  const wrapper = document.createElement("div")
  wrapper.setAttribute(LOGO_ATTR, "true")
  wrapper.style.display = "flex"
  wrapper.style.justifyContent = "center"
  wrapper.style.alignItems = "center"
  wrapper.style.margin = "0 auto 14px auto"

  const text = document.createElement("span")
  text.textContent = "NOELHOUSE"
  text.style.fontFamily = "'Titan One', 'Fredoka', cursive, sans-serif"
  text.style.fontWeight = "900"
  text.style.fontSize = "32px"
  text.style.lineHeight = "1.1"
  text.style.letterSpacing = "0.05em"
  text.style.textTransform = "uppercase"
  text.style.color = "#FFD166"
  text.style.webkitTextStroke = "1.8px #000000"
  text.style.filter = "drop-shadow(2.5px 2.5px 0px rgba(0, 0, 0, 1))"
  text.style.userSelect = "none"

  wrapper.appendChild(text)
  return wrapper
}

const styleTitleElement = (el: HTMLElement) => {
  if (el.getAttribute("data-noelhouse-styled") === "true") return
  el.setAttribute("data-noelhouse-styled", "true")
  el.textContent = NEW_TITLE
  el.style.fontFamily = "'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif"
  el.style.fontWeight = "500"
  el.style.fontSize = "16.5px"
  el.style.lineHeight = "1.35"
  el.style.letterSpacing = "-0.01em"
  el.style.color = "#1e293b"
  el.style.whiteSpace = "nowrap"
  el.style.textAlign = "center"
  el.style.display = "block"
  el.style.width = "100%"
  el.style.marginBottom = "4px"
}

const cleanupAllLoginBranding = () => {
  const bg = document.getElementById(BG_ID)
  if (bg) bg.remove()

  const style = document.getElementById(STYLE_ID)
  if (style) style.remove()

  const card = document.getElementById(CARD_ID)
  if (card) {
    card.removeAttribute("id")
    card.style.width = ""
    card.style.maxWidth = ""
    card.style.padding = ""
  }

  const logo = document.querySelector(`[${LOGO_ATTR}="true"]`)
  if (logo) logo.remove()
}

const verifyActiveStaffSession = async () => {
  if (typeof window === "undefined") return
  if (window.location.pathname.includes("/login")) return

  try {
    const res = await fetch("/admin/staff-access/me", {
      credentials: "include",
    })
    if (res.status === 403) {
      await fetch("/auth/session", {
        method: "DELETE",
        credentials: "include",
      }).catch(() => null)
      window.location.href = "/app/login"
      return
    }
    if (res.ok) {
      const data = await res.json()
      if (data.is_active === false) {
        await fetch("/auth/session", {
          method: "DELETE",
          credentials: "include",
        }).catch(() => null)
        window.location.href = "/app/login"
      }
    }
  } catch {
    // Bỏ qua lỗi mạng tạm thời
  }
}

const syncBrandingForCurrentRoute = (): boolean => {
  if (!isOnLoginPage()) {
    cleanupAllLoginBranding()
    return true
  }

  const form = document.querySelector("form") as HTMLFormElement | null
  if (!form) return false

  let titleEl: HTMLElement | null = null
  const nodes = document.querySelectorAll("h1, h2, h3, p")
  for (let i = 0; i < nodes.length; i++) {
    const el = nodes[i] as HTMLElement
    const txt = (el.textContent || "").trim()
    if (
      txt === "Chào mừng đến với Medusa" ||
      txt === "Welcome to Medusa" ||
      txt === NEW_TITLE
    ) {
      titleEl = el
      break
    }
  }

  if (!titleEl) return false

  ensureBrandFonts()
  ensureLoginStyles()
  ensureCloudsBackground()
  styleTitleElement(titleEl)

  if (!document.getElementById(CARD_ID)) {
    let wrapper: HTMLElement | null = form.parentElement
    while (
      wrapper &&
      wrapper !== document.body &&
      !wrapper.contains(titleEl)
    ) {
      wrapper = wrapper.parentElement
    }
    const targetContainer = wrapper || form.parentElement
    if (targetContainer && targetContainer !== document.body) {
      targetContainer.id = CARD_ID
    }
  }

  if (!document.querySelector(`[${LOGO_ATTR}="true"]`)) {
    const card = document.getElementById(CARD_ID) || document.body
    const svg = card.querySelector("svg")
    const iconBox = svg
      ? (svg.closest("div.mb-4") as HTMLElement | null) ||
        (svg.parentElement as HTMLElement | null)
      : null

    if (iconBox && iconBox !== document.body) {
      iconBox.replaceWith(createNoelHouseLogo())
    }
  }

  return true
}

if (typeof window !== "undefined") {
  let lastHref = window.location.href

  const runBurst = () => {
    let attempts = 0
    const maxAttempts = 25
    const timer = window.setInterval(() => {
      attempts += 1
      const done = syncBrandingForCurrentRoute()
      if (done || attempts >= maxAttempts) {
        window.clearInterval(timer)
      }
    }, 150)
  }

  runBurst()

  window.addEventListener("popstate", runBurst)
  window.setInterval(() => {
    if (window.location.href !== lastHref) {
      lastHref = window.location.href
      runBurst()
    }
  }, 300)
}

const LoginBrandingWidget = () => null

export const config = defineWidgetConfig({
  zone: "order.list.before",
})

export default LoginBrandingWidget