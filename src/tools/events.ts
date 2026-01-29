/**
 * Events API tools for 1Password
 */

import { z } from "zod";
import { defineTool, textResult } from "./base.js";
import { EventFeatureEnum, TokenExpiryEnum } from "./enums.js";

// ============================================================================
// events_api_create Tool
// ============================================================================

export const eventsApiCreateTool = defineTool({
  name: "events_api_create",
  description:
    "Create a new 1Password Events API integration token. The Events API allows you to receive notifications about events in your 1Password account. Returns a bearer token that must be saved securely.",
  inputSchema: z.object({
    name: z.string().describe("The name for the Events API integration."),
    expires_in: TokenExpiryEnum.optional().describe("Token expiration duration."),
    features: z
      .array(EventFeatureEnum)
      .optional()
      .describe("Event types to subscribe to."),
  }),
  async execute(params, client) {
    const result = await client.eventsApiCreate(
      params.name,
      params.expires_in,
      params.features
    );
    return textResult(result);
  },
});

export const eventsTools = [eventsApiCreateTool];
