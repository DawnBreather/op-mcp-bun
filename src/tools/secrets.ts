/**
 * Secret reading and injection tools for 1Password
 */

import { z } from "zod";
import { defineTool, textResult } from "./base.js";

// ============================================================================
// secret_read Tool
// ============================================================================

export const secretReadTool = defineTool({
  name: "secret_read",
  description:
    "Read a secret value using a 1Password secret reference (op:// URL). Format: op://vault/item/field or op://vault/item/section/field. Returns the raw secret value.",
  inputSchema: z.object({
    reference: z
      .string()
      .describe(
        "The secret reference in op:// format. Examples: 'op://Personal/GitHub/password', 'op://Work/AWS/Access Keys/access_key_id'."
      ),
  }),
  async execute(params, client) {
    const result = await client.read(params.reference);
    return textResult(result);
  },
});

// ============================================================================
// secret_inject Tool
// ============================================================================

export const secretInjectTool = defineTool({
  name: "secret_inject",
  description:
    "Inject 1Password secrets into a template string. Secret references in op:// format within the template will be replaced with their actual values. Useful for generating configuration files.",
  inputSchema: z.object({
    template: z
      .string()
      .describe(
        "The template string containing op:// references to replace. Example: 'DATABASE_URL=postgres://user:op://vault/db/password@localhost/mydb'"
      ),
  }),
  async execute(params, client) {
    const result = await client.inject(params.template);
    return textResult(result);
  },
});

// ============================================================================
// secret_run Tool
// ============================================================================

export const secretRunTool = defineTool({
  name: "secret_run",
  description:
    "Run a command with 1Password secrets injected as environment variables. Secret references (op://) in the process environment or .env file will be replaced with actual values. Note: This executes a command on the system. Set op:// references in environment variables before calling.",
  inputSchema: z.object({
    command: z.string().describe("The command to run (will be executed in a shell)."),
    env_file: z
      .string()
      .optional()
      .describe("Path to a .env file containing secret references."),
    no_masking: z
      .boolean()
      .default(false)
      .describe(
        "If true, don't mask secrets in output (dangerous - use only when necessary)."
      ),
  }),
  async execute(params, client) {
    const result = await client.run(
      params.command,
      params.env_file,
      params.no_masking
    );
    return textResult(result);
  },
});

export const secretsTools = [secretReadTool, secretInjectTool, secretRunTool];
