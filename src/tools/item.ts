/**
 * Item management tools for 1Password
 */

import { z } from "zod";
import { defineTool, jsonResult, textResult } from "./base.js";
import { ItemCategoryEnum, ShareExpiryEnum } from "./enums.js";

// ============================================================================
// item_list Tool
// ============================================================================

export const itemListTool = defineTool({
  name: "item_list",
  description:
    "List items in 1Password. Can filter by vault, categories, tags, or favorite status. Returns item summaries without sensitive field values.",
  inputSchema: z.object({
    vault: z
      .string()
      .optional()
      .describe(
        "Optional vault name or ID to filter items. If not specified, lists items from all vaults."
      ),
    categories: z
      .array(ItemCategoryEnum)
      .optional()
      .describe("Optional list of categories to filter by."),
    tags: z.array(z.string()).optional().describe("Optional list of tags to filter by."),
    favorite: z
      .boolean()
      .optional()
      .describe("If true, only return items marked as favorites."),
  }),
  async execute(params, client) {
    const result = await client.itemList(
      params.vault,
      params.categories,
      params.tags,
      params.favorite
    );
    return jsonResult(result);
  },
});

// ============================================================================
// item_get Tool
// ============================================================================

export const itemGetTool = defineTool({
  name: "item_get",
  description:
    "Get detailed information about a specific item by name or ID. By default, sensitive fields like passwords are hidden. Set reveal=true to show all field values.",
  inputSchema: z.object({
    item: z.string().describe("The name or ID of the item to retrieve."),
    vault: z
      .string()
      .optional()
      .describe("Optional vault name or ID. Required if multiple items have the same name."),
    reveal: z
      .boolean()
      .default(false)
      .describe(
        "If true, reveal sensitive field values (passwords, keys, etc.). Default is false for security."
      ),
  }),
  async execute(params, client) {
    const result = await client.itemGet(params.item, params.vault, params.reveal);
    return jsonResult(result);
  },
});

// ============================================================================
// item_create Tool
// ============================================================================

export const itemCreateTool = defineTool({
  name: "item_create",
  description:
    "Create a new item in 1Password. Specify a category, title, vault, and fields. Fields are specified as 'field=value' or 'section.field=value' pairs.",
  inputSchema: z.object({
    category: ItemCategoryEnum.describe("The category of item to create."),
    title: z.string().describe("The title for the new item."),
    vault: z
      .string()
      .optional()
      .describe("The vault name or ID to create the item in."),
    generate_password: z
      .string()
      .optional()
      .describe(
        "Generate a password for the item. Can be a recipe like 'letters,digits,symbols,32' or just 'true' for defaults."
      ),
    url: z.string().optional().describe("URL associated with the item (for LOGIN items)."),
    tags: z.array(z.string()).optional().describe("Tags to apply to the item."),
    fields: z
      .array(z.string())
      .optional()
      .describe(
        "Field assignments in 'field=value' or 'section.field[type]=value' format."
      ),
    favorite: z.boolean().default(false).describe("Mark the item as a favorite."),
  }),
  async execute(params, client) {
    const result = await client.itemCreate(
      params.category,
      params.title,
      params.vault,
      params.generate_password,
      params.url,
      params.tags,
      params.fields,
      params.favorite
    );
    return jsonResult(result);
  },
});

// ============================================================================
// item_edit Tool
// ============================================================================

export const itemEditTool = defineTool({
  name: "item_edit",
  description:
    "Edit an existing item's fields, title, tags, or other properties. Fields are specified as 'field=value' or 'section.field=value' pairs.",
  inputSchema: z.object({
    item: z.string().describe("The name or ID of the item to edit."),
    vault: z.string().optional().describe("Optional vault name or ID."),
    title: z.string().optional().describe("New title for the item."),
    url: z.string().optional().describe("URL to update."),
    generate_password: z
      .string()
      .optional()
      .describe("Generate a new password. Can be a recipe like 'letters,digits,symbols,32'."),
    tags: z
      .array(z.string())
      .optional()
      .describe("Tags to set on the item (replaces existing tags)."),
    fields: z
      .array(z.string())
      .optional()
      .describe(
        "Field assignments in 'field=value' or 'section.field[type]=value' format."
      ),
    favorite: z.boolean().optional().describe("Set favorite status."),
  }),
  async execute(params, client) {
    const result = await client.itemEdit(
      params.item,
      params.vault,
      params.title,
      params.url,
      params.generate_password,
      params.tags,
      params.fields,
      params.favorite
    );
    return jsonResult(result);
  },
});

// ============================================================================
// item_delete Tool
// ============================================================================

export const itemDeleteTool = defineTool({
  name: "item_delete",
  description:
    "Delete or archive an item. By default, items are archived (moved to trash) and can be recovered. Use archive=false to permanently delete.",
  inputSchema: z.object({
    item: z.string().describe("The name or ID of the item to delete."),
    vault: z.string().optional().describe("Optional vault name or ID."),
    archive: z
      .boolean()
      .default(true)
      .describe("If true (default), archive the item instead of permanently deleting."),
  }),
  async execute(params, client) {
    const result = await client.itemDelete(params.item, params.vault, params.archive);
    return textResult(result);
  },
});

// ============================================================================
// item_move Tool
// ============================================================================

export const itemMoveTool = defineTool({
  name: "item_move",
  description:
    "Move an item from one vault to another. Requires appropriate permissions in both vaults.",
  inputSchema: z.object({
    item: z.string().describe("The name or ID of the item to move."),
    current_vault: z
      .string()
      .optional()
      .describe("The current vault name or ID (source)."),
    destination_vault: z.string().describe("The destination vault name or ID."),
  }),
  async execute(params, client) {
    const result = await client.itemMove(
      params.item,
      params.current_vault,
      params.destination_vault
    );
    return textResult(result);
  },
});

// ============================================================================
// item_share Tool
// ============================================================================

export const itemShareTool = defineTool({
  name: "item_share",
  description:
    "Create a secure, time-limited link to share an item with someone. The link expires after the specified duration and can be limited to specific email addresses.",
  inputSchema: z.object({
    item: z.string().describe("The name or ID of the item to share."),
    vault: z.string().optional().describe("Optional vault name or ID."),
    expiry: ShareExpiryEnum.optional().describe("Link expiration duration. Default is 7 days."),
    emails: z
      .array(z.string())
      .optional()
      .describe("Limit access to these email addresses (comma-separated or array)."),
    view_once: z
      .boolean()
      .default(false)
      .describe("If true, require the recipient to view the item only once."),
  }),
  async execute(params, client) {
    const result = await client.itemShare(
      params.item,
      params.vault,
      params.expiry,
      params.emails,
      params.view_once
    );
    return textResult(result);
  },
});

// ============================================================================
// item_template_list Tool
// ============================================================================

export const itemTemplateListTool = defineTool({
  name: "item_template_list",
  description:
    "List all available item templates/categories that can be used when creating new items.",
  inputSchema: z.object({}),
  async execute(_params, client) {
    const result = await client.itemTemplateList();
    return jsonResult(result);
  },
});

// ============================================================================
// item_template_get Tool
// ============================================================================

export const itemTemplateGetTool = defineTool({
  name: "item_template_get",
  description:
    "Get the field structure and details for a specific item template/category. Useful for understanding what fields are available when creating items.",
  inputSchema: z.object({
    template: z
      .string()
      .describe(
        "The template name (category) to retrieve (e.g., 'LOGIN', 'SECURE_NOTE', 'CREDIT_CARD')."
      ),
  }),
  async execute(params, client) {
    const result = await client.itemTemplateGet(params.template);
    return jsonResult(result);
  },
});

export const itemTools = [
  itemListTool,
  itemGetTool,
  itemCreateTool,
  itemEditTool,
  itemDeleteTool,
  itemMoveTool,
  itemShareTool,
  itemTemplateListTool,
  itemTemplateGetTool,
];
