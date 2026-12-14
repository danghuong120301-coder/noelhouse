import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { STAFF_ACCESS_MODULE } from "../../../../../modules/staff-access"
import StaffAccessModuleService from "../../../../../modules/staff-access/service"
import { ROLES, RoleType } from "../../../../../modules/staff-access/constants"

export async function PATCH(req: MedusaRequest, res: MedusaResponse) {
  const targetUserId = req.params.id
  const currentUserId = (req as any).auth_context?.actor_id
  const { role, is_active } = req.body as {
    role?: RoleType
    is_active?: boolean
  }

  if (targetUserId === currentUserId && is_active === false) {
    return res.status(400).json({
      message: "Bạn không thể tự vô hiệu hóa tài khoản của chính mình.",
    })
  }

  if (role && !Object.values(ROLES).includes(role)) {
    return res.status(400).json({ message: "Vai trò không hợp lệ." })
  }

  const staffAccessService: StaffAccessModuleService = req.scope.resolve(
    STAFF_ACCESS_MODULE
  )

  const existingRecords: any[] = await staffAccessService.listUserRoles({
    user_id: targetUserId,
  })

  if (existingRecords.length === 0) {
    const created = await staffAccessService.createUserRoles({
      user_id: targetUserId,
      role: role || ROLES.STAFF,
      is_active: is_active !== undefined ? is_active : true,
    })
    return res.json({ user_role: created })
  }

  const updated = await staffAccessService.updateUserRoles({
    id: existingRecords[0].id,
    ...(role !== undefined ? { role } : {}),
    ...(is_active !== undefined ? { is_active } : {}),
  })

  return res.json({ user_role: updated })
}