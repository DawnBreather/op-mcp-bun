/**
 * Vault management tools for 1Password
 */

import { z } from "zod";
import { defineTool, jsonResult, textResult } from "./base.js";
import { VaultPermissionEnum, permissionsToString } from "./enums.js";

// ============================================================================
// vault_list Tool
// ============================================================================

export const vaultListTool = defineTool({
  name: "vault_list",
  description:
    "List all vaults accessible to the current user. Returns vault ID, name, and description for each vault.",
  inputSchema: z.object({}),
  async execute(_params, client) {
    const result = await client.vaultList();
    return jsonResult(result);
  },
});

// ============================================================================
// vault_get Tool
// ============================================================================

export const vaultGetTool = defineTool({
  name: "vault_get",
  description:
    "Get detailed information about a specific vault by name or ID. Returns vault metadata including item count, creation date, and permissions.",
  inputSchema: z.object({
    vault: z.string().describe("The name or ID of the vault to retrieve."),
  }),
  async execute(params, client) {
    const result = await client.vaultGet(params.vault);
    return jsonResult(result);
  },
});

// ============================================================================
// vault_create Tool
// ============================================================================

export const vaultCreateTool = defineTool({
  name: "vault_create",
  description:
    "Create a new vault in 1Password. Requires appropriate permissions in the account.",
  inputSchema: z.object({
    name: z.string().describe("The name for the new vault."),
    description: z.string().optional().describe("Optional description for the vault."),
    icon: z
      .string()
      .optional()
      .describe("Optional icon for the vault (e.g., 'airplane', 'bank', 'cloud')."),
    allow_admins_to_manage: z
      .boolean()
      .optional()
      .describe("If true, allow admins to manage the vault."),
  }),
  async execute(params, client) {
    const result = await client.vaultCreate(
      params.name,
      params.description,
      params.icon,
      params.allow_admins_to_manage
    );
    return jsonResult(result);
  },
});

// ============================================================================
// vault_edit Tool
// ============================================================================

export const vaultEditTool = defineTool({
  name: "vault_edit",
  description:
    "Edit an existing vault's name, description, or icon. Requires appropriate permissions.",
  inputSchema: z.object({
    vault: z.string().describe("The name or ID of the vault to edit."),
    name: z.string().optional().describe("New name for the vault."),
    description: z.string().optional().describe("New description for the vault."),
    icon: z.string().optional().describe("New icon for the vault."),
    travel_mode: z
      .boolean()
      .optional()
      .describe("Whether to enable travel mode for the vault."),
  }),
  async execute(params, client) {
    const result = await client.vaultEdit(
      params.vault,
      params.name,
      params.description,
      params.icon,
      params.travel_mode
    );
    return jsonResult(result);
  },
});

// ============================================================================
// vault_delete Tool
// ============================================================================

export const vaultDeleteTool = defineTool({
  name: "vault_delete",
  description:
    "Delete a vault and all its contents. WARNING: This action is irreversible. All items in the vault will be permanently deleted.",
  inputSchema: z.object({
    vault: z.string().describe("The name or ID of the vault to delete."),
  }),
  async execute(params, client) {
    const result = await client.vaultDelete(params.vault);
    return textResult(result);
  },
});

// ============================================================================
// vault_user_list Tool
// ============================================================================

export const vaultUserListTool = defineTool({
  name: "vault_user_list",
  description:
    "List all users who have access to a specific vault and their permission levels.",
  inputSchema: z.object({
    vault: z.string().describe("The name or ID of the vault."),
  }),
  async execute(params, client) {
    const result = await client.vaultUserList(params.vault);
    return jsonResult(result);
  },
});

// ============================================================================
// vault_user_grant Tool
// ============================================================================

export const vaultUserGrantTool = defineTool({
  name: "vault_user_grant",
  description:
    "Grant a user access to a vault with specified permissions. Multiple permissions can be combined.",
  inputSchema: z.object({
    vault: z.string().describe("The name or ID of the vault."),
    user: z.string().describe("The user's email, name, or ID."),
    permissions: z
      .array(VaultPermissionEnum)
      .optional()
      .describe("Permissions to grant. Multiple permissions can be specified."),
  }),
  async execute(params, client) {
    const permissionsStr = params.permissions
      ? permissionsToString(params.permissions)
      : undefined;
    const result = await client.vaultUserGrant(params.vault, params.user, permissionsStr);
    return textResult(result);
  },
});

// ============================================================================
// vault_user_revoke Tool
// ============================================================================

export const vaultUserRevokeTool = defineTool({
  name: "vault_user_revoke",
  description:
    "Revoke a user's access to a vault. The user will no longer be able to view or modify items in this vault.",
  inputSchema: z.object({
    vault: z.string().describe("The name or ID of the vault."),
    user: z.string().describe("The user's email, name, or ID."),
  }),
  async execute(params, client) {
    const result = await client.vaultUserRevoke(params.vault, params.user);
    return textResult(result);
  },
});

// ============================================================================
// vault_group_list Tool
// ============================================================================

export const vaultGroupListTool = defineTool({
  name: "vault_group_list",
  description:
    "List all groups that have access to a specific vault and their permission levels.",
  inputSchema: z.object({
    vault: z.string().describe("The name or ID of the vault."),
  }),
  async execute(params, client) {
    const result = await client.vaultGroupList(params.vault);
    return jsonResult(result);
  },
});

// ============================================================================
// vault_group_grant Tool
// ============================================================================

export const vaultGroupGrantTool = defineTool({
  name: "vault_group_grant",
  description:
    "Grant a group access to a vault with specified permissions. Multiple permissions can be combined.",
  inputSchema: z.object({
    vault: z.string().describe("The name or ID of the vault."),
    group: z.string().describe("The group's name or ID."),
    permissions: z
      .array(VaultPermissionEnum)
      .optional()
      .describe("Permissions to grant. Multiple permissions can be specified."),
  }),
  async execute(params, client) {
    const permissionsStr = params.permissions
      ? permissionsToString(params.permissions)
      : undefined;
    const result = await client.vaultGroupGrant(params.vault, params.group, permissionsStr);
    return textResult(result);
  },
});

// ============================================================================
// vault_group_revoke Tool
// ============================================================================

export const vaultGroupRevokeTool = defineTool({
  name: "vault_group_revoke",
  description:
    "Revoke a group's access to a vault. Members of the group will no longer be able to access this vault through group membership.",
  inputSchema: z.object({
    vault: z.string().describe("The name or ID of the vault."),
    group: z.string().describe("The group's name or ID."),
  }),
  async execute(params, client) {
    const result = await client.vaultGroupRevoke(params.vault, params.group);
    return textResult(result);
  },
});

export const vaultTools = [
  vaultListTool,
  vaultGetTool,
  vaultCreateTool,
  vaultEditTool,
  vaultDeleteTool,
  vaultUserListTool,
  vaultUserGrantTool,
  vaultUserRevokeTool,
  vaultGroupListTool,
  vaultGroupGrantTool,
  vaultGroupRevokeTool,
];
