/**
 * Connect server management tools for 1Password
 */

import { z } from "zod";
import { defineTool, jsonResult, textResult } from "./base.js";
import { TokenExpiryEnum } from "./enums.js";

// ============================================================================
// connect_server_list Tool
// ============================================================================

export const connectServerListTool = defineTool({
  name: "connect_server_list",
  description: "List all 1Password Connect servers configured in the account.",
  inputSchema: z.object({}),
  async execute(_params, client) {
    const result = await client.connectServerList();
    return jsonResult(result);
  },
});

// ============================================================================
// connect_server_get Tool
// ============================================================================

export const connectServerGetTool = defineTool({
  name: "connect_server_get",
  description: "Get detailed information about a specific 1Password Connect server.",
  inputSchema: z.object({
    server: z.string().describe("The server name or ID."),
  }),
  async execute(params, client) {
    const result = await client.connectServerGet(params.server);
    return jsonResult(result);
  },
});

// ============================================================================
// connect_server_create Tool
// ============================================================================

export const connectServerCreateTool = defineTool({
  name: "connect_server_create",
  description:
    "Create a new 1Password Connect server. Returns credentials that must be saved securely - they cannot be retrieved later.",
  inputSchema: z.object({
    name: z.string().describe("The name for the new Connect server."),
    vaults: z
      .array(z.string())
      .optional()
      .describe("Vaults to grant the server access to (names or IDs)."),
  }),
  async execute(params, client) {
    const result = await client.connectServerCreate(params.name, params.vaults);
    return jsonResult(result);
  },
});

// ============================================================================
// connect_server_edit Tool
// ============================================================================

export const connectServerEditTool = defineTool({
  name: "connect_server_edit",
  description: "Edit a 1Password Connect server's name.",
  inputSchema: z.object({
    server: z.string().describe("The server name or ID to edit."),
    name: z.string().describe("New name for the server."),
  }),
  async execute(params, client) {
    const result = await client.connectServerEdit(params.server, params.name);
    return jsonResult(result);
  },
});

// ============================================================================
// connect_server_delete Tool
// ============================================================================

export const connectServerDeleteTool = defineTool({
  name: "connect_server_delete",
  description:
    "Delete a 1Password Connect server. All tokens for this server will be invalidated.",
  inputSchema: z.object({
    server: z.string().describe("The server name or ID to delete."),
  }),
  async execute(params, client) {
    const result = await client.connectServerDelete(params.server);
    return textResult(result);
  },
});

// ============================================================================
// connect_token_list Tool
// ============================================================================

export const connectTokenListTool = defineTool({
  name: "connect_token_list",
  description: "List all tokens for a 1Password Connect server.",
  inputSchema: z.object({
    server: z.string().describe("The server name or ID."),
  }),
  async execute(params, client) {
    const result = await client.connectTokenList(params.server);
    return jsonResult(result);
  },
});

// ============================================================================
// connect_token_create Tool
// ============================================================================

export const connectTokenCreateTool = defineTool({
  name: "connect_token_create",
  description:
    "Create a new access token for a 1Password Connect server. The token value is only shown once and cannot be retrieved later.",
  inputSchema: z.object({
    server: z.string().describe("The server name or ID."),
    name: z.string().describe("Name for the new token."),
    expires_in: TokenExpiryEnum.optional().describe("Token expiration duration."),
  }),
  async execute(params, client) {
    const result = await client.connectTokenCreate(
      params.server,
      params.name,
      params.expires_in
    );
    return textResult(result);
  },
});

// ============================================================================
// connect_token_edit Tool
// ============================================================================

export const connectTokenEditTool = defineTool({
  name: "connect_token_edit",
  description: "Edit a 1Password Connect token's name.",
  inputSchema: z.object({
    server: z.string().describe("The server name or ID."),
    token: z.string().describe("The token name or ID to edit."),
    name: z.string().describe("New name for the token."),
  }),
  async execute(params, client) {
    const result = await client.connectTokenEdit(params.server, params.token, params.name);
    return jsonResult(result);
  },
});

// ============================================================================
// connect_token_delete Tool
// ============================================================================

export const connectTokenDeleteTool = defineTool({
  name: "connect_token_delete",
  description:
    "Delete/revoke a 1Password Connect token. The token will immediately stop working.",
  inputSchema: z.object({
    server: z.string().describe("The server name or ID."),
    token: z.string().describe("The token name or ID to delete."),
  }),
  async execute(params, client) {
    const result = await client.connectTokenDelete(params.server, params.token);
    return textResult(result);
  },
});

// ============================================================================
// connect_vault_grant Tool
// ============================================================================

export const connectVaultGrantTool = defineTool({
  name: "connect_vault_grant",
  description: "Grant a 1Password Connect server access to a vault.",
  inputSchema: z.object({
    server: z.string().describe("The server name or ID."),
    vault: z.string().describe("The vault name or ID to grant access to."),
  }),
  async execute(params, client) {
    const result = await client.connectVaultGrant(params.server, params.vault);
    return textResult(result);
  },
});

// ============================================================================
// connect_vault_revoke Tool
// ============================================================================

export const connectVaultRevokeTool = defineTool({
  name: "connect_vault_revoke",
  description: "Revoke a 1Password Connect server's access to a vault.",
  inputSchema: z.object({
    server: z.string().describe("The server name or ID."),
    vault: z.string().describe("The vault name or ID to revoke access from."),
  }),
  async execute(params, client) {
    const result = await client.connectVaultRevoke(params.server, params.vault);
    return textResult(result);
  },
});

export const connectTools = [
  connectServerListTool,
  connectServerGetTool,
  connectServerCreateTool,
  connectServerEditTool,
  connectServerDeleteTool,
  connectTokenListTool,
  connectTokenCreateTool,
  connectTokenEditTool,
  connectTokenDeleteTool,
  connectVaultGrantTool,
  connectVaultRevokeTool,
];
