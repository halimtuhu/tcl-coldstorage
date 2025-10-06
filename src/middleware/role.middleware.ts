import { Role } from "@/domain/entities/user.entity";
import { AuthenticatedUser } from "./auth.middleware";

export function hasRole(user: AuthenticatedUser | null, allowedRoles: Role[]): boolean {
  if (!user) return false;
  return allowedRoles.includes(user.role);
}

export function isAdmin(user: AuthenticatedUser | null): boolean {
  return hasRole(user, [Role.ADMIN]);
}

export function isManager(user: AuthenticatedUser | null): boolean {
  return hasRole(user, [Role.ADMIN, Role.MANAGER]);
}

export function isViewer(user: AuthenticatedUser | null): boolean {
  return hasRole(user, [Role.ADMIN, Role.MANAGER, Role.VIEWER]);
}
