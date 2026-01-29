/**
 * Service account tools for 1Password
 */

import { z } from "zod";
import { defineTool, jsonResult, textResult } from "./base.js";
import { TokenExpiryEnum } from "./enums.js";

// ============================================================================
// service_account_create Tool
// ============================================================================

export const serviceAccountCreateTool = defineTool({
  name: "service_account_create",
  description:
    "Create a new 1Password service account. Service accounts are used for automated access to vaults without user interaction. Returns a token that must be saved securely.",
  inputSchema: z.object({
    name: z.string().describe("The name for the service account."),
    vaults: z
      .array(z.string())
      .optional()
      .describe("Vaults to grant the service account access to (names or IDs)."),
    expires_in: TokenExpiryEnum.optional().describe("Token expiration duration."),
  }),
  async execute(params, client) {
    const result = await client.serviceAccountCreate(
      params.name,
      params.vaults,
      params.expires_in
    );
    return textResult(result);
  },
});

// ============================================================================
// service_account_ratelimit Tool
// ============================================================================

export const serviceAccountRatelimitTool = defineTool({
  name: "service_account_ratelimit",
  description:
    "Check the current rate limit status and usage for a service account. Shows requests made, limit, and reset time.",
  inputSchema: z.object({}),
  async execute(_params, client) {
    const result = await client.serviceAccountRatelimit();
    return jsonResult(result);
  },
});

export const serviceTools = [serviceAccountCreateTool, serviceAccountRatelimitTool];
