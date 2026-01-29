/**
 * Authentication tools for 1Password
 */

import { z } from "zod";
import { defineTool, jsonResult, textResult } from "./base.js";

// ============================================================================
// whoami Tool
// ============================================================================

export const whoamiTool = defineTool({
  name: "whoami",
  description:
    "Get information about the currently signed-in 1Password user. Returns account UUID, email, and account URL.",
  inputSchema: z.object({}),
  async execute(_params, client) {
    const result = await client.whoami();
    return jsonResult(result);
  },
});

// ============================================================================
// signin Tool
// ============================================================================

export const signinTool = defineTool({
  name: "signin",
  description:
    "Sign in to a 1Password account. Note: This typically requires interactive authentication through the 1Password app or biometrics. In non-interactive environments, use a service account token instead.",
  inputSchema: z.object({
    account: z
      .string()
      .optional()
      .describe(
        "The account URL, shorthand, or email to sign in to. If not specified, attempts to sign in to the last used account."
      ),
  }),
  async execute(params, client) {
    const result = await client.signin(params.account);
    return textResult(result);
  },
});

// ============================================================================
// signout Tool
// ============================================================================

export const signoutTool = defineTool({
  name: "signout",
  description:
    "Sign out of a 1Password account. This will end the current session. Use --all to sign out of all accounts.",
  inputSchema: z.object({
    account: z
      .string()
      .optional()
      .describe("The account URL, shorthand, or email to sign out of."),
    all: z.boolean().default(false).describe("If true, sign out of all accounts."),
    forget: z
      .boolean()
      .default(false)
      .describe("If true, forget the account after signing out (removes from device)."),
  }),
  async execute(params, client) {
    const result = await client.signout(params.account, params.all, params.forget);
    return textResult(result);
  },
});

export const authTools = [whoamiTool, signinTool, signoutTool];
