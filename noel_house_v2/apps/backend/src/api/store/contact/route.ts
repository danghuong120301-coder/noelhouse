import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { CONTACT_MODULE } from "../../../modules/contact"
import ContactModuleService from "../../../modules/contact/service"

export async function POST(req: MedusaRequest, res: MedusaResponse) {
  const contactService: ContactModuleService = req.scope.resolve(CONTACT_MODULE)

  const body = (req.body || {}) as {
    name?: string
    email?: string
    phone?: string
    message?: string
    customer_id?: string | null
  }

  const name = (body.name || "").trim()
  const email = (body.email || "").trim().toLowerCase()
  const phone = (body.phone || "").trim() || null
  const message = (body.message || "").trim()

  if (!name || !email || !message) {
    return res.status(400).json({
      message: "Vui lòng nhập đầy đủ họ tên, email và nội dung lời nhắn.",
    })
  }

  const authCustomerId = (req as any).auth_context?.actor_id || body.customer_id || null

  const created = await contactService.createContactMessages({
    customer_id: authCustomerId,
    name,
    email,
    phone,
    message,
    status: "pending",
    admin_reply: null,
    replied_at: null,
  })

  return res.status(201).json({
    contact: created,
  })
}