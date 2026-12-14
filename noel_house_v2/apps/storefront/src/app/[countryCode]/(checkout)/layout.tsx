import LocalizedClientLink from "@modules/common/components/localized-client-link"
import ChevronDown from "@modules/common/icons/chevron-down"
import HeaderSpacer from "@modules/layout/components/header-spacer"
import Footer from "@modules/layout/templates/footer"
import Nav from "@modules/layout/templates/nav"

export default function CheckoutLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="w-full bg-[#EFE8D8] relative small:min-h-screen">
      {/* Dùng chung header "viên thuốc" với các trang khác thay cho thanh
          trắng "MEDUSA STORE" mặc định của template */}
      <Nav />
      <HeaderSpacer />

      <div className="content-container">
        <LocalizedClientLink
          href="/cart"
          className="inline-flex items-center gap-x-2 text-small-semi text-ui-fg-subtle hover:text-ui-fg-base uppercase transition-colors"
          data-testid="back-to-cart-link"
        >
          <ChevronDown className="rotate-90" size={16} />
          <span>Back to shopping cart</span>
        </LocalizedClientLink>
      </div>

      <div
        className="relative checkout-fields"
        data-testid="checkout-container"
      >
        {children}
      </div>

      {/* Footer chung của storefront (đã bao gồm MedusaCTA + bản quyền) */}
      <Footer />
    </div>
  )
}
