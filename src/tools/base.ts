/**
 * Tool definition helpers
 */

import { z } from "zod";
import type { OpClient } from "../op/index.js";

export interface CallToolResult {
  content: Array<{ type: "text"; text: string }>;
  isError?: boolean;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export interface ToolDefinition<T extends z.ZodType = any> {
  name: string;
  description: string;
  inputSchema: T;
  execute: (params: z.infer<T>, client: OpClient) => Promise<CallToolResult>;
}

/**
 * Helper to create a JSON text result
 */
export function jsonResult<T>(data: T): CallToolResult {
  return {
    content: [
      {
        type: "text",
        text: JSON.stringify(data, null, 2),
      },
    ],
  };
}

/**
 * Helper to create a plain text result
 */
export function textResult(text: string): CallToolResult {
  return {
    content: [
      {
        type: "text",
        text,
      },
    ],
  };
}

/**
 * Helper to create an error result
 */
export function errorResult(error: Error | string): CallToolResult {
  const message = error instanceof Error ? error.message : error;
  return {
    content: [
      {
        type: "text",
        text: message,
      },
    ],
    isError: true,
  };
}

/**
 * Define a tool with type-safe schema and execution
 */
export function defineTool<T extends z.ZodType>(
  def: ToolDefinition<T>
): ToolDefinition<T> {
  return def;
}
