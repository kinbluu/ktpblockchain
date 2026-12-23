export function isAdminRole(role: string | null | undefined): boolean {
  const normalized = role?.toLowerCase().trim()
  return normalized === "admin" || normalized === "super_admin"
}
