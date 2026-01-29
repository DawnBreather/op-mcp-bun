/**
 * Group management tools for 1Password
 */

import { z } from "zod";
import { defineTool, jsonResult, textResult } from "./base.js";
import { GroupUserRoleEnum } from "./enums.js";

// ============================================================================
// group_list Tool
// ============================================================================

export const groupListTool = defineTool({
  name: "group_list",
  description:
    "List all groups in the 1Password account. Can filter by user membership or vault access.",
  inputSchema: z.object({
    user: z
      .string()
      .optional()
      .describe("Filter groups by user - only show groups this user belongs to."),
    vault: z
      .string()
      .optional()
      .describe("Filter groups by vault - only show groups with access to this vault."),
  }),
  async execute(params, client) {
    const result = await client.groupList(params.user, params.vault);
    return jsonResult(result);
  },
});

// ============================================================================
// group_get Tool
// ============================================================================

export const groupGetTool = defineTool({
  name: "group_get",
  description:
    "Get detailed information about a specific group including member count and permissions.",
  inputSchema: z.object({
    group: z.string().describe("The group's name or ID."),
  }),
  async execute(params, client) {
    const result = await client.groupGet(params.group);
    return jsonResult(result);
  },
});

// ============================================================================
// group_create Tool
// ============================================================================

export const groupCreateTool = defineTool({
  name: "group_create",
  description:
    "Create a new group in the 1Password account. Groups can be used to manage vault access for multiple users.",
  inputSchema: z.object({
    name: z.string().describe("The name for the new group."),
    description: z.string().optional().describe("Optional description for the group."),
  }),
  async execute(params, client) {
    const result = await client.groupCreate(params.name, params.description);
    return jsonResult(result);
  },
});

// ============================================================================
// group_edit Tool
// ============================================================================

export const groupEditTool = defineTool({
  name: "group_edit",
  description: "Edit a group's name or description.",
  inputSchema: z.object({
    group: z.string().describe("The group's name or ID."),
    name: z.string().optional().describe("New name for the group."),
    description: z.string().optional().describe("New description for the group."),
  }),
  async execute(params, client) {
    const result = await client.groupEdit(params.group, params.name, params.description);
    return jsonResult(result);
  },
});

// ============================================================================
// group_delete Tool
// ============================================================================

export const groupDeleteTool = defineTool({
  name: "group_delete",
  description:
    "Delete a group from the 1Password account. Users in the group will lose any vault access granted through the group.",
  inputSchema: z.object({
    group: z.string().describe("The group's name or ID to delete."),
  }),
  async execute(params, client) {
    const result = await client.groupDelete(params.group);
    return textResult(result);
  },
});

// ============================================================================
// group_user_list Tool
// ============================================================================

export const groupUserListTool = defineTool({
  name: "group_user_list",
  description: "List all users who are members of a specific group.",
  inputSchema: z.object({
    group: z.string().describe("The group's name or ID."),
  }),
  async execute(params, client) {
    const result = await client.groupUserList(params.group);
    return jsonResult(result);
  },
});

// ============================================================================
// group_user_grant Tool
// ============================================================================

export const groupUserGrantTool = defineTool({
  name: "group_user_grant",
  description:
    "Add a user to a group. The user will inherit any vault permissions granted to the group.",
  inputSchema: z.object({
    group: z.string().describe("The group's name or ID."),
    user: z.string().describe("The user's email, name, or ID to add."),
    role: GroupUserRoleEnum.optional().describe("Role for the user in the group."),
  }),
  async execute(params, client) {
    const result = await client.groupUserGrant(params.group, params.user, params.role);
    return textResult(result);
  },
});

// ============================================================================
// group_user_revoke Tool
// ============================================================================

export const groupUserRevokeTool = defineTool({
  name: "group_user_revoke",
  description:
    "Remove a user from a group. The user will lose any vault access granted through this group membership.",
  inputSchema: z.object({
    group: z.string().describe("The group's name or ID."),
    user: z.string().describe("The user's email, name, or ID to remove."),
  }),
  async execute(params, client) {
    const result = await client.groupUserRevoke(params.group, params.user);
    return textResult(result);
  },
});

export const groupTools = [
  groupListTool,
  groupGetTool,
  groupCreateTool,
  groupEditTool,
  groupDeleteTool,
  groupUserListTool,
  groupUserGrantTool,
  groupUserRevokeTool,
];
