import { Cormorant_Garamond, Great_Vibes } from "next/font/google"
import { getBaseURL } from "@lib/util/env"
import { Metadata } from "next"
import { Playfair_Display } from "next/font/google"
import "styles/globals.css"
import { Toaster } from "sonner"

// Import Playfair Display bao gồm cả chữ đứng & chữ nghiêng bay bổng
const playfair = Playfair_Display({
  subsets: ["latin"],
  style: ["normal", "italic"],
  weight: ["400", "500", "600"],
  variable: "--font-playfair",
  display: "swap",
})

const greatVibes = Great_Vibes({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-script",
  display: "swap",
})

export const metadata: Metadata = {
  metadataBase: new URL(getBaseURL()),
}

export default function RootLayout(props: { children: React.ReactNode }) {
  return (
    <html lang="en" data-mode="light" className={playfair.variable}>
      <head>
        <link rel="ucp" href="/.well-known/ucp" />
      </head>
      {/* Nền chung của toàn storefront: be #EBD5B8. Các section trang chủ
          (hero, giftbox, commitments...) và checkout đều tự set nền riêng nên
          nền này chủ yếu hiện ở trang All products, product, cart, account. */}
      <body className="bg-[#EFE8D8]">
        <main className="relative">{props.children}</main>
        <Toaster position="top-right" richColors closeButton />
      </body>
    </html>
  )
}