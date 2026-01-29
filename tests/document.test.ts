/**
 * Integration tests for document tools
 */

import { describe, test, expect, beforeAll, afterAll } from "bun:test";
import { getTestClient, ensureAuthenticated, getOrCreateTestVault, uniqueName, TEST_PREFIX } from "./setup.js";
import { writeFileSync, unlinkSync, existsSync } from "fs";
import { tmpdir } from "os";
import { join } from "path";

describe("Document Tools", () => {
  let testVaultId: string;
  let testDocId: string | null = null;
  let testFilePath: string;
  const testDocTitle = uniqueName("document");
  const testContent = "This is test document content for op-mcp integration tests.";

  beforeAll(async () => {
    await ensureAuthenticated();
    testVaultId = await getOrCreateTestVault();

    // Create a test file to upload
    testFilePath = join(tmpdir(), `${TEST_PREFIX}-test-doc.txt`);
    writeFileSync(testFilePath, testContent);
  });

  afterAll(async () => {
    // Clean up test file
    if (existsSync(testFilePath)) {
      unlinkSync(testFilePath);
    }

    // Clean up test document
    if (testDocId) {
      const client = await getTestClient();
      try {
        await client.documentDelete(testDocId, testVaultId, false);
        console.log(`  Cleaned up test document: ${testDocId}`);
      } catch (e) {
        console.log(`  Could not delete test document: ${e}`);
      }
    }
  });

  test("document_list returns documents in vault", async () => {
    const client = await getTestClient();
    const docs = await client.documentList(testVaultId);

    expect(docs).toBeDefined();
    expect(Array.isArray(docs)).toBe(true);

    console.log(`  Found ${docs.length} document(s) in test vault`);
    for (const doc of docs.slice(0, 5)) {
      console.log(`  - ${doc.title} (${doc.id})`);
    }
  });

  test("document_create uploads a new document", async () => {
    const client = await getTestClient();

    const doc = await client.documentCreate(
      testFilePath,
      testVaultId,
      testDocTitle,
      [TEST_PREFIX]
    );

    expect(doc).toBeDefined();
    const docId = doc.id || doc.uuid;
    expect(docId).toBeDefined();

    testDocId = docId!;

    console.log(`  Created document: ${doc.title || testDocTitle} (${testDocId})`);
  });

  test("document_get downloads document content", async () => {
    if (!testDocId) {
      throw new Error("Test document not created");
    }

    const client = await getTestClient();

    // Get as base64
    const content = await client.documentGet(testDocId, testVaultId);

    expect(content).toBeDefined();
    expect(content.length).toBeGreaterThan(0);

    // Decode and verify
    const decoded = Buffer.from(content, "base64").toString("utf-8");
    expect(decoded).toBe(testContent);

    console.log(`  Downloaded document (${content.length} bytes base64)`);
    console.log(`  Content matches original: true`);
  });

  test("document_get with output saves to file", async () => {
    if (!testDocId) {
      throw new Error("Test document not created");
    }

    const client = await getTestClient();
    const outputPath = join(tmpdir(), `${TEST_PREFIX}-downloaded.txt`);

    try {
      const result = await client.documentGet(testDocId, testVaultId, outputPath);
      expect(result).toContain("success");

      // Verify file was created
      expect(existsSync(outputPath)).toBe(true);

      console.log(`  Saved document to: ${outputPath}`);
    } finally {
      if (existsSync(outputPath)) {
        unlinkSync(outputPath);
      }
    }
  });

  test("document_edit replaces document content", async () => {
    if (!testDocId) {
      throw new Error("Test document not created");
    }

    const client = await getTestClient();
    const newContent = "Updated content for the test document.";
    const newFilePath = join(tmpdir(), `${TEST_PREFIX}-updated.txt`);

    try {
      writeFileSync(newFilePath, newContent);

      const doc = await client.documentEdit(
        testDocId,
        newFilePath,
        testVaultId
      );

      expect(doc).toBeDefined();
      expect(doc.id).toBe(testDocId);

      // Verify content was updated
      const content = await client.documentGet(testDocId, testVaultId);
      const decoded = Buffer.from(content, "base64").toString("utf-8");
      expect(decoded).toBe(newContent);

      console.log(`  Updated document content`);
    } finally {
      if (existsSync(newFilePath)) {
        unlinkSync(newFilePath);
      }
    }
  });

  test("document_delete removes the document", async () => {
    if (!testDocId) {
      throw new Error("Test document not created");
    }

    const client = await getTestClient();

    // Delete permanently (not archive)
    await client.documentDelete(testDocId, testVaultId, false);

    // Verify deletion
    const docs = await client.documentList(testVaultId);
    const found = docs.find(d => d.id === testDocId);
    expect(found).toBeUndefined();

    console.log(`  Deleted document: ${testDocId}`);
    testDocId = null; // Prevent afterAll cleanup
  });
});
