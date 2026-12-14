import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { CONTACT_MODULE } from "../../../modules/contact"
import ContactModuleService from "../../../modules/contact/service"

export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const contactService: ContactModuleService = req.scope.resolve(CONTACT_MODULE)

  const contacts = await contactService.listContactMessages(
    {},
    { order: { created_at: "DESC" } }
  )

  return res.json({ contacts })
}