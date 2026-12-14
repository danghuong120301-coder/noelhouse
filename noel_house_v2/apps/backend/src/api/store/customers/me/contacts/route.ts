import {
  AuthenticatedMedusaRequest,
  MedusaResponse,
} from "@medusajs/framework/http"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { CONTACT_MODULE } from "../../../../../modules/contact"
import ContactModuleService from "../../../../../modules/contact/service"

export async function GET(
  req: AuthenticatedMedusaRequest,
  res: MedusaResponse
) {
  const customerId = req.auth_context?.actor_id
  if (!customerId) {
    return res.status(401).json({ message: "Chưa đăng nhập." })
  }

  const query = req.scope.resolve(ContainerRegistrationKeys.QUERY)
  const { data: customers } = await query.graph({
    entity: "customer",
    fields: ["id", "email"],
    filters: { id: customerId },
  })

  const customerEmail = (customers?.[0]?.email || "").trim().toLowerCase()
  const contactService: ContactModuleService = req.scope.resolve(CONTACT_MODULE)

  const allContacts = await contactService.listContactMessages(
    {},
    { order: { created_at: "DESC" } }
  )

  const matched = allContacts.filter(
    (item) =>
      item.customer_id === customerId ||
      (customerEmail && item.email.trim().toLowerCase() === customerEmail)
  )

  return res.json({
    contacts: matched,
  })
}