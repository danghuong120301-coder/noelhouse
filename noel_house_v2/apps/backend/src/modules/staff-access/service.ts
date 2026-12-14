import { MedusaService } from "@medusajs/framework/utils"
import UserRole from "./models/user-role"
import {
  PermissionType,
  ROLE_PERMISSIONS,
  ROLES,
  RoleType,
} from "./constants"

class StaffAccessModuleService extends MedusaService({
  UserRole,
}) {
  async getUserAccess(userId: string) {
    const records = await this.listUserRoles({ user_id: userId })
    const record = records[0]

    // Nếu user đã có sẵn từ trước khi cài phân quyền, tạm mặc định super_admin
    if (!record) {
      return {
        role: ROLES.SUPER_ADMIN as RoleType,
        is_active: true,
        permissions: ROLE_PERMISSIONS[ROLES.SUPER_ADMIN],
      }
    }

    const role = record.role as RoleType
    const permissions = record.is_active ? ROLE_PERMISSIONS[role] || [] : []

    return {
      role,
      is_active: record.is_active,
      permissions,
    }
  }

  async hasPermission(
    userId: string,
    permission: PermissionType
  ): Promise<boolean> {
    const access = await this.getUserAccess(userId)
    if (!access.is_active) return false
    return access.permissions.includes(permission)
  }
}

export default StaffAccessModuleService