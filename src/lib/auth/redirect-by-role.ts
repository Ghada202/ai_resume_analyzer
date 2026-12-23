export type UserRole = "CANDIDATE" | "ADMIN";

export function getDashboardPath(role: UserRole): string {
  switch (role) {
    case "ADMIN":
      return "/admin/dashboard";

    case "CANDIDATE":
      return "/dashboard";

    default:
      return "/login";
  }
}
