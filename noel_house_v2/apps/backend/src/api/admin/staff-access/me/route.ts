import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { STAFF_ACCESS_MODULE } from "../../../../modules/staff-access"
import StaffAccessModuleService from "../../../../modules/staff-access/service"

export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const userId = (req as any).auth_context?.actor_id

  if (!userId) {
    return res.status(401).json({ message: "Unauthorized" })
  }

  const staffAccessService: StaffAccessModuleService = req.scope.resolve(
    STAFF_ACCESS_MODULE
  )

  const access = await staffAccessService.getUserAccess(userId)

  return res.json({
    user_id: userId,
    role: access.role,
    is_active: access.is_active,
    permissions: access.permissions,
  })
}