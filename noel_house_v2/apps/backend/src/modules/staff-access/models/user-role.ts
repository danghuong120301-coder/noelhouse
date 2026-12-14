import { model } from "@medusajs/framework/utils"
import { ROLES } from "../constants"

const UserRole = model.define("user_role", {
  id: model.id().primaryKey(),
  user_id: model.text().unique(),
  role: model.enum(Object.values(ROLES)).default(ROLES.STAFF),
  is_active: model.boolean().default(true),
})

export default UserRole