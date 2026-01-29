/**
 * MCP Server implementation for 1Password
 */

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  type CallToolResult,
} from "@modelcontextprotocol/sdk/types.js";
import { OpClient } from "./op/index.js";
import { getToolDefinitions, executeTool } from "./tools/index.js";

export async function createServer(): Promise<Server> {
  // Create the op client
  const client = await OpClient.create();

  // Create MCP server
  const server = new Server(
    {
      name: "op-mcp",
      version: "1.0.0",
    },
    {
      capabilities: {
        tools: {},
      },
    }
  );

  // Handle list tools request
  server.setRequestHandler(ListToolsRequestSchema, async () => {
    console.error("[op-mcp] Listing tools");
    return {
      tools: getToolDefinitions(),
    };
  });

  // Handle call tool request
  server.setRequestHandler(CallToolRequestSchema, async (request) => {
    const { name, arguments: args } = request.params;
    console.error(`[op-mcp] Calling tool: ${name}`);

    const result = await executeTool(name, args ?? {}, client);

    // Convert to MCP CallToolResult format
    const mcpResult: CallToolResult = {
      content: result.content,
      isError: result.isError,
    };

    return mcpResult;
  });

  return server;
}

export async function runServer(): Promise<void> {
  const server = await createServer();
  const transport = new StdioServerTransport();

  console.error("[op-mcp] Starting MCP server...");
  await server.connect(transport);
  console.error("[op-mcp] Server connected");
}
