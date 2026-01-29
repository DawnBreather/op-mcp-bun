/**
 * Test setup and utilities for integration tests
 */

import { OpClient } from "../src/op/index.js";

// Test prefix for identifying test resources
export const TEST_PREFIX = "op-mcp-test";

// Test vault name - will be created/reused for tests
export const TEST_VAULT_NAME = `${TEST_PREFIX}-vault`;

// Global client instance
let _client: OpClient | null = null;

/**
 * Get or create the test client
 */
export async function getTestClient(): Promise<OpClient> {
  if (!_client) {
    _client = await OpClient.create();
  }
  return _client;
}

/**
 * Ensure we're authenticated before running tests
 */
export async function ensureAuthenticated(): Promise<void> {
  const client = await getTestClient();
  const whoami = await client.whoami();
  console.log(`Authenticated as: ${whoami.email} (${whoami.account_uuid})`);
}

/**
 * Generate a unique test name with timestamp
 */
export function uniqueName(base: string): string {
  const timestamp = Date.now().toString(36);
  return `${TEST_PREFIX}-${base}-${timestamp}`;
}

/**
 * Get or create the test vault
 */
export async function getOrCreateTestVault(): Promise<string> {
  const client = await getTestClient();
  const vaults = await client.vaultList();

  const existing = vaults.find(v => v.name === TEST_VAULT_NAME);
  if (existing) {
    console.log(`Using existing test vault: ${existing.id}`);
    return existing.id;
  }

  console.log(`Creating test vault: ${TEST_VAULT_NAME}`);
  const vault = await client.vaultCreate(TEST_VAULT_NAME, "Integration test vault for op-mcp");
  return vault.id;
}

/**
 * Clean up test resources (items, documents) in the test vault
 */
export async function cleanupTestVault(): Promise<void> {
  const client = await getTestClient();
  const vaults = await client.vaultList();
  const testVault = vaults.find(v => v.name === TEST_VAULT_NAME);

  if (!testVault) {
    return;
  }

  // Delete test items
  const items = await client.itemList(testVault.id);
  for (const item of items) {
    if (item.title.startsWith(TEST_PREFIX)) {
      console.log(`Cleaning up item: ${item.title}`);
      await client.itemDelete(item.id, testVault.id, false);
    }
  }

  // Delete test documents
  const docs = await client.documentList(testVault.id);
  for (const doc of docs) {
    if (doc.title.startsWith(TEST_PREFIX)) {
      console.log(`Cleaning up document: ${doc.title}`);
      await client.documentDelete(doc.id, testVault.id, false);
    }
  }
}

/**
 * Clean up test groups
 */
export async function cleanupTestGroups(): Promise<void> {
  const client = await getTestClient();
  const groups = await client.groupList();

  for (const group of groups) {
    if (group.name.startsWith(TEST_PREFIX)) {
      console.log(`Cleaning up group: ${group.name}`);
      try {
        await client.groupDelete(group.id);
      } catch (e) {
        // Ignore errors - group might have members
      }
    }
  }
}

/**
 * Skip test if condition is true
 */
export function skipIf(condition: boolean, reason: string): void {
  if (condition) {
    throw new Error(`SKIPPED: ${reason}`);
  }
}
