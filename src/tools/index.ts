/**
 * Tool registry - All tools combined
 */

import { z } from "zod";
import type { ToolDefinition, CallToolResult } from "./base.js";
import type { OpClient } from "../op/index.js";

// Import all tool sets
import { authTools } from "./auth.js";
import { accountTools } from "./account.js";
import { vaultTools } from "./vault.js";
import { itemTools } from "./item.js";
import { documentTools } from "./document.js";
import { userTools } from "./user.js";
import { groupTools } from "./group.js";
import { connectTools } from "./connect.js";
import { serviceTools } from "./service.js";
import { eventsTools } from "./events.js";
import { secretsTools } from "./secrets.js";

// Re-export everything
export * from "./base.js";
export * from "./enums.js";
export * from "./auth.js";
export * from "./account.js";
export * from "./vault.js";
export * from "./item.js";
export * from "./document.js";
export * from "./user.js";
export * from "./group.js";
export * from "./connect.js";
export * from "./service.js";
export * from "./events.js";
export * from "./secrets.js";

// Combine all tools
export const allTools: ToolDefinition[] = [
  ...authTools,
  ...accountTools,
  ...vaultTools,
  ...itemTools,
  ...documentTools,
  ...userTools,
  ...groupTools,
  ...connectTools,
  ...serviceTools,
  ...eventsTools,
  ...secretsTools,
];

// Create a tool registry map for quick lookup
export const toolRegistry = new Map<string, ToolDefinition>();
for (const tool of allTools) {
  toolRegistry.set(tool.name, tool);
}

/**
 * Get a tool by name
 */
export function getTool(name: string): ToolDefinition | undefined {
  return toolRegistry.get(name);
}

/**
 * Execute a tool by name with the given parameters
 */
export async function executeTool(
  name: string,
  params: unknown,
  client: OpClient
): Promise<CallToolResult> {
  const tool = getTool(name);
  if (!tool) {
    return {
      content: [{ type: "text", text: `Unknown tool: ${name}` }],
      isError: true,
    };
  }

  try {
    // Parse and validate parameters
    const validatedParams = tool.inputSchema.parse(params);
    return await tool.execute(validatedParams, client);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return {
      content: [{ type: "text", text: message }],
      isError: true,
    };
  }
}

/**
 * Get all tool definitions for MCP ListTools
 */
export function getToolDefinitions() {
  return allTools.map((tool) => ({
    name: tool.name,
    description: tool.description,
    inputSchema: zodToJsonSchema(tool.inputSchema),
  }));
}

/**
 * Convert a Zod schema to JSON Schema for MCP
 */
function zodToJsonSchema(schema: z.ZodType): Record<string, unknown> {
  // Use Zod's built-in JSON schema generation if available
  // For now, we'll use a simple approach
  if (schema instanceof z.ZodObject) {
    const shape = schema.shape;
    const properties: Record<string, unknown> = {};
    const required: string[] = [];

    for (const [key, value] of Object.entries(shape)) {
      const zodValue = value as z.ZodType;
      properties[key] = zodTypeToJsonSchema(zodValue);

      // Check if field is required (not optional and no default)
      if (
        !(zodValue instanceof z.ZodOptional) &&
        !(zodValue instanceof z.ZodDefault)
      ) {
        required.push(key);
      }
    }

    return {
      type: "object",
      properties,
      ...(required.length > 0 ? { required } : {}),
    };
  }

  return { type: "object", properties: {} };
}

function zodTypeToJsonSchema(zodType: z.ZodType): Record<string, unknown> {
  // Unwrap optional/default wrappers
  let type = zodType;
  let isOptional = false;

  while (
    type instanceof z.ZodOptional ||
    type instanceof z.ZodDefault ||
    type instanceof z.ZodNullable
  ) {
    if (type instanceof z.ZodOptional || type instanceof z.ZodNullable) {
      isOptional = true;
    }
    type = (type as z.ZodOptional<z.ZodType> | z.ZodDefault<z.ZodType>)._def
      .innerType;
  }

  // Get description
  const description = zodType.description;

  let schema: Record<string, unknown> = {};

  if (type instanceof z.ZodString) {
    schema = { type: "string" };
  } else if (type instanceof z.ZodNumber) {
    schema = { type: "number" };
  } else if (type instanceof z.ZodBoolean) {
    schema = { type: "boolean" };
  } else if (type instanceof z.ZodArray) {
    schema = {
      type: "array",
      items: zodTypeToJsonSchema(type._def.type),
    };
  } else if (type instanceof z.ZodEnum) {
    schema = {
      type: "string",
      enum: type._def.values,
    };
  } else if (type instanceof z.ZodObject) {
    schema = zodToJsonSchema(type);
  } else {
    schema = { type: "string" };
  }

  if (description) {
    schema.description = description;
  }

  return schema;
}
