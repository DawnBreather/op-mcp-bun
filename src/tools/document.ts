/**
 * Document management tools for 1Password
 */

import { z } from "zod";
import { defineTool, jsonResult, textResult } from "./base.js";

// ============================================================================
// document_list Tool
// ============================================================================

export const documentListTool = defineTool({
  name: "document_list",
  description:
    "List all documents stored in 1Password. Can filter by vault. Returns document names, IDs, and metadata.",
  inputSchema: z.object({
    vault: z.string().optional().describe("Optional vault name or ID to filter documents."),
  }),
  async execute(params, client) {
    const result = await client.documentList(params.vault);
    return jsonResult(result);
  },
});

// ============================================================================
// document_get Tool
// ============================================================================

export const documentGetTool = defineTool({
  name: "document_get",
  description:
    "Download a document from 1Password. Returns the document content as base64-encoded data or saves to a file path if specified.",
  inputSchema: z.object({
    document: z.string().describe("The document name or ID to retrieve."),
    vault: z.string().optional().describe("Optional vault name or ID."),
    output: z
      .string()
      .optional()
      .describe(
        "Optional file path to save the document to. If not specified, returns base64-encoded content."
      ),
  }),
  async execute(params, client) {
    const result = await client.documentGet(params.document, params.vault, params.output);
    return textResult(result);
  },
});

// ============================================================================
// document_create Tool
// ============================================================================

export const documentCreateTool = defineTool({
  name: "document_create",
  description: "Upload a new document to 1Password from a local file.",
  inputSchema: z.object({
    file_path: z.string().describe("The local file path to upload."),
    vault: z
      .string()
      .optional()
      .describe("The vault name or ID to store the document in."),
    title: z
      .string()
      .optional()
      .describe("Optional title for the document. Defaults to the filename."),
    tags: z.array(z.string()).optional().describe("Optional tags to apply to the document."),
  }),
  async execute(params, client) {
    const result = await client.documentCreate(
      params.file_path,
      params.vault,
      params.title,
      params.tags
    );
    return jsonResult(result);
  },
});

// ============================================================================
// document_edit Tool
// ============================================================================

export const documentEditTool = defineTool({
  name: "document_edit",
  description:
    "Replace an existing document's content with a new file. The document title and metadata are preserved unless explicitly changed.",
  inputSchema: z.object({
    document: z.string().describe("The document name or ID to edit."),
    file_path: z.string().describe("The local file path with new content."),
    vault: z.string().optional().describe("Optional vault name or ID."),
    title: z.string().optional().describe("New title for the document."),
  }),
  async execute(params, client) {
    const result = await client.documentEdit(
      params.document,
      params.file_path,
      params.vault,
      params.title
    );
    return jsonResult(result);
  },
});

// ============================================================================
// document_delete Tool
// ============================================================================

export const documentDeleteTool = defineTool({
  name: "document_delete",
  description:
    "Delete a document from 1Password. By default, moves to archive (can be recovered). Use archive=false for permanent deletion.",
  inputSchema: z.object({
    document: z.string().describe("The document name or ID to delete."),
    vault: z.string().optional().describe("Optional vault name or ID."),
    archive: z
      .boolean()
      .default(true)
      .describe("If true (default), archive instead of permanently deleting."),
  }),
  async execute(params, client) {
    const result = await client.documentDelete(params.document, params.vault, params.archive);
    return textResult(result);
  },
});

export const documentTools = [
  documentListTool,
  documentGetTool,
  documentCreateTool,
  documentEditTool,
  documentDeleteTool,
];
