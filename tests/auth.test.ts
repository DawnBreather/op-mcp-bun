/**
 * Integration tests for auth tools
 */

import { describe, test, expect, beforeAll } from "bun:test";
import { getTestClient, ensureAuthenticated } from "./setup.js";

describe("Auth Tools", () => {
  beforeAll(async () => {
    await ensureAuthenticated();
  });

  test("whoami returns current user info", async () => {
    const client = await getTestClient();
    const result = await client.whoami();

    expect(result).toBeDefined();
    expect(result.email).toBeDefined();
    expect(result.email).toContain("@");
    expect(result.account_uuid).toBeDefined();
    expect(result.user_uuid).toBeDefined();

    console.log(`  User: ${result.email}`);
    console.log(`  Account: ${result.account_uuid}`);
  });

  test("isAuthenticated returns true when signed in", async () => {
    const client = await getTestClient();
    const result = await client.isAuthenticated();

    expect(result).toBe(true);
  });

  // Note: signin/signout tests are skipped to avoid disrupting the session
  // They would require re-authentication which could break other tests
  test.skip("signin requires interactive input", async () => {
    // This test is intentionally skipped
    // signin requires interactive authentication
  });

  test.skip("signout would end the session", async () => {
    // This test is intentionally skipped
    // signout would break subsequent tests
  });
});
