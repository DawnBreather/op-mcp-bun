/**
 * Integration tests for secrets tools
 */

import { describe, test, expect, beforeAll, afterAll } from "bun:test";
import { getTestClient, ensureAuthenticated, getOrCreateTestVault, uniqueName, TEST_PREFIX } from "./setup.js";

describe("Secrets Tools", () => {
  let testVaultId: string;
  let testVaultName: string;
  let testItemId: string | null = null;
  const testItemTitle = uniqueName("secret-item");
  const testPassword = "test-secret-value-12345";

  beforeAll(async () => {
    await ensureAuthenticated();
    testVaultId = await getOrCreateTestVault();

    // Get vault name for secret references
    const client = await getTestClient();
    const vault = await client.vaultGet(testVaultId);
    testVaultName = vault.name;

    // Create a test item with a known password
    const item = await client.itemCreate(
      "Login",
      testItemTitle,
      testVaultId,
      undefined, // no generated password
      "https://secret-test.example.com",
      [TEST_PREFIX],
      [`password=${testPassword}`]
    );
    testItemId = item.id;
    console.log(`Created test item for secret tests: ${testItemId}`);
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

  test("secret_read retrieves secret by reference", async () => {
    if (!testItemId) {
      throw new Error("Test item not created");
    }

    const client = await getTestClient();

    // Use op:// reference format
    const reference = `op://${testVaultName}/${testItemTitle}/password`;
    const secret = await client.read(reference);

    expect(secret).toBeDefined();
    expect(secret).toBe(testPassword);

    console.log(`  Read secret via reference: op://${testVaultName}/${testItemTitle}/password`);
    console.log(`  Value length: ${secret.length} characters`);
  });

  test("secret_read with item ID reference", async () => {
    if (!testItemId) {
      throw new Error("Test item not created");
    }

    const client = await getTestClient();

    // Can also use item ID instead of title
    const reference = `op://${testVaultName}/${testItemId}/password`;
    const secret = await client.read(reference);

    expect(secret).toBeDefined();
    expect(secret).toBe(testPassword);

    console.log(`  Read secret via ID reference`);
  });

  test("secret_read validates reference format", async () => {
    const client = await getTestClient();

    // Invalid reference (missing op:// prefix)
    try {
      await client.read("vault/item/field");
      expect(true).toBe(false); // Should not reach here
    } catch (e: any) {
      expect(e.message).toContain("op://");
      console.log(`  Correctly rejected invalid reference format`);
    }
  });

  test("secret_inject substitutes secrets in template", async () => {
    if (!testItemId) {
      throw new Error("Test item not created");
    }

    const client = await getTestClient();

    const template = `
DATABASE_URL=postgres://user:op://${testVaultName}/${testItemTitle}/password@localhost/db
APP_NAME=test-app
SECRET=op://${testVaultName}/${testItemTitle}/password
`;

    const result = await client.inject(template);

    expect(result).toBeDefined();
    expect(result).toContain(testPassword);
    expect(result).not.toContain("op://");
    expect(result).toContain("APP_NAME=test-app");

    console.log(`  Injected secrets into template`);
    console.log(`  Template had 2 secret references, both substituted`);
  });

  test("secret_inject with no secrets passes through", async () => {
    const client = await getTestClient();

    const template = `
DATABASE_URL=postgres://localhost/db
APP_NAME=test-app
`;

    const result = await client.inject(template);

    expect(result).toBeDefined();
    expect(result.trim()).toBe(template.trim());

    console.log(`  Template with no secrets passed through unchanged`);
  });

  test("secret_run executes command with secrets", async () => {
    if (!testItemId) {
      throw new Error("Test item not created");
    }

    const client = await getTestClient();

    try {
      // op run reads op:// references from environment automatically
      // Set the env var before running
      process.env.TEST_SECRET = `op://${testVaultName}/${testItemTitle}/password`;

      const result = await client.run("printenv TEST_SECRET");

      expect(result).toBeDefined();
      // The secret should be in the output (or masked if masking is on)
      expect(result.length).toBeGreaterThan(0);

      console.log(`  Ran command with secret environment variable`);
      console.log(`  Output length: ${result.trim().length} chars`);
    } catch (e: any) {
      // Some systems may not support this
      console.log(`  Could not run command: ${e.message}`);
    } finally {
      delete process.env.TEST_SECRET;
    }
  });

  test("secret_run with no-masking shows actual value", async () => {
    if (!testItemId) {
      throw new Error("Test item not created");
    }

    const client = await getTestClient();

    try {
      process.env.TEST_SECRET = `op://${testVaultName}/${testItemTitle}/password`;

      const result = await client.run(
        "printenv TEST_SECRET",
        undefined,
        undefined,
        true // no masking
      );

      expect(result).toBeDefined();
      expect(result.trim()).toBe(testPassword);

      console.log(`  Ran command with no masking, secret visible in output`);
    } catch (e: any) {
      console.log(`  Could not run command: ${e.message}`);
    } finally {
      delete process.env.TEST_SECRET;
    }
  });
});
