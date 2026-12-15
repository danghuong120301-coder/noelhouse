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

const siteTitle = "Noelhouse - Trang trí Giáng sinh"
const siteDescription =
  "Cây thông, vòng nguyệt quế và phụ kiện trang trí Giáng sinh cao cấp cho ngôi nhà của bạn."

export const metadata: Metadata = {
  metadataBase: new URL(getBaseURL()),
  title: {
    default: siteTitle,
    template: "%s | Noelhouse",
  },
  description: siteDescription,
  openGraph: {
    title: siteTitle,
    description: siteDescription,
    siteName: "Noelhouse",
    type: "website",
    locale: "vi_VN",
    images: [
      {
        url: "/images/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "Noelhouse",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: siteTitle,
    description: siteDescription,
    images: ["/images/og-image.jpg"],
  },
}

export default function RootLayout(props: { children: React.ReactNode }) {
  return (
    <html lang="vi" data-mode="light" className={playfair.variable}>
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