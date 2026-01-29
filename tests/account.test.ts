/**
 * Integration tests for account tools
 */

import { describe, test, expect, beforeAll } from "bun:test";
import { getTestClient, ensureAuthenticated } from "./setup.js";

describe("Account Tools", () => {
  beforeAll(async () => {
    await ensureAuthenticated();
  });

  test("account_list returns configured accounts", async () => {
    const client = await getTestClient();
    const accounts = await client.accountList();

    expect(accounts).toBeDefined();
    expect(Array.isArray(accounts)).toBe(true);
    expect(accounts.length).toBeGreaterThan(0);

    const account = accounts[0];
    expect(account.url).toBeDefined();
    expect(account.email).toBeDefined();
    expect(account.user_uuid).toBeDefined();
    expect(account.account_uuid).toBeDefined();

    console.log(`  Found ${accounts.length} account(s)`);
    for (const acc of accounts) {
      console.log(`  - ${acc.email} (${acc.shorthand || "no shorthand"})`);
    }
  });

  test("account_get returns account details", async () => {
    const client = await getTestClient();

    // account_get returns details for the current (default) account
    const details = await client.accountGet();

    expect(details).toBeDefined();
    expect(details.id).toBeDefined();
    expect(details.name).toBeDefined();
    expect(details.domain).toBeDefined();

    console.log(`  Account: ${details.name}`);
    console.log(`  Domain: ${details.domain}`);
    console.log(`  Type: ${details.type}`);
  });

  // Note: account_add and account_forget are destructive operations
  // They should only be run in isolated test environments
  test.skip("account_add requires setup credentials", async () => {
    // This test is intentionally skipped
    // Adding accounts requires valid setup credentials
  });

  test.skip("account_forget would remove account access", async () => {
    // This test is intentionally skipped
    // Forgetting accounts is destructive
  });
});
