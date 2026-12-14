import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { CONTACT_MODULE } from "../../../../../modules/contact"
import ContactModuleService from "../../../../../modules/contact/service"
import { sendContactReplyEmail } from "../../../../../utils/send-contact-reply-email"

export async function POST(req: MedusaRequest, res: MedusaResponse) {
  const { id } = req.params
  const { reply } = (req.body || {}) as { reply?: string }
  const cleanReply = (reply || "").trim()

  if (!cleanReply) {
    return res.status(400).json({ message: "Vui lòng nhập nội dung phản hồi." })
  }

  const contactService: ContactModuleService = req.scope.resolve(CONTACT_MODULE)
  const existing = await contactService.retrieveContactMessage(id)

  if (!existing) {
    return res.status(404).json({ message: "Không tìm thấy lời nhắn liên hệ." })
  }

  const updated = await contactService.updateContactMessages({
    id,
    status: "replied",
    admin_reply: cleanReply,
    replied_at: new Date(),
  })

  const emailResult = await sendContactReplyEmail({
    to: existing.email,
    customerName: existing.name,
    originalMessage: existing.message,
    replyContent: cleanReply,
  })

  return res.json({
    contact: updated,
    email_sent: emailResult.sent,
    email_note: emailResult.reason || null,
  })
}