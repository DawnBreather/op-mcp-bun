/**
 * Account management tools for 1Password
 */

import { z } from "zod";
import { defineTool, jsonResult, textResult } from "./base.js";

// ============================================================================
// account_list Tool
// ============================================================================

export const accountListTool = defineTool({
  name: "account_list",
  description:
    "List all 1Password accounts configured on this device. Shows account URL, email, user UUID, and account UUID for each account.",
  inputSchema: z.object({}),
  async execute(_params, client) {
    const result = await client.accountList();
    return jsonResult(result);
  },
});

// ============================================================================
// account_get Tool
// ============================================================================

export const accountGetTool = defineTool({
  name: "account_get",
  description:
    "Get detailed information about a specific 1Password account. Returns account UUID, name, domain, type, state, and creation date.",
  inputSchema: z.object({
    account: z
      .string()
      .optional()
      .describe(
        "The account URL, shorthand, email, user UUID, or account UUID. If not specified, uses the current account."
      ),
  }),
  async execute(params, client) {
    const result = await client.accountGet(params.account);
    return jsonResult(result);
  },
});

// ============================================================================
// account_add Tool
// ============================================================================

export const accountAddTool = defineTool({
  name: "account_add",
  description:
    "Add a new 1Password account to this device. This typically requires interactive authentication. The account will be available for use after successful sign-in.",
  inputSchema: z.object({
    address: z
      .string()
      .describe(
        "The 1Password account sign-in address (e.g., 'my.1password.com' or 'myteam.1password.com')."
      ),
    email: z.string().describe("The email address for the account."),
    shorthand: z
      .string()
      .optional()
      .describe("A shorthand name for the account (for easier command-line access)."),
  }),
  async execute(params, client) {
    const result = await client.accountAdd(params.address, params.email, params.shorthand);
    return textResult(result);
  },
});

// ============================================================================
// account_forget Tool
// ============================================================================

export const accountForgetTool = defineTool({
  name: "account_forget",
  description:
    "Remove a 1Password account from this device. This signs out and removes all local data for the account. The account itself is not deleted, only removed from this device.",
  inputSchema: z.object({
    account: z
      .string()
      .describe("The account URL, shorthand, email, user UUID, or account UUID to forget."),
  }),
  async execute(params, client) {
    const result = await client.accountForget(params.account);
    return textResult(result);
  },
});

export const accountTools = [
  accountListTool,
  accountGetTool,
  accountAddTool,
  accountForgetTool,
];
