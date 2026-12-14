export const ROLES = {
  SUPER_ADMIN: "super_admin",
  ADMIN: "admin",
  STAFF: "staff",
} as const

export type RoleType = (typeof ROLES)[keyof typeof ROLES]

export const PERMISSIONS = {
  // Dashboard & thống kê
  DASHBOARD_READ: "dashboard:read",

  // Sản phẩm & tồn kho
  PRODUCTS_READ: "products:read",
  PRODUCTS_CREATE: "products:create",
  PRODUCTS_UPDATE: "products:update",
  PRODUCTS_DELETE: "products:delete",

  // Danh mục & khuyến mãi
  CATEGORIES_MANAGE: "categories:manage",
  PROMOTIONS_MANAGE: "promotions:manage",

  // Đơn hàng & bình luận đơn hàng (làm sau)
  ORDERS_READ: "orders:read",
  ORDERS_UPDATE: "orders:update",
  ORDER_COMMENTS_CREATE: "order_comments:create",

  // Liên hệ khách hàng (Contact)
  CONTACTS_READ: "contacts:read",
  CONTACTS_REPLY: "contacts:reply",

  // Quản lý nhân sự & hệ thống (Chỉ Super Admin)
  USERS_MANAGE: "users:manage",
  SETTINGS_MANAGE: "settings:manage",
} as const

export type PermissionType = (typeof PERMISSIONS)[keyof typeof PERMISSIONS]

export const ROLE_PERMISSIONS: Record<RoleType, PermissionType[]> = {
  [ROLES.SUPER_ADMIN]: Object.values(PERMISSIONS),

  [ROLES.ADMIN]: [
    PERMISSIONS.DASHBOARD_READ,
    PERMISSIONS.PRODUCTS_READ,
    PERMISSIONS.PRODUCTS_CREATE,
    PERMISSIONS.PRODUCTS_UPDATE,
    PERMISSIONS.PRODUCTS_DELETE,
    PERMISSIONS.CATEGORIES_MANAGE,
    PERMISSIONS.PROMOTIONS_MANAGE,
    PERMISSIONS.ORDERS_READ,
    PERMISSIONS.ORDERS_UPDATE,
    PERMISSIONS.ORDER_COMMENTS_CREATE,
    PERMISSIONS.CONTACTS_READ,
    PERMISSIONS.CONTACTS_REPLY,
  ],

  [ROLES.STAFF]: [
    PERMISSIONS.PRODUCTS_READ,
    PERMISSIONS.ORDER_COMMENTS_CREATE,
    PERMISSIONS.CONTACTS_READ,
    PERMISSIONS.CONTACTS_REPLY,
  ],
}