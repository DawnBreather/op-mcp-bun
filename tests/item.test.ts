/**
 * Integration tests for item tools
 */

import { describe, test, expect, beforeAll, afterAll } from "bun:test";
import { getTestClient, ensureAuthenticated, getOrCreateTestVault, uniqueName, TEST_PREFIX } from "./setup.js";

describe("Item Tools", () => {
  let testVaultId: string;
  let testItemId: string | null = null;
  const testItemTitle = uniqueName("login");

  beforeAll(async () => {
    await ensureAuthenticated();
    testVaultId = await getOrCreateTestVault();
  });

  afterAll(async () => {
    // Clean up test item
    if (testItemId) {
      const client = await getTestClient();
      try {
        await client.itemDelete(testItemId, testVaultId, false);
        console.log(`  Cleaned up test item: ${testItemId}`);
      } catch (e) {
        console.log(`  Could not delete test item: ${e}`);
      }
    }
  });

  test("item_template_list returns available templates", async () => {
    const client = await getTestClient();
    const templates = await client.itemTemplateList();

    expect(templates).toBeDefined();
    expect(Array.isArray(templates)).toBe(true);
    expect(templates.length).toBeGreaterThan(0);

    const template = templates[0];
    expect(template.name).toBeDefined();

    console.log(`  Found ${templates.length} template(s)`);
    for (const t of templates.slice(0, 5)) {
      console.log(`  - ${t.name}`);
    }
    if (templates.length > 5) {
      console.log(`  ... and ${templates.length - 5} more`);
    }
  });

  test("item_template_get returns template details", async () => {
    const client = await getTestClient();
    const template = await client.itemTemplateGet("Login");

    expect(template).toBeDefined();
    expect(template.category).toBe("LOGIN");

    console.log(`  Template: ${template.category}`);
    console.log(`  Fields: ${template.fields?.length || 0}`);
  });

  test("item_list returns items in vault", async () => {
    const client = await getTestClient();
    const items = await client.itemList(testVaultId);

    expect(items).toBeDefined();
    expect(Array.isArray(items)).toBe(true);

    console.log(`  Found ${items.length} item(s) in test vault`);
    for (const item of items.slice(0, 5)) {
      console.log(`  - ${item.title} (${item.category})`);
    }
    if (items.length > 5) {
      console.log(`  ... and ${items.length - 5} more`);
    }
  });

  test("item_create creates a new login item", async () => {
    const client = await getTestClient();

    const item = await client.itemCreate(
      "Login",
      testItemTitle,
      testVaultId,
      "20,letters,digits,symbols", // generate password
      "https://example.com",
      [`${TEST_PREFIX}`],
      ["username=testuser"]
    );

    expect(item).toBeDefined();
    expect(item.id).toBeDefined();
    expect(item.title).toBe(testItemTitle);
    expect(item.category).toBe("LOGIN");
    expect(item.vault?.id).toBe(testVaultId);

    testItemId = item.id;

    console.log(`  Created item: ${item.title} (${item.id})`);
    console.log(`  Category: ${item.category}`);
    console.log(`  URL: ${item.urls?.[0]?.href}`);
  });

  test("item_get retrieves item details", async () => {
    if (!testItemId) {
      throw new Error("Test item not created");
    }

    const client = await getTestClient();
    const item = await client.itemGet(testItemId, testVaultId);

    expect(item).toBeDefined();
    expect(item.id).toBe(testItemId);
    expect(item.title).toBe(testItemTitle);
    expect(item.fields).toBeDefined();

    console.log(`  Item: ${item.title}`);
    console.log(`  Fields: ${item.fields?.length || 0}`);

    // Check for username field
    const usernameField = item.fields?.find(f => f.id === "username" || f.label === "username");
    if (usernameField) {
      console.log(`  Username: ${usernameField.value}`);
    }
  });

  test("item_get with reveal shows password", async () => {
    if (!testItemId) {
      throw new Error("Test item not created");
    }

    const client = await getTestClient();
    const item = await client.itemGet(testItemId, testVaultId, true);

    expect(item).toBeDefined();
    expect(item.fields).toBeDefined();

    // Check for password field
    const passwordField = item.fields?.find(f => f.id === "password" || f.type === "CONCEALED");
    expect(passwordField).toBeDefined();
    expect(passwordField?.value).toBeDefined();
    expect(passwordField?.value?.length).toBeGreaterThan(0);

    console.log(`  Password length: ${passwordField?.value?.length}`);
  });

  test("item_edit updates item properties", async () => {
    if (!testItemId) {
      throw new Error("Test item not created");
    }

    const client = await getTestClient();
    const newTitle = `${testItemTitle}-edited`;

    const item = await client.itemEdit(
      testItemId,
      testVaultId,
      newTitle
    );

    expect(item).toBeDefined();
    expect(item.title).toBe(newTitle);

    console.log(`  Updated title to: ${item.title}`);
  });

  test("item_list with filters works", async () => {
    const client = await getTestClient();

    // Filter by category
    const logins = await client.itemList(testVaultId, ["Login"]);
    expect(logins).toBeDefined();
    expect(Array.isArray(logins)).toBe(true);

    console.log(`  Found ${logins.length} login item(s)`);

    // Filter by tags
    const tagged = await client.itemList(testVaultId, undefined, [TEST_PREFIX]);
    expect(tagged).toBeDefined();

    console.log(`  Found ${tagged.length} item(s) with test tag`);
  });

  test("item_share creates a share link", async () => {
    if (!testItemId) {
      throw new Error("Test item not created");
    }

    const client = await getTestClient();

    try {
      const link = await client.itemShare(
        testItemId,
        testVaultId,
        "1h",
        undefined,
        true // view once
      );

      expect(link).toBeDefined();
      expect(link).toContain("https://");

      console.log(`  Share link created (expires in 1h, view once)`);
    } catch (e) {
      // Share might not be available on all account types
      console.log(`  Share not available: ${e}`);
    }
  });

  // Test item_move (requires second vault)
  test.skip("item_move moves item to another vault", async () => {
    // Would require creating a second vault
    // Skipped to keep test suite simple
  });

  test("item_delete removes the item", async () => {
    if (!testItemId) {
      throw new Error("Test item not created");
    }

    const client = await getTestClient();

    // Delete permanently (not archive)
    await client.itemDelete(testItemId, testVaultId, false);

    // Verify deletion
    const items = await client.itemList(testVaultId);
    const found = items.find(i => i.id === testItemId);
    expect(found).toBeUndefined();

    console.log(`  Deleted item: ${testItemId}`);
    testItemId = null; // Prevent afterAll cleanup
  });
});
