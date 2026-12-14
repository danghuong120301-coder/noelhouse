import { model } from "@medusajs/framework/utils"

const ContactMessage = model.define("contact_message", {
  id: model.id().primaryKey(),
  customer_id: model.text().nullable(),
  name: model.text(),
  email: model.text(),
  phone: model.text().nullable(),
  message: model.text(),
  status: model.enum(["pending", "replied"]).default("pending"),
  admin_reply: model.text().nullable(),
  replied_at: model.dateTime().nullable(),
})

export default ContactMessage