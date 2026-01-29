/**
 * User management tools for 1Password
 */

import { z } from "zod";
import { defineTool, jsonResult, textResult } from "./base.js";

// ============================================================================
// user_list Tool
// ============================================================================

export const userListTool = defineTool({
  name: "user_list",
  description:
    "List all users in the 1Password account. Can filter by group membership. Returns user IDs, emails, names, and status.",
  inputSchema: z.object({
    group: z.string().optional().describe("Filter users by group name or ID."),
    vault: z
      .string()
      .optional()
      .describe("Filter by vault access - only show users with access to this vault."),
  }),
  async execute(params, client) {
    const result = await client.userList(params.group, params.vault);
    return jsonResult(result);
  },
});

// ============================================================================
// user_get Tool
// ============================================================================

export const userGetTool = defineTool({
  name: "user_get",
  description:
    "Get detailed information about a specific user including their name, email, state, role, and when they were created.",
  inputSchema: z.object({
    user: z.string().describe("The user's email, name, or ID."),
  }),
  async execute(params, client) {
    const result = await client.userGet(params.user);
    return jsonResult(result);
  },
});

// ============================================================================
// user_provision Tool
// ============================================================================

export const userProvisionTool = defineTool({
  name: "user_provision",
  description:
    "Provision a new user in the 1Password account. An invitation will be sent to the user's email address.",
  inputSchema: z.object({
    email: z.string().describe("The email address for the new user."),
    name: z.string().describe("The user's full name."),
    language: z
      .string()
      .optional()
      .describe("The user's language preference (e.g., 'en', 'es', 'fr')."),
  }),
  async execute(params, client) {
    const result = await client.userProvision(params.email, params.name, params.language);
    return jsonResult(result);
  },
});

// ============================================================================
// user_confirm Tool
// ============================================================================

export const userConfirmTool = defineTool({
  name: "user_confirm",
  description:
    "Confirm a pending user who has accepted their invitation. This activates their account.",
  inputSchema: z.object({
    user: z.string().describe("The user's email, name, or ID to confirm."),
  }),
  async execute(params, client) {
    const result = await client.userConfirm(params.user);
    return textResult(result);
  },
});

// ============================================================================
// user_edit Tool
// ============================================================================

export const userEditTool = defineTool({
  name: "user_edit",
  description: "Edit a user's name or travel mode setting.",
  inputSchema: z.object({
    user: z.string().describe("The user's email, name, or ID."),
    name: z.string().optional().describe("New name for the user."),
    travel_mode: z
      .boolean()
      .optional()
      .describe("Enable or disable travel mode for the user."),
  }),
  async execute(params, client) {
    const result = await client.userEdit(params.user, params.name, params.travel_mode);
    return jsonResult(result);
  },
});

// ============================================================================
// user_suspend Tool
// ============================================================================

export const userSuspendTool = defineTool({
  name: "user_suspend",
  description:
    "Suspend a user's access to the 1Password account. The user will not be able to sign in until reactivated.",
  inputSchema: z.object({
    user: z.string().describe("The user's email, name, or ID to suspend."),
    deauthorize_devices_after: z
      .number()
      .optional()
      .describe("Number of seconds to suspend for. If not specified, suspension is indefinite."),
  }),
  async execute(params, client) {
    const result = await client.userSuspend(params.user, params.deauthorize_devices_after);
    return textResult(result);
  },
});

// ============================================================================
// user_reactivate Tool
// ============================================================================

export const userReactivateTool = defineTool({
  name: "user_reactivate",
  description:
    "Reactivate a previously suspended user, restoring their access to the 1Password account.",
  inputSchema: z.object({
    user: z.string().describe("The user's email, name, or ID to reactivate."),
  }),
  async execute(params, client) {
    const result = await client.userReactivate(params.user);
    return textResult(result);
  },
});

// ============================================================================
// user_delete Tool
// ============================================================================

export const userDeleteTool = defineTool({
  name: "user_delete",
  description:
    "Permanently remove a user from the 1Password account. This action cannot be undone. The user's personal vaults and items will be deleted.",
  inputSchema: z.object({
    user: z.string().describe("The user's email, name, or ID to delete."),
  }),
  async execute(params, client) {
    const result = await client.userDelete(params.user);
    return textResult(result);
  },
});

export const userTools = [
  userListTool,
  userGetTool,
  userProvisionTool,
  userConfirmTool,
  userEditTool,
  userSuspendTool,
  userReactivateTool,
  userDeleteTool,
];
