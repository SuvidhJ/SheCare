
export const ROLES = {
  STUDENT: "student",
  ADMIN: "admin",
  WARDEN: "admin", 
} as const;

export type Role = "student" | "admin";

/**
 * Email domain requirements for each role
 */
export const EMAIL_DOMAINS = {
  student: "@uni.com",
  admin: "@hostel.com",
} as const;


export const ROLE_NAMES = {
  student: "Student",
  admin: "Warden",
} as const;

export const ROLE_ROUTES = {
  student: "/student",
  admin: "/admin",
  counselor: "/counselor",
} as const;


export function validateEmailForRole(email: string, role: Role): boolean {
  const domain = EMAIL_DOMAINS[role as keyof typeof EMAIL_DOMAINS];
  if (!domain) return false;
  return email.toLowerCase().endsWith(domain);
}

export function getRoleName(role: Role): string {
  return ROLE_NAMES[role] || role;
}

export function getDashboardRoute(role: Role): string {
  const prefix = ROLE_ROUTES[role];
  return prefix ? `${prefix}/dashboard` : "/";
}

export function hasRoleAccess(userRole: Role, allowedRoles: Role[]): boolean {
  return allowedRoles.includes(userRole);
}


export const URL_ROLE_MAP: Record<string, Role> = {
  student: "student",
  warden: "admin",
  admin: "admin", // Support legacy admin param
};

export function getRoleFromUrlParam(param: string | null): Role | null {
  if (!param) return null;
  return URL_ROLE_MAP[param.toLowerCase()] || null;
}

export function getRoleUrlParam(role: Role): string {
  if (role === "admin") return "warden";
  return role;
}
