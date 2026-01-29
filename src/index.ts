/**
 * op-mcp - MCP server for 1Password CLI
 *
 * Entry point for the server
 */

import { runServer } from "./server.js";

// Run the server
runServer().catch((error) => {
  console.error("[op-mcp] Fatal error:", error);
  process.exit(1);
});
