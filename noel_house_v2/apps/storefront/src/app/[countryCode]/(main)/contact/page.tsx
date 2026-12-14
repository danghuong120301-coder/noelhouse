import { Metadata } from "next"
import { STORE_NAME } from "@lib/util/site"
import { retrieveCustomer } from "@lib/data/customer"
import ContactForm from "./contact-form"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Contact",
  description: `How to contact ${STORE_NAME}.`,
}

export default async function ContactPage() {
  const customer = await retrieveCustomer().catch(() => null)
  const fullName = [customer?.first_name, customer?.last_name]
    .filter(Boolean)
    .join(" ")
    .trim()

  return (
    <main className="w-full">
      <ContactForm
        initialCustomer={
          customer
            ? {
                id: customer.id,
                name: fullName,
                email: customer.email || "",
                phone: customer.phone || "",
              }
            : null
        }
      />

      <p className="text-center text-sm text-[#5b554b]/80 pb-12">
        Mọi thắc mắc về đơn hàng, vận chuyển hay đổi trả, xin vui lòng liên hệ bộ phận chăm sóc khách hàng {STORE_NAME} kèm theo mã đơn hàng.
      </p>
    </main>
  )
}