/**
 * Shared enums for MCP tool parameters
 *
 * These enums provide LLM-friendly schemas by exposing valid values directly
 * in the JSON Schema, rather than relying on documentation strings.
 */

import { z } from "zod";

// ============================================================================
// ItemCategory - Categories for 1Password items
// ============================================================================

export const ItemCategoryEnum = z.enum([
  "LOGIN",
  "SECURE_NOTE",
  "CREDIT_CARD",
  "IDENTITY",
  "PASSWORD",
  "DOCUMENT",
  "BANK_ACCOUNT",
  "DATABASE",
  "DRIVER_LICENSE",
  "EMAIL_ACCOUNT",
  "MEMBERSHIP",
  "OUTDOOR_LICENSE",
  "PASSPORT",
  "REWARD_PROGRAM",
  "SERVER",
  "SOCIAL_SECURITY_NUMBER",
  "SOFTWARE_LICENSE",
  "SSH_KEY",
  "WIRELESS_ROUTER",
  "API_CREDENTIAL",
  "MEDICAL_RECORD",
]);

export type ItemCategory = z.infer<typeof ItemCategoryEnum>;

// ============================================================================
// VaultPermission - Permissions for vault access
// ============================================================================

export const VaultPermissionEnum = z.enum([
  "allow_viewing",
  "allow_editing",
  "allow_managing",
]);

export type VaultPermission = z.infer<typeof VaultPermissionEnum>;

/**
 * Convert an array of VaultPermissions to a comma-separated string
 */
export function permissionsToString(permissions: VaultPermission[]): string {
  return permissions.join(",");
}

// ============================================================================
// ShareExpiry - Expiration duration for shared item links
// ============================================================================

export const ShareExpiryEnum = z.enum(["1h", "1d", "7d", "14d", "30d"]);

export type ShareExpiry = z.infer<typeof ShareExpiryEnum>;

// ============================================================================
// TokenExpiry - Expiration duration for tokens
// ============================================================================

export const TokenExpiryEnum = z.enum(["30d", "1y", "never"]);

export type TokenExpiry = z.infer<typeof TokenExpiryEnum>;

// ============================================================================
// EventFeature - Event types for Events API subscriptions
// ============================================================================

export const EventFeatureEnum = z.enum([
  "signinattempts",
  "itemusages",
  "auditevents",
]);

export type EventFeature = z.infer<typeof EventFeatureEnum>;

// ============================================================================
// GroupUserRole - Roles for users within groups
// ============================================================================

export const GroupUserRoleEnum = z.enum(["member", "manager"]);

export type GroupUserRole = z.infer<typeof GroupUserRoleEnum>;
