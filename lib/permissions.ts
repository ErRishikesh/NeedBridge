/**
 * Permissions System for NeedBridge
 *
 * Role hierarchy:
 *  - ngo_admin  → full access: needs CRUD, volunteer management, reports, upload, map
 *  - volunteer  → limited: view own tasks, update task status, view open needs, chatbot
 *  - super_admin → everything (future)
 */

import type { AppUser } from "./types";

export type Permission =
  | "needs:create"
  | "needs:view"
  | "needs:assign"
  | "needs:delete"
  | "volunteers:manage"
  | "volunteers:view"
  | "tasks:accept"
  | "tasks:update"
  | "tasks:view_all"
  | "reports:view"
  | "upload:survey"
  | "map:view"
  | "chatbot:use"
  | "dashboard:ngo"
  | "dashboard:volunteer";

// ─── Role → Permission Matrix ──────────────────────────────────
const ROLE_PERMISSIONS: Record<string, Permission[]> = {
  ngo_admin: [
    "needs:create", "needs:view", "needs:assign", "needs:delete",
    "volunteers:manage", "volunteers:view",
    "tasks:view_all",
    "reports:view",
    "upload:survey",
    "map:view",
    "chatbot:use",
    "dashboard:ngo",
  ],
  volunteer: [
    "needs:view",
    "volunteers:view",
    "tasks:accept", "tasks:update",
    "map:view",
    "chatbot:use",
    "dashboard:volunteer",
  ],
  super_admin: [
    "needs:create", "needs:view", "needs:assign", "needs:delete",
    "volunteers:manage", "volunteers:view",
    "tasks:accept", "tasks:update", "tasks:view_all",
    "reports:view",
    "upload:survey",
    "map:view",
    "chatbot:use",
    "dashboard:ngo",
    "dashboard:volunteer",
  ],
};

// ─── Check if a user has a specific permission ─────────────────
export function hasPermission(user: AppUser | null, permission: Permission): boolean {
  if (!user) return false;
  const perms = ROLE_PERMISSIONS[user.role] || [];
  return perms.includes(permission);
}

// ─── Check multiple permissions (all must match) ───────────────
export function hasAllPermissions(user: AppUser | null, permissions: Permission[]): boolean {
  return permissions.every((p) => hasPermission(user, p));
}

// ─── Check multiple permissions (at least one must match) ──────
export function hasAnyPermission(user: AppUser | null, permissions: Permission[]): boolean {
  return permissions.some((p) => hasPermission(user, p));
}

// ─── Get all permissions for a role ───────────────────────────
export function getRolePermissions(role: string): Permission[] {
  return ROLE_PERMISSIONS[role] || [];
}

// ─── Route access rules ────────────────────────────────────────
export const ROUTE_PERMISSIONS: Record<string, Permission[]> = {
  "/dashboard": [],                          // any authenticated user
  "/map": ["map:view"],
  "/upload": ["upload:survey"],
  "/reports": ["reports:view"],
  "/volunteers": ["volunteers:view"],
  "/chatbot": ["chatbot:use"],
};

export function canAccessRoute(user: AppUser | null, route: string): boolean {
  if (!user) return false;
  const required = ROUTE_PERMISSIONS[route] ?? [];
  if (required.length === 0) return true; // authenticated only
  return hasAllPermissions(user, required);
}

// ─── UI helper: role display info ─────────────────────────────
export function getRoleInfo(role: string) {
  switch (role) {
    case "ngo_admin":
      return { label: "NGO Admin", color: "text-green-700", bg: "bg-green-100", badge: "green" };
    case "volunteer":
      return { label: "Volunteer", color: "text-blue-700", bg: "bg-blue-100", badge: "blue" };
    case "super_admin":
      return { label: "Super Admin", color: "text-purple-700", bg: "bg-purple-100", badge: "purple" };
    default:
      return { label: "User", color: "text-gray-700", bg: "bg-gray-100", badge: "gray" };
  }
}

